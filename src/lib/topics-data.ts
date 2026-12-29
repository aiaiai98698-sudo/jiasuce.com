import type { SectionBlock } from '../components/article/TopicPage.astro';
import type { FaqItem } from './seo/schema';

export interface TopicDefinition {
  title: string;
  h1: string;
  description: string;
  lead: string;
  tier?: string;
  badgeText?: string;
  summaryBox: string;
  breadcrumbs: { name: string; href: string }[];
  sections: SectionBlock[];
  faqs: FaqItem[];
  relatedTool?: { label: string; href: string; desc: string };
  nextStep?: { label: string; href: string };
}

export const TOPIC_PAGES: Record<string, TopicDefinition> = {
  'devices-index': {
    title: '设备选择总览 - 手机、电脑、平板与多设备方案 - 加速测',
    h1: '按你的设备，快速找到合适的机场与客户端方向',
    description: '覆盖 Android、iOS、Windows、macOS、Linux 与路由器的设备选择总览，帮你先核对设备数量、客户端兼容性与流量预算。',
    lead: '不同操作系统的后台保活、系统代理与虚拟网卡接管能力差异明显。先从你的主力设备切入，再结合同时在线需求核对套餐规则。',
    tier: 'T',
    badgeText: '设备总览',
    summaryBox: '个人单机先选系统与对应活跃维护客户端；双端或多设备用户务必区分设备绑定数与同时在线 IP 数，并核对最新结算页条款。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '设备总览', href: '/devices/' }],
    sections: [
      {
        id: 'mobile-vs-desktop',
        heading: '移动设备与桌面设备的本质差异',
        paragraphs: [
          '手机和平板长期在蜂窝数据与无线网络间切换，且受限于厂商省电杀后台机制，因此更看重客户端低功耗保活与网络切换重连能力；电脑端则更依赖精细的规则分流、终端工具代理兼容以及稳定的虚拟网卡回退机制。',
          '如果你同时使用手机与电脑，建议先进入多设备完整指南或设备匹配器，确认目标套餐是否明确允许跨网络并发，而不是只看宣传卡片上的单价。',
        ],
      },
      {
        id: 'os-matrix',
        heading: '常见平台客户端搭配参考',
        paragraphs: [
          '以下仅列举当前社区活跃度较高或本库已建档的候选客户端，具体版本兼容性仍须前往兼容性工具逐项核对，不构成对所有套餐协议的保证：',
        ],
        bullets: [
          'Windows：Clash Verge Rev、FlClash、v2rayN、Hiddify、Karing',
          'macOS：Clash Verge Rev、FlClash、Stash、Surge、Loon、Karing',
          'Android：FlClash、Clash Mi、v2rayNG、Hiddify、Karing、Clash Meta for Android',
          'iOS：Shadowrocket、Stash、Loon、Surge、Karing、Hiddify',
          'Linux 与路由器：mihomo、sing-box、dae、OpenClash、PassWall2、Nikki、HomeProxy',
        ],
      },
    ],
    faqs: [
      {
        question: '手机和电脑一定要用同一款客户端软件吗？',
        answer: '不需要完全同名，但建议尽量选择同一系列内核（如桌面与安卓同用 Mihomo 或 sing-box），这样配置语法与分流规则更容易保持一致、排错也更高效。',
      },
    ],
    relatedTool: { label: '进入设备匹配器', href: '/tools/device-match/', desc: '按设备与预算筛选候选' },
    nextStep: { label: '阅读多设备 S++ 完整指南', href: '/devices/multiple/' },
  },

  'devices-mobile': {
    title: '手机机场怎么选？Android 与 iOS 移动设备选购指南 - 加速测',
    h1: '手机机场怎么选？Android 与 iOS 选购与省电配置',
    description: '针对安卓与苹果手机用户，拆解后台保活、移动网络切换、规则分流省流量、商店客户端成本与常见连接故障排查。',
    lead: '手机端用起来是否省心，往往一半取决于机场规则与协议，另一半取决于客户端是否适配手机系统的后台调度和流量切换。',
    tier: 'S+',
    badgeText: '设备专题 · 手机',
    summaryBox: '手机用户优先开启“规则模式”而非全局模式，安卓注意电池白名单，iOS 注意商店购买成本与网络扩展内存限制，并提前核对是否与电脑共享并发名额。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '设备总览', href: '/devices/' }, { name: '手机机场', href: '/devices/mobile/' }],
    sections: [
      {
        id: 'android-tips',
        heading: 'Android 手机用户重点关注的三件事',
        paragraphs: [
          '安卓生态最大的变数来自各品牌定制系统的激进省电策略。很多用户反映「刚切出来回复消息，过五分钟再开网页就断流了」，根本原因不是机场节点掉了，而是后台核心进程被系统回收。安装完客户端后，请第一时间将其设为「无限制后台运行」、关闭电池优化，并允许自启动。',
          '其次是安装包架构核对。现代主流安卓机大多采用 ARM64（arm64-v8a）架构，下载通用包会明显增大体积，而选错架构则可能直接提示无法安装。最后，切记只从官方代码仓库或可信应用商店获取安装文件，绝不安装网盘流传的未知修改包。',
        ],
        bullets: [
          '常用活跃候选：FlClash、Clash Mi、v2rayNG、Hiddify、Karing。',
          '网络切换建议：进出电梯、切换地铁基站或从 Wi-Fi 切到 5G 后若无响应，可先开关一次飞行模式或重新启动代理服务重建会话。',
          '流量防偷跑：确认系统更新、应用商店自动下载与国内视频应用走直连规则。',
        ],
      },
      {
        id: 'ios-tips',
        heading: 'iOS / iPadOS 用户的边界与准备',
        paragraphs: [
          '苹果移动端的网络扩展框架规范度很高，待机功耗控制优秀，但几乎所有主流代理应用均涉及区域应用商店获取以及部分软件的一次性买断费用。规划预算时，请把「客户端一次性购买成本」与「机场周期订阅费用」分开记账。',
          'iOS 系统对 VPN/代理网络扩展进程有严格的后台内存上限。若导入过于庞大的第三方分流规则集或同时开启高频调试日志，可能导致扩展进程被系统静默重启。建议日常优先保持机场提供的精简标准规则，不要盲目叠加多层外部规则。',
        ],
      },
      {
        id: 'mobile-plan-check',
        heading: '手机套餐规格与设备限制核对',
        paragraphs: [
          '如果你只有一台手机轻度浏览网页与即时通讯，通常每月 30–60GB 额度已经足够；若经常在通勤路上看高清视频或刷海外图文视频流，建议直接按 100–200GB 以上或配合不限时包评估。',
          '此外，手机使用移动数据时拥有独立于家庭宽带的公网 IP，若家里电脑同时在线，请确认目标套餐的设备与在线 IP 规则不会把双端误判为异常共享。',
        ],
      },
    ],
    faqs: [
      {
        question: '手机开着代理为什么特别费电？',
        answer: '常见原因包括全局模式下所有国内应用与后台推送都经过代理隧道加密转发、高频开启测速延迟检测或节点频繁掉线重连。切换为规则模式并关闭不必要的后台自动测速可明显改善耗电。',
      },
      {
        question: '苹果手机和安卓手机能用同一个机场账号吗？',
        answer: '通常可以，只要套餐允许的设备数量和同时在线 IP 上限足够，并分别为两台设备导入对应客户端兼容的订阅格式即可。',
      },
    ],
    relatedTool: { label: '查询移动客户端兼容性', href: '/tools/compatibility/', desc: '筛选 Android / iOS 软件' },
    nextStep: { label: '查看电脑机场专题', href: '/devices/desktop/' },
  },

  'devices-desktop': {
    title: '电脑机场怎么选？Windows、macOS 与 Linux 桌面端指南 - 加速测',
    h1: '电脑机场怎么选？Windows、macOS 与 Linux 桌面端配置指南',
    description: '围绕 Windows、Mac 与 Linux 桌面用户，拆解系统代理与 TUN 模式取舍、防火墙与代理残留排错、多开开发工具兼容及多设备并发核对。',
    lead: '电脑端承担着办公、代码同步、视频会议与大文件下载等重负载任务，选对客户端接管模式与分流策略比单纯比拼节点数量更重要。',
    tier: 'S+',
    badgeText: '设备专题 · 电脑',
    summaryBox: '日常浏览器与常规办公优先使用“系统代理模式”以便随时安全回退；终端工具或特殊桌面软件确有需要时再启用“TUN 虚拟网卡模式”，避免与杀软或其他代理冲突。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '设备总览', href: '/devices/' }, { name: '电脑机场', href: '/devices/desktop/' }],
    sections: [
      {
        id: 'proxy-vs-tun',
        heading: '系统代理模式 vs TUN 虚拟网卡模式',
        paragraphs: [
          '系统代理通过修改操作系统的 HTTP/SOCKS 代理地址，让遵循系统设置的浏览器与主流办公软件把流量交由客户端处理。它的优点是轻量、权限要求低、关闭后容易干净恢复，不会轻易扰乱局域网打印机或本地开发服务。',
          'TUN 模式则会创建一块虚拟网卡接管几乎所有底层 TCP/UDP 流量，适合命令行终端、桌面应用或部分不识别系统代理的客户端。但它需要更高的系统权限（如管理员/辅助服务授权），且更容易与企业 VPN、安全软件防火墙或其他旧版虚拟网卡发生路由表冲突。',
        ],
      },
      {
        id: 'win-mac-linux',
        heading: 'Windows、macOS 与 Linux 常见问题差异',
        paragraphs: [
          '在 Windows 上，非正常关机或直接强制结束代理进程有时会残留系统代理设置，表现为软件没开时所有网页均报“代理服务器拒绝连接”，只需在系统网络设置中重新关闭手动代理开关即可恢复。',
          '在 macOS 上，注意严格区分 Apple Silicon（ARM64）与 Intel（x64）安装包；系统大版本更新后若 TUN 无法启动，通常需要重新授予辅助服务或网络扩展权限。Linux 桌面用户则多采用命令行或轻量 GUI（如 Clash Verge Rev、FlClash、v2rayN、mihomo、sing-box），并结合环境变量处理终端代理。',
        ],
      },
      {
        id: 'desktop-traffic',
        heading: '电脑端防偷跑流量清单',
        paragraphs: [
          '桌面端一次系统大版本更新、游戏平台补丁或网盘全量同步动辄几十 GB。请务必确认分流规则将操作系统更新域名、常见国内网盘与软件下载源置于直连分组，并定期查看客户端的实时流量连接面板，及时发现异常高流量进程。',
        ],
      },
    ],
    faqs: [
      {
        question: '电脑退出客户端后网页全部打不开怎么办？',
        answer: '这通常是系统代理开关未自动还原导致的残留。在 Windows 的“设置 → 网络和 Internet → 代理”或 macOS 的“系统设置 → 网络 → 代理”中关闭手动 HTTP/SOCKS 代理即可立刻恢复直连。',
      },
      {
        question: 'Clash Verge Rev 和 v2rayN 在电脑上怎么选？',
        answer: '两者都活跃维护。Clash Verge Rev 基于 Mihomo 内核，YAML 规则与分流体验直观；v2rayN 支持 Xray、sing-box 与 Mihomo 多核心切换，适合有多种订阅格式或需要灵活调试的用户。',
      },
    ],
    relatedTool: { label: '打开 Clash 教程', href: '/guides/clash/', desc: '配置系统代理与 TUN' },
    nextStep: { label: '前往多设备完整指南', href: '/devices/multiple/' },
  },

  'recommend': {
    title: '机场推荐 2026｜按设备、周期与规则透明筛选 - 加速测',
    h1: '机场推荐：先按设备与付款规则筛，再看品牌档案',
    description: '加速测机场推荐中心不售卖虚假排名榜单，而是提供基于 79 家授权品牌库的客观筛选维度、设备限制提示与月付资格核对。',
    lead: '真正适合你的机场不是别人榜单里的第一名，而是匹配你的设备数量、同时在线场景、真实首付预算和流量习惯的方案。',
    tier: 'S+',
    badgeText: '品牌与选择 · 核心',
    summaryBox: '本站客观推荐与排序逻辑完全独立于商业推广展示。下单前务必核对四件事：设备/IP 限制、是否支持真实月付试错、流量倍率与刷新规则、以及最新结算页在售状态。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '机场推荐', href: '/recommend/' }],
    sections: [
      {
        id: 'ranking-disclaimer',
        heading: '为什么我们不放“综合第一名排行榜”？',
        paragraphs: [
          '在未取得持续、同条件、自有或明确授权的晚高峰测速样本前，任何把几十家机场强行排成「第一名、第二名、第三名」的榜单，都容易把商业佣金或主观印象包装成客观排名。',
          '加速测的做法是把「筛选资格」与「排序规则」完全透明化：你可以先通过下方的规则入口或设备匹配器输入硬条件，过滤掉明确不支持你的设备数、预算或付款周期的套餐，再进入横向对比页核对各项证据与未知项。',
        ],
      },
      {
        id: 'four-routes',
        heading: '按四类核心需求快速分流',
        paragraphs: [
          '不同用户的首要痛点完全不同，建议按你当前最敏感的约束选择下一步：',
        ],
        bullets: [
          '首次购买怕踩坑：优先筛选明确提供“真实月付”的入门档位，控制单次首付支出，详见 /prices/monthly/ 与 /scenarios/beginner/。',
          '手机电脑多端共用：优先看明确注明设备台数或核验过条款的套餐，严防把“未注明”误当成“不限设备”，详见 /devices/multiple/。',
          '低频备用防失联：优先评估“按量不限时流量包”，避免按月清零造成闲置浪费，详见 /prices/traffic-packs/ 与 /backup/。',
          '注重线路透明度：核对品牌资料中的线路声明与倍率规则，区分 IEPL/IPLC 宣传与实测证据，详见 /dedicated/ 与 /compare/。',
        ],
      },
    ],
    faqs: [
      {
        question: '页面上的光速云商业展示会影响推荐筛选结果吗？',
        answer: '不会。光速云仅为当前明确指定的独立商业展示品牌，展示位置与规则匹配、价格排序、研究统计完全物理隔离。关闭商业推广后全部客观结果保持一致。',
      },
      {
        question: '资料库里标记“已核实通过”是不是代表测速很快？',
        answer: '不是。“已核实通过”仅指该条数据库记录经过项目方确认可用于资料导入与展示，不代表当前可购、长期稳定或测速表现优秀。本站未完成的实测一律标注为“未实测”。',
      },
    ],
    relatedTool: { label: '打开设备智能匹配器', href: '/tools/device-match/', desc: '按硬条件筛出匹配套餐' },
    nextStep: { label: '进入品牌横向对比', href: '/compare/' },
  },

  'reviews': {
    title: '机场评测 - 品牌档案核验与证据分级体系 - 加速测',
    h1: '机场评测：区分商家声明、项目资料与实测证据',
    description: '了解加速测如何对机场品牌进行规则核对、冲突冻结与证据分级，杜绝虚构测速截图和空洞软文。',
    lead: '一篇负责任的机场评测，首先应该告诉你哪些信息已经核实、哪些只是商家声明、哪些存在字段冲突、以及哪些项目尚未实测。',
    tier: 'S+',
    badgeText: '品牌与选择 · 评测',
    summaryBox: '截至当前版本，加速测已完成 79 家品牌的结构化档案导入、560 个去重套餐 ID 复算与冲突项隔离；晚高峰网络性能实测因尚无授权环境，严格标注为 BLOCKED / 未实测。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '机场评测', href: '/reviews/' }],
    sections: [
      {
        id: 'evidence-levels',
        heading: '六类证据来源分级标准',
        paragraphs: [
          '为了防止把不同可靠程度的信息混为一谈，我们在每份品牌档案与研究结论中严格区分以下六类来源：',
        ],
        bullets: [
          '官方公开声明：品牌官网、公开条款与结算页标注的原文。',
          '项目方提供资料：经项目方核实通过并授权导入的结构化数据库记录（本版基线为 2026-12-27）。',
          '第三方观察：公开社区或外部资料线索，仅作待核验参考。',
          '本站实测：必须在自有或授权环境中留存完整原始记录与复算脚本（当前状态：未执行）。',
          '公式推算：例如折算月均 = 周期总额 ÷ 月数、计费流量 = 实际传输 × 倍率。',
          '编辑结论：结合多维事实给出的风险提示与核对建议，不替代个人判断。',
        ],
      },
      {
        id: 'brand-coverage',
        heading: '为什么不把 79 家品牌自动生成 79 篇评测？',
        paragraphs: [
          '批量套用模板把数据库字段改写成 79 篇相似度极高的“伪评测”，不仅对读者没有增量价值，还容易把未经核实的字段放大成误导性结论。只有当某个品牌具备足够独立信息、可核对规则和持续维护责任时，本站才建立独立详页。',
          '目前全量 79 家授权品牌已在「机场导航（/airports/）」完成实体登记、套餐计数与去向说明，其中光速云已上线完整品牌档案页（/brands/guangsuyun/）。',
        ],
      },
    ],
    faqs: [
      {
        question: '评测中出现“冲突冻结”是什么意思？',
        answer: '当同一个套餐在卡片和详情中出现了不一致的价格或流量（如环球梯 JC-030-P11 同时出现 650GB 与 1000GB），系统会冻结该字段并排除出性价比排序，直到有新证据确认真实数值。',
      },
    ],
    relatedTool: { label: '查看评测方法论', href: '/methodology/', desc: '了解完整核验标准' },
    nextStep: { label: '浏览 79 家机场导航', href: '/airports/' },
  },

  'stable': {
    title: '稳定机场怎么判断？晚高峰、SLA边界与容灾策略 - 加速测',
    h1: '稳定机场：用可核验条件替代“永不掉线”宣传',
    description: '教你从多线冗余、故障恢复、晚高峰延迟波动与主备双机场策略四个维度理性评估所谓“稳定机场”。',
    lead: '没有任何代理服务能够承诺百分之百永不波动。真正决定长期使用体验的，不是广告语里的“稳如磐石”，而是遇到波动时的恢复速度与你的备用方案。',
    tier: 'S',
    badgeText: '品牌与选择 · 稳定性',
    summaryBox: '判断稳定性的正确姿势：观察不同时段（尤其晚高峰）的丢包与抖动而非单次下载峰值，避免一次锁定过高年付金额，并为关键工作场景准备独立备用包。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '稳定机场', href: '/stable/' }],
    sections: [
      {
        id: 'define-stability',
        heading: '把“稳定”拆解成四个可观察指标',
        paragraphs: [
          '第一是有效执行成功率，即多次连接尝试中成功响应的比例，计算公式为“成功数 ÷（成功数 + 失败数）”，失败必须计入分母，未测试样本不计入。',
          '第二是晚高峰（通常 20:00–23:30）与日常低峰期的延迟抖动和丢包率差异。第三是节点维护或域名更换时的公告透明度与处理响应时间。第四是账期与售后规则的可预期性。',
        ],
      },
      {
        id: 'backup-mindset',
        heading: '理性消费者都会准备“轻量化容灾”',
        paragraphs: [
          '哪怕某个服务商在过去一年表现优异，也很难完全免疫上游机房割接、跨境海缆故障或突发政策波动。与其把所有预算压在一家“号称最稳的昂贵大包”上，不如采用“主力月付/季付 + 独立按量不限时备用包”的组合，用极低成本把单点故障风险降到最低。',
        ],
      },
    ],
    faqs: [
      {
        question: '为什么不直接给出“最稳定机场前五名”？',
        answer: '因为本站目前未取得覆盖多地区、多运营商、连续多周期的授权晚高峰实测样本，在缺乏硬证据的情况下发布稳定性排名属于不负责任的臆测。',
      },
    ],
    relatedTool: { label: '打开测速结果解读工具', href: '/tools/speed-analysis/', desc: '分析延迟、抖动与丢包' },
    nextStep: { label: '查看备用机场策略', href: '/backup/' },
  },

  'dedicated': {
    title: '专线机场解析｜IEPL、IPLC、BGP 与中转区别 - 加速测',
    h1: '专线机场：辨别宣传标签与真实传输特征',
    description: '拆解 IEPL、IPLC、BGP 中转与直连线路的基本概念，帮助你在选购高价“专线套餐”时核对倍率、带宽限制与证据边界。',
    lead: '看到“全 IEPL 专线”“IPLC 内网”就准备多付两倍预算？先搞清楚这些名词究竟描述的是哪一段网络路径，以及商家有没有同时注明倍率与峰值限制。',
    tier: 'S',
    badgeText: '品牌与选择 · 线路',
    summaryBox: 'IEPL/IPLC 属于运营商级传输路径概念，商家页面标注“专线”仅属于声明级别，不能仅凭名词推断所有节点均无丢包或永不限速，仍须结合倍率、价格与真实需求判断。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '专线机场', href: '/dedicated/' }],
    sections: [
      {
        id: 'terms',
        heading: '直连、中转、BGP 与 IEPL/IPLC 的概念边界',
        paragraphs: [
          '直连指用户设备直接访问海外目标节点，成本最低但受跨境公网出口拥堵影响最明显。中转通常是在国内入口服务器接收连接后再转发至海外落地节点，可借助更优质的入口路由改善连通率。',
          'BGP（边界网关协议）多线入口通常用于兼容不同运营商（电信、联通、移动）的接入质量。IPLC/IEPL 则属于租用点对点国际传输链路，理论上能减少部分公网跳转抖动，但租用带宽成本高，因此往往伴随更高定价或节点流量倍率。',
        ],
      },
      {
        id: 'checklist',
        heading: '选购标称“专线”套餐前的四项核对',
        paragraphs: [
          '在加速测的 79 家品牌库中，有多个品牌在商家介绍里提到了 IEPL/IPLC/BGP 关键词。但我们提醒读者务必核对以下四点：',
        ],
        bullets: [
          '是否“全节点”标称专线，还是仅少数高倍率节点标注？',
          '常用地区节点是否是 1 倍计费？若为 2–3 倍，真实可用流量需等比打折。',
          '是否标明了合理使用限制（并发数、单节点限速、禁止长时间占满带宽）。',
          '是否有可验证的真实晚高峰延迟抖动表现，而不是仅展示单一测速截图。',
        ],
      },
    ],
    faqs: [
      {
        question: '普通办公和刷网页一定要买专线机场吗？',
        answer: '不一定。对于图文浏览、邮件与一般办公场景，规则透明、延迟波动可接受的常规中转套餐通常已够用，先确认预算与月付试错资格更重要。',
      },
    ],
    relatedTool: { label: '横向比较品牌线路声明', href: '/compare/', desc: '对照多家品牌的线路与倍率' },
    nextStep: { label: '学习线路与协议基础', href: '/knowledge/network/' },
  },

  'backup': {
    title: '备用机场怎么选？不限时流量包与低频防失联方案 - 加速测',
    h1: '备用机场：低成本构建不依赖单一家服务商的容灾链路',
    description: '教你用按量不限时流量包、小额度年付包与双订阅切换流程，低成本搭建工作不断线的备用网络方案。',
    lead: '备用机场的使命不是每天跑满千兆测速，而是在主力订阅维护、到期忘记续费或线路波动时，让你两分钟内无缝切回工作。',
    tier: 'S',
    badgeText: '品牌与选择 · 备用',
    summaryBox: '挑选备用方案记住三点：独立服务商（避免与主力同源）、有效期足够长（优选用完即止的不限时包）、以及提前在手机与电脑里做好客户端配置并演练切换。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '备用机场', href: '/backup/' }],
    sections: [
      {
        id: 'when-needed',
        heading: '哪些人最需要一套备用机场？',
        paragraphs: [
          '如果你依赖跨境网络进行远程办公、跨国客户沟通、代码拉取、论文检索或在线课程，一旦主力线路中断半天就会造成明显损失，那么准备一套几十元到百元级的按量不限时总量包，性价比远高于临时手忙脚乱到处找新服务商。',
        ],
      },
      {
        id: 'rules',
        heading: '挑备用包的四条避坑原则',
        bullets: [
          '核对“不限时”真实条款：是否有最低活跃登录要求、是否写明用完即止、是否支持后续补购重置。',
          '算清单位 GB 成本：用总价除以总 GB（如有倍率再折算），不要被超大包或超低首付迷惑。',
          '确认客户端兼容：确保备用包格式能直接导入你现有的主力客户端（如 Clash Verge Rev、FlClash、Shadowrocket）。',
          '与主力保持物理独立：不同域名、不同品牌背景，且提前在客户端里保留一份脱敏订阅备份。',
        ],
      },
    ],
    faqs: [
      {
        question: '不限时流量包真的永远不会过期吗？',
        answer: '“不限时”仅表示流量本身不按月清零，但依然取决于服务商的持续运营周期与具体服务条款。建议按半年到一年的低频实际消耗购买合理小额档位，避免一次性囤积过大金额。',
      },
    ],
    relatedTool: { label: '打开流量与成本计算器', href: '/tools/traffic/', desc: '估算低频备用额度' },
    nextStep: { label: '查看不限时流量包汇总', href: '/prices/traffic-packs/' },
  },

  'scenarios-index': {
    title: '使用场景总览 - 新手、办公、会议、观影与轻度分流 - 加速测',
    h1: '按你的真实使用场景选择机场与配置策略',
    description: '覆盖新手选购、远程办公、视频会议、在线观影与轻度低频五大典型场景的决策入口与配置重点。',
    lead: '脱离使用场景谈机场参数很容易花冤枉钱。先对照你每天最常做的三件事，再决定该把预算花在月付试错、低抖动稳定、大流量还是不限时弹性上。',
    tier: 'A',
    badgeText: '使用场景总览',
    summaryBox: '场景决定了你的第一优先级指标：新手看真实月付、会议看抖动与丢包、观影看倍率与容量、轻度看清零损耗。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '使用场景', href: '/scenarios/' }],
    sections: [
      {
        id: 'scene-cards',
        heading: '五大常见场景的优先核对维度',
        bullets: [
          '新手选购（/scenarios/beginner/）：优先核对真实月付入口、首付总额与一键导入难度。',
          '远程办公（/scenarios/work/）：优先核对分流规则准确性、DNS 解析与常见 AI/SaaS 工具兼容。',
          '视频会议（/scenarios/meeting/）：优先核对延迟抖动、丢包率、上行挤占与国内直连分流。',
          '在线观影（/scenarios/video/）：优先核对高清码率月流量估算与常用节点倍率计费。',
          '轻度使用（/scenarios/light/）：优先对比小额月付包与按量不限时包的年化实际浪费率。',
        ],
      },
    ],
    faqs: [
      {
        question: '我同时需要远程办公和晚上看高清视频怎么办？',
        answer: '可先按流量需求锁定满足观影的套餐容量（注意倍率），再在客户端中通过规则分组把办公会议与大流量影音区分开，并核对多设备同时在线上限。',
      },
    ],
    relatedTool: { label: '打开设备与场景匹配器', href: '/tools/device-match/', desc: '输入场景快速筛选' },
    nextStep: { label: '查看新手选购指南', href: '/scenarios/beginner/' },
  },

  'scenarios-beginner': {
    title: '新手机场推荐与首次选购避坑清单 - 加速测',
    h1: '新手选购：避开三大常见误区，完成第一次稳妥选择',
    description: '面向第一次选购机场的中文用户，讲解为什么不要只看折算月均、为什么先确认客户端再注册、以及安全保管订阅链接的铁律。',
    lead: '第一次接触代理订阅服务时，界面上的陌生术语和促销倒计时很容易让人盲目下单。按下面四步走，可以把试错成本控制在最低。',
    tier: 'A',
    badgeText: '使用场景 · 新手',
    summaryBox: '新手三大黄金原则：先装好对应系统的客户端再买套餐；首单优先选真实月付或小额不限时包；永远不要把订阅链接发给他人或陌生转换网站。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '使用场景', href: '/scenarios/' }, { name: '新手选购', href: '/scenarios/beginner/' }],
    sections: [
      {
        id: 'three-traps',
        heading: '新手最容易踩中的三个误区',
        bullets: [
          '误区一：把年付折算月均 8 元当成月付价。结账时才发现必须一次付满 96–109 元，无法单月试错。',
          '误区二：把“没写设备限制”当成“不限设备”。导入手机和电脑后可能触发并发限制或账号提示。',
          '误区三：把订阅链接直接粘贴进不明在线转换工具或公开群聊，造成流量被盗用或凭据泄露。',
        ],
      },
      {
        id: 'first-steps',
        heading: '推荐的首次上手顺序',
        paragraphs: [
          '第一步确认设备操作系统并查看对应活跃维护客户端；第二步用设备匹配器输入你的预算上限与预计流量，挑出 2–3 个需要进一步核对的候选；第三步核对结算页当天的付款周期、重置规则与售后说明，自愿选择小额短期方案尝试；第四步导入订阅后切记开启“规则模式”而非全局模式。',
        ],
      },
    ],
    faqs: [
      {
        question: '新手每个月 100GB 够不够用？',
        answer: '仅浏览网页、查资料、收发消息与轻度办公时通常绰绰有余；但如果每天观看高清 1080p 或 4K 视频超过两小时，100GB 可能会在半个月左右用尽，建议先用流量计算器试算。',
      },
    ],
    relatedTool: { label: '开始设备匹配', href: '/tools/device-match/', desc: '适合新手的规则筛选' },
    nextStep: { label: '学习订阅导入教程', href: '/guides/import/' },
  },

  'scenarios-work': {
    title: '远程办公网络怎么选？分流规则与 SaaS 兼容核对 - 加速测',
    h1: '远程办公：保障协作工具稳定与减少异常风控',
    description: '围绕居家与跨地域远程办公场景，说明如何配置直连/代理分流、降低 IP 频繁跳动带来的验证干扰，并做好主备回退。',
    lead: '远程办公最大的痛点不是极限下载速度，而是打开文档突然转圈、登录协作平台频繁弹人机验证、以及国内办公软件被错误绕行拖慢。',
    tier: 'A',
    badgeText: '使用场景 · 办公',
    summaryBox: '办公用户优先保持固定且可用的单一地区出口节点（减少频繁切换），确保公司内网、国内协作平台及网盘走直连规则，并常备手机热点或备用流量包。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '使用场景', href: '/scenarios/' }, { name: '远程办公', href: '/scenarios/work/' }],
    sections: [
      {
        id: 'work-rules',
        heading: '办公分流的四条实用经验',
        bullets: [
          '国内企业微信、飞书、钉钉、国内云盘和银行网站全部保持直连。',
          '为需要跨境访问的工作域名锁定相对固定的节点，避免频繁跨国家跳转触发安全验证。',
          '不要在工作主力电脑上频繁测试未经核验的实验性内核或复杂自定义规则。',
          '提前记录一键关闭代理并恢复直连的方法，防止突发故障耽误紧急汇报。',
        ],
      },
    ],
    faqs: [
      {
        question: '办公时开启 VPN/代理会影响公司内网访问吗？',
        answer: '如果误开全局模式或 TUN 模式接管了私有局域网网段，确实可能导致内网系统、NAS 或打印机失联。请使用规则模式并核对局域网绕过配置。',
      },
    ],
    relatedTool: { label: '打开设备匹配器', href: '/tools/device-match/', desc: '按办公场景筛选' },
    nextStep: { label: '查看视频会议专题', href: '/scenarios/meeting/' },
  },

  'scenarios-meeting': {
    title: '视频会议网络卡顿怎么办？抖动、丢包与直连分流 - 加速测',
    h1: '视频会议：看懂抖动、丢包与上行挤占对实时通话的影响',
    description: '解释为何测速很高但视频会议依然卡顿或变电音，给出家庭上行带宽排查、UDP 传输注意与直连分流策略。',
    lead: '实时音视频几乎没有缓冲余地。一次仅持续半秒的微丢包，就足以让会议里的关键一句话变成模糊的电音。',
    tier: 'A',
    badgeText: '使用场景 · 会议',
    summaryBox: '视频会议优先关注延迟抖动（越低越平稳）与双向丢包率（趋近 0%），开会前暂停大文件云盘上传，并确认国内会议软件准确走直连。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '使用场景', href: '/scenarios/' }, { name: '视频会议', href: '/scenarios/meeting/' }],
    sections: [
      {
        id: 'meeting-metrics',
        heading: '比“下载速度”更关键的三个会议指标',
        bullets: [
          '往返延迟抖动（Jitter）：比平均延迟高低更影响语音是否流畅。',
          '丢包率（Packet Loss）：哪怕 1%–3% 的随机丢包也会导致画面花屏或声音断续。',
          '上行带宽（Upload）：多人共享屏幕与开启高清摄像头时，家用不对称上行极易成为瓶颈。',
        ],
      },
    ],
    faqs: [
      {
        question: '为什么开了代理后国内会议软件变卡了？',
        answer: '因为流量可能被误送进海外节点再绕回国内服务器，增加了往返延迟。请切回规则模式或为会议软件域名添加直连规则。',
      },
    ],
    relatedTool: { label: '打开测速解读工具', href: '/tools/speed-analysis/', desc: '输入抖动与丢包分析' },
    nextStep: { label: '查看节点超时排查', href: '/help/timeout/' },
  },

  'scenarios-video': {
    title: '在线观影流量怎么算？高清码率与倍率计费指南 - 加速测',
    h1: '在线观影：按画质码率估算流量，警惕高倍率节点隐性损耗',
    description: '对照 720p、1080p 与 4K 常见码率范围，帮你合理估算月度观影流量需求，并说明 1.5x/2x 倍率节点的实际折算。',
    lead: '观影是普通用户耗光月流量最快的场景。选对套餐容量前，先用码率 × 时长 × 节点倍率算清楚真实消耗。',
    tier: 'A',
    badgeText: '使用场景 · 观影',
    summaryBox: '1080p 高清大约消耗 1.5–3GB/小时，4K 高码率可达 7–15GB/小时。如果常用线路为 2 倍计费，必须将实际消耗乘以 2 再对比套餐额度。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '使用场景', href: '/scenarios/' }, { name: '在线观影', href: '/scenarios/video/' }],
    sections: [
      {
        id: 'bitrate-table',
        heading: '常见画质的经验流量区间（仅供参考）',
        bullets: [
          '流畅 / 720p：约 0.5–1.2 GB / 小时（适合手机小屏与通勤流量环境）。',
          '高清 / 1080p：约 1.5–3.0 GB / 小时（两小时电影大约消耗 3–6 GB）。',
          '超高清 / 4K：约 7.0–15.0 GB / 小时（高码率 HDR 内容可能更高）。',
        ],
        callout: '说明：具体视频消耗取决于编码格式（H.264/HEVC/AV1）、帧率及平台动态码率策略。本站不对任何品牌作出“100% 稳定解锁某特定流媒体平台”的担保承诺。',
      },
    ],
    faqs: [
      {
        question: '节点写着 2 倍率，看一小时 1080p 会扣多少流量？',
        answer: '如果实际视频传输了 2GB，经过 2 倍率节点后，套餐后台计费流量约为 4GB。若后台面板显示的已是“已计费 4GB”，则不能再乘一次 2。',
      },
    ],
    relatedTool: { label: '打开流量倍率计算器', href: '/tools/traffic/', desc: '精确试算观影月流量' },
    nextStep: { label: '查看大流量套餐列表', href: '/prices/high-data/' },
  },

  'scenarios-light': {
    title: '轻度使用机场怎么选？月用 10–60GB 省钱对比 - 加速测',
    h1: '轻度使用：别让“按月清零”吃掉你大半年的预算',
    description: '面向每月仅查阅资料、收发邮件或偶尔出差使用的轻度用户，比较低首付月付、年付小包与按量不限时流量包的真实成本。',
    lead: '如果你每个月只用 10 到 30GB，买一份每月 200GB 的常规月付套餐其实浪费了 85% 以上的已付费额度。',
    tier: 'A',
    badgeText: '使用场景 · 轻度',
    summaryBox: '使用频率不均匀（如几个月才用一次）的用户优先选择不限时总量包；每月稳定使用 20–50GB 的用户可对比低首付年付小包（注意不能单月试错）与真实月付小包。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '使用场景', href: '/scenarios/' }, { name: '轻度使用', href: '/scenarios/light/' }],
    sections: [
      {
        id: 'compare-light',
        heading: '三种轻度计费方式的算账方式',
        bullets: [
          '不限时总量包（按次付费）：一次付款用完即止，闲置月份零损耗，最适合极低频或备用场景。',
          '年付轻量小包（按月刷新）：折算月均往往在 7–10 元左右，但通常首付 84–109 元且不支持单月退款/试用。',
          '真实月付入门档：首付最低（往往 15–25 元/月），随时可停，但全年连续使用成本通常高于年付小包。',
        ],
      },
    ],
    faqs: [
      {
        question: '轻度用户买年付 99 元轻量包划算还是买不限时包划算？',
        answer: '取决于你的用量是否集中在少数月份。如果你一年总用量不足 80GB，一份几十元的不限时包往往更省钱且不用担心每月清零；如果每个月稳定用满 40–60GB，年付小包的折算单价更低，但需承担一次性年付首付风险。',
      },
    ],
    relatedTool: { label: '打开套餐价格计算器', href: '/tools/cost/', desc: '对比首付与折算月均' },
    nextStep: { label: '浏览不限时流量包', href: '/prices/traffic-packs/' },
  },

  'guides-index': {
    title: '使用教程总览 - 客户端配置、订阅导入与排查 - 加速测',
    h1: '使用教程总览：从拿到订阅到稳定日常使用',
    description: '汇总 Clash/Mihomo 配置教程、订阅导入规范、平台操作核对与常见回退指南。',
    lead: '教程不仅告诉你“点哪一个按钮”，更标明适用平台、成功标志、常见错误与一键回退方案。',
    tier: 'T',
    badgeText: '教程中心',
    summaryBox: '建议先完成客户端识别与官方渠道核对，再按 Clash 教程或订阅导入教程完成配置。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '使用教程', href: '/guides/' }],
    sections: [
      {
        id: 'guide-list',
        heading: '核心教程入口',
        bullets: [
          'Clash 与 Mihomo 教程（/guides/clash/）：桌面与移动端常用设置、系统代理与 TUN 选择、规则模式配置。',
          '订阅导入指南（/guides/import/）：识别 YAML / Base64 / sing-box JSON 格式、自动更新频率与安全保管原则。',
          '28 款客户端详情卡片（/clients/）：按软件查询对应平台、内核、格式与常见问题。',
        ],
      },
    ],
    faqs: [
      {
        question: '本站提供第三方客户端安装包直接下载吗？',
        answer: '不直接分发第三方软件安装包。为避免版本篡改与安全风险，我们优先引导读者核对各项目的官方代码仓库或正规应用商店渠道。',
      },
    ],
    relatedTool: { label: '打开故障自查工具', href: '/tools/diagnosis/', desc: '遇到报错按步骤定位' },
    nextStep: { label: '前往 Clash 教程', href: '/guides/clash/' },
  },

  'guides-clash': {
    title: 'Clash 教程｜Mihomo 内核时代桌面与移动配置完整指南 - 加速测',
    h1: 'Clash 教程：Clash Verge Rev、FlClash 与 Mihomo 配置要点',
    description: '系统说明 Clash/Mihomo 系列客户端的安装准备、订阅导入、规则模式与全局模式区别、系统代理与 TUN 开启条件及回退方法。',
    lead: '传统原版 Clash 核心早已停止维护，目前主流桌面与移动客户端多已演进至 Mihomo（原 Clash.Meta）内核。理解当前生态变化能让你少走大量弯路。',
    tier: 'S+',
    badgeText: '客户端教程 · S+',
    summaryBox: '操作成功标志：订阅配置成功解析且节点列表非空 → 选中“规则模式” → 启用系统代理 → 国内直连与目标服务各自正常连通。若出错，立即关闭系统代理与 TUN 回退。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '使用教程', href: '/guides/' }, { name: 'Clash 教程', href: '/guides/clash/' }],
    sections: [
      {
        id: 'clash-prereq',
        heading: '一、适用平台与配置前检查条件',
        paragraphs: [
          '本教程适用于基于 Mihomo 内核的现代 Clash 图形客户端（如 Windows/macOS/Linux 端的 Clash Verge Rev、Clash Party、Clash Nyanpasu，以及跨平台/移动端的 FlClash、Clash Mi）。',
          '开始前确认：1）设备系统时间已开启自动校准（误差过大将导致 TLS 握手失败）；2）已卸载或完全退出其他同类代理软件，避免本地端口冲突；3）手里已拥有合法的 Clash YAML 格式订阅链接。',
        ],
      },
      {
        id: 'clash-import',
        heading: '二、订阅导入与更新频率设置',
        paragraphs: [
          '打开客户端左侧「订阅 / Profiles」页面，将官方提供的 Clash 格式订阅链接粘贴到输入框中点击导入。成功后应看到配置卡片显示剩余流量与到期时间（若服务商返回该响应头），并在「代理 / Proxies」页面看到可选节点分组。',
          '建议将自动更新周期设置为 24 小时（1440 分钟）或手动按需更新，不要设为极短间隔以免触发机场服务端的拉取限频保护。',
        ],
      },
      {
        id: 'clash-modes',
        heading: '三、规则模式、全局模式与直连模式的区别',
        bullets: [
          '规则模式（Rule，日常推荐）：按域名/IP 分流规则自动决定直连或走代理，兼顾速度、省电与流量效率。',
          '全局模式（Global，仅限排错）：所有符合条件的流量强制走选定代理组，容易导致国内网站变慢、视频耗光额度。',
          '直连模式（Direct，临时关闭分流）：流量不经远端节点直接出网，用于快速对比是否由节点导致异常。',
        ],
      },
      {
        id: 'clash-rollback',
        heading: '四、常见错误与一键回退方法',
        bullets: [
          '界面能开但内核没启动：检查安全软件是否误删内核文件，或本地默认监听端口（如 7890/7897）是否被其他程序占用。',
          '开启 TUN 后全网失联：立即关闭 TUN 开关，切回普通系统代理；确认没有同时运行其他 VPN 软件抢夺默认路由。',
          '升级客户端后配置报错：升级前务必保留一份旧版配置备份，遇到解析异常时先切回官方默认原始订阅，不叠加旧版自定义脚本。',
        ],
      },
    ],
    faqs: [
      {
        question: 'Clash Verge Rev 导入订阅提示解析失败怎么办？',
        answer: '首先确认粘贴的是 Clash YAML 格式链接而非纯 Base64 链接；其次检查是否因本地网络无法拉取订阅域名导致拉取到一段错误网页文本；最后可切换移动热点重试导入。',
      },
      {
        question: '应该用系统代理还是 TUN 模式？',
        answer: '日常浏览器与办公软件优先使用系统代理，改动最小且最容易回退；仅在命令行终端或某些不遵循系统代理的桌面软件确实无法联网时按需开启 TUN。',
      },
    ],
    relatedTool: { label: '打开客户端兼容性查询', href: '/tools/compatibility/', desc: '核对平台与内核版本' },
    nextStep: { label: '查看订阅失败排查', href: '/help/subscription/' },
  },

  'guides-import': {
    title: '订阅导入教程｜YAML、Base64 与 sing-box 格式区别 - 加速测',
    h1: '订阅导入：认准客户端原生格式，远离订阅泄露风险',
    description: '讲解常见订阅链接格式差异、导入失败的快速判别方法、以及为什么不要随意使用来源不明的在线订阅转换。',
    lead: '同一份机场套餐在不同软件里之所以“导入失败”，很多时候只是选错了对应的订阅格式链接。',
    tier: 'A',
    badgeText: '使用教程 · 订阅',
    summaryBox: '导入原则：优先直接使用机场后台为对应客户端提供的原生格式订阅，不随手粘贴至第三方陌生在线转换站点。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '使用教程', href: '/guides/' }, { name: '订阅导入', href: '/guides/import/' }],
    sections: [
      {
        id: 'formats',
        heading: '四大常见订阅格式与适用客户端',
        bullets: [
          'Clash YAML（含 Mihomo 扩展）：适用于 Clash Verge Rev、FlClash、Clash Mi、Stash、OpenClash。',
          'Base64 / V2Ray 节点清单：适用于 v2rayN、v2rayNG、Shadowrocket 等。',
          'sing-box JSON：适用于 sing-box 原生客户端、HomeProxy、Hiddify/Karing 等支持 JSON 的版本。',
          '专属格式（Surge / Loon / Quantumult X 等）：对应苹果生态相应应用，不可直接互换原文本。',
        ],
      },
      {
        id: 'security',
        heading: '订阅链接安全保管清单',
        paragraphs: [
          '订阅链接内通常包含你的唯一身份令牌，一旦泄露，别人就能同时消耗你的流量甚至触发你的并发限制。截图求助时请务必打码隐藏订阅地址与二维码；若怀疑泄露，第一时间登录后台重置订阅链接并更新所有设备。',
        ],
      },
    ],
    faqs: [
      {
        question: '为什么扫码显示识别成功，但节点列表还是空的？',
        answer: '“扫码读取到文本”“拉取到文件”和“成功解析出有效节点”是三个独立步骤。列表为空常见于格式不兼容、客户端内置内核过旧无法识别新协议字段，或订阅链接已到期返回空配置。',
      },
    ],
    relatedTool: { label: '打开故障自查工具', href: '/tools/diagnosis/', desc: '按症状定位导入错误' },
    nextStep: { label: '前往订阅失败专题', href: '/help/subscription/' },
  },

  'help-index': {
    title: '故障排查中心 - 订阅失败、节点超时与状态核验 - 加速测',
    h1: '故障排查中心：从本地到远端按顺序定位问题',
    description: '整理订阅更新失败、节点全部超时、系统代理残留与服务状态核验的标准排查路径与回退策略。',
    lead: '遇到断连时不要慌乱重装软件。按“影响范围 → 套餐状态 → 系统时间 → 订阅格式 → 内核日志 → 安全回退”六步走，通常两分钟就能锁定原因。',
    tier: 'T',
    badgeText: '故障排查中心',
    summaryBox: '先确认关闭代理后直连是否正常；再核对套餐剩余流量与系统时间；五分钟内未解决请立刻执行回退方案保障紧急工作。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '故障排查', href: '/help/' }],
    sections: [
      {
        id: 'help-routes',
        heading: '高频排查专题',
        bullets: [
          '订阅失败（/help/subscription/）：处理拉取报错、HTTP 状态码、格式不兼容与证书错误。',
          '节点超时（/help/timeout/）：处理全组超时、NTP 时间偏差、DNS 污染与 TUN 冲突。',
          '运营状态核验（/help/status/）：教你区分“本地故障”“单地区线路维护”与“服务异常”。',
        ],
      },
    ],
    faqs: [
      {
        question: '求助时可以发我的订阅链接给客服或网友排查吗？',
        answer: '绝对不要在公开群聊或陌生私聊中发送完整订阅链接。如确需协助，只提供脱敏后的错误提示文字、操作系统与客户端版本号即可。',
      },
    ],
    relatedTool: { label: '启动交互式故障自查', href: '/tools/diagnosis/', desc: '按症状给出分支步骤' },
    nextStep: { label: '排查订阅失败', href: '/help/subscription/' },
  },

  'help-subscription': {
    title: '订阅更新失败怎么解决？常见报错原因与排查步骤 - 加速测',
    h1: '订阅失败：逐项核对网络、格式、状态码与到期状态',
    description: '解决机场订阅拉取失败、导入报错、节点列表为空等常见问题的分步骤核对清单。',
    lead: '订阅更新失败并不总是机场停运，很多时候只是本地代理闭环、系统时间错误或订阅域名需要切换网络拉取。',
    tier: 'A',
    badgeText: '故障排查 · 订阅',
    summaryBox: '最有效的第一步测试：暂时关闭当前代理，改用手机 4G/5G 热点重新拉取一次订阅；若手机正常，说明故障在本地宽带或旧系统代理配置。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '故障排查', href: '/help/' }, { name: '订阅失败', href: '/help/subscription/' }],
    sections: [
      {
        id: 'sub-steps',
        heading: '按症状快速定位',
        bullets: [
          '提示 Connection refused / TLS handshake failed：检查系统时间是否偏差过大、是否启用了错误的本地代理拉取开关。',
          '提示 HTTP 403 / 404 / 410：登录官方后台核对订阅链接是否已重置、套餐是否到期或是否触发高频拉取风控。',
          '提示 YAML Parse Error / Invalid Format：确认选对了与客户端匹配的原生格式链接，而非其他客户端专用文本。',
          '更新成功但列表为空：检查是否账号流量用尽、或客户端内置内核版本过旧无法识别新协议节点。',
        ],
      },
    ],
    faqs: [
      {
        question: '更新订阅失败时还能用原来的节点吗？',
        answer: '多数客户端在拉取失败时会保留上一份本地缓存配置；若原有节点仍可连通，请不要盲目删除旧配置，先核对原因再尝试手动更新。',
      },
    ],
    relatedTool: { label: '打开故障自查工具', href: '/tools/diagnosis/', desc: '互动式排查分支' },
    nextStep: { label: '排查节点超时', href: '/help/timeout/' },
  },

  'help-timeout': {
    title: '节点全部超时怎么办？机场连接不上六步定位法 - 加速测',
    h1: '节点超时：为什么所有节点都显示红字或 Timeout？',
    description: '针对“机场连接不上”“节点全部超时”症状，提供从系统时间校准、流量余量核查、防火墙端口到 TUN 冲突的完整排查。',
    lead: '当节点列表一排全部变成超时，通常不是几十台海外服务器在同一秒全部宕机，而是你的设备与节点之间存在一个共同的阻断点。',
    tier: 'A',
    badgeText: '故障排查 · 超时',
    summaryBox: '优先核查三大共性根因：1）设备系统时间是否偏差超过 60 秒；2）套餐流量是否归零或到期；3）本地安全软件/双代理/公司防火墙是否拦截了出站流量。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '故障排查', href: '/help/' }, { name: '节点超时', href: '/help/timeout/' }],
    sections: [
      {
        id: 'timeout-order',
        heading: '快速排除顺序（先易后难）',
        bullets: [
          '第 1 步：确认手机关闭 Wi-Fi 改用移动流量时能否连上，迅速区分是宽带/公司网问题还是账号问题。',
          '第 2 步：在系统设置中开启“自动设置时间与时区”，并手动触发一次时间同步。',
          '第 3 步：核对套餐后台是否剩余流量、是否在有效期、是否因异地并发超限被短暂拦截。',
          '第 4 步：更新一次订阅，防止节点 IP 或端口已变更而本地仍停留在旧快照。',
          '第 5 步：退出其他杀毒/VPN/旧版代理工具，关闭 TUN 退回基础系统代理测试单个节点。',
          '第 6 步：若五分钟仍无法定位，立刻关闭代理切回直连，使用手机热点或备用流量包处理紧急事务。',
        ],
      },
    ],
    faqs: [
      {
        question: '节点延迟测试显示 Timeout，但网页实际能打开正常吗？',
        answer: '存在这种可能。部分客户端使用特定测速 URL 或 ICMP/HTTP 方式检测延迟，如果检测目标被防火墙过滤或与节点协议不匹配，会显示超时但实际浏览依然正常。',
      },
    ],
    relatedTool: { label: '打开故障自查工具', href: '/tools/diagnosis/', desc: '生成排查步骤清单' },
    nextStep: { label: '查看运营状态核验', href: '/help/status/' },
  },

  'help-status': {
    title: '运营状态核验 - 如何理性判断机场异常与公告 - 加速测',
    h1: '运营状态核验：区分临时维护、网络波动与停运风险',
    description: '教你用多网络交叉验证、官方渠道公告与付款周期控制理性应对异常，避免盲目听信未经证实的传言。',
    lead: '单个用户打不开官网或节点超时，绝不能直接推导为某家品牌“跑路”。理性的核验需要跨网络证据与时间维度。',
    tier: 'A',
    badgeText: '故障排查 · 状态',
    summaryBox: '本站不在无持续验证证据的情况下对任何品牌标注“100% 运营正常”或“确定跑路”。历史记录项（如 JC-034）已明确标记为仅作历史留档。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '故障排查', href: '/help/' }, { name: '运营状态核验', href: '/help/status/' }],
    sections: [
      {
        id: 'verify-status',
        heading: '四项基本核验动作',
        bullets: [
          '交叉网络验证：分别在移动流量、家庭宽带与不同设备测试，排除单一 DNS 或局域网限制。',
          '查看官方通知：核对官网公告页、合法官方频道或工单系统的维护时间窗说明。',
          '控制续费动作：在连续异常尚未完全明确恢复前，暂停大额年付续费或额外购买长期包。',
          '留存沟通记录：如需纠错或反映数据库里的过时信息，可联系加速测站长 @XXFF555333（注：本站非任何机场客服）。',
        ],
      },
    ],
    faqs: [
      {
        question: '为什么你们的机场导航不实时显示绿灯“正常运营”？',
        answer: '实时状态监控需要持续授权探针与独立验证协议；在未部署可复核监控前，给静态网页贴上假绿灯只会误导读者。',
      },
    ],
    relatedTool: { label: '联系与资料纠错', href: '/contact/', desc: '反馈过时状态或错误字段' },
    nextStep: { label: '查看品牌导航目录', href: '/airports/' },
  },

  'knowledge-index': {
    title: '技术知识中心 - 线路、协议、DNS 与代理原理 - 加速测',
    h1: '技术知识中心：用通俗中文讲透代理背后的网络概念',
    description: '涵盖 IEPL/IPLC/BGP 线路、常见代理协议、VPN 与机场区别、DNS 分流与 TUN 基础原理的科普入口。',
    lead: '看懂几个核心概念，你就不会被宣传文案里的缩写堆砌绕晕，也能更快自己搞定小故障。',
    tier: 'T',
    badgeText: '知识中心',
    summaryBox: '核心区分四层概念：传输线路（怎么走）、加密协议（怎么包）、代理内核（谁来跑）、客户端外壳（给你点）。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '技术知识', href: '/knowledge/' }],
    sections: [
      {
        id: 'kb-topics',
        heading: '基础专题导航',
        bullets: [
          '线路与协议（/knowledge/network/）：区分 IEPL、IPLC、BGP、中转与 Shadowsocks/VMess/VLESS/Trojan/Hysteria2。',
          'VPN 与机场区别（/knowledge/vpn-vs-airport/）：客观对照两者架构、分流粒度、收费模式与适用场景。',
          '客户端兼容性研究（/research/compatibility/）：28 款客户端与内核/格式的对应关系。',
        ],
      },
    ],
    faqs: [
      {
        question: '普通用户必须把所有协议原理都背下来吗？',
        answer: '完全不需要。你只需要知道不同协议依赖对应的内核版本支持，遇到新协议节点不识别时先检查客户端是否需要更新即可。',
      },
    ],
    relatedTool: { label: '查询客户端兼容性', href: '/tools/compatibility/', desc: '查看内核与订阅格式' },
    nextStep: { label: '学习线路与协议', href: '/knowledge/network/' },
  },

  'knowledge-network': {
    title: '线路与协议解析｜IEPL、IPLC、BGP、Trojan、VLESS、Hysteria2 - 加速测',
    h1: '线路协议：彻底分清“传输路径”与“加密协议”两层概念',
    description: '通俗拆解跨境网络中的传输线路（直连/中转/BGP/IEPL/IPLC）与常用代理协议（Shadowsocks/VMess/VLESS/Trojan/Hysteria2）的作用与边界。',
    lead: '很多人误以为“IEPL 是一种客户端协议”或者“Trojan 就是专线”。把线路层和协议层拆开看，所有技术介绍都会瞬间清晰。',
    tier: 'A',
    badgeText: '技术知识 · 网络',
    summaryBox: '线路决定数据包“走哪条路”（直连、中转、BGP、IPLC/IEPL），协议决定数据包“穿什么外衣”（SS、VMess、VLESS、Trojan、Hysteria2 等）。两者相互组合而非互斥替代。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '技术知识', href: '/knowledge/' }, { name: '线路协议', href: '/knowledge/network/' }],
    sections: [
      {
        id: 'route-layer',
        heading: '第一层：传输线路',
        bullets: [
          '直连线路：从用户本地公网直接连向目标节点，价格低但高峰易拥堵。',
          '中转线路：经国内优质入口服务器转发至海外落地节点，改善跨网连接表现。',
          'BGP 多线：入口服务器对接电信/联通/移动等多运营商路由，均衡不同宽带用户接入。',
          'IPLC / IEPL：租用的点对点国际传输链路，通常成本较高并可能伴随更高流量倍率。',
        ],
      },
      {
        id: 'protocol-layer',
        heading: '第二层：常见代理与传输协议',
        bullets: [
          'Shadowsocks（SS）：经典轻量协议，兼容面最广，多数现代变体强调 AEAD 安全加密。',
          'VMess / VLESS：Xray 与 sing-box 生态常见协议，常与 TLS/Reality 等传输层配合。',
          'Trojan：借助标准 TLS 握手特征与传统 HTTPS 流量外观贴近的代理协议。',
          'Hysteria2：基于 QUIC/UDP 传输，在高丢包环境下表现策略不同于传统 TCP 协议，但部分校园/公司网络可能限速 UDP。',
        ],
      },
    ],
    faqs: [
      {
        question: '节点写着支持 Hysteria2 或 AnyTLS，老版本客户端为什么看不到？',
        answer: '新协议需要对应较新版本的 Mihomo、sing-box 或 Xray 内核支持。客户端外壳未升级或内置旧核心时会过滤忽略不识别的节点条目。',
      },
    ],
    relatedTool: { label: '打开客户端兼容性工具', href: '/tools/compatibility/', desc: '按内核核对格式支持' },
    nextStep: { label: '了解 VPN 与机场区别', href: '/knowledge/vpn-vs-airport/' },
  },

  'knowledge-vpn': {
    title: 'VPN 和机场有什么区别？架构、分流与适用场景对比 - 加速测',
    h1: 'VPN 区别：传统商业 VPN 与代理订阅机场的客观对照',
    description: '从网络接管层级、规则分流能力、多设备收费、客户端生态与适用场景五个方面客观比较 VPN 与机场订阅服务。',
    lead: '日常口语里大家常把所有跨境联网工具统称为“VPN”，但在工程架构与实际选购体验上，传统商业 VPN 和中文圈常说的“机场”存在明显差异。',
    tier: 'A',
    badgeText: '技术知识 · 对比',
    summaryBox: '传统商业 VPN 偏重一键全设备加密隧道与隐私合规宣传，通常上手极简但国内直连分流较弱；机场基于代理协议订阅，规则分流精细、多客户端自由选，但需要自己核对服务商条款与订阅安全。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '技术知识', href: '/knowledge/' }, { name: 'VPN区别', href: '/knowledge/vpn-vs-airport/' }],
    sections: [
      {
        id: 'vpn-diff',
        heading: '五个核心维度对照',
        bullets: [
          '传输与分流：传统 VPN 多以操作系统级虚拟网卡全局接管为主；机场配合 Clash/Mihomo/sing-box 支持极其精细的域名与 IP 规则分流。',
          '客户端生态：商业 VPN 通常强制使用自家官方 App；机场采用开放标准订阅格式，可自由切换开源客户端。',
          '计费结构：商业 VPN 多按固定时间包月/包年不限流量（或公平使用策略）；机场大多按流量额度（GB/TB）与节点倍率计费，并提供按量不限时包。',
          '透明度与风险：知名跨国 VPN 主体与审计报告公开度通常更高；机场服务商分散，需要消费者更严格地控制首付金额并核对资料证据。',
          '适用边界：两者都不能替代强密码与端到端加密，也均不保证绕过特定平台的地区、账号风控或支付限制。',
        ],
      },
    ],
    faqs: [
      {
        question: '手机和电脑新手选机场还是选传统 VPN？',
        answer: '如果你主要访问海外服务且几乎不涉及国内应用混用，商业 VPN 胜在省心一体化；如果你需要同时高频使用国内微信/办公/视频和跨境资源，支持精细规则分流的机场生态往往更流畅。',
      },
    ],
    relatedTool: { label: '打开设备智能匹配器', href: '/tools/device-match/', desc: '评估机场套餐匹配条件' },
    nextStep: { label: '阅读新手选购指南', href: '/scenarios/beginner/' },
  },

  'speedtest-index': {
    title: '机场测速方法与指标解读｜延迟、抖动、丢包与吞吐 - 加速测',
    h1: '机场测速：别再把一张测速图当成全天候真实体验',
    description: '详解机场测速中延迟、抖动、丢包、下载与上传指标的真实含义，说明为何单次测速不代表长期稳定性，以及当前本站未实测状态说明。',
    lead: '一张满屏绿条的测速截图很容易制造“这家最快”的错觉，但真正懂行的人会先看测试时间、本地运营商、并发方式、丢包率和重复次数。',
    tier: 'S+',
    badgeText: '测速方法 · 未实测',
    summaryBox: '当前状态声明（BLOCKED）：本站未取得自有或明确授权的网络性能测试环境，因此不展示任何虚构测速结果；以下提供完整指标解读、复算公式与自测分析工具。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '机场测速', href: '/speedtest/' }],
    sections: [
      {
        id: 'four-metrics',
        heading: '分别报告四个独立指标，绝不混为一谈',
        bullets: [
          '延迟（Latency，ms）：数据包往返耗时，决定打开网页首包与交互响应快慢。',
          '抖动（Jitter，ms）：连续多次延迟的变化幅度，对视频会议和语音质量影响极高。',
          '丢包率（Packet Loss，%）：数据包未能抵达的比例，哪怕少量丢包也会显著拖慢体验。',
          '吞吐量（Download / Upload，Mbps）：单位时间传输峰值，区分下载与上行，不能代替实时稳定性。',
        ],
      },
      {
        id: 'success-formula',
        heading: '有效执行成功率的标准算法',
        paragraphs: [
          '成功率 = 成功次数 ÷ 有效执行次数（成功次数 + 失败次数）。失败必须计入分母；计划了但未执行的样本不计入分母；当有效执行次数为 0 时，成功率必须记为“未知（null）”，绝不能写成 0% 或 100%。',
          '例如：8 次成功、2 次失败、3 次未执行 → 有效执行 10 次，成功率 80%。不同日期、运营商、地区、系统或客户端版本下的数据禁止直接合并排名。',
        ],
      },
    ],
    faqs: [
      {
        question: '为什么测速下载有 300Mbps，实际看视频或开网页却很慢？',
        answer: '常见原因包括：测速工具走多线程拉满峰值掩盖了单连接丢包；延迟抖动过高拖慢 HTTPS 握手；本地 DNS 解析变慢；或者视频平台自身限制了特定出口地址的码率。',
      },
    ],
    relatedTool: { label: '打开测速结果解读器', href: '/tools/speed-analysis/', desc: '输入实测数值生成分析' },
    nextStep: { label: '了解晚高峰测速方法', href: '/speedtest/peak/' },
  },

  'speedtest-peak': {
    title: '晚高峰测速方法｜采样记录模板与可比条件 - 加速测',
    h1: '晚高峰测速方法：如何设计一份可复算的采样记录',
    description: '介绍晚高峰（20:00–23:30）测速的记录字段、环境控制、可比条件与异常处理规则。',
    lead: '白天闲时跑满千兆毫无难度，真正拉开体验差距的是晚上八点到十一点半的晚高峰拥堵窗口。',
    tier: 'A',
    badgeText: '测速方法 · 晚高峰',
    summaryBox: '有效记录必须涵盖：日期与时区、运营商、地区、设备与系统、客户端与内核版本、套餐与线路、测试目标、工具、计划/执行/成功/失败/未测数。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '机场测速', href: '/speedtest/' }, { name: '晚高峰测速方法', href: '/speedtest/peak/' }],
    sections: [
      {
        id: 'peak-rules',
        heading: '保证样本可比的四条底线',
        bullets: [
          '同设备、同网络出口、同客户端版本、同测速目标进行横向比对。',
          '记录完整失败样本（连接超时、TLS 错误、限速断流均计入分母）。',
          '避免在局域网有其他设备大流量下载/上传备份时采样。',
          '将单次异常波动标注出来，不把一次偶然低值或高值代表全月均值。',
        ],
      },
    ],
    faqs: [
      {
        question: '可以拿昨天电信宽带测的数据和今天移动热点的测速直接排名吗？',
        answer: '不可以。不同运营商与接入网络的路由路径和丢包特征截然不同，跨条件数据只能分开报告，禁止直接合并排名。',
      },
    ],
    relatedTool: { label: '打开测速解读工具', href: '/tools/speed-analysis/', desc: '计算成功率与使用建议' },
    nextStep: { label: '查看原创研究总览', href: '/research/' },
  },

  'methodology': {
    title: '评测方法与数据核验原则 - 加速测 JiasuCe',
    h1: '评测方法：只说有证据支持的话，坦诚标注未知与冲突',
    description: '公开加速测的事实来源分类、数据清洗逻辑、规则匹配不变量、推广隔离机制与研究状态定义。',
    lead: '我们认为“承认哪些不知道”和“给出准确数字”同样重要。本页完整说明本站所有数据库、工具与研究报告遵循的统一口径。',
    tier: 'S',
    badgeText: '方法与透明',
    summaryBox: '六条核心纪律：未知不为无限、冲突冻结不排、异币种不混排、折算月均不等于月付、推广与客观分离、未执行实测不虚构数字。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '评测方法', href: '/methodology/' }],
    sections: [
      {
        id: 'status-enum',
        heading: '全站统一的验收与核验状态词',
        bullets: [
          'PASS：有实际文件、运行命令或核验记录支撑的通过状态。',
          'FAIL：已运行但未达到既定要求，必须记录原因并修复复测。',
          'BLOCKED：缺少必要前提条件（如缺少授权测试环境），严格停止臆测。',
          'NOT_RUN：尚未执行（如无授权旧站正文时的跨站重复度检测）。',
          'NEEDS_HUMAN_REVIEW：涉及最终视觉对照、商业合规或真人体验确认。',
        ],
      },
    ],
    faqs: [
      {
        question: '如果我发现某个品牌的最新价格或设备限制变了怎么办？',
        answer: '欢迎通过联系页（站长 Telegram @XXFF555333）反馈公开来源链接或说明。新快照核验后将追加历史版本记录，不直接静默覆盖历史数据。',
      },
    ],
    relatedTool: { label: '查看推广披露说明', href: '/disclosure/', desc: '核对商业独立性承诺' },
    nextStep: { label: '查看原创研究总览', href: '/research/' },
  },

  'about': {
    title: '关于加速测 JiasuCe - 品牌定位与站点说明',
    h1: '关于加速测（JiasuCe）',
    description: '加速测是面向全球中文用户的设备匹配、客户端兼容性、套餐资格判断与网络使用教程平台。',
    lead: '口号：你的设备，适合哪种机场？我们致力于把复杂模糊的机场选购，变成可核对、可计算、可回退的理性决策流程。',
    badgeText: '站点说明',
    summaryBox: '本站聚焦“设备匹配 → 使用场景 → 套餐资格判断 → 品牌横向比较 → 证据核对 → 自愿注册 → 配套教程”的独立路径。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '关于加速测', href: '/about/' }],
    sections: [
      {
        id: 'mission',
        heading: '我们解决什么问题？',
        paragraphs: [
          '很多中文用户在挑选机场时，面对的是一堆互相矛盾的“第一名榜单”、难以分辨的折算月均标价、含糊不清的设备与 IP 限制，以及彼此混杂的客户端名称。加速测通过本地结构化数据库、透明规则引擎、28 款客户端档案与实用计算工具，帮你自己完成清醒的判断。',
        ],
      },
    ],
    faqs: [
      {
        question: '加速测自己售卖机场服务或客户端软件吗？',
        answer: '不售卖。加速测是独立的资料整理、工具与教程站点，不直接经营任何代理节点服务，也不擅自分发第三方客户端安装包。',
      },
    ],
    nextStep: { label: '查看编辑与评测原则', href: '/editorial-policy/' },
  },

  'contact': {
    title: '联系与资料纠错 - 加速测 JiasuCe',
    h1: '联系与资料纠错',
    description: '通过站长 Telegram @XXFF555333 联系加速测，反馈过时价格、设备限制变更、链接异常或内容纠错。',
    lead: '仅用于本站联系、资料纠错与功能反馈。我们不是任何机场品牌的官方客服，请勿发送账号、密码、订阅地址或支付凭据。',
    badgeText: '联系与纠错',
    summaryBox: '站长 Telegram：@XXFF555333（https://t.me/XXFF555333）',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '联系与纠错', href: '/contact/' }],
    sections: [
      {
        id: 'how-to-report',
        heading: '提交资料纠错建议附带的信息',
        bullets: [
          '涉及的页面 URL 或品牌/套餐编号（如 JC-030-P11）。',
          '有差异的具体字段（如价格、周期、流量、设备限制、客户端版本）。',
          '可公开核验的官方来源说明或截图（切勿包含个人订阅链接与隐私信息）。',
        ],
      },
    ],
    faqs: [
      {
        question: '可以向 @XXFF555333 咨询某家机场账号充值或退款问题吗？',
        answer: '不可以。@XXFF555333 仅负责加速测站点自身的内容纠错与建议反馈，不冒充任何机场官方客服，也无法处理第三方商家的订单与售后。',
      },
    ],
    nextStep: { label: '查看隐私说明', href: '/privacy/' },
  },

  'privacy': {
    title: '隐私说明 - 加速测 JiasuCe',
    h1: '隐私说明：工具默认本地计算，不收集订阅与凭据',
    description: '加速测全部设备匹配、流量、价格、兼容性与故障排查工具均在浏览器本地运行，不收集账号、密码、订阅地址或访问记录。',
    lead: '你的网络参数、预算输入和排查选项只停留在你自己的浏览器内存中，不会回传到我们的服务器。',
    badgeText: '隐私保护',
    summaryBox: '本站零注册墙、零订阅上传接口、零追踪参数篡改。未来如接入第三方统计或托管日志，将同步更新本页面说明。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '隐私说明', href: '/privacy/' }],
    sections: [
      {
        id: 'local-only',
        heading: '本地计算与零敏感收集承诺',
        bullets: [
          '设备匹配器、价格计算器、流量计算器、测速解读器与故障自查工具全部为纯前端本地计算。',
          '本站不要求、也不提供任何粘贴或上传订阅链接、节点密码、访问令牌的功能。',
          '点击外部推广链接将直接离开本站前往对应服务商页面，后续隐私政策由目标站点各自负责。',
        ],
      },
    ],
    faqs: [
      {
        question: '我在站内计算器里输入的预算和流量会被保存或上传吗？',
        answer: '不会。所有计算逻辑直接在你的浏览器 JavaScript 中完成，刷新或点击重置即清空。',
      },
    ],
    nextStep: { label: '查看推广披露说明', href: '/disclosure/' },
  },

  'disclosure': {
    title: '推广披露说明 - 加速测 JiasuCe',
    h1: '推广披露：商业展示透明化与客观排序隔离承诺',
    description: '公开说明加速测的商业推广范围、光速云独立展示地位、nofollow sponsored 链接规范以及关闭推广后客观结果完全一致的保证。',
    lead: '本站部分外链为经项目方核实授权的推广链接。透明披露商业关系是赢得读者长期信任的前提。',
    badgeText: '商业披露',
    summaryBox: '当前唯一明确指定的主推机场品牌为光速云；推广展示仅占独立商业横幅与品牌档案说明，绝不影响设备匹配结果、价格排序、客观评测与原创研究。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '推广披露', href: '/disclosure/' }],
    sections: [
      {
        id: 'rules',
        heading: '推广链接管理与隔离规则',
        bullets: [
          '所有获授权推广外链均在临近位置明确标注“含推广链接，通过链接注册可能为本站带来佣金”。',
          '推广外链统一使用 target="_blank" 与 rel="nofollow sponsored noopener" 属性，保持原始参数、大小写与片段完整无篡改。',
          '数据库中的非推广组品牌（JC-035 至 JC-079）强制标注 nonPromotional=true，永不自动补入推广链接或诱导注册。',
          '在构建阶段设置 PROMO_ENABLED=false 可完全隐藏全部商业横幅与推广外链，匹配引擎、比较页与统计研究输出完全一致。',
        ],
      },
    ],
    faqs: [
      {
        question: '推广品牌会在设备匹配器里获得更高分数吗？',
        answer: '绝对不会。匹配引擎代码层根本不读取任何推广标志或佣金字段，关闭推广后结果与排序逐条一致，并有自动化单元测试持续回归校验。',
      },
    ],
    nextStep: { label: '查看光速云品牌档案', href: '/brands/guangsuyun/' },
  },

  'editorial-policy': {
    title: '编辑与评测原则 - 加速测 JiasuCe',
    h1: '编辑与评测原则',
    description: '加速测内容生产遵循证据优先、反伪造、反模板洗稿与用户利益优先的编辑标准。',
    lead: '每一篇专题、对比与教程上线前都须回答同一个问题：这篇文章到底为读者提供了哪些可核对的判断依据或可执行步骤？',
    badgeText: '编辑原则',
    summaryBox: '禁止虚构用户评价、测速截图、注册人数、实时在线量、专家头衔、优惠倒计时或运营年限。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '编辑原则', href: '/editorial-policy/' }],
    sections: [
      {
        id: 'editorial-rules',
        heading: '六项不可妥协的内容底线',
        bullets: [
          '结论与证据对应：涉及数字、占比、条款与限制时标明口径与来源日期。',
          '不隐藏不利边界：明确写出不适用场景、冲突项、未知字段和未实测声明。',
          '无模板批量凑页：不机械生成“品牌 × 设备 × 年份”的空壳门页。',
          '日期真实透明：页面日期一律格式化为 YYYY-MM-DD，不把构建日冒充核验日。',
          '中文排版严谨：避免裸 URL 紧贴中文标点，外部链接规范标注 rel 属性。',
          '持续修正与纠错：发现事实变更时更新并留档，而非悄悄抹去冲突记录。',
        ],
      },
    ],
    faqs: [
      {
        question: 'AI 辅助整理的内容会直接冒充“真人实测”吗？',
        answer: '绝对不会。加速测严格区分程序化核验、编辑整理与真人实测，需要人类审核与实测的事项一律标记 NEEDS_HUMAN_REVIEW 或 BLOCKED。',
      },
    ],
    nextStep: { label: '查看评测方法', href: '/methodology/' },
  },

  'offers': {
    title: '优惠与有效期核对 - 加速测 JiasuCe',
    h1: '优惠与有效期核对：先看适用排除条件，再决定是否使用',
    description: '汇总已授权推广组的优惠码核对提示，重点标明光速云 AMM 优惠码排除项与过期处理规则，绝不虚构折扣力度。',
    lead: '很多优惠码看似能省钱，但实际结算时常有“仅限特定周期”“排除永久包与轻量版”或“仅首单有效”的限制。',
    badgeText: '价格与优惠',
    summaryBox: '本站不预填未核实的折扣百分比，不伪造倒计时。过期优惠按原价计算；所有优惠资格、续费金额与适用套餐一律以结算页实时显示为准。',
    breadcrumbs: [{ name: '首页', href: '/' }, { name: '机场价格', href: '/prices/' }, { name: '优惠核对', href: '/offers/' }],
    sections: [
      {
        id: 'guangsuyun-note',
        heading: '光速云（JC-001）优惠码核对说明',
        paragraphs: [
          '根据项目方提供的资料记录，光速云附带优惠码/邀请码字段 `AMM`。根据数据库第 11 区商业规则：AMM 不预填折扣比例，且明确排除「致敬斯诺克147永久C套餐（JC-001-P01）」与「光速云 · 轻量B版（JC-001-P02）」。使用前请在商家最新结算页面实核是否有效及续费是否恢复原价。',
        ],
        callout: '披露提示：涉及推广链接跳转时，可能为本站带来佣金；本页面不对未核实优惠做降价承诺。',
      },
    ],
    faqs: [
      {
        question: '为什么不列出全网“最新8折优惠码大全”？',
        answer: '绝大多数未经逐一结算验证的折扣码很快过期或存在隐藏排除条款。加速测只展示授权资料中明确可核对的记录，并注明限制条件。',
      },
    ],
    relatedTool: { label: '打开套餐价格计算器', href: '/tools/cost/', desc: '按原价核对真实首付' },
    nextStep: { label: '前往机场价格总览', href: '/prices/' },
  },
};
