## 一、为什么桌面开了代理，Linux 终端与开发工具依然全部直连超时

在 Linux 桌面发行版（如 Ubuntu、Fedora、Debian、Arch Linux）以及无图形界面的云服务器或 WSL 开发环境中，新手最常遇到的困惑就是：明明已经在图形化代理客户端里打开了“系统代理”，浏览器访问海外技术文档一路畅通，可一旦切回终端运行 <code>curl</code>、<code>git clone</code>、<code>npm install</code> 或 <code>docker pull</code>，却立刻卡死在连接超时或 TLS 握手失败。

根源在于 Linux 的网络配置高度去中心化，并不存在一个能让所有进程强制服从的“全局系统代理总线”。桌面环境（GNOME 或 KDE）的系统代理设置通常只写入桌面配置数据库，主要被浏览器和少数基于图形框架的软件读取；而绝大多数命令行工具读取的是当前 Shell 进程里的环境变量（包括大小写敏感的 <code>http_proxy</code>、<code>https_proxy</code>、<code>HTTP_PROXY</code>、<code>HTTPS_PROXY</code>、<code>all_proxy</code> 与 <code>NO_PROXY</code>）；至于 <code>git</code> 通过 SSH 协议拉取代码、<code>sudo</code> 提权执行的系统包管理器，以及由 <code>systemd</code> 后台托管的 Docker 守护进程，则拥有各自完全独立的配置作用域，压根不会继承你在当前终端窗口临时敲下的环境变量。搞清楚每一层工具究竟读哪里，才能配得干净、退得彻底。

## 二、五大开发组件代理机制对照表与边界差异

在动手修改任何配置文件之前，先通过下表理清 Linux 常见开发组件的代理读取机制与核心边界，避免用错配置层级导致配置互相打架：

| 开发组件 | 实际生效的配置来源 | 常见失灵原因 | 推荐隔离与生效策略 |
| :--- | :--- | :--- | :--- |
| Shell / curl / wget | 当前终端环境变量（注意大小写双写）与 <code>no_proxy</code> | 只配了大写或只配了小写；漏配本地回环地址 | 使用临时开关函数按需启停，绝不硬编码全局常驻 |
| Git（HTTPS 与 SSH） | <code>~/.gitconfig</code> 与 <code>~/.ssh/config</code> | 给 SSH 仓库配了 HTTP 代理，导致 22 端口完全无视 | 按域名局部生效，SSH 走 <code>ProxyCommand</code> 或 443 端口 |
| npm / pnpm / yarn / pip | 各自工具配置文件或环境变量 | 混用旧代理缓存、内部私有源被强行送往海外代理 | 优先配合 <code>no_proxy</code> 放行私有源，或仅在需要时临时开启 |
| Docker 守护进程（拉取镜像） | <code>systemd</code> 服务覆写配置（drop-in） | 只在终端设置了环境变量，<code>dockerd</code> 守护进程完全读不到 | 在 <code>/etc/systemd/system/docker.service.d/</code> 独立配置并重载 |
| Docker 容器构建与运行 | <code>~/.docker/config.json</code> 或构建参数 <code>--build-arg</code> | 在容器内填了 <code>127.0.0.1</code>，实际指向容器自身而非宿主机 | 通过宿主机网桥地址或按需参数传入，构建结束不留痕 |

此外，在日常开发里还有两类容易被忽略的特殊子系统：一类是 <code>apt</code>、<code>dnf</code> 等系统级软件源包管理器，它们既不建议依赖临时 Shell 变量，也不宜和普通用户环境变量混写，更稳妥的做法是在包管理器专属配置目录中按需启用或优先选用稳定的境内开源镜像站；另一类是 Windows 下的 WSL2 子系统或通过 SSH 登录的远程无头构建机，这类环境往往需要额外区分“本地回环端口”与“宿主机虚拟网桥地址”，或者借助反向端口转发把宿主机代理通道安全映射到远程终端，避免直接在公网暴露未鉴权的本地代理端口。

## 三、Linux 开发环境代理配置最容易踩的五个深坑

开发机一旦因为代理配置混乱导致本地调试瘫痪，排查成本往往远高于上网本身。以下五类错误在日常运维中出现频率最高：

