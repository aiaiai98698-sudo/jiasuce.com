## 一、OpenClash 的定位与架构边界

<strong>OpenClash</strong> 是面向 <strong>OpenWrt</strong> 路由器系统的 LuCI 图形化代理管理插件，由社区仓库 `vernesong/OpenClash` 维护。按照本站 `2026-12-27` 的资料基线，它的目标平台是运行 OpenWrt 或衍生固件的路由器与旁路由设备，底层核心以 <strong>Mihomo</strong>（原 Clash.Meta 演进分支）为主，原生消费 <strong>Clash YAML 与 Mihomo 扩展格式</strong>配置文件。

与手机或电脑上的单机客户端不同，路由器端代理一旦运行，将直接影响整个局域网内所有终端（手机、电脑、电视、游戏机与智能家居）的流量转发与 DNS 解析。这意味着 OpenClash 的操作边界更严格：<strong>任何依赖缺失、防火墙框架不匹配或 DNS 转发环路，都不只是“代理打不开”，而可能直接导致全屋断网甚至无法登录路由器后台</strong>。因此，部署 OpenClash 绝不是直接下载一个 `.ipk` 包强行安装那么简单，必须把它当作一次小型嵌入式系统变更来执行，先查清固件、架构、存储、防火墙栈和可恢复路径。

同时也要明确，OpenClash 仅是管理前端与运行脚本封装，实际转发能力取决于下载并启用的 Mihomo 内核版本以及你提供的 Clash YAML 订阅。本站资料基线未经不同品牌路由器真机逐固件实测，亦不承诺兼容所有定制固件或全部机场套餐，具体可行性必须结合你当前路由器的硬件规格与固件环境核对。

## 二、安装前核验与版本选型

在执行任何安装命令之前，请先通过 SSH 或 LuCI 系统信息页完成一份<strong>固件与依赖预检清单</strong>。这一步直接决定了后续会不会卡在依赖报错、空间写满或内核无法启动。本站不分发第三方固件或安装包，请务必以官方仓库发布页与你的 OpenWrt 固件自带软件源为准。

| 预检项目 | 终端检查命令示例 | 合格与兼容判断要点 |
| --- | --- | --- |
| 固件发行版与内核 | `cat /etc/openwrt_release` 与 `uname -a` | 记录准确版本号（如 21.02、22.03、23.05、24.10 等）与内核版本 |
| CPU 架构与软件源 | `opkg print-architecture` 或 `apk --print-arch` | 确认架构（如 `x86_64`、`aarch64_generic`、`mipsel_24kc`），核对对应内核包架构 |
| 闪存剩余空间 | `df -h /overlay` | OpenClash 插件、Mihomo 内核与 Geo 数据库合计占用显著，剩余空间过小（如不足 30MB）极易写爆闪存 |
| 内存余量 | `free -m` | Mihomo 载入规则集与 DNS 缓存需要可观内存，128MB 及以下小内存硬路由极易 OOM 崩溃 |
| 防火墙框架 | 检查 `fw4` 与 `nft` 或 `iptables` 存在情况 | OpenWrt 22.03 及以后默认采用 `firewall4` / `nftables`，旧版则以 `iptables` 为主，依赖包截然不同 |

核对防火墙栈是安装前最核心的避坑点：
- <strong>基于 `firewall4` / `nftables` 的现代固件（如 OpenWrt 22.03、23.05 及更新版本）</strong>：通常需要确认 `dnsmasq-full`（替代精简版 `dnsmasq`）、`coreutils`、`coreutils-nohup`、`bash`、`curl`、`ca-certificates`、`ipset`（部分场景）、`ip-full`、`kmod-nft-tproxy`、`kmod-inet-diag`、`ruby`、`ruby-yaml`、`kmod-tun`（使用 TUN 模式时）等依赖与官方清单一致。
- <strong>基于 `iptables` 的旧版固件（如 OpenWrt 21.02 及更早版本）</strong>：对应的是 `iptables-mod-tproxy`、`iptables-mod-extra`、`kmod-ipt-nat` 等旧防火墙模块，切勿与 `nftables` 固件的内核模块混装。

此外，务必核查软件包管理器类型：传统 OpenWrt 使用 `opkg`（`.ipk` 包），而较新的 OpenWrt 快照与部分新版分支开始转向 `apk`（`.apk` 包）。下载 `luci-app-openclash` 时必须与当前固件包管理器完全一致，同时确认路由器当前已能正常解析软件源域名并完成索引更新。

## 三、订阅导入与核心配置流程

在确认硬件余量充足、依赖全部就绪并成功安装 `luci-app-openclash` 后，进入 LuCI 菜单的“服务—OpenClash”。建议按照“内核校验、最小配置导入、DNS 防环路确认、局部测试”的顺序稳妥启用，通用格式知识可参考 [Clash 教程](/guides/clash/) 与 [订阅导入教程](/guides/import/)。

