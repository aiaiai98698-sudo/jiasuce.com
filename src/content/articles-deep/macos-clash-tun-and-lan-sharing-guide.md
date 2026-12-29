## 一、为什么 macOS 一开 TUN 模式，隔空投送、本地调试和内网就集体失灵

很多使用 Apple Silicon（M 系列芯片）MacBook 或 Mac Studio 的用户，在切换到 Clash 系客户端（如 Clash Verge Rev、FlClash 等）的 TUN 虚拟网卡模式后，常常会碰到一连串极具苹果生态特色的连锁故障：手机给电脑传照片时，隔空投送（AirDrop）怎么都搜不到彼此；打印机、局域网 NAS 或以 <code>.local</code> 结尾的局域网主机全部失联；浏览器里打开本地 <code>localhost</code> 调试接口卡死；甚至连 Docker Desktop 或 OrbStack 里跑起来的容器也突然无法拉取镜像或无法与宿主机互访。

这些现象看起来像是软件出了 Bug，其实背后的网络机制非常清晰：<strong>TUN 模式会在 macOS 内核里创建一张高优先级的虚拟网卡（通常名为 <code>utun</code>），接管全系统的默认路由与 DNS 解析</strong>。而苹果生态极其依赖链路本地组播发现（Bonjour / mDNS）、AWDL 点对点无线直连接口、系统级 <code>.local</code> 域名解析以及容器引擎自带的虚拟网桥。如果代理客户端在开启 TUN 时，没有把本地回环、私有局域网段、组播地址、苹果专属服务域名以及 <code>fake-ip-filter</code> 准确放行，系统发出的局域网广播和本机容器解析就会被强行卷进代理隧道或被返回捏造的 Fake-IP 地址，自然瞬间瘫痪。

在动手调参数前，如果你还没理清 macOS 下不同客户端的底层机制与苹果芯片权限边界，可以先结合[macOS 代理客户端配置总览](/clients/macos/)和[M 系列芯片 MacBook 代理配置指南](/articles/macbook-m-series-proxy-guide/)打好基础。

## 二、五大高频故障点与底层成因定位对照

遇到本地功能失效时，切忌盲目重装客户端或删配置文件。先按下面这张排查表把现象和根因一一对应，再做最小化精准修复：

| 异常表现 | 核心触发机制 | 关键排查配置项 | 优先级修复动作 |
| :--- | :--- | :--- | :--- |
| 隔空投送搜不到或传输失败 | TUN 路由或严格模式干扰 AWDL 与 mDNS 组播 | <code>route-exclude-address</code> 与局域网放行 | 排除局域网私有段与链路本地段，放行 mDNS |
| <code>.local</code> 主机、局域网打印机与 NAS 失联 | Fake-IP 劫持了本该由系统 Bonjour 解析的本地域名 | <code>dns.fake-ip-filter</code> | 将 <code>+.local</code>、<code>+.lan</code>、<code>+.home.arpa</code> 加入过滤列表 |
| 本机 <code>localhost</code> 或开发端口访问超时 | 系统代理遗漏忽略项或回环流量被误劫持 | 系统代理 <code>skip-proxy</code> / <code>bypass</code> | 确认 <code>127.0.0.1</code>、<code>localhost</code>、<code>::1</code> 在排除列表内 |
| Docker Desktop / OrbStack 容器断网或 DNS 报错 | 容器虚拟网卡与代理 <code>utun</code> 发生网段或 DNS 抢夺 | 容器网段放行与 <code>dns.listen</code> 绑定 | 排除容器网段（如 <code>198.18.0.0/15</code> 或 <code>172.17.0.0/16</code> 冲突段） |
| 苹果时钟同步、iCloud 接力或通用剪贴板异常 | NTP 与苹果本地发现域被返回假地址导致协议校验失败 | <code>fake-ip-filter</code> 与直连规则 | 将苹果时间同步与本地服务域全部纳入 Fake-IP 过滤 |

从表中不难发现，绝大多数 macOS TUN 故障都集中在<strong>虚拟网段路由接管过宽</strong>与<strong>Fake-IP 过滤清单缺漏</strong>这两大环节。把这两个阀门调准，既能保留 TUN 对命令行和全局应用的便利性，又能让苹果生态的本地协同丝滑如初。

## 三、AirDrop、Bonjour 与 `.local` 修复：补齐 fake-ip-filter 与路由排除

在 Clash / Mihomo 内核架构下，开启 TUN 模式通常默认伴随 <code>enhanced-mode: fake-ip</code>。关于 Fake-IP 为什么能大幅提速以及它的解析副作用，可以进一步参阅[DNS 泄露与 Fake-IP 机制原理解析](/articles/dns-leak-and-fake-ip-guide/)。在 macOS 上，Fake-IP 最容易误伤的正是依赖多播 DNS（mDNS / Bonjour）的隔空投送、隔空播放（AirPlay）、通用控制、时间机器局域网备份以及局域网共享文件夹。

修复这部分问题的核心是做好两层精细放行：

