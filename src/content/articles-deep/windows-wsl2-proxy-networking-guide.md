## 一、为什么 Windows 宿主机能上网，WSL2 和 Hyper-V 虚拟机却依然全部超时

在 Windows 10 和 Windows 11 上做开发时，最让程序员血压升高的日常难题之一，就是明明 Windows 宿主机上的代理客户端已经跑得很顺畅，浏览器访问海外技术文档和拉取页面秒开，可一切到 WSL2（Windows Subsystem for Linux 2）终端或者 Hyper-V 虚拟机里，无论是 <code>git clone</code>、<code>curl</code>、<code>apt update</code> 还是拉取容器镜像，全都卡死在连接超时或者直接报错“拒绝连接”。

根本原因在于 <strong>WSL2 底层本质上运行在一个轻量级 Hyper-V 虚拟机里，它默认拥有自己独立的虚拟网卡和私有 NAT 子网，和 Windows 宿主机并不共享同一个 <code>127.0.0.1</code> 回环网络空间</strong>。当你在 WSL2 里像普通 Linux 一样把代理指向 <code>127.0.0.1:7890</code> 或 <code>10808</code> 时，请求实际上发给了 WSL2 自己内部，而你的代理客户端却监听在 Windows 宿主机上，两边根本见不着面。即便你费劲查到了宿主机的虚拟网桥 IP，还会立刻撞上第二堵墙：代理客户端默认未勾选“允许局域网连接（Allow LAN）”，以及 Windows Defender 防火墙默认拦截来自 WSL2 虚拟网卡的入站连接。

解决这个问题的核心思路非常明确：<strong>Windows 11 22H2 及以上版本优先启用官方原生的镜像网络模式（<code>networkingMode=mirrored</code>）与自动代理同步（<code>autoProxy=true</code>），彻底打通宿主机回环与代理；旧版 Windows 10 或标准 Hyper-V 独立虚拟机则走清晰的 NAT 宿主机 IP 加定向入站防火墙规则</strong>。关于 Windows 端常见代理客户端的监听设置与架构差异，可以先对照[Windows 代理客户端配置指南](/clients/windows/)与[v2rayN 配置与局域网监听说明](/clients/v2rayn/)。

## 二、三种 WSL2 / Hyper-V 代理打通方案横向对照

在动手改写配置文件之前，先结合自己的系统版本和开发习惯，通过下表选出最省心且副作用最小的路线：

| 方案路线 | 适用系统环境 | 是否需要开 Allow LAN 与放行防火墙 | 宿主机 TUN 兼容性与优缺点 |
| :--- | :--- | :--- | :--- |
| Windows 11 镜像网络（<code>mirrored</code>）加 <code>autoProxy</code> | Windows 11 22H2 及更新版本且 WSL 升级至新版 | 不需要开放局域网端口，直接复用 <code>127.0.0.1</code> | 官方原生方案，彻底告别动态宿主 IP 与防火墙拦截，最推荐 |
| 传统 NAT 模式加宿主网桥 IP 与入站放行 | Windows 10 或无法开启镜像网络的环境、Hyper-V 独立虚拟机 | 必须开启客户端 Allow LAN 并配置定向防火墙规则 | 每次重启宿主机虚拟网卡 IP 可能变化，需用脚本动态读取 |
| Windows 宿主机开启全栈 TUN 模式 | 支持服务模式的桌面代理客户端（如 Clash / v2rayN TUN） | 视内核虚拟路由接管而定，镜像模式下配合最稳 | 无需在 WSL2 内逐个工具配环境变量，但易与企业 VPN 冲突 |

看完对比就能明白，如果你正在使用 Windows 11，根本没必要再去网上翻几年前的旧教程手动拼装复杂的防火墙开放脚本——微软原生提供的镜像网络模式就是专门用来终结 WSL2 代理割裂痛点的。

## 三、Windows 11 最佳实践：`.wslconfig` 镜像网络与自动代理配置

要启用镜像网络模式，首先在 Windows PowerShell 中执行 <code>wsl --version</code>，确认 WSL 内核已经升级到现代商店版本（如版本过旧可先运行 <code>wsl --update</code>）。随后在当前 Windows 用户主目录（即 <code>%USERPROFILE%\.wslconfig</code>，切忌写错扩展名或放到 Linux 子系统里面）创建或编辑配置文件，在 <code>[wsl2]</code> 段落中写入以下三项核心开关：