1. <strong>把代理环境变量写死在全局启动文件中</strong>：把代理变量直接写进 <code>/etc/environment</code> 或 <code>~/.bashrc</code> 顶部，看似省事，但只要你某天关闭了代理客户端，或者换了监听端口，所有终端命令、本地接口测试脚本、数据库连接探测都会因为尝试连接失效的本地代理端口而集体报错“拒绝连接”。
2. <strong><code>NO_PROXY</code> 排除列表残缺导致本地服务回环失败</strong>：一旦开启了终端环境变量，若未同步设置完整的 <code>no_proxy</code> 与 <code>NO_PROXY</code>（至少应包含 <code>localhost</code>、<code>127.0.0.1</code>、<code>::1</code>、常用私有内网段以及 Docker 默认网桥段 <code>172.17.0.0/16</code>），本机微服务互调、访问本地数据库控制台或调用本地推理接口时，流量会被误发给代理客户端，进而引发 502 错误或直接超时。
3. <strong>Git SSH 通道与 HTTPS 通道混为一谈</strong>：Git 拉取代码有两条独立通路。使用 HTTPS 方式克隆仓库时，Git 读取自身配置文件或环境变量；而使用 SSH 方式（例如 <code>git@</code> 开头的仓库地址）时，底层走的是 OpenSSH 客户端，完全不看 HTTP 代理环境变量。若未在 <code>~/.ssh/config</code> 里针对特定托管域名配置基于 <code>nc</code> 或 <code>connect</code> 的 SOCKS5 <code>ProxyCommand</code>，就会出现网页和 HTTPS 都能拉、唯独 SSH 永远卡死的现象。
4. <strong>混淆“宿主机拉镜像”与“容器内部联网”的边界</strong>：执行 <code>docker pull</code> 实际由后台常驻的 <code>dockerd</code> 进程发起，必须通过 <code>systemd</code> 覆写文件注入代理；而在 <code>docker build</code> 或容器内部执行命令时，容器拥有独立的网络命名空间，在容器里填写 <code>127.0.0.1</code> 只会指向容器自己，永远连不上宿主机监听在回环地址上的代理端口。此外，若把代理地址硬编码进最终镜像层，还会给生产环境带来隐患。
5. <strong><code>sudo</code> 环境变量清洗与 TUN 双重代理冲突</strong>：默认安全策略下，执行 <code>sudo apt update</code> 会清空当前用户的代理环境变量，需要按需使用 <code>sudo -E</code> 或在包管理器独立目录配置；另一方面，如果你已经为整台 Linux 主机开启了代理客户端的 TUN 虚拟网卡模式，就不要再同时在终端和守护进程里叠加显式代理环境变量，否则数据包容易在代理协议头与虚拟网卡之间发生冲突或重复转发。

## 四、五步分组件配置与按需验证流程：含预期结果与停止条件

建议按以下五步由浅入深搭建可控的 Linux 开发代理环境，每一步均有清晰的预期结果与停止条件：