第一层是在内核配置（例如在 [Clash Verge Rev 配置指南](/clients/clash-verge-rev/) 对应的全局扩展覆写配置里）完善 <code>dns.fake-ip-filter</code> 清单。除了常见的 <code>*.lan</code>、<code>*.local</code>、<code>localhost.ptlogin2.qq.com</code> 之外，macOS 用户务必确保清单中包含 <code>+.local</code>、<code>+.home.arpa</code>、<code>time.*.com</code>、<code>ntp.*.com</code>、<code>+.apple.com</code> 下与系统时间同步及局域网发现相关的关键域名（如 <code>time.apple.com</code>、<code>time-ios.apple.com</code>、<code>*.icloud.com</code> 中的本地连通检测域按需核实）以及公司内网私有后缀。这样一来，当系统查询局域网设备或时间服务器时，代理内核不会捏造 <code>198.18.x.x</code> 段的虚拟假地址，而是直接返回真实局域网地址或交由本地系统 DNS 解析。

第二层是在 <code>tun</code> 配置段与系统路由层面留出清晰白名单。首先确认 TUN 的 <code>auto-route</code> 开启时，<code>strict-route</code>（严格路由）不要随意勾选——在 macOS 上开启严格路由虽然能防部分泄露，但极易阻断局域网回包、隔空投送与本地端口互访；其次在 <code>route-exclude-address</code> 中显式排除常见私有内网段与链路本地组播段，例如 <code>192.168.0.0/16</code>、<code>10.0.0.0/8</code>、<code>172.16.0.0/12</code>、<code>169.254.0.0/16</code>（链路本地地址，Bonjour 与局域网零配置高度依赖该网段）以及 IPv6 链路本地段 <code>fe80::/10</code> 和组播段 <code>ff00::/8</code>。如果此时客户端同时还勾选了系统代理，务必在 <code>bypass</code>（对应 macOS 网络设置里的“忽略这些主机与域的代理设置”）里同步保留 <code>127.0.0.1</code>、<code>localhost</code>、<code>*.local</code>、<code>169.254/16</code> 以及局域网私有网段，防止系统级应用与浏览器误走本地代理端口。

## 四、Apple Silicon 上 localhost、Docker Desktop 与 OrbStack 冲突排查

对于在 M 系列 Mac 上写代码、跑本地微服务或使用容器引擎的开发者，开启 TUN 模式后的另一大重灾区是本地开发回环与容器虚拟网络冲突。典型症状包括：宿主机能正常访问外网，但容器里执行软件包更新直接报域名解析超时；或者 OrbStack 提供的 <code>.orb.local</code> 自动本地域名突然解析到一个陌生的 <code>198.18.x.x</code> 地址，导致浏览器打不开本地容器服务。

要彻底理顺宿主机 TUN 与容器引擎的关系，请重点检查以下四处细节：

1. <strong>第一时间把容器专属本地域加入 <code>fake-ip-filter</code></strong>。使用 OrbStack 的用户，必须在 <code>fake-ip-filter</code> 中加入 <code>+.orb.local</code> 与 <code>+.docker.internal</code>；使用 Docker Desktop 的用户，务必加入 <code>host.docker.internal</code>、<code>gateway.docker.internal</code> 以及 <code>+.local</code>。缺少这一条，代理就会把本应指向本地虚拟机的域名劫持成假地址。
2. <strong>警惕 <code>198.18.0.0/15</code> Fake-IP 网段与 OrbStack / 企业网段撞车</strong>。Clash 内核的 Fake-IP 默认地址池位于 <code>198.18.0.1/16</code>，而 OrbStack 等现代容器工具内部也会使用私有虚拟子网做宿主机与 Linux 虚拟机互联。如果发现两者路由表存在前缀重叠，或者容器内发往宿主机的请求被 <code>utun</code> 抢走，应核查 <code>netstat -rn</code> 中的活跃路由条目，并在 <code>route-exclude-address</code> 中放行容器虚拟网卡对应的私有网段（例如 Docker 常用桥接段与 OrbStack 内部子网）。
3. <strong>理清 Docker / OrbStack 是走显式代理还是透明 TUN</strong>。OrbStack 与新版 Docker Desktop 都支持读取 macOS 系统代理设置自动转发拉取镜像请求。如果你已经开启了代理的 TUN 模式，就<strong>不要在容器守护进程或镜像构建参数里再硬编码宿主机 <code>127.0.0.1</code> 代理</strong>，因为容器内的 <code>127.0.0.1</code> 指向容器自身而非宿主机，极易引发连接被拒绝；反过来，如果你发现常开 TUN 持续干扰本地复杂多容器编排，最稳妥的做法反而是关闭 TUN，只开客户端的系统代理（或开启允许局域网连接供容器按需调用），把虚拟网卡让给容器引擎专用。
4. <strong>验证 DNS 监听与防火墙权限</strong>。确认 macOS 系统防火墙没有拦截代理内核或 OrbStack 守护进程的入站连接；同时检查终端里执行 <code>scutil --dns</code> 时，本地 <code>.local</code> 多播解析器（mDNS）依然保留在正确的 resolver 分区中，未被代理完全抹除。