- <strong>启用 <code>networkingMode=mirrored</code></strong>：让 WSL2 直接镜像映射 Windows 宿主机的网络接口，这意味着你在 WSL2 内部访问 <code>127.0.0.1</code> 时，可以直接连通 Windows 宿主机上监听的代理端口，再也不必暴露局域网端口给整个办公室网络。
- <strong>启用 <code>autoProxy=true</code></strong>：让 WSL2 启动时自动读取 Windows 宿主机的系统代理配置，并同步映射为 Linux 环境内的代理感知能力，减少手工硬编码。
- <strong>按需启用 <code>dnsTunneling=true</code></strong>：开启 DNS 隧道转发，让 WSL2 的域名解析直接通过 Windows 宿主机侧的 DNS 栈完成，能显著减少同时使用企业 VPN 或代理客户端时子系统频繁出现域名解析失败的顽疾。

配置保存后，在 PowerShell 中执行 <code>wsl --shutdown</code> 彻底关闭正在运行的 WSL2 轻量虚拟机，等待数秒后重新打开发行版终端即可生效。验证方法极其直观：打开你的 Windows 代理客户端（确认仅监听本机回环即可），在 WSL2 里直接测试经由宿主机 <code>127.0.0.1</code> 对应代理端口访问外部开发站点，同时检查本地服务连通性。至于在 WSL2 内部如何优雅管理 Shell 函数、Git 局部域名代理、npm、pip 以及容器构建环境变量而不污染内网仓库，直接套用[Linux 终端、Git 与 Docker 代理隔离指南](/articles/linux-terminal-git-docker-proxy/)中的分组件方案即可。

需要特别留意一个常见边界：在镜像网络模式下，虽然宿主机与 WSL2 共享本地端口极其方便，但如果在 WSL2 内部把代理变量写死且之后忘记关闭，同样会导致本地回环调试受阻；同时务必在 <code>no_proxy</code> / <code>NO_PROXY</code> 中保留 <code>localhost</code>、<code>127.0.0.1</code>、<code>::1</code> 与公司内网域名。

## 四、旧版 NAT 模式与 Hyper-V 虚拟机方案：宿主 IP、Allow LAN 与防火墙边界

如果你的工作电脑仍停留在 Windows 10，或者需要为独立的 Hyper-V 完整虚拟机（如 Ubuntu Server、Debian 测试机）配置宿主机代理，就无法使用 WSL2 专属的镜像网络，必须按传统 NAT 桥接思路规范打通，并严守局域网安全边界：

1. <strong>第一步：确认宿主机虚拟网桥地址而非死写固定 IP</strong>。在传统 NAT 模式的 WSL2 中，执行 <code>cat /etc/resolv.conf</code> 查看 <code>nameserver</code> 后的地址，或者执行 <code>ip route show | grep default</code> 读取默认网关地址，该地址即为当前会话中 Windows 宿主机在虚拟交换机上的 IP。由于每次 Windows 重启后 Hyper-V 默认虚拟交换机可能重新分配网段，建议在 Shell 启动函数里动态提取默认网关作为代理主机地址，而不要把某个临时地址写死。在独立 Hyper-V 虚拟机里，则通过宿主机 <code>ipconfig</code> 查清对应虚拟交换机（Default Switch 或自定义 Internal Switch）的 IPv4 地址。
2. <strong>第二步：开启代理客户端的局域网监听（Allow LAN）</strong>。无论是 v2rayN 还是 Clash 系客户端，默认仅监听 <code>127.0.0.1</code>，外部网段（包括 WSL2 虚拟网卡和 Hyper-V 虚拟机）都无法连入。必须在客户端设置中开启“允许来自局域网的连接”，并明确记录实际监听端口。
3. <strong>第三步：精准放行 Windows Defender 防火墙入站，切忌关闭整机防火墙</strong>。很多粗暴教程会让人直接关掉公用与专用网络防火墙，这在公司或公共 Wi-Fi 下风险极高。正确的做法是在管理员权限的 PowerShell 中，仅为 <code>vEthernet (WSL)</code>（或对应的 Hyper-V 虚拟交换机接口别名）新增一条限定入站规则，只允许来自该虚拟接口或该私有子网访问代理客户端的具体 TCP 端口，同时保持物理 Wi-Fi 和有线网卡的入站拦截原封不动。这样既让虚拟机顺畅连上宿主机代理，又彻底杜绝局域网内其他陌生主机蹭用你的本地代理端口。
4. <strong>第四步：区分全局 <code>.wslconfig</code> 与单发行版 <code>/etc/wsl.conf</code> 的生效边界</strong>。许多开发者在电脑上同时装了多个 Linux 发行版（例如一份日常工作用的 Ubuntu 和一份隔离测试用的 Debian），误以为改动某个子系统内的配置就会影响网络模式。实际上，控制镜像网络、自动代理与 DNS 隧道的 <code>.wslconfig</code> 位于 Windows 用户目录，对本机全部 WSL2 发行版全局生效；而子系统内部的 <code>/etc/wsl.conf</code> 则负责单个发行版是否自动生成 <code>/etc/resolv.conf</code> 等独立行为。如果你曾经手工锁死过某个子系统的 DNS 文件，升级到 Windows 11 镜像网络与 DNS 隧道后，务必记得解除只读锁定并恢复默认托管，否则依然会出现域名解析卡死。