1. <strong>第一步：确认本地代理监听地址与端口状态</strong>。启动代理客户端后，在终端执行 <code>ss -tlnp</code> 查看客户端实际监听的混合端口或 SOCKS5 端口（例如常见的 <code>127.0.0.1:7897</code> 或 <code>7890</code>）。预期结果是终端输出中能清晰看到对应监听端口处于 <code>LISTEN</code> 状态。停止条件：若看不到监听端口，先排查客户端内核是否正常启动，不要继续修改开发工具配置。
2. <strong>第二步：在 Shell 中封装可随时启停的环境变量函数</strong>。编辑 <code>~/.bashrc</code> 或 <code>~/.zshrc</code>，不要直接导出代理变量，而是封装 <code>proxy_on</code> 与 <code>proxy_off</code> 两个轻量函数：<code>proxy_on</code> 同时导出大小写六组代理变量（指向本地混合代理端口）以及完整的 <code>no_proxy</code> / <code>NO_PROXY</code> 排除列表；<code>proxy_off</code> 则负责用 <code>unset</code> 彻底清除上述全部变量。重载配置后执行 <code>proxy_on</code>，再测试对本地服务与常见海外代码托管域名的连通性。预期结果是本地回环服务继续秒回，海外域名顺利完成握手。停止条件：若仅需终端命令行临时联网，到此步即可收尾，不必改动 Git 或 Docker。
3. <strong>第三步：按域名精准配置 Git 代理而不污染内网仓库</strong>。如果你同时需要访问海外公共代码托管平台与公司内网自建 Git 服务，切勿直接给全局所有域名套用无差别代理。对于 HTTPS 仓库，在 <code>~/.gitconfig</code> 中使用带域名前缀的局部代理段落，仅针对特定海外代码主机启用代理；对于 SSH 仓库，在 <code>~/.ssh/config</code> 中仅针对目标海外托管主机块配置 <code>ProxyCommand</code> 经由本地 SOCKS5 端口转发，同时保留内网 Git 主机纯直连。预期结果是海外仓库与内网私有仓库的拉取和推送互不干扰。
4. <strong>第四步：按需处理 npm、pnpm 与 pip 的代理与校验边界</strong>。现代前端包管理器与 Python 的 <code>pip</code> 在执行 <code>proxy_on</code> 后大多能直接继承终端环境变量，无需额外写死永久配置文件；如确需为 <code>npm</code> 单独指定代理，务必在完成后验证本地私有包仓库是否仍在免代理白名单内，且不要为了图省事把 TLS 证书校验开关设为关闭。预期结果是依赖索引与压缩包正常下载，且不报自签名证书或连接拒绝错误。
5. <strong>第五步：为 Docker 守护进程配置独立 <code>systemd</code> 覆写文件</strong>。创建 <code>/etc/systemd/system/docker.service.d/proxy.conf</code>，在 <code>[Service]</code> 段内以 <code>Environment=</code> 形式声明代理与 <code>NO_PROXY</code>（务必排除 <code>localhost</code>、<code>127.0.0.1</code> 与内网镜像仓库域名），随后依次执行 <code>sudo systemctl daemon-reload</code> 与 <code>sudo systemctl restart docker</code>，再运行 <code>systemctl show --property=Environment docker</code> 核验配置已加载。预期结果是守护进程环境清晰显示目标代理参数，拉取公共基础镜像与推送内网私有镜像均正常工作。停止条件：若拉取镜像已成功且无容器网络异常，停止扩展其他多余配置。

## 五、环境变量与守护进程配置的安全回退步骤

当你需要关闭代理、切换回纯内网开发，或者发现终端与 Docker 出现“连接被拒绝”、“代理认证失败”等残留故障时，严格按以下四步执行彻底回退：

- <strong>第一步：清空当前终端及子进程环境变量</strong>。执行事先准备好的 <code>proxy_off</code>，或手动运行 <code>unset http_proxy https_proxy all_proxy HTTP_PROXY HTTPS_PROXY ALL_PROXY no_proxy NO_PROXY</code>，随后执行 <code>env | grep -i proxy</code> 确认输出完全为空。如果曾修改过 <code>/etc/environment</code>，务必同步删除对应行并重新开启终端会话。
- <strong>第二步：还原 Git 与包管理器的持久化残留</strong>。运行 <code>git config --global --list | grep -i proxy</code> 检查是否存在遗留条目，逐项使用 <code>git config --global --unset</code> 清理，并注释掉 <code>~/.ssh/config</code> 中的 <code>ProxyCommand</code> 行；对于前端工具，执行 <code>npm config delete proxy</code> 与 <code>npm config delete https-proxy</code>，确认配置列表已恢复干净。
- <strong>第三步：移除 Docker 守护进程覆写并重启服务</strong>。删除 <code>/etc/systemd/system/docker.service.d/proxy.conf</code>，依次执行 <code>sudo systemctl daemon-reload</code> 与 <code>sudo systemctl restart docker</code>，再用 <code>systemctl show --property=Environment docker</code> 确认环境变量已清空；若曾在 <code>~/.docker/config.json</code> 中写入 <code>proxies</code> 字段，一并移除该字段即可避免新建容器继续继承失效代理。
- <strong>第四步：核对路由表与 DNS 状态</strong>。如果此前也尝试过 TUN 模式，正常关闭客户端后执行 <code>ip route</code> 与 <code>resolvectl status</code>，确认默认网关指向物理网卡且 DNS 恢复为系统默认值，整台 Linux 开发机即可安全回到零残留的原生网络状态。
