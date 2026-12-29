## 一、为什么关闭代理软件后浏览器全部打不开网页

几乎每一位桌面端用户都经历过这种突发窘境：明明已经把代理软件关掉了，微信、QQ 甚至网络游戏都还连着网，唯独打开 Chrome、Edge、Safari 或 Firefox 时，所有国内国外网站一律报错 <code>ERR_PROXY_CONNECTION_FAILED</code>、<code>ERR_CONNECTION_REFUSED</code> 或提示“无法连接到代理服务器”。不少人第一反应是以为宽带欠费、路由器死机，甚至急着重装浏览器或重装操作系统，其实绝大多数时候你的网络完全正常，真正卡住脖子的只是<strong>系统代理残留</strong>。

这背后的原理非常直白。主流桌面客户端在开启“系统代理”时，并不是真的接管了整台电脑的物理网卡，而是向操作系统的全局网络配置里写入了一组本地回环监听地址（例如 <code>127.0.0.1:7890</code>、<code>127.0.0.1:7897</code> 或 <code>127.0.0.1:10808</code>），同时启用“使用代理服务器”或自动配置脚本（PAC）开关。只要浏览器采用默认设置，它发出的每一条网页请求都会先递给这个本地端口，再由代理内核转发。一旦代理软件因为异常崩溃、电脑突然断电、用户直接用任务管理器强杀进程，或者多款代理软件交替开关互相覆盖状态，客户端就来不及把系统里的代理开关改回关闭。结果是本地监听端口早就没人应答了，操作系统却还在死板地把所有浏览器请求往那个空端口里塞，网页自然瞬间全挂。

## 二、常见代理残留的四大藏身位置

清理代理残留之所以有时“关了一处还是打不开”，是因为代理配置并不只存在于操作系统的一个面板里，而是可能同时潜伏在四个层级：

- <strong>第一层：操作系统图形化网络代理开关</strong>。Windows 的 <code>WinINET</code> 代理设置（对应系统设置里的手动代理与 PAC 脚本）以及 macOS 每个网络接口（Wi-Fi、有线以太网、USB 网卡）下独立的网页代理、安全网页代理和 SOCKS 代理勾选框。
- <strong>第二层：浏览器扩展与独立代理策略</strong>。例如 Chrome 或 Edge 里安装了 SwitchyOmega、ZeroOmega 等代理切换插件并处于强制固定情景模式，或者 Firefox 在自身“常规 -> 网络设置”里勾选了“手动代理配置”而非“使用系统代理设置”。这类残留即便把系统代理清得干干净净，浏览器照样打不开网页。
- <strong>第三层：系统底层命令行与终端环境变量</strong>。部分用户在安装客户端或配置开发环境时，曾往 Windows 系统环境变量、<code>WinHTTP</code> 代理，或 macOS 的 shell 启动脚本（如 <code>~/.zshrc</code>、<code>~/.bash_profile</code>）以及 <code>git</code> 全局配置里写入了静态的 <code>HTTP_PROXY</code>、<code>HTTPS_PROXY</code>、<code>ALL_PROXY</code>。这会导致浏览器恢复正常，但 <code>curl</code>、<code>npm</code>、<code>pip</code>、<code>git</code> 等命令行工具依然持续报连接被拒。
- <strong>第四层：异常退出遗留的静态 DNS 与 PAC 缓存</strong>。少数情况下客户端同时改写了网卡 DNS 为本地回环地址，或浏览器仍缓存着已失效的本地 PAC 脚本路径，需要顺手一并清理才能彻底干净。

## 三、Windows 平台分步清理与验证流程

在 Windows 10 与 Windows 11 上，按以下五步从浅入深操作，无需借助任何来历不明的一键修复工具，更不要随意下载第三方清理脚本：