## 五、WSL2 内部选 TUN 透明接管还是显式 HTTP/SOCKS5 代理

很多重度开发者还会纠结：既然 Windows 宿主机上的代理客户端支持 TUN 虚拟网卡模式，能不能直接开宿主机 TUN 让 WSL2 里的所有命令自动透明走代理，省去配置环境变量的麻烦？

答案取决于你的网络复杂度与系统模式：在 Windows 11 开启 <code>networkingMode=mirrored</code> 且未同时运行企业 VPN 的纯个人开发机上，宿主机开启 TUN 模式并辅以正确的 <code>dnsTunneling=true</code>，确实可以让 WSL2 里绝大多数不读环境变量的工具（包括部分 Go/Rust 二进制工具和原生 SSH）直接透明转发；但在传统 NAT 模式下，宿主机 TUN 经常因为虚拟交换机路由优先级、防火墙丢包或 Fake-IP 冲突导致 WSL2 彻底断网。此外，只要你的电脑同时需要连公司 SSL VPN、WireGuard 或跑复杂的本地多容器微服务，<strong>在 WSL2 内保持宿主机不开 TUN、使用镜像网络配合按需启停的 <code>proxy_on</code> / <code>proxy_off</code> 显式代理环境变量，永远是最清晰、最可控、最容易排错的工程实践</strong>。如果尝试宿主机 TUN 后已经引发 WSL2 与宿主机同时断网或路由混乱，请先按[TUN 模式冲突与快速恢复指南](/articles/tun-mode-conflict-recovery/)清理宿主机虚拟网卡状态。

## 六、配置翻车时的五步无损回退流程

当修改 <code>.wslconfig</code>、防火墙规则或子系统代理后，出现 WSL2 启动报错、DNS 彻底解析不了或宿主机网络异常时，按以下五步即可快速回退到原生出厂网络状态：

- <strong>第一步：清空 WSL2 内部临时与持久化代理环境变量</strong>。在子系统内执行 <code>unset http_proxy https_proxy all_proxy HTTP_PROXY HTTPS_PROXY ALL_PROXY</code>，并检查 <code>~/.bashrc</code>、<code>~/.zshrc</code> 以及 <code>/etc/apt/apt.conf.d/</code> 下是否存在写死的代理文件，逐一移除。
- <strong>第二步：备份并暂时注释 <code>%USERPROFILE%\.wslconfig</code> 中的网络变更项</strong>。将刚添加的 <code>networkingMode</code>、<code>autoProxy</code> 与 <code>dnsTunneling</code> 注释掉或将配置文件重命名备份。
- <strong>第三步：彻底重启 WSL2 虚拟机释放旧网卡状态</strong>。在 Windows 终端执行 <code>wsl --shutdown</code>，等待十秒后重新打开 WSL2 终端，执行 <code>ip addr</code> 与 <code>cat /etc/resolv.conf</code> 核对是否已恢复默认虚拟网段与正常解析。
- <strong>第四步：收紧代理客户端监听与清理多余防火墙规则</strong>。如果不再使用传统 NAT 桥接方案，务必在代理客户端里重新关闭“允许来自局域网的连接”，并删除此前在 Windows Defender 防火墙中手动添加的临时入站放行规则，缩小本机暴露面。
- <strong>第五步：确认宿主机基线正常后再单步重试</strong>。先确认宿主机与 WSL2 均能正常直连国内基础镜像源，再按“先验证镜像网络加 <code>127.0.0.1</code> 显式代理、确实需要再评估宿主机 TUN”的顺序单步推进，避免同时改动多项参数导致无法定位故障源。