1. <strong>核对并放置匹配的 Mihomo 内核</strong>：在“插件设置—版本更新”中查看内核状态，确认已安装与路由器 CPU 架构完全匹配的 Mihomo 内核二进制文件且具备可执行权限（例如 `x86_64` 与 `arm64` 不可混淆，硬路由若存在 `armv7` 或软浮点差异需格外留意）。
2. <strong>先确定运行模式再导入订阅</strong>：在“插件设置—模式设置”中，现代 `nftables` 固件常选用 `Fake-IP` 或 `Redir-Host` 配合 `TUN` 或混合模式。初次部署建议从相对稳健的 `Fake-IP（混合）` 或官方默认推荐模式起步，不要一次性勾选全部冷门优化开关。
3. <strong>配置订阅更新任务</strong>：进入“配置订阅”，新增机场提供的 Clash YAML / Mihomo 订阅链接，开启基本校验选项，先点击“保存配置”再点击“更新配置”。<strong>成功标志</strong>是配置文件列表中出现新生成并校验通过的 YAML 文件，且日志中无语法报错或下载中断记录。
4. <strong>核查 DNS 劫持与防环路关键项</strong>：在“插件设置—DNS 设置”中，确认本地 `dnsmasq` 与 OpenClash 内核之间的上下游分工清晰：由 `dnsmasq` 将查询转发给 OpenClash 的本地 DNS 端口，而 OpenClash 内部的 `nameserver` / `default-nameserver` 必须指向外部公共 DNS 或运营商 DNS（绝不能再指回路由器自身的 `127.0.0.1:53`），避免形成死循环。同时核对“覆写设置”中是否保留了基础安全过滤，防止订阅自带错误端口覆盖路由器监听端口。
5. <strong>启动运行并观察控制台状态</strong>：返回“运行状态”点击启动，先观察实时日志是否顺利完成规则加载与防火墙规则注入，待状态变为运行中且面板可打开后，用一台接入局域网的测试设备验证国内直连、海外代理以及路由器自身后台访问是否全部正常。

## 四、高频故障分步排查

在 OpenWrt 上维护 OpenClash，最容易令新手束手无策的两大故障是<strong>“安装提示缺少依赖”</strong>与<strong>“开启后全屋断网或 DNS 环路死锁”</strong>。

### 场景一：安装提示缺少依赖或 `dnsmasq` 冲突

该症状用于定位固件软件源与内核模块不匹配问题，并不代表 OpenClash 插件本身损坏。按以下顺序排查：

- <strong>第一步：先检查索引与 `dnsmasq-full` 替换冲突</strong>。很多 OpenWrt 固件默认预装的是精简版 `dnsmasq`，直接安装 `dnsmasq-full` 会报文件冲突。正确做法是先确认本机已能离线或在线下载 `dnsmasq-full` 包，或者先下载包文件到 `/tmp` 目录，再卸载精简版 `dnsmasq` 并立即安装 `dnsmasq-full`（切忌在无本地包且无备用 DNS 时先卸载 `dnsmasq` 导致路由器失去域名解析能力而下载不到新包）。
- <strong>第二步：核对内核 `vermagic` 不一致导致的 `kmod-*` 依赖失败</strong>。如果报错提示 `kernel (= x.x.x-...)` 无法满足，说明你当前使用的自编译或第三方修改固件，其内核编译哈希（`vermagic`）与官方软件源不一致，无法直接在线安装内核模块（如 `kmod-nft-tproxy` 或 `kmod-tun`）。此时不可使用 `--force-depends` 强行跳过，否则即使装上也无法加载内核模块，必须从同一固件编译作者处获取匹配版本的 `kmod` 或更换配套编译好依赖的固件。
- <strong>第三步：检查 `overlay` 空间不足引发的半截安装</strong>。运行 `df -h /overlay`，若可用空间接近 `0%`，安装会中途失败并留下残缺依赖状态。需清理无用插件或扩展存储后再重新安装。
- <strong>止损与回退</strong>：只要遇到 `kmod` 内核不匹配或空间不足，立即停止强行安装，清理已写入的半成品包，保持路由器原生网络配置不被破坏。

### 场景二：启用后全屋断网、DNS 死循环或无法打开外部网页

