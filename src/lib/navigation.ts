export interface NavItem {
  pageId: string;
  order: number;
  label: string;
  href: string;
  groupId: 'brands' | 'devices' | 'clients';
  icon: string;
  tier: 'S++' | 'S+' | 'S' | 'T' | 'A';
  primaryTask: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  entities: string[];
  relatedTool: string;
  nextStepHref: string;
  status: 'implemented';
}

export interface NavGroup {
  id: 'brands' | 'devices' | 'clients';
  title: string;
  subtitle: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    id: 'brands',
    title: '品牌与选择',
    subtitle: '推荐、评测、对比与价格',
    items: [
      {
        pageId: 'NAV-B01', order: 1, label: '机场推荐', href: '/recommend/', groupId: 'brands', icon: 'spark', tier: 'S+',
        primaryTask: '按设备、预算与规则筛选适合的机场方向', primaryKeyword: '机场推荐', secondaryKeywords: ['好用的机场', '靠谱机场', '机场排行'],
        entities: ['机场', '套餐资格', '光速云'], relatedTool: '/tools/device-match/', nextStepHref: '/compare/', status: 'implemented',
      },
      {
        pageId: 'NAV-B02', order: 2, label: '机场评测', href: '/reviews/', groupId: 'brands', icon: 'award', tier: 'S+',
        primaryTask: '核对品牌档案结构、规则完整性与证据状态', primaryKeyword: '机场评测', secondaryKeywords: ['机场测评', '机场体验'],
        entities: ['评测方法', '证据等级', '79家品牌库'], relatedTool: '/tools/speed-analysis/', nextStepHref: '/methodology/', status: 'implemented',
      },
      {
        pageId: 'NAV-B03', order: 3, label: '机场导航', href: '/airports/', groupId: 'brands', icon: 'compass', tier: 'T',
        primaryTask: '全量检索 79 家授权机场实体与核验年份筛选', primaryKeyword: '机场导航', secondaryKeywords: ['机场大全', '老牌机场'],
        entities: ['JC-001', 'JC-079', '品牌目录'], relatedTool: '/compare/', nextStepHref: '/prices/', status: 'implemented',
      },
      {
        pageId: 'NAV-B04', order: 4, label: '品牌对比', href: '/compare/', groupId: 'brands', icon: 'scale', tier: 'T',
        primaryTask: '横向对比多家品牌的设备限制、周期、流量与未知项', primaryKeyword: '品牌对比', secondaryKeywords: ['机场对比', '性价比机场'],
        entities: ['设备限制', '月付资格', '首付成本'], relatedTool: '/tools/cost/', nextStepHref: '/tools/device-match/', status: 'implemented',
      },
      {
        pageId: 'NAV-B05', order: 5, label: '稳定机场', href: '/stable/', groupId: 'brands', icon: 'shield', tier: 'S',
        primaryTask: '用可核验条件定义稳定性与回退策略', primaryKeyword: '稳定机场', secondaryKeywords: ['长期稳定机场', '晚高峰稳定'],
        entities: ['SLA边界', '晚高峰测速', '备用方案'], relatedTool: '/tools/speed-analysis/', nextStepHref: '/backup/', status: 'implemented',
      },
      {
        pageId: 'NAV-B06', order: 6, label: '专线机场', href: '/dedicated/', groupId: 'brands', icon: 'bolt', tier: 'S',
        primaryTask: '区分 IEPL/IPLC/BGP 线路声明与实测证据', primaryKeyword: '专线机场', secondaryKeywords: ['IEPL机场', 'IPLC专线'],
        entities: ['IEPL', 'IPLC', 'BGP', '中转'], relatedTool: '/compare/', nextStepHref: '/knowledge/network/', status: 'implemented',
      },
      {
        pageId: 'NAV-B07', order: 7, label: '机场价格', href: '/prices/', groupId: 'brands', icon: 'tag', tier: 'T',
        primaryTask: '拆分真实月付、折算月均、首付金额与不限时流量包', primaryKeyword: '机场价格', secondaryKeywords: ['机场套餐', '便宜机场', '月付机场'],
        entities: ['716个报价分支', '人民币', '美元'], relatedTool: '/tools/cost/', nextStepHref: '/research/monthly-eligibility/', status: 'implemented',
      },
      {
        pageId: 'NAV-B08', order: 8, label: '备用机场', href: '/backup/', groupId: 'brands', icon: 'layers', tier: 'S',
        primaryTask: '规划低频不限时流量包与双机场容灾策略', primaryKeyword: '备用机场', secondaryKeywords: ['不限时机场', '低频流量包'],
        entities: ['按量计费', '有效期', '回退链路'], relatedTool: '/tools/traffic/', nextStepHref: '/prices/traffic-packs/', status: 'implemented',
      },
    ],
  },
  {
    id: 'devices',
    title: '设备与场景',
    subtitle: '设备匹配与多场景方案',
    items: [
      {
        pageId: 'NAV-D01', order: 9, label: '新手选购', href: '/scenarios/beginner/', groupId: 'devices', icon: 'flag', tier: 'A',
        primaryTask: '避开年付折算与设备限制误区的首次选购清单', primaryKeyword: '新手机场推荐', secondaryKeywords: ['机场怎么选', '新手梯子'],
        entities: ['月付资格', '首付预算', '客户端安装'], relatedTool: '/tools/device-match/', nextStepHref: '/guides/import/', status: 'implemented',
      },
      {
        pageId: 'NAV-D02', order: 10, label: '手机机场', href: '/devices/mobile/', groupId: 'devices', icon: 'phone', tier: 'S+',
        primaryTask: 'Android 与 iOS 移动设备选购、省电与客户端搭配', primaryKeyword: '手机机场', secondaryKeywords: ['安卓机场', '苹果机场', 'iOS机场'],
        entities: ['Android', 'iOS', 'Shadowrocket', 'FlClash', 'v2rayNG'], relatedTool: '/tools/compatibility/', nextStepHref: '/clients/', status: 'implemented',
      },
      {
        pageId: 'NAV-D03', order: 11, label: '电脑机场', href: '/devices/desktop/', groupId: 'devices', icon: 'laptop', tier: 'S+',
        primaryTask: 'Windows、macOS 与 Linux 桌面代理与 TUN/系统代理配置', primaryKeyword: '电脑机场', secondaryKeywords: ['Windows机场', 'Mac机场'],
        entities: ['Windows', 'macOS', 'Linux', 'Clash Verge Rev', 'v2rayN'], relatedTool: '/tools/compatibility/', nextStepHref: '/guides/clash/', status: 'implemented',
      },
      {
        pageId: 'NAV-D04', order: 12, label: '多设备机场', href: '/devices/multiple/', groupId: 'devices', icon: 'devices', tier: 'S++',
        primaryTask: '手机电脑平板与家庭网络同时在线的完整选购与排错支柱', primaryKeyword: '多设备机场', secondaryKeywords: ['家庭机场', '手机电脑共用机场', '同时在线机场'],
        entities: ['设备绑定', '在线IP', '连接并发', '流量估算'], relatedTool: '/tools/device-limit/', nextStepHref: '/research/device-limits/', status: 'implemented',
      },
      {
        pageId: 'NAV-D05', order: 13, label: '远程办公', href: '/scenarios/work/', groupId: 'devices', icon: 'briefcase', tier: 'A',
        primaryTask: '分流规则、IP 稳定需求与办公软件兼容核对', primaryKeyword: '远程办公网络', secondaryKeywords: ['办公机场', 'AI办公网络'],
        entities: ['分流规则', 'DNS', 'IP变动'], relatedTool: '/tools/device-match/', nextStepHref: '/scenarios/meeting/', status: 'implemented',
      },
      {
        pageId: 'NAV-D06', order: 14, label: '视频会议', href: '/scenarios/meeting/', groupId: 'devices', icon: 'video', tier: 'A',
        primaryTask: '抖动、丢包、上行带宽与直连/代理分流判定', primaryKeyword: '视频会议网络', secondaryKeywords: ['Zoom卡顿', '会议延迟'],
        entities: ['抖动', '丢包', 'UDP', '上行吞吐'], relatedTool: '/tools/speed-analysis/', nextStepHref: '/help/timeout/', status: 'implemented',
      },
      {
        pageId: 'NAV-D07', order: 15, label: '在线观影', href: '/scenarios/video/', groupId: 'devices', icon: 'play', tier: 'A',
        primaryTask: '流量消耗估算、倍率计费识别与码率带宽需求', primaryKeyword: '在线观影', secondaryKeywords: ['流媒体网络', '4K流量'],
        entities: ['流量倍率', '码率估算', '套餐容量'], relatedTool: '/tools/traffic/', nextStepHref: '/prices/high-data/', status: 'implemented',
      },
      {
        pageId: 'NAV-D08', order: 16, label: '轻度使用', href: '/scenarios/light/', groupId: 'devices', icon: 'feather', tier: 'A',
        primaryTask: '月用量 10—60GB 用户的低首付与按量防浪费方案', primaryKeyword: '轻度使用机场', secondaryKeywords: ['低频机场', '小流量机场'],
        entities: ['月付小包', '不限时总量', '清零损耗'], relatedTool: '/tools/traffic/', nextStepHref: '/prices/traffic-packs/', status: 'implemented',
      },
    ],
  },
  {
    id: 'clients',
    title: '客户端与教程',
    subtitle: '客户端、配置、排查与原理',
    items: [
      {
        pageId: 'NAV-C01', order: 17, label: '客户端大全', href: '/clients/', groupId: 'clients', icon: 'grid', tier: 'T',
        primaryTask: '覆盖 28 款代理客户端与内核的平台/协议矩阵', primaryKeyword: '机场客户端', secondaryKeywords: ['Clash客户端', '代理软件'],
        entities: ['Clash Verge Rev', 'FlClash', 'sing-box', 'Mihomo', 'Shadowrocket'], relatedTool: '/tools/compatibility/', nextStepHref: '/research/compatibility/', status: 'implemented',
      },
      {
        pageId: 'NAV-C02', order: 18, label: 'Clash 教程', href: '/guides/clash/', groupId: 'clients', icon: 'book', tier: 'S+',
        primaryTask: 'Mihomo 内核时代桌面与移动 Clash 系列完整操作指引', primaryKeyword: 'Clash教程', secondaryKeywords: ['Clash Verge Rev教程', 'FlClash教程'],
        entities: ['Clash YAML', 'Mihomo', 'TUN模式', '系统代理'], relatedTool: '/tools/compatibility/', nextStepHref: '/guides/import/', status: 'implemented',
      },
      {
        pageId: 'NAV-C03', order: 19, label: '订阅导入', href: '/guides/import/', groupId: 'clients', icon: 'download', tier: 'A',
        primaryTask: '区分订阅格式、转换需求、自动更新与安全保管', primaryKeyword: '订阅导入', secondaryKeywords: ['订阅格式', '订阅转换'],
        entities: ['YAML', 'Base64', 'sing-box JSON'], relatedTool: '/tools/diagnosis/', nextStepHref: '/help/subscription/', status: 'implemented',
      },
      {
        pageId: 'NAV-C04', order: 20, label: '订阅失败', href: '/help/subscription/', groupId: 'clients', icon: 'alert', tier: 'A',
        primaryTask: '按状态码、TLS、套餐过期与格式差异定位导入失败', primaryKeyword: '订阅更新失败', secondaryKeywords: ['订阅失败', '订阅报错'],
        entities: ['HTTP状态', '证书时间', '套餐到期'], relatedTool: '/tools/diagnosis/', nextStepHref: '/help/status/', status: 'implemented',
      },
      {
        pageId: 'NAV-C05', order: 21, label: '节点超时', href: '/help/timeout/', groupId: 'clients', icon: 'wifi', tier: 'A',
        primaryTask: '系统时间、DNS、本地代理与节点连通性分层排查', primaryKeyword: '节点全部超时', secondaryKeywords: ['节点超时', '机场连接不上'],
        entities: ['NTP时间', 'DNS泄漏', 'TUN冲突'], relatedTool: '/tools/diagnosis/', nextStepHref: '/speedtest/', status: 'implemented',
      },
      {
        pageId: 'NAV-C06', order: 22, label: '机场测速', href: '/speedtest/', groupId: 'clients', icon: 'gauge', tier: 'S+',
        primaryTask: '正确理解延迟、抖动、丢包、吞吐与测速局限', primaryKeyword: '机场测速', secondaryKeywords: ['晚高峰测速', '为什么测速很快很卡'],
        entities: ['延迟', '抖动', '丢包', '吞吐量'], relatedTool: '/tools/speed-analysis/', nextStepHref: '/speedtest/peak/', status: 'implemented',
      },
      {
        pageId: 'NAV-C07', order: 23, label: '线路协议', href: '/knowledge/network/', groupId: 'clients', icon: 'network', tier: 'A',
        primaryTask: '拆解传输线路与加密协议两层概念，防止混淆', primaryKeyword: '线路协议', secondaryKeywords: ['IEPL和IPLC区别', 'BGP中转'],
        entities: ['IEPL', 'IPLC', 'BGP', 'VLESS', 'Trojan', 'Hysteria2'], relatedTool: '/tools/compatibility/', nextStepHref: '/dedicated/', status: 'implemented',
      },
      {
        pageId: 'NAV-C08', order: 24, label: 'VPN区别', href: '/knowledge/vpn-vs-airport/', groupId: 'clients', icon: 'compare', tier: 'A',
        primaryTask: '客观对比传统商业 VPN 与代理订阅机场的架构与适用场景', primaryKeyword: 'VPN区别', secondaryKeywords: ['机场和VPN哪个好', '代理和VPN'],
        entities: ['VPN', '代理协议', '分流规则', '订阅制'], relatedTool: '/tools/device-match/', nextStepHref: '/scenarios/beginner/', status: 'implemented',
      },
    ],
  },
];