1. <strong>第一步：清理系统“设置”中的手动代理与 PAC 脚本</strong>。按下 <code>Win + I</code> 打开系统设置，依次进入“网络和 Internet -> 代理”。在“自动代理设置”区域，关闭“使用设置脚本”并清空脚本地址；在“手动代理设置”区域，点击“编辑”，将“使用代理服务器”开关切换为关闭，点击保存。预期结果是界面显示“代理服务器：关闭”。停止条件：此时刷新浏览器访问任意常规国内页面，若立刻打开则清理完成，无需执行后续步骤。
2. <strong>第二步：核验注册表 Internet Settings 键值是否被锁定</strong>。如果上述图形化开关关闭后几秒又自动弹回开启，说明后台仍有残留代理进程在周期性写回状态，或存在旧版软件残留项。先打开任务管理器确认所有代理客户端主程序与内核进程（如 <code>mihomo</code>、<code>clash</code>、<code>xray</code>、<code>sing-box</code>、<code>v2ray</code>）均已完全退出；再按 <code>Win + R</code> 输入 <code>inetcpl.cpl</code> 打开“Internet 属性 -> 连接 -> 局域网设置”，确认“使用自动配置脚本”与“为 LAN 使用代理服务器”均未勾选。预期结果是开关保持取消勾选不再回弹。停止条件：浏览器恢复正常联网，停止排查。
3. <strong>第三步：排查 WinHTTP 与用户环境变量</strong>。如果浏览器已恢复，但系统商店、更新服务或命令行工具仍报代理连接失败，以管理员身份打开终端运行 <code>netsh winhttp show proxy</code>。若输出不是“直接访问（没有代理服务器）”，执行 <code>netsh winhttp reset proxy</code> 重置。接着在系统搜索栏输入“编辑系统环境变量”，检查用户变量与系统变量中是否存在指向本地死端口的 <code>http_proxy</code>、<code>https_proxy</code>、<code>all_proxy</code>，如有且不再需要则先记下原值再删除。预期结果是新开终端窗口访问网络不再报错。
4. <strong>第四步：核查浏览器独立插件与内部设置</strong>。打开 Chrome 或 Edge 的扩展管理页，如果装有代理切换插件，将其切换为“直接连接”或“系统代理”；在 Firefox 设置中搜索“代理”，确认选中“使用系统代理设置”或“不使用代理”。预期结果是不同浏览器表现一致，不再出现“Edge 能开但 Chrome 打不开”的分裂现象。
5. <strong>第五步：清理本地回环 DNS 残留</strong>。若网页提示的不是代理失败而是 <code>DNS_PROBE_FINISHED_NXDOMAIN</code>，检查当前物理网卡 IPv4 属性中的 DNS 设置，将残留的 <code>127.0.0.1</code> 或虚拟网关地址改回“自动获得 DNS 服务器地址”，并在终端执行 <code>ipconfig /flushdns</code>。

## 四、macOS 平台分步清理与验证流程

macOS 的网络代理是<strong>按每个网络服务接口独立保存</strong>的，这是很多人清理完 Wi-Fi 后一插网线又断网的核心原因：

1. <strong>第一步：按网络接口逐一关闭图形化代理开关</strong>。打开“系统设置 -> 网络”，依次点进你常用的每一个活跃接口（如 Wi-Fi、USB 以太网、雷雳网桥），点击“详细信息 -> 代理”。逐项核对并关闭“自动代理配置”、“网页代理（HTTP）”、“安全网页代理（HTTPS）”以及“SOCKS 代理”，点击“好”保存。预期结果是该接口代理概要显示为关闭。停止条件：在 Safari 或 Chrome 中刷新普通网页立刻加载成功，结束排查。
2. <strong>第二步：使用系统原生命令批量复核并清理</strong>。如果图形界面状态同步延迟，可打开“终端”使用 macOS 自带的 <code>networksetup</code> 命令核查当前网络服务列表与代理状态（例如先列出服务名，再查看对应服务的 webproxy、securewebproxy 与 socksfirewallproxy 状态），将仍处于 Enabled 的条目置为 off。预期结果是所有活跃接口的代理字段均显示 <code>Enabled: No</code>。
3. <strong>第三步：检查 Shell 配置文件与 Git 代理残留</strong>。如果浏览器已通但终端里的 <code>brew</code>、<code>git</code>、<code>npm</code> 依旧报端口连接拒绝，在终端执行 <code>env | grep -i proxy</code> 与 <code>git config --global --list | grep -i proxy</code>。若看到指向本地已关闭端口的配置，先备份对应配置文件，再注释掉 <code>~/.zshrc</code> 中的静态导出语句，或使用 <code>git config --global --unset http.proxy</code> 与 <code>https.proxy</code> 解除绑定。预期结果是重开终端后命令行联网恢复正常。

## 五、安全回退与防残留操作习惯

在清理环境变量或 Git 配置之前，建议先将原有参数复制到本地临时笔记中做一次记录，万一其中包含公司内网必须依赖的企业代理网关地址，你可以随时按原样回填，避免误伤办公环境。

要让“关软件就断网”彻底成为过去，平时只需养成三个简单习惯：第一，<strong>始终通过客户端菜单正常点击“退出”</strong>，避免在任务管理器或活动监视器里强杀进程，也不要直接强制关机打断软件的清理回调；第二，<strong>桌面端只保留一款主力代理客户端处于自启状态</strong>，避免两款软件同时写入和争抢系统代理端口；第三，<strong>终端开发工具优先用按需临时命令开启代理，而非写死在全局永久环境变量中</strong>。守住这三条，即使以后偶发软件闪退，你也能照着上面的步骤在三十秒内从容清零恢复。