- <strong>优先保住局域网管理通路</strong>：若电脑突然无法上网，先尝试直接用路由器局域网 IP（如 `192.168.1.1`）通过有线网口访问 LuCI 或 SSH。绝大多数配置错误并不会阻断纯二层/同网段 LAN IP 访问。
- <strong>排查 DNS 环路与上游不可达</strong>：检查 OpenClash 日志，若看到海量重复 DNS 查询或全部域名解析超时，核对“DNS 设置”中是否误将 OpenClash 上游指向了路由器本机 `53` 端口，或者关闭了默认兜底的 `default-nameserver`（应填写纯 IP 格式的 DNS 服务器用于解析 DoH/DoT 域名）。
- <strong>排查防火墙劫持与时间同步问题</strong>：检查路由器系统时间是否准确（无电池的路由器断电重启后时间可能跳回出厂年份，直接导致 TLS 节点与订阅全部握手失败，引发 [节点全部超时排查](/help/timeout/) 里的典型症状）；查看 `nft list ruleset` 或防火墙规则是否与其他代理插件（如同时启用了 PassWall2、HomeProxy 或旧版 SSR Plus）产生端口与规则抢占冲突。<strong>原则：同一台路由器严禁同时启用两套透明代理插件。</strong>
- <strong>紧急 LAN 止损回退</strong>：一旦确认代理导致全屋断网，直接在 SSH 中执行 `/etc/init.d/openclash stop && /etc/init.d/openclash disable`，并重启网络或 `dnsmasq`（`/etc/init.d/dnsmasq restart`）即可立即剥离劫持规则，恢复路由器普通上网功能。订阅异常排查可进一步参阅 [订阅更新失败排查](/help/subscription/)。

## 五、配置备份、迁移与升级回退清单

路由器是家庭和办公网络的咽喉，任何一次插件升级、内核替换或规则覆写变更前，都必须确保自己握有“五分钟内恢复全屋上网”的回退抓手：

- <strong>变更前备份核心 UCI 配置</strong>：通过 LuCI“系统—备份与升级”生成一份完整的配置备份压缩包下载到本机电脑，或通过 SSH 单独备份 `/etc/config/network`、`/etc/config/dhcp`、`/etc/config/firewall` 与 `/etc/config/openclash`。这样即使配置改乱，也能一键还原。
- <strong>独立备份订阅与自定义覆写规则</strong>：在 OpenClash 中把你的订阅链接、自定义黑白名单及覆写片段单独保存在电脑本地安全笔记中，不要把唯一副本留在随时可能刷机的路由器闪存里。
- <strong>先记当前稳定内核与插件版本号再升级</strong>：升级 `luci-app-openclash` 或切换新版 Mihomo 内核前，先记录当前可用的插件版本号与内核编译时间。如果新版内核引入规则语法收紧导致原订阅报错，可第一时间回退至旧版内核二进制文件。
- <strong>双层保底策略</strong>：对于主路由，变更调试尽量选在非工作/非用网高峰时段，并提前用手机保留蜂窝网络查阅排错文档；如果硬件条件允许，也可将代理部署在独立旁路由上，主路由保持极简稳定，出故障时只需把终端网关指回主路由即可秒级止损。

## 六、同平台竞品选型分工与核验边界

在 OpenWrt 路由器生态中，OpenClash 并非唯一选择，常见同平台竞品包括 <strong>Nikki、HomeProxy 与 PassWall2</strong>。选型前应先核对你的固件分支、路由器内存/闪存余量以及偏好的核心与订阅格式，详细路线可结合 [路由器与 OpenWrt 客户端](/clients/router/) 综合判断：

- <strong>OpenClash（当前页面）</strong>：功能极为全面，图形化配置项丰富，依托 Mihomo 内核原生适配 Clash YAML 与大量现成覆写生态。适合闪存与内存相对充裕（如 x86 软路由或大内存 ARM 路由器）、熟悉 Clash 分流逻辑且愿意做前置依赖预检的用户。
- <strong>[Nikki](/clients/nikki/)</strong>：同样基于 Mihomo 内核与 Clash 体系，设计理念更偏向适配现代 `firewall4` / `nftables` 架构、界面与配置结构更精简直接。如果你觉得 OpenClash 选项过多且路由器运行在较新 OpenWrt `nftables` 固件上，Nikki 往往更轻快。
- <strong>[HomeProxy](/clients/homeproxy/)</strong>：由 ImmortalWrt 生态维护，底层采用 <strong>sing-box</strong> 内核与 sing-box JSON 体系，仅面向 `firewall4` / `nftables` 现代固件，与 ImmortalWrt 软件源契合度极高。如果你的服务商主推 sing-box 格式或使用 ImmortalWrt，值得重点对照。
- <strong>[PassWall2](/clients/passwall2/)</strong>：以 Xray / sing-box 多核调度见长，兼容 V2Ray/Base64 订阅与传统分流习惯，适合不依赖 Clash YAML 策略组体系的路由器用户。

最后声明核验边界：本指南依据 `2026-12-27` 整理的公开资料基线编写，未做特定路由器型号的吞吐量实测或所有第三方魔改固件的逐一兼容性验证。你当前固件能否稳定安装和运行 OpenClash，仍以实际查验的内核 `vermagic`、包管理器类型、剩余闪存内存以及机场订阅格式为准，亦可配合 [客户端兼容性矩阵](/tools/compatibility/) 复核。
