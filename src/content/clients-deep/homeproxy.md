## 一、HomeProxy 的定位与架构边界

<strong>HomeProxy</strong> 是由 <strong>ImmortalWrt</strong> 官方组织维护的现代 OpenWrt 路由代理 LuCI 插件（开源仓库 `immortalwrt/homeproxy`），底层采用 <strong>sing-box</strong> 作为唯一核心引擎，配置体系基于 <strong>sing-box JSON</strong>。按照本站 `2026-12-27` 的资料基线，它的设计初衷非常明确：摆脱早期路由器代理插件对老旧 `iptables` 脚本和多种碎片化第三方工具的强依赖，在现代 <strong>`firewall4` / `nftables`</strong> 架构之上，以更清爽、低耦合的方式直接驱动 `sing-box` 完成透明代理与分流。

正是这种面向现代架构的克制设计，划定了 HomeProxy 清晰的使用边界：
- <strong>固件分支边界</strong>：HomeProxy 原生托管在 <strong>ImmortalWrt</strong> 的官方软件源生态中，并不默认包含在传统上游 <strong>OpenWrt</strong> 官方默认软件源内。很多用户在纯上游 OpenWrt 路由器上直接搜索安装失败，根源正是跨分支期望不一致。
- <strong>防火墙栈边界</strong>：HomeProxy 明确要求路由器运行基于 `firewall4` 与 `nftables` 的现代固件（一般对应 22.03 及更新架构演进，实际推荐匹配其明确支持的较新发行版本），不支持早已淘汰的纯 `iptables` 旧固件。
- <strong>协议与订阅格式边界</strong>：它围绕 `sing-box` 内核工作，支持订阅转换/解析或直接导入节点，但所有底层行为最终都受限于路由器上安装的 `sing-box` 二进制版本所支持的协议与 JSON Schema。本站资料基线未经全机型路由器真机吞吐测试，亦不承诺兼容所有自定义固件或全部机场套餐，部署前务必按自身固件逐项核验。

## 二、安装前核验与版本选型

在路由器上安装 HomeProxy，最忌讳看到“CPU 架构一样”就直接拿别的固件分支的包硬装。<strong>同架构不能证明软件包跨固件分支兼容</strong>，还必须同时核对发行分支、包管理器类型、软件源清单以及内核模块依赖。本站不分发第三方固件或 `.ipk`/`.apk` 包，请始终以 ImmortalWrt 官方仓库及你当前固件的官方源信息为准。

安装前请通过 SSH 完成以下五项<strong>固件分支兼容预检</strong>：

| 预检维度 | 常用核验命令 | 关键兼容判断标准 |
| --- | --- | --- |
| 固件发行分支 | `cat /etc/openwrt_release` | 确认 `DISTRIB_ID` 是 `ImmortalWrt` 还是上游 `OpenWrt` 或第三方魔改分支 |
| 包管理器类型 | 检查 `which opkg` 与 `which apk` | 较老稳定版用 `opkg`，新一代分支/快照已逐步转向 `apk`，命令与包后缀完全不同 |
| 架构与目标平台 | `opkg print-architecture` 或 `apk --print-arch` | 记录 CPU 架构，确认软件源 URL 与当前设备目标一致 |
| 闪存与内存余量 | `df -h /overlay` 与 `free -m` | `sing-box` 单一二进制体积较大，加上规则集后需确保闪存与内存均有充裕余量 |
| 防火墙与核心版本 | 检查 `fw4 -v` 及软件源中 `sing-box` 可用版本 | 必须存在 `firewall4` / `nftables`；且软件源中 `sing-box` 版本需与 `luci-app-homeproxy` 要求的最低核心版本对齐 |

特别要注意两个高频隐性条件：第一，<strong>`luci-app-homeproxy` 与 `sing-box` 版本的强绑定关系</strong>。因为 `luci-app-homeproxy` 的后端脚本会按特定版本的 Schema 动态生成 `sing-box` 运行配置文件，如果软件源里的 `sing-box` 核心版本过旧（或被手工替换成了包含破坏性字段变更的过新测试版），即使界面能打开，启动代理时也会直接因 JSON 校验失败而退出；第二，检查 `kmod-nft-tproxy`、`kmod-nft-socket`、`kmod-tun`、`kmod-inet-diag` 等内核依赖是否能从当前固件对应软件源顺利拉取。

## 三、订阅导入与核心配置流程

确认软件源匹配并顺利完成 `luci-app-homeproxy` 及其依赖安装后，登录路由器 LuCI 后台进入“服务—HomeProxy”。建议按以下步骤由简入繁完成首次部署，通用订阅说明可配合 [订阅导入教程](/guides/import/) 阅读。