export const ALL_NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((g) => g.items);

export const HOME_QUICK_TASKS = [
  { label: '机场推荐', desc: '按设备与预算筛出候选方向', href: '/recommend/', icon: 'spark' },
  { label: '机场评测', desc: '核对证据等级与条款差异', href: '/reviews/', icon: 'award' },
  { label: '品牌对比', desc: '横向比对设备、周期与未知项', href: '/compare/', icon: 'scale' },
  { label: '使用场景', desc: '新手、办公、观影与轻度分流', href: '/scenarios/', icon: 'compass' },
  { label: '客户端大全', desc: '28 款客户端平台与内核矩阵', href: '/clients/', icon: 'grid' },
  { label: 'Clash 教程', desc: '桌面与移动配置及常见排错', href: '/guides/clash/', icon: 'book' },
] as const;

export const FOOTER_LINKS = [
  {
    title: '核心板块',
    links: [
      { label: '设备匹配器', href: '/tools/device-match/' },
      { label: '多设备机场指南', href: '/devices/multiple/' },
      { label: '品牌导航（79家）', href: '/airports/' },
      { label: '价格与报价分支', href: '/prices/' },
    ],
  },
  {
    title: '实用工具',
    links: [
      { label: '客户端兼容性查询', href: '/tools/compatibility/' },
      { label: '设备限制试算', href: '/tools/device-limit/' },
      { label: '流量倍率计算器', href: '/tools/traffic/' },
      { label: '套餐价格计算器', href: '/tools/cost/' },
    ],
  },
  {
    title: '研究与方法',
    links: [
      { label: '原创研究总览', href: '/research/' },
      { label: '月付资格研究', href: '/research/monthly-eligibility/' },
      { label: '设备限制调查', href: '/research/device-limits/' },
      { label: '评测方法与原则', href: '/methodology/' },
    ],
  },
  {
    title: '站点透明',
    links: [
      { label: '关于加速测', href: '/about/' },
      { label: '推广披露说明', href: '/disclosure/' },
      { label: '编辑与评测原则', href: '/editorial-policy/' },
      { label: '联系与纠错', href: '/contact/' },
      { label: '隐私说明', href: '/privacy/' },
      { label: 'HTML 网站地图', href: '/sitemap/' },
    ],
  },
] as const;