## 五、局域网共享、随航与多设备协同的日常核验清单

很多 Mac 用户在修复了隔空投送和容器网络之后，依然会在多设备协同办公时遇到“偶尔连得上、切换 Wi-Fi 后又失灵”的波动情况。这是因为 macOS 在唤醒睡眠、切换无线热点或插拔雷雳扩展坞有线网卡时，会重新协商默认出口接口和本地组播路由，如果代理客户端的虚拟网卡服务没有及时感知网卡切换，就会出现旧路由残留。建议在调整完配置后，逐条按以下五项可验证标准做一次完整自检：

1. <strong>核对苹果本地协同三件套</strong>。在保持 TUN 模式运行的前提下，从同一局域网的 iPhone 向 Mac 发起一次隔空投送测试，同时验证通用剪贴板跨设备复制纯文本，以及随航（Sidecar）或通用控制连接 iPad 是否顺畅。如果此时依然搜不到设备，立即核查客户端中是否误开了严格路由，或者在规则顶部遗漏了对私有网段与本地链路段的直连放行。
2. <strong>核对终端命令行路由去向</strong>。在终端分别对局域网路由器地址、本地容器网段地址以及外部公网目标执行 <code>route -n get</code> 命令，观察输出中的 <code>interface</code> 字段。预期结果是局域网网关与本地开发地址必须稳定走物理无线网卡 <code>en0</code> 或有线网卡，而不是走代理接管的虚拟接口 <code>utun</code>；只有外部普通公网流量才应该进入代理虚拟接口。
3. <strong>核对 <code>.local</code> 与内网域名解析真实性</strong>。在终端用 <code>dscacheutil -q host -a name</code> 或 <code>ping</code> 检查局域网内另一台支持 Bonjour 的主机名，确认返回的是真实局域网私有地址（例如常见的 <code>192.168.x.x</code> 或 <code>10.x.x.x</code>），绝不能返回以 <code>198.18</code> 开头的 Fake-IP 虚拟段地址。只要出现假地址，就说明 <code>fake-ip-filter</code> 的语法匹配或覆写顺序尚未生效。
4. <strong>核对系统代理与 TUN 的职责边界</strong>。部分用户习惯在 Clash Verge Rev 里同时勾选“系统代理”和“TUN 模式”。这种双开方式虽然能让部分旧软件读取到显式代理端口，但如果忘记把 <code>localhost</code>、<code>127.0.0.1</code>、<code>*.local</code> 和公司内部域同步写进系统代理的 <code>bypass</code> 忽略列表，浏览器和 Electron 桌面应用仍可能把本地调试请求送往代理端口引发超时。最稳妥的策略是确认 TUN 路由与 DNS 正常后，仅保留 TUN 单层接管，或者将系统代理的忽略清单与内核直连规则严格对齐。
5. <strong>核对 Service Mode 系统服务与休眠唤醒表现</strong>。合盖休眠十分钟后再重新唤醒 Mac，观察状态栏代理内核是否保持在线、局域网共享文件夹（SMB）与本地数据库端口是否无需重启客户端即可继续响应。如果每次唤醒都断联，优先检查客户端是否已正确安装系统级权限服务，以及是否同时装了其他冲突的虚拟专用网客户端在后台争抢默认路由。

## 六、修改前备份与一键无损回退步骤

macOS 的网络服务配置（包括虚拟接口、系统代理开关和自定义 DNS）一旦在反复试错中改乱，容易留下难以察觉的残留项。每当你需要调整 TUN 参数或事后彻底还原时，严格遵循以下四步安全回退流程：

- <strong>第一步：在代理客户端内规范关闭 TUN 与系统代理</strong>。不要直接在活动监视器里强制结束内核进程，必须先在客户端界面手动把 TUN 模式与系统代理开关依次拨回关闭状态，等待两三秒让服务模式（Service Mode）自动撤销 <code>utun</code> 路由与系统 DNS 接管，最后再正常退出客户端。
- <strong>第二步：在系统设置中复核物理网卡 DNS 与代理残留</strong>。打开“系统设置”进入当前正在使用的 Wi-Fi 或以太网详情页，点开“代理”确认所有协议开关均已关闭；再点开“DNS”，如果里面残留着类似 <code>127.0.0.1</code> 或 <code>198.18.0.2</code> 的手工条目，全部删除并点击确定，使其恢复为由路由器 DHCP 自动下发的灰色默认 DNS。
- <strong>第三步：终端验证路由表与清理系统 DNS 缓存</strong>。打开终端运行 <code>scutil --proxy</code> 确认各代理字段均为零，再执行 <code>sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder</code> 刷新系统的缓存与 Bonjour 服务。刷新后立刻测试隔空投送发现设备与访问 <code>localhost</code> 本地服务。
- <strong>第四步：重启容器引擎验证内网恢复</strong>。如果此前出现过 OrbStack 或 Docker Desktop 容器断网，在确认宿主机直连与 <code>.local</code> 解析完全正常后，重启一次容器应用，检查容器内解析与宿主机互访是否彻底恢复干净。