1. <strong>核查运行环境与核心状态</strong>：打开 HomeProxy 主页，先确认界面能正常识别系统已安装的 `sing-box` 版本，且防火墙、规则集基础依赖无缺失红字告警。
2. <strong>配置节点或订阅入口</strong>：进入“节点配置”或“订阅管理”标签页，添加你自备的服务商订阅链接（或单节点参数），先点击保存应用再执行一次手动订阅更新。<strong>成功标志</strong>是节点列表中成功解析出清晰节点条目，且日志未报网络请求超时或格式无法识别。
3. <strong>设置基础路由与默认出站</strong>：回到“主配置”页面，指定主路由模式（例如绕过中国大陆地址或自定义规则集模式），为默认出站选择已验证可用的节点或分组。初次验证阶段不要急着开启复杂多级分流、自定义嗅探覆写或激进实验性参数，先让最小可用链路跑通。
4. <strong>核对 DNS 服务器与分流防环路</strong>：在“DNS 设置”中，分别核对直连国内域名所使用的国内 DNS 与代理域名所使用的远端 DNS，确保本地 `dnsmasq` 与 HomeProxy 之间的解析端口分工明确，不要把上游指回路由器自身的监听地址制造解析死循环。同时确认路由器系统时间已通过 NTP 准确同步。
5. <strong>启用服务并验证日志与终端连通</strong>：勾选启用并点击“保存并应用”，随即切换到“日志”页面观察 `sing-box` 是否顺利通过配置检查并启动监听。<strong>最终成功标志</strong>是运行状态指示灯正常亮起、`sing-box` 日志无 `fatal` 报错，且局域网内的测试终端能够顺畅访问国内直连服务、海外目标站点以及路由器 LuCI 管理页。

## 四、高频故障分步排查

在部署 HomeProxy 的过程中，用户卡壳最多的两类问题分别是<strong>“软件源里没有对应包”</strong>以及<strong>“界面已装上但 `sing-box` 启动失败或与防火墙规则冲突”</strong>。

### 场景一：执行安装时提示“软件源里没有对应包（Unknown package）”

该症状用于排查固件分支与源配置不匹配问题，并不代表 HomeProxy 停止维护。请按以下分支逐步定位：

- <strong>第一步：确认固件分支是否为上游 OpenWrt</strong>。运行 `cat /etc/openwrt_release`，如果系统是标准上游 OpenWrt 而非 ImmortalWrt，其官方默认软件源中本来就没有内置 `luci-app-homeproxy`。此时不能指望反复执行 `opkg update` 就能变出这个包。
- <strong>第二步：检查软件源索引更新是否成功</strong>。即便你使用的是 ImmortalWrt，如果路由器刚刷机或处于受限网络，`opkg update`（或 `apk update`）因域名解析失败、证书校验出错或镜像源临时不可达而未成功拉取完整索引，同样会报找不到包。先确认更新命令完整返回 `0` 且无 `Signature check failed` 或连接重置报错。
- <strong>第三步：核对包管理器与发行版本支持周期</strong>。若固件版本过于陈旧（仍处于非 `firewall4` 时代）或属于缺乏官方维护源的第三方封闭魔改固件，对应架构的软件仓库可能早已归档或根本未编译 HomeProxy 及其匹配的 `sing-box` 包。
- <strong>止损与回退</strong>：如果核对后确认当前运行的是上游 OpenWrt 且你不打算重刷 ImmortalWrt，切勿从不明网盘混装跨分支的 `kmod` 与 `ipk` 包（极易导致内核崩溃或依赖损坏）。理性做法是改用当前固件源原生支持且架构匹配的同平台替代插件，或先备份完整配置后在测试机上评估切换固件分支。

### 场景二：插件安装成功，但启动后立刻停止或局域网无法上网

- <strong>核对 `sing-box` 版本与 JSON Schema 对齐</strong>：打开 HomeProxy 运行日志或通过 SSH 定位生成的临时 JSON 配置，运行 `sing-box check -c <生成的配置路径>`。若直接报字段废弃或未知选项错误，几乎可以确定是 `luci-app-homeproxy` 与 `sing-box` 核心版本跨度过大导致 Schema 不对齐，需要从同一软件源将两者同步更新至配套版本。
- <strong>排查多代理插件并存冲突</strong>：检查路由器上是否还残留并启用了 OpenClash、PassWall2、Nikki 或其他透明代理脚本。多套 `nftables` 劫持表叠加几乎必然引发流量丢包或断网，务必彻底停用并关闭其他代理服务的开机自启。
- <strong>排查规则集下载失败与时间偏差</strong>：HomeProxy 依赖 Geo/SRS 规则集进行大陆直连分流。首次启用前若规则集尚未成功拉取，或者无电池路由器重启后系统时间错误，就会触发分流失效或全部节点 TLS 握手报错（可结合 [订阅更新失败排查](/help/subscription/) 与 [节点全部超时排查](/help/timeout/) 复核）。
- <strong>紧急止损恢复全屋联网</strong>：一旦发现开启后局域网断网，直接通过有线网口连入路由器管理 IP，或在 SSH 中执行 `/etc/init.d/homeproxy stop && /etc/init.d/homeproxy disable`，再重启 `firewall` 与 `dnsmasq` 服务即可快速退出透明代理接管，恢复普通上网。

## 五、配置备份、迁移与升级回退清单

路由器代理变更牵一发而动全身，建立清晰的版本留痕与配置回退清单，能把绝大多数升级风险隔离在可控范围内：

- <strong>变更前先存完整路由器配置备份</strong>：在 LuCI“系统—备份与升级”中导出当前正常运行的配置归档至本地电脑，并单独留存 `/etc/config/homeproxy`、`/etc/config/dhcp` 与 `/etc/config/firewall` 副本。
- <strong>独立保存订阅地址与核心版本记录</strong>：将机场订阅链接妥善存放在本机密码管理器中；同时记录当前稳定组合的 `luci-app-homeproxy` 版本号与 `sing-box` 版本号。
- <strong>严禁单方面只升级其中一个组件</strong>：在 ImmortalWrt 上升级时，尽量将 `luci-app-homeproxy` 与 `sing-box` 在同一套官方软件源快照下成对升级，避免出现“新前端配老核心”或“老前端配新核心”的 Schema 断层。升级前务必先检查 `/overlay` 剩余空间，防止空间耗尽把配置文件写空。
- <strong>刷机迁移与快速回退原则</strong>：跨大版本刷写固件（如 `sysupgrade`）时，不同固件分支或跨大版本的 `/etc/config/homeproxy` 字段结构可能变化，建议采用“不保留旧配置刷机 + 手工对照旧备份重新填入订阅与规则”的干净迁移法，并保留旧版稳定固件镜像在电脑本地以便异常时刷回。

## 六、同平台竞品选型分工与核验边界

在 OpenWrt 与 ImmortalWrt 路由器平台上，HomeProxy 最常与 <strong>Nikki</strong> 和 <strong>OpenClash</strong> 进行横向取舍。选型核心不是盲目追新，而是围绕<strong>固件分支、内存闪存预算、偏好内核与订阅格式</strong>做理性分工，更多对比可参考 [路由器与 OpenWrt 客户端](/clients/router/)：

- <strong>HomeProxy（当前页面）</strong>：原生扎根 ImmortalWrt 与 `firewall4` / `nftables` 体系，单核驱动 `sing-box`，架构简洁现代、无历史包袱。适合本身就运行较新 ImmortalWrt 固件、认可 sing-box 生态、希望减少老旧脚本依赖且硬件资源适中的路由器用户。
- <strong>[Nikki](/clients/nikki/)</strong>：基于 <strong>Mihomo</strong> 内核与 Clash YAML 体系，同样拥抱现代 `nftables` 架构且界面紧凑。如果你的机场只提供成熟的 Clash YAML 订阅、且你希望在路由器端复用 Clash 策略组而非转向 sing-box，Nikki 是更直接的同代对位选择。
- <strong>[OpenClash](/clients/openclash/)</strong>：功能生态最为庞大，支持大量自定义 Clash 覆写与面板控制，同时兼容的历史固件跨度更广。适合闪存与内存宽裕（如 x86 软路由）、依赖复杂 Clash 覆写规则的老牌玩家；但在小内存或极简需求设备上显得较重。
- <strong>[PassWall2](/clients/passwall2/)</strong>：适合需要灵活切换 Xray 与 sing-box 核心、偏好传统节点分组与 V2Ray/Base64 订阅习惯的 OpenWrt 用户。

最后需要说明核验边界：本文依据 `2026-12-27` 整理的公开资料基线撰写，未包含本站真机逐固件实测、转发速率跑分或全机场兼容承诺。HomeProxy 在你设备上的可安装性与稳定性，最终仍取决于你的固件发行分支（ImmortalWrt 还是上游 OpenWrt）、包管理器与软件源状态、`sing-box` 版本对齐情况以及服务商订阅格式，建议结合 [客户端兼容性矩阵](/tools/compatibility/) 与 [网络故障自查](/tools/diagnosis/) 做行前确认。
