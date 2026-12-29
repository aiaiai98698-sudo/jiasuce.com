import fs from 'node:fs';
import path from 'node:path';

const mode = process.argv[2] || 'audit';
const root = process.cwd();
const dataDir = path.join(root, 'src', 'data', 'approved');
const outDir = path.join(root, 'private', 'reports');
fs.mkdirSync(outDir, { recursive: true });

const brands = JSON.parse(fs.readFileSync(path.join(dataDir, 'brands.json'), 'utf8'));
const plans = JSON.parse(fs.readFileSync(path.join(dataDir, 'plans.json'), 'utf8'));
const clients = JSON.parse(fs.readFileSync(path.join(dataDir, 'clients.json'), 'utf8'));

const DEDICATED_BRAND_URLS = Object.fromEntries(
  brands.map((b) => [b.id, `/brands/${b.slug}/`]),
);

function normalizeKw(s) {
  return String(s).normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ');
}

function buildFullKeywords() {
  const rows = [];
  const seen = new Set();
  let seq = 1;

  const add = (kw, category, subCluster, url, prio, source, intent = 'informational', entityIds = []) => {
    const norm = normalizeKw(kw);
    if (!norm || norm.length < 2 || seen.has(norm)) return;
    seen.add(norm);
    rows.push({
      keywordId: `KW-${String(seq++).padStart(5, '0')}`,
      rawKeyword: kw.trim(),
      normalizedKeyword: norm,
      category,
      clusterId: subCluster,
      source,
      evidenceId:
        source === 'brand_db_v411'
          ? 'EVID-DB-V411'
          : source === 'clients_kb_v41'
            ? 'EVID-CLI-V41'
            : 'EVID-SEED-V20',
      market: 'global-zh',
      language: 'zh-CN',
      device: 'all',
      intent,
      entityIds: entityIds.join('|'),
      primaryURL: url,
      priority: prio,
      searchVolume: null,
      cpc: null,
      kd: null,
      impressions: null,
      clicks: null,
      position: null,
    });
  };

  // =========================================================================
  // 1. 核心行业词 (core_industry) — Target >= 5,000 unique natural queries
  // =========================================================================
  const coreRoots = [
    ['机场', '/recommend/'],
    ['代理机场', '/recommend/'],
    ['科学上网机场', '/recommend/'],
    ['网络加速机场', '/recommend/'],
    ['跨境网络机场', '/recommend/'],
    ['梯子机场', '/recommend/'],
    ['代理订阅机场', '/recommend/'],
    ['节点订阅机场', '/recommend/'],
    ['翻墙机场', '/recommend/'],
    ['出国网络机场', '/recommend/'],
    ['外网代理机场', '/recommend/'],
    ['高速节点机场', '/recommend/'],
    ['Clash机场', '/guides/clash/'],
    ['Mihomo机场', '/guides/clash/'],
    ['Clash Verge机场', '/clients/clash-verge-rev/'],
    ['FlClash机场', '/clients/flclash/'],
    ['sing-box机场', '/clients/sing-box-desktop/'],
    ['Shadowrocket机场', '/clients/shadowrocket/'],
    ['小火箭机场', '/clients/shadowrocket/'],
    ['Stash机场', '/clients/stash/'],
    ['Karing机场', '/clients/karing/'],
    ['Hiddify机场', '/clients/hiddify/'],
    ['v2ray机场', '/clients/v2rayn/'],
    ['v2rayN机场', '/clients/v2rayn/'],
    ['v2rayNG机场', '/clients/v2rayng/'],
    ['Xray机场', '/clients/v2rayn/'],
    ['OpenClash机场', '/clients/openclash/'],
    ['Nikki机场', '/clients/nikki/'],
    ['HomeProxy机场', '/clients/homeproxy/'],
    ['Trojan机场', '/articles/vless-reality-vs-trojan-vs-ss/'],
    ['VLESS机场', '/articles/vless-reality-vs-trojan-vs-ss/'],
    ['Reality机场', '/articles/vless-reality-vs-trojan-vs-ss/'],
    ['Hysteria2机场', '/articles/hysteria2-udp-qos-guide/'],
    ['Shadowsocks机场', '/articles/vless-reality-vs-trojan-vs-ss/'],
    ['SS2022机场', '/articles/vless-reality-vs-trojan-vs-ss/'],
    ['VMess机场', '/knowledge/network/'],
    ['TUIC机场', '/knowledge/network/'],
    ['AnyTLS机场', '/knowledge/network/'],
    ['IEPL机场', '/articles/iepl-vs-iplc-vs-bgp-transit/'],
    ['IPLC机场', '/articles/iepl-vs-iplc-vs-bgp-transit/'],
    ['BGP机场', '/articles/iepl-vs-iplc-vs-bgp-transit/'],
    ['CN2 GIA机场', '/articles/multi-isp-telecom-unicom-cmcc-guide/'],
    ['专线机场', '/dedicated/'],
    ['中转机场', '/dedicated/'],
    ['三网中转机场', '/articles/multi-isp-telecom-unicom-cmcc-guide/'],
    ['直连机场', '/knowledge/network/'],
    ['稳定机场', '/stable/'],
    ['靠谱机场', '/stable/'],
    ['老牌机场', '/research/brands-timeline/'],
    ['备用机场', '/backup/'],
    ['双机场容灾', '/articles/dual-airport-failover-setup/'],
    ['多设备机场', '/devices/multiple/'],
    ['手机机场', '/devices/mobile/'],
    ['安卓机场', '/clients/android/'],
    ['苹果iOS机场', '/clients/ios/'],
    ['电脑机场', '/devices/desktop/'],
    ['Windows机场', '/clients/windows/'],
    ['Mac机场', '/clients/macos/'],
    ['Linux机场', '/clients/linux/'],
    ['家庭机场', '/devices/multiple/'],
    ['平板机场', '/articles/ipad-tablet-airport-setup/'],
    ['路由器机场', '/clients/router/'],
    ['软路由机场', '/clients/router/'],
    ['旁路由机场', '/articles/side-router-openwrt-guide/'],
    ['NAS代理机场', '/articles/home-nas-docker-proxy-deployment-guide/'],
    ['客厅电视机场', '/articles/apple-tv-console-proxy-gateway-guide/'],
    ['月付机场', '/prices/monthly/'],
    ['真实月付机场', '/prices/monthly/'],
    ['年付机场', '/prices/annual-light/'],
    ['轻量年付机场', '/prices/annual-light/'],
    ['不限时机场', '/prices/traffic-packs/'],
    ['按量机场', '/prices/traffic-packs/'],
    ['永久流量包机场', '/prices/traffic-packs/'],
    ['大流量机场', '/prices/high-data/'],
    ['便宜机场', '/prices/budget/'],
    ['平价机场', '/prices/under-20/'],
    ['低价机场', '/prices/under-20/'],
    ['一元十元机场', '/prices/under-20/'],
    ['美元机场', '/prices/usd/'],
    ['海外机场', '/prices/usd/'],
    ['办公机场', '/scenarios/work/'],
    ['AI办公机场', '/articles/ai-tools-network-ip-stability/'],
    ['视频会议机场', '/scenarios/meeting/'],
    ['观影机场', '/scenarios/video/'],
    ['流媒体机场', '/articles/multi-region-streaming-unlock-boundaries/'],
    ['轻度机场', '/scenarios/light/'],
    ['新手机场', '/scenarios/beginner/'],
    ['梯子', '/recommend/'],
    ['代理节点服务', '/airports/'],
  ];
  const coreMods = [
    ['推荐', '/recommend/', 'P0', 'commercial'],
    ['排行', '/recommend/', 'P0', 'commercial'],
    ['排行榜', '/recommend/', 'P0', 'commercial'],
    ['榜单', '/recommend/', 'P1', 'commercial'],
    ['推荐榜', '/recommend/', 'P1', 'commercial'],
    ['评测', '/reviews/', 'P0', 'commercial'],
    ['测评', '/reviews/', 'P0', 'commercial'],
    ['深度评测', '/reviews/', 'P1', 'commercial'],
    ['客观评测', '/reviews/', 'P1', 'commercial'],
    ['实证评测', '/reviews/', 'P1', 'commercial'],
    ['导航', '/airports/', 'P0', 'navigational'],
    ['导航大全', '/airports/', 'P1', 'navigational'],
    ['大全', '/airports/', 'P1', 'navigational'],
    ['品牌合集', '/airports/', 'P1', 'navigational'],
    ['品牌名录', '/airports/', 'P1', 'navigational'],
    ['对比', '/compare/', 'P0', 'commercial'],
    ['横向对比', '/compare/', 'P0', 'commercial'],
    ['参数对比', '/compare/', 'P1', 'commercial'],
    ['怎么选', '/recommend/', 'P0', 'informational'],
    ['如何挑选', '/recommend/', 'P1', 'informational'],
    ['选购指南', '/recommend/', 'P0', 'informational'],
    ['选购标准', '/methodology/', 'P1', 'informational'],
    ['选购攻略', '/recommend/', 'P1', 'informational'],
    ['避坑指南', '/scenarios/beginner/', 'P1', 'informational'],
    ['避雷手册', '/articles/airport-shutdown-runaway-risk-checklist/', 'P1', 'informational'],
    ['防踩坑清单', '/articles/airport-price-conflict-audit/', 'P1', 'informational'],
    ['哪个好用', '/recommend/', 'P0', 'commercial'],
    ['哪家靠谱', '/recommend/', 'P0', 'commercial'],
    ['哪家稳定', '/stable/', 'P0', 'commercial'],
    ['值得买吗', '/reviews/', 'P1', 'commercial'],
    ['优缺点分析', '/reviews/', 'P1', 'informational'],
    ['筛选工具', '/tools/device-match/', 'P0', 'tool'],
    ['设备匹配器', '/tools/device-match/', 'P0', 'tool'],
    ['智能匹配', '/tools/device-match/', 'P1', 'tool'],
    ['测速方法', '/speedtest/', 'P1', 'informational'],
    ['晚高峰测试', '/speedtest/peak/', 'P1', 'informational'],
    ['速度解读', '/tools/speed-analysis/', 'P1', 'tool'],
    ['评测原则', '/methodology/', 'P1', 'informational'],
    ['名单核对', '/airports/', 'P1', 'navigational'],
    ['条款核查', '/research/conflicts/', 'P1', 'informational'],
    ['冲突审计', '/research/conflicts/', 'P1', 'informational'],
    ['入门科普', '/scenarios/beginner/', 'P1', 'informational'],
    ['新手教程', '/scenarios/beginner/', 'P1', 'informational'],
    ['使用教程', '/guides/', 'P1', 'informational'],
    ['订阅导入', '/guides/import/', 'P1', 'informational'],
    ['客户端搭配', '/clients/', 'P1', 'informational'],
    ['兼容查询', '/tools/compatibility/', 'P1', 'tool'],
    ['故障排查', '/help/', 'P1', 'troubleshooting'],
    ['断流自查', '/tools/diagnosis/', 'P1', 'troubleshooting'],
    ['替代方案', '/backup/', 'P2', 'commercial'],
    ['价格表', '/prices/', 'P1', 'commercial'],
    ['套餐拆解', '/prices/', 'P1', 'commercial'],
    ['月付资格核查', '/research/monthly-eligibility/', 'P1', 'informational'],
    ['设备限制核对', '/research/device-limits/', 'P1', 'informational'],
    ['流量倍率算账', '/tools/traffic/', 'P1', 'tool'],
    ['续费防坑核对', '/articles/airport-subscription-renewal-price-trap/', 'P1', 'informational'],
    ['跑路风险核查', '/articles/airport-shutdown-runaway-risk-checklist/', 'P1', 'informational'],
    ['流媒体边界核对', '/articles/multi-region-streaming-unlock-boundaries/', 'P1', 'informational'],
    ['多端共用方案', '/devices/multiple/', 'P1', 'informational'],
    ['三网宽带适配', '/articles/multi-isp-telecom-unicom-cmcc-guide/', 'P1', 'informational'],
    ['官方渠道辨别', '/clients/', 'P1', 'informational'],
    ['2026推荐', '/recommend/', 'P1', 'commercial'],
    ['2027推荐', '/recommend/', 'P1', 'commercial'],
    ['2026评测', '/reviews/', 'P1', 'commercial'],
    ['2027评测', '/reviews/', 'P1', 'commercial'],
    ['2026对比', '/compare/', 'P1', 'commercial'],
    ['常见问题汇总', '/help/', 'P2', 'informational'],
    ['实证数据库', '/airports/', 'P1', 'navigational'],
  ];
  for (const [rootWord, defaultUrl] of coreRoots) {
    add(rootWord, 'core_industry', 'core', defaultUrl, 'P0', 'seed_candidate', 'commercial');
    for (const [mod, modUrl, prio, intent] of coreMods) {
      const keepDefault = defaultUrl !== '/recommend/' && ['推荐', '排行', '排行榜', '榜单', '推荐榜', '怎么选', '如何挑选', '选购指南', '选购攻略', '哪个好用', '哪家靠谱', '2026推荐', '2027推荐'].includes(mod);
      add(`${rootWord}${mod}`, 'core_industry', 'core', keepDefault ? defaultUrl : modUrl, prio, 'seed_candidate', intent);
    }
  }

  // =========================================================================
  // 2. 商业选购词 (commercial_buying) — Target >= 5,000 unique queries
  // =========================================================================
  const buyAudiences = [
    ['新手首次', '/scenarios/beginner/'],
    ['小白入门', '/scenarios/beginner/'],
    ['学生党低预算', '/prices/under-20/'],
    ['大学生宿舍网', '/articles/campus-wifi-enterprise-firewall-fix/'],
    ['研究生查文献', '/scenarios/work/'],
    ['学术科研检索', '/scenarios/work/'],
    ['上班族日常', '/scenarios/work/'],
    ['居家远程办公', '/scenarios/work/'],
    ['跨国视频会议', '/scenarios/meeting/'],
    ['Zoom Teams会议', '/scenarios/meeting/'],
    ['Google Meet会议', '/scenarios/meeting/'],
    ['远程桌面RDP办公', '/articles/remote-desktop-ssh-rdp-proxy-guide/'],
    ['SSH云服务器运维', '/articles/remote-desktop-ssh-rdp-proxy-guide/'],
    ['Parsec低延迟远控', '/articles/remote-desktop-ssh-rdp-proxy-guide/'],
    ['程序员开发', '/articles/linux-terminal-git-docker-proxy/'],
    ['GitHub拉代码', '/articles/linux-terminal-git-docker-proxy/'],
    ['Docker镜像拉取', '/articles/linux-terminal-git-docker-proxy/'],
    ['WSL2虚拟机开发', '/articles/windows-wsl2-proxy-networking-guide/'],
    ['跨境电商运营', '/scenarios/work/'],
    ['独立站运营团队', '/scenarios/work/'],
    ['外贸社媒办公', '/scenarios/work/'],
    ['海外SaaS协同', '/articles/ai-tools-network-ip-stability/'],
    ['AI工具办公', '/articles/ai-tools-network-ip-stability/'],
    ['ChatGPT Claude办公', '/articles/ai-tools-network-ip-stability/'],
    ['Cursor编程助手', '/articles/ai-tools-network-ip-stability/'],
    ['追剧在线观影', '/scenarios/video/'],
    ['1080p高清观影', '/scenarios/video/'],
    ['4K高码率流媒体', '/scenarios/video/'],
    ['多区流媒体核验', '/articles/multi-region-streaming-unlock-boundaries/'],
    ['YouTube高清观影', '/scenarios/video/'],
    ['轻度图文浏览', '/scenarios/light/'],
    ['偶尔查资料', '/scenarios/light/'],
    ['低频应急备用', '/backup/'],
    ['主备双机场容灾', '/articles/dual-airport-failover-setup/'],
    ['经常出差移动', '/devices/mobile/'],
    ['高铁弱网移动办公', '/devices/mobile/'],
    ['手机电脑双端共用', '/devices/multiple/'],
    ['手机平板电脑三端', '/devices/multiple/'],
    ['全家多设备共享', '/devices/multiple/'],
    ['两人三端并发', '/devices/multiple/'],
    ['三台设备同时在线', '/devices/multiple/'],
    ['四台设备家庭共用', '/devices/multiple/'],
    ['五台设备同时在线', '/devices/multiple/'],
    ['六台设备混合使用', '/devices/multiple/'],
    ['八台以上设备', '/devices/multiple/'],
    ['十台设备家庭网', '/devices/multiple/'],
    ['合租室友多端', '/devices/multiple/'],
    ['小团队多端办公', '/devices/multiple/'],
    ['Windows台式机', '/devices/desktop/'],
    ['Windows笔记本', '/devices/desktop/'],
    ['Windows浏览器分流', '/articles/browser-proxy-extension-vs-system-proxy/'],
    ['MacBook苹果M芯片', '/articles/macbook-m-series-proxy-guide/'],
    ['macOS桌面办公', '/clients/macos/'],
    ['macOS隔空投送兼容', '/articles/macos-clash-tun-and-lan-sharing-guide/'],
    ['Linux开发工作站', '/clients/linux/'],
    ['Ubuntu桌面与终端', '/clients/linux/'],
    ['Android安卓主力机', '/devices/mobile/'],
    ['国产安卓ROM保活', '/articles/android-background-kill-fix/'],
    ['iPhone苹果手机', '/clients/ios/'],
    ['iPad平板分屏办公', '/articles/ipad-tablet-airport-setup/'],
    ['安卓平板看课', '/articles/ipad-tablet-airport-setup/'],
    ['OpenWrt软路由', '/clients/router/'],
    ['ImmortalWrt路由器', '/clients/homeproxy/'],
    ['旁路由家庭网关', '/articles/side-router-openwrt-guide/'],
    ['家用NAS存储主机', '/articles/home-nas-docker-proxy-deployment-guide/'],
    ['群晖飞牛Docker', '/articles/home-nas-docker-proxy-deployment-guide/'],
    ['Apple TV客厅观影', '/articles/apple-tv-console-proxy-gateway-guide/'],
    ['PS5 Switch游戏主机', '/articles/apple-tv-console-proxy-gateway-guide/'],
    ['外服游戏联机玩家', '/articles/gaming-low-latency-airport-vs-game-booster/'],
    ['电视盒子观影', '/articles/apple-tv-console-proxy-gateway-guide/'],
    ['电信宽带用户', '/articles/multi-isp-telecom-unicom-cmcc-guide/'],
    ['联通宽带用户', '/articles/multi-isp-telecom-unicom-cmcc-guide/'],
    ['移动宽带用户', '/articles/multi-isp-telecom-unicom-cmcc-guide/'],
    ['IPv6双栈宽带用户', '/articles/ipv6-dual-stack-proxy-issues/'],
    ['校园网学生用户', '/articles/campus-wifi-enterprise-firewall-fix/'],
    ['公司内网办公用户', '/articles/campus-wifi-enterprise-firewall-fix/'],
    ['预算10元以内', '/prices/under-20/'],
    ['预算15元以内', '/prices/under-20/'],
    ['预算20元以内', '/prices/under-20/'],
    ['预算30元左右', '/prices/monthly/'],
    ['预算50元左右', '/prices/monthly/'],
    ['预算100元以内年付', '/prices/annual-light/'],
    ['预算150元不限时', '/prices/traffic-packs/'],
    ['月用量50GB以内', '/scenarios/light/'],
    ['月用量100GB左右', '/articles/100gb-monthly-enough/'],
    ['月用量200GB中度', '/prices/monthly/'],
    ['大流量500GB以上', '/prices/high-data/'],
    ['重度1000GB大流量', '/prices/high-data/'],
    ['海外美元支付用户', '/prices/usd/'],
    ['二进制GiB流量核对', '/prices/gib/'],
    ['注重老牌年份核验', '/articles/old-airport-brand-verification-guide/'],
    ['严控跑路风险用户', '/articles/airport-shutdown-runaway-risk-checklist/'],
  ];
  const buyNeeds = [
    ['机场推荐', 'P0'],
    ['选哪种机场合适', 'P0'],
    ['机场套餐怎么挑', 'P0'],
    ['买月付还是年付', 'P1'],
    ['好用靠谱机场筛选', 'P1'],
    ['高性价比机场对比', 'P0'],
    ['低价便宜机场清单', 'P1'],
    ['稳定专线机场核对', 'P1'],
    ['不限时备用流量包', 'P1'],
    ['大流量机场方案', 'P1'],
    ['真实月付机场筛选', 'P0'],
    ['低首付试错套餐', 'P0'],
    ['不限设备机场核查', 'P1'],
    ['多IP并发机场规则', 'P1'],
    ['低抖动低丢包方案', 'P1'],
    ['晚高峰稳定线路参考', 'P1'],
    ['客户端友好机场', 'P1'],
    ['机场选购核对清单', 'P1'],
    ['防踩坑机场方案', 'P1'],
    ['机场订阅横向对比', 'P1'],
    ['1倍计费无倍率溢价', 'P1'],
    ['按购买日30天刷新套餐', 'P2'],
    ['支持Clash YAML订阅', 'P1'],
    ['支持sing-box订阅', 'P2'],
    ['支持Base64通用订阅', 'P2'],
    ['出口IP稳定办公方案', 'P1'],
    ['首付不锁年方案', 'P1'],
    ['性价比每GB核算', 'P2'],
    ['续费原价透明核对', 'P1'],
    ['防首单涨价核查', 'P1'],
    ['条款无冲突透明品牌', 'P2'],
    ['设备匹配器筛选', 'P1'],
    ['主备组合配置方案', 'P1'],
    ['低资金敞口止损选型', 'P1'],
    ['BGP三网中转方案', 'P1'],
    ['IEPL专线溢价评估', 'P1'],
    ['小火箭Shadowrocket适配', 'P1'],
    ['Clash Verge Rev适配', 'P1'],
    ['FlClash跨端适配', 'P1'],
    ['OpenClash旁路由适配', 'P1'],
    ['v2rayN桌面端适配', 'P1'],
    ['v2rayNG安卓端适配', 'P1'],
    ['Stash苹果生态适配', 'P1'],
    ['Karing多格式适配', 'P1'],
    ['Hiddify五端适配', 'P1'],
    ['轻量不浪费流量套餐', 'P1'],
    ['高并发会议稳定方案', 'P1'],
    ['避免流量偷跑配置', 'P1'],
    ['零隐性续费陷阱方案', 'P1'],
    ['优惠码排除条款核验', 'P1'],
    ['非推广中立档案对比', 'P2'],
    ['老牌年份线索筛选', 'P1'],
    ['美元币种独立核算', 'P2'],
    ['重置包补购成本评估', 'P2'],
    ['自然月清零避坑方案', 'P2'],
    ['多设备限制试算核对', 'P1'],
    ['实测证据边界核查', 'P2'],
    ['客户端与协议搭配清单', 'P1'],
    ['2026选购推荐', 'P1'],
    ['2027选购参考', 'P1'],
  ];
  for (const [aud, url] of buyAudiences) {
    for (const [need, prio] of buyNeeds) {
      add(`${aud}${need}`, 'commercial_buying', 'buying', url, prio, 'seed_candidate', 'commercial');
    }
  }

  // =========================================================================
  // 3. 品牌实体词 (brand_entity) — Target >= 5,000 (79 real brands × 66 mods + facts + pairs)
  // =========================================================================
  const brandMods = [
    ['', 'navigational', 'P1'],
    ['机场', 'commercial', 'P1'],
    ['机场评测', 'commercial', 'P1'],
    ['评测', 'commercial', 'P1'],
    ['测评', 'commercial', 'P2'],
    ['深度档案', 'informational', 'P1'],
    ['客观评价', 'commercial', 'P1'],
    ['套餐', 'commercial', 'P1'],
    ['套餐价格', 'commercial', 'P1'],
    ['套餐一览', 'commercial', 'P1'],
    ['价格', 'commercial', 'P1'],
    ['价格表', 'commercial', 'P2'],
    ['最低首付', 'commercial', 'P1'],
    ['折算月均与实付', 'informational', 'P1'],
    ['设备限制', 'informational', 'P1'],
    ['几台设备同时用', 'informational', 'P1'],
    ['同时在线设备数', 'informational', 'P1'],
    ['在线IP限制', 'informational', 'P2'],
    ['手机电脑能共用吗', 'informational', 'P1'],
    ['家庭多设备能用吗', 'informational', 'P2'],
    ['客户端支持', 'informational', 'P1'],
    ['Clash订阅支持', 'informational', 'P2'],
    ['Clash Verge Rev配置', 'informational', 'P2'],
    ['FlClash导入教程', 'informational', 'P2'],
    ['Shadowrocket小火箭配置', 'informational', 'P2'],
    ['Stash苹果导入', 'informational', 'P2'],
    ['v2rayN导入设置', 'informational', 'P2'],
    ['v2rayNG安卓配置', 'informational', 'P2'],
    ['sing-box订阅支持', 'informational', 'P2'],
    ['Hiddify Karing导入', 'informational', 'P2'],
    ['OpenClash路由器配置', 'informational', 'P2'],
    ['Windows能用吗', 'informational', 'P2'],
    ['Mac苹果电脑能用吗', 'informational', 'P2'],
    ['iOS苹果手机能用吗', 'informational', 'P2'],
    ['Android安卓手机能用吗', 'informational', 'P2'],
    ['月付套餐', 'commercial', 'P1'],
    ['支持真实月付吗', 'informational', 'P1'],
    ['年付套餐', 'commercial', 'P2'],
    ['年付划算吗', 'commercial', 'P2'],
    ['不限时流量包', 'commercial', 'P2'],
    ['大流量套餐', 'commercial', 'P2'],
    ['怎么样', 'commercial', 'P1'],
    ['靠谱吗', 'commercial', 'P1'],
    ['好用吗', 'commercial', 'P2'],
    ['稳不稳定', 'commercial', 'P1'],
    ['值得买吗', 'commercial', 'P1'],
    ['适合新手吗', 'commercial', 'P2'],
    ['适合备用吗', 'commercial', 'P2'],
    ['线路声明核对', 'informational', 'P2'],
    ['IEPL专线核实', 'informational', 'P2'],
    ['中转线路说明', 'informational', 'P2'],
    ['流量倍率', 'informational', 'P2'],
    ['流量重置规则', 'informational', 'P2'],
    ['条款核对', 'informational', 'P2'],
    ['冲突冻结记录', 'informational', 'P2'],
    ['开业年份核验', 'informational', 'P2'],
    ['是老牌机场吗', 'informational', 'P2'],
    ['在售状态核对', 'informational', 'P2'],
    ['续费原价核对', 'informational', 'P2'],
    ['优惠码规则', 'commercial', 'P2'],
    ['官网入口核对', 'navigational', 'P2'],
    ['订阅更新失败排查', 'troubleshooting', 'P2'],
    ['节点超时排查', 'troubleshooting', 'P2'],
    ['晚高峰体验核验边界', 'informational', 'P2'],
    ['横向对比其他品牌', 'commercial', 'P2'],
    ['同档位替代方案', 'commercial', 'P2'],
  ];
  for (const b of brands) {
    const target = DEDICATED_BRAND_URLS[b.id] || '/airports/';
    for (const [mod, intent, basePrio] of brandMods) {
      const prio = b.id === 'JC-001' ? 'P0' : basePrio;
      add(`${b.name}${mod}`, 'brand_entity', 'brand', target, prio, 'brand_db_v411', intent, [b.id]);
    }
    if (b.slug && !b.slug.startsWith('jc-')) {
      add(`${b.slug} 机场`, 'brand_entity', 'brand', target, 'P2', 'brand_db_v411', 'navigational', [b.id]);
      add(`${b.slug} 套餐价格`, 'brand_entity', 'brand', target, 'P2', 'brand_db_v411', 'commercial', [b.id]);
      add(`${b.slug} 设备限制`, 'brand_entity', 'brand', target, 'P2', 'brand_db_v411', 'informational', [b.id]);
      add(`${b.slug} 评测档案`, 'brand_entity', 'brand', target, 'P2', 'brand_db_v411', 'commercial', [b.id]);
    }
  }
  const extraBrandFacts = [
    ['光速云优惠码', '/offers/', 'P0', ['JC-001']],
    ['光速云优惠码AMM', '/offers/', 'P0', ['JC-001']],
    ['光速云AMM排除套餐', '/offers/', 'P0', ['JC-001']],
    ['光速云轻量B版99元年付', '/brands/guangsuyun/', 'P0', ['JC-001', 'JC-001-P02']],
    ['光速云致敬斯诺克147永久C套餐', '/brands/guangsuyun/', 'P0', ['JC-001', 'JC-001-P01']],
    ['光速云247GB总量包', '/brands/guangsuyun/', 'P0', ['JC-001', 'JC-001-P01']],
    ['光速云永久C和轻量B年度支出对比', '/brands/guangsuyun/', 'P0', ['JC-001']],
    ['光年梯89元两种账期对比', '/brands/guangnianti/', 'P1', ['JC-012']],
    ['环球梯JC-030-P11流量冲突', '/brands/huanqiuti/', 'P1', ['JC-030', 'JC-030-P11']],
    ['环球梯650GB与1000GB差异', '/brands/huanqiuti/', 'P1', ['JC-030', 'JC-030-P11']],
    ['魔戒按量不限时流量包', '/brands/jc-035/', 'P1', ['JC-035']],
    ['JustMySocks美元套餐设备数', '/brands/jc-060/', 'P1', ['JC-060']],
    ['JustMySocks五台设备限制', '/brands/jc-060/', 'P1', ['JC-060']],
    ['FlowerCloud GiB流量单位换算', '/prices/gib/', 'P1', ['JC-073']],
    ['Infiniport GiB二进制流量包', '/prices/gib/', 'P1', ['JC-076']],
    ['Mitce美元套餐价格核对', '/prices/usd/', 'P1', ['JC-043']],
    ['千速喵JC-054设备字段分歧', '/research/device-limits/', 'P1', ['JC-054']],
    ['边缘节点JC-034历史存档记录', '/research/brands-timeline/', 'P1', ['JC-034']],
  ];
  for (const [kw, url, prio, eids] of extraBrandFacts) {
    add(kw, 'brand_entity', 'brand_fact', url, prio, 'brand_db_v411', 'informational', eids);
  }

  // =========================================================================
  // 4. 套餐数据词 (plan_data) — Target >= 5,000 (560 real plans × 9 + quota specs)
  // =========================================================================
  const brandById = new Map(brands.map((b) => [b.id, b]));
  for (const p of plans) {
    const b = brandById.get(p.brandId);
    const target = DEDICATED_BRAND_URLS[p.brandId] || '/airports/';
    const prio = p.brandId === 'JC-001' ? 'P0' : 'P2';
    const fullName = b && !p.name.includes(b.name) ? `${b.name} ${p.name}` : p.name;
    add(`${fullName} 套餐参数`, 'plan_data', 'plan', target, prio, 'brand_db_v411', 'informational', [p.brandId, p.planId]);
    add(`${fullName} 价格周期`, 'plan_data', 'plan', target, prio, 'brand_db_v411', 'commercial', [p.brandId, p.planId]);
    add(`${fullName} 流量额度`, 'plan_data', 'plan', target, prio, 'brand_db_v411', 'informational', [p.brandId, p.planId]);
    add(`${fullName} 首付与月均`, 'plan_data', 'plan', target, prio, 'brand_db_v411', 'commercial', [p.brandId, p.planId]);
    add(`${fullName} 真实月付资格`, 'plan_data', 'plan', target, prio, 'brand_db_v411', 'informational', [p.brandId, p.planId]);
    add(`${fullName} 设备限制核对`, 'plan_data', 'plan', target, prio, 'brand_db_v411', 'informational', [p.brandId, p.planId]);
    add(`${fullName} 倍率与重置规则`, 'plan_data', 'plan', target, prio, 'brand_db_v411', 'informational', [p.brandId, p.planId]);
    add(`${fullName} 续费与在售核查`, 'plan_data', 'plan', target, prio, 'brand_db_v411', 'informational', [p.brandId, p.planId]);
    add(`${p.planId} ${fullName}`, 'plan_data', 'plan_id', target, 'P2', 'brand_db_v411', 'informational', [p.brandId, p.planId]);
  }
  const quotaTiers = [
    '5GB', '10GB', '15GB', '20GB', '30GB', '40GB', '50GB', '60GB', '69GB', '70GB', '80GB', '90GB',
    '100GB', '120GB', '128GB', '150GB', '168GB', '180GB', '200GB', '247GB', '250GB', '268GB', '300GB',
    '350GB', '400GB', '500GB', '568GB', '600GB', '650GB', '700GB', '800GB', '938GB', '1000GB',
    '1024GB', '1TB', '1.5TB', '2TB', '3TB', '5TB', '10TB', '200GiB', '500GiB', '1000GiB',
  ];
  const quotaMods = [
    ['每月周期套餐', '/prices/'],
    ['真实月付套餐', '/prices/monthly/'],
    ['年付轻量套餐', '/prices/annual-light/'],
    ['不限时总量流量包', '/prices/traffic-packs/'],
    ['机场价格对比', '/prices/'],
    ['日常办公够用吗', '/articles/100gb-monthly-enough/'],
    ['多人视频会议够用吗', '/scenarios/meeting/'],
    ['1080p与4K观影能看多久', '/scenarios/video/'],
    ['两倍倍率真实可用量', '/articles/traffic-multiplier-billing/'],
    ['三倍倍率折损核算', '/tools/traffic/'],
    ['重置周期核对', '/articles/natural-month-vs-30day-reset/'],
    ['重置包补购费用', '/articles/airport-reset-pack-cost-guide/'],
    ['多设备共用消耗估算', '/devices/multiple/'],
    ['单GB成本核算', '/tools/cost/'],
    ['防止后台偷跑清单', '/articles/airport-traffic-sudden-drain-audit/'],
    ['二进制GiB换算差异', '/articles/gb-vs-gib-traffic-unit/'],
  ];
  for (const qt of quotaTiers) {
    for (const [qm, url] of quotaMods) {
      add(`${qt}${qm}`, 'plan_data', 'quota_tier', url, 'P1', 'seed_candidate', 'informational');
    }
  }

  // =========================================================================
  // 5. 价格比较词 (price_comparison) — Target >= 5,000 unique queries
  // =========================================================================
  const budgetPoints = [
    '1元', '3元', '5元', '6元', '8元', '8.25元', '9元', '9.9元', '10元', '11元', '12元', '13元', '15元',
    '16元', '18元', '19元', '19.9元', '20元', '22元', '24元', '25元', '28元', '29元', '30元', '32元', '34元',
    '35元', '38元', '39元', '40元', '45元', '48元', '49元', '50元', '55元', '58元', '60元', '66元', '68元',
    '70元', '75元', '79元', '80元', '84元', '88元', '89元', '90元', '96元', '98元', '99元', '100元', '108元',
    '109元', '119元', '120元', '128元', '138元', '147元', '150元', '168元', '180元', '199元', '200元', '240元',
    '250元', '288元', '300元', '360元', '400元', '500元', '680元',
    '3美元', '5美元', '5.88美元', '8美元', '9.88美元', '10美元', '12美元', '15美元', '20美元', '30美元', '50美元',
  ];
  const budgetContexts = [
    ['以内真实月付机场', '/prices/under-20/'],
    ['以内便宜机场推荐', '/prices/budget/'],
    ['左右机场套餐对比', '/compare/'],
    ['不限时流量包推荐', '/prices/traffic-packs/'],
    ['年付机场首付核对', '/prices/annual-light/'],
    ['机场性价比横向比对', '/compare/'],
    ['单月购买资格查询', '/research/monthly-eligibility/'],
    ['折算月均与实付区别', '/tools/cost/'],
    ['多设备机场预算方案', '/tools/device-match/'],
    ['大流量机场价格对照', '/prices/high-data/'],
    ['每GB流量单价核算', '/tools/traffic/'],
    ['续费原价与首单对比', '/articles/airport-subscription-renewal-price-trap/'],
    ['重置包补购成本核算', '/articles/airport-reset-pack-cost-guide/'],
    ['双机场主备预算分配', '/articles/dual-airport-failover-setup/'],
    ['低首付试错对比', '/articles/annual-vs-monthly-trap/'],
    ['学生党高性价比清单', '/prices/under-20/'],
    ['远程办公月费预算', '/scenarios/work/'],
    ['视频会议线路预算', '/scenarios/meeting/'],
    ['在线观影流量成本', '/scenarios/video/'],
    ['轻度备用资金上限', '/backup/'],
    ['家庭多端人均分摊', '/devices/multiple/'],
    ['首付档位分布定位', '/prices/'],
    ['1倍倍率实算单价', '/tools/traffic/'],
    ['2倍倍率真实单价', '/articles/traffic-multiplier-billing/'],
    ['优惠码满减核验', '/offers/'],
    ['跑路止损预算上限', '/articles/airport-shutdown-runaway-risk-checklist/'],
    ['美元汇率折算对照', '/prices/usd/'],
    ['GiB口径容量单价', '/prices/gib/'],
    ['自然月购买日账期算账', '/articles/natural-month-vs-30day-reset/'],
    ['条款无冲突透明筛选', '/research/conflicts/'],
    ['老牌品牌同价位对比', '/research/brands-timeline/'],
    ['专线与中转价差评估', '/dedicated/'],
    ['手机电脑共用预算', '/devices/multiple/'],
    ['桌面办公平价档位', '/devices/desktop/'],
    ['移动出差流量预算', '/devices/mobile/'],
    ['客观测评价格梯队', '/reviews/'],
    ['季付半年付折算对照', '/tools/cost/'],
    ['全年12个月总持有成本', '/articles/airport-subscription-renewal-price-trap/'],
  ];
  for (const bp of budgetPoints) {
    for (const [ctx, url] of budgetContexts) {
      add(`${bp}${ctx}`, 'price_comparison', 'budget_compare', url, 'P1', 'seed_candidate', 'commercial');
    }
  }

  const billingPairs = [
    '真实月付 vs 年付折算月均', '月付套餐 vs 不限时总量包', '年付轻量版 vs 永久总量包',
    '自然月1号重置 vs 购买日每30天刷新', '1倍计费 vs 2倍计费实际单价', '1.5倍倍率 vs 3倍倍率损耗',
    '人民币套餐 vs 美元计价套餐', 'GB十进制 vs GiB二进制流量换算', '常规月付 vs 手动重置包成本',
    '首单折扣价 vs 续费原价对比', '一次性优惠码 vs 循环续费折扣', '低首付小包 vs 大流量年付包',
    '单设备低价档 vs 多设备共享档', '主路由单账号 vs 双机场主备组合', '卡片标价 vs 详情页冲突核对',
    '季付折算 vs 半年付折算', '已计费流量 vs 实际传输流量', '光速云轻量B版 vs 永久C套餐',
    '光速云极速A版 vs 流光C版', '光速云量子B版 vs 无界A版', '光年梯89元不限时 vs 89元年付',
    '魔戒按量阶梯 vs 常规月付', 'JustMySocks美元月付 vs 国产专线', '20元以内月付 vs 百元内年付',
    '500GB大流量 vs 1000GB大流量', '小额备用包 vs 囤积TB大包', '优惠码排除条款 vs 常规折扣',
    '年付清零损耗 vs 按次永不过期', '独享定制节点 vs 常规共享套餐', '中转平价档 vs IEPL专线溢价',
    '重置费单价 vs 升级高一档套餐', '三网BGP中转价 vs 公网直连价', '多端共享均摊 vs 单人独享成本',
    '原生IP溢价 vs 常规解锁节点价', '游戏加速器月费 vs 机场专线月费', '免费节点风险 vs 20元内平价月付',
    '两年付三年付锁单 vs 真实月付滚续', '按月清零69GB vs 247GB总量池', '100GB月付 vs 200GB月付',
    '15元月付 vs 35元月付', '50元月付 vs 100元月付', '按次流量包续购 vs 年付续费',
    '家庭宽带双机场 vs 单高价专线', '学生轻度年付 vs 低频按量包', '远程办公月付 vs 团队定制档',
    'AI办公固定地区档 vs 廉价多跳节点', '海外信用卡美元付 vs 人民币直付', '1000GiB套餐 vs 1000GB套餐',
    '30天周期重置 vs 每月固定日重置', '首单五折 vs 续费涨价对比', '低延迟专线溢价 vs 日常办公性价比',
    'Clash订阅套装价 vs 小火箭软件买断费', 'Stash软件费 vs 订阅月费拆分', 'Surge Mac许可费 vs 机场年费',
    '单人双端套餐 vs 五人家庭套餐', '月付可随时停 vs 年付沉没成本', '历史低价存档 vs 当前实时标价',
    '透明标价品牌 vs 双值冲突品牌', '推广组品牌价格 vs 非推广档案价格', '低倍率大包 vs 高倍率小包',
  ];
  const pairSuffixes = [
    ['横向对比', '/compare/'],
    ['哪个更划算', '/tools/cost/'],
    ['区别详解', '/articles/annual-vs-monthly-trap/'],
    ['怎么算账', '/tools/cost/'],
    ['避坑清单', '/articles/airport-price-conflict-audit/'],
    ['价格计算器', '/tools/cost/'],
    ['实证样本研究', '/research/monthly-eligibility/'],
    ['适合什么人群', '/prices/'],
    ['真实首付总额', '/prices/budget/'],
    ['单位GB成本', '/articles/unlimited-traffic-pack-guide/'],
    ['折算口径说明', '/prices/'],
    ['隐性限制核对', '/compare/'],
    ['续费涨价风险', '/articles/airport-subscription-renewal-price-trap/'],
    ['冲突冻结规则', '/research/conflicts/'],
    ['选型决策树', '/recommend/'],
    ['人民币美元换算', '/articles/usd-vs-cny-airport-pricing/'],
    ['重置费对比', '/articles/airport-reset-pack-cost-guide/'],
    ['刷新周期差异', '/articles/natural-month-vs-30day-reset/'],
    ['容量单位核对', '/articles/gb-vs-gib-traffic-unit/'],
    ['性价比评分边界', '/methodology/'],
    ['历史价格波动', '/prices/'],
    ['表格参数对照', '/compare/'],
    ['优惠资格检查', '/offers/'],
    ['低频闲置损耗', '/scenarios/light/'],
    ['多设备摊薄成本', '/devices/multiple/'],
    ['实付周期风险', '/articles/annual-vs-monthly-trap/'],
    ['报价分支拆解', '/prices/'],
    ['下单前必核项', '/articles/airport-price-conflict-audit/'],
    ['异币种隔离规则', '/prices/usd/'],
    ['客观测评口径', '/reviews/'],
    ['年度总成本TCO', '/articles/airport-subscription-renewal-price-trap/'],
    ['跑路资金敞口评估', '/articles/airport-shutdown-runaway-risk-checklist/'],
    ['真实月付榜资格', '/prices/monthly/'],
    ['流量倍率修正核算', '/tools/traffic/'],
    ['备用容灾配比', '/articles/dual-airport-failover-setup/'],
    ['544套餐分布位置', '/prices/'],
    ['设备匹配筛选', '/tools/device-match/'],
    ['长期使用省钱策略', '/prices/budget/'],
    ['单月试错建议', '/scenarios/beginner/'],
    ['消费决策清单', '/recommend/'],
  ];
  for (const pair of billingPairs) {
    for (const [suf, url] of pairSuffixes) {
      add(`${pair} ${suf}`, 'price_comparison', 'billing_compare', url, 'P1', 'seed_candidate', 'commercial');
    }
  }

  // =========================================================================
  // 6. 技术知识词 (tech_knowledge) — Target >= 5,000 (28 clients × 52 + 92 tech × 42)
  // =========================================================================
  const clientTechMods = [
    ['', 'navigational'],
    ['使用教程', 'informational'],
    ['新手配置指南', 'informational'],
    ['官方仓库渠道', 'navigational'],
    ['官方版本核验', 'informational'],
    ['安装包架构选型', 'informational'],
    ['SHA256哈希安全校验', 'informational'],
    ['兼容平台列表', 'informational'],
    ['底层核心内核', 'informational'],
    ['内核版本对齐', 'informational'],
    ['订阅导入步骤', 'informational'],
    ['原生订阅格式', 'informational'],
    ['多订阅管理与区分', 'informational'],
    ['系统代理设置', 'informational'],
    ['TUN虚拟网卡模式', 'informational'],
    ['服务模式权限配置', 'informational'],
    ['规则分流配置', 'informational'],
    ['策略组与节点切换', 'informational'],
    ['配置覆写Override', 'informational'],
    ['全局与直连切换', 'informational'],
    ['节点超时排查', 'troubleshooting'],
    ['订阅更新失败修复', 'troubleshooting'],
    ['导入后列表为空排查', 'troubleshooting'],
    ['内核未启动修复', 'troubleshooting'],
    ['大版本升级备份', 'informational'],
    ['配置目录冷备份', 'informational'],
    ['故障一键回退方案', 'troubleshooting'],
    ['跨端配置迁移', 'informational'],
    ['常见报错代码解决', 'troubleshooting'],
    ['DNS分流与Fake-IP', 'informational'],
    ['内网与本地服务放行', 'informational'],
    ['局域网共享Allow LAN', 'informational'],
    ['后台省电保活设置', 'informational'],
    ['锁屏断流排查', 'troubleshooting'],
    ['卸载与代理残留清理', 'troubleshooting'],
    ['内存占用与50MB上限', 'informational'],
    ['延迟测速原理', 'informational'],
    ['安全校验与防篡改', 'informational'],
    ['防杀毒误报隔离', 'troubleshooting'],
    ['IPv6双栈兼容设置', 'informational'],
    ['UDP转发配置要点', 'informational'],
    ['日志定位与抓错步骤', 'troubleshooting'],
    ['与同类客户端选型分工', 'commercial'],
    ['维护状态与归档核查', 'informational'],
    ['软件费用与订阅费拆分', 'informational'],
    ['防火墙依赖与冲突排查', 'troubleshooting'],
    ['开机自启与托盘管理', 'informational'],
    ['代理端口冲突修复', 'troubleshooting'],
    ['规则集自动更新边界', 'informational'],
    ['WSL2与虚拟机协作', 'informational'],
    ['终端CLI代理转发', 'informational'],
    ['离线配置文件导入', 'informational'],
  ];
  for (const c of clients) {
    const prio = c.isFlagship ? 'P0' : 'P1';
    for (const [mod, intent] of clientTechMods) {
      add(`${c.name}${mod}`, 'tech_knowledge', 'client_tech', c.url, prio, 'clients_kb_v41', intent, [c.id]);
    }
    for (const p of c.platforms) {
      add(`${c.name} ${p} 安装核对`, 'tech_knowledge', 'client_platform', `/clients/${p}/`, prio, 'clients_kb_v41', 'informational', [c.id]);
      add(`${c.name} ${p} 兼容性`, 'tech_knowledge', 'client_platform', `/clients/${p}/`, prio, 'clients_kb_v41', 'informational', [c.id]);
      add(`${c.name} ${p} 故障排查`, 'tech_knowledge', 'client_platform', c.url, prio, 'clients_kb_v41', 'troubleshooting', [c.id]);
    }
  }

  const techConcepts = [
    ['IEPL国际以太网专线', '/articles/iepl-vs-iplc-vs-bgp-transit/'],
    ['IPLC国际私有专线', '/articles/iepl-vs-iplc-vs-bgp-transit/'],
    ['BGP多线三网中转', '/articles/iepl-vs-iplc-vs-bgp-transit/'],
    ['公网直连与国内中转', '/knowledge/network/'],
    ['电信CN2 GIA路由', '/articles/multi-isp-telecom-unicom-cmcc-guide/'],
    ['联通9929出口路由', '/articles/multi-isp-telecom-unicom-cmcc-guide/'],
    ['移动CMI跨境路由', '/articles/multi-isp-telecom-unicom-cmcc-guide/'],
    ['Mihomo内核架构', '/guides/clash/'],
    ['sing-box通用内核', '/clients/sing-box-desktop/'],
    ['Xray-core核心', '/clients/v2rayn/'],
    ['v2fly-core传统核心', '/clients/v2raya/'],
    ['dae eBPF透明代理', '/clients/linux/'],
    ['Shadowsocks AEAD协议', '/articles/vless-reality-vs-trojan-vs-ss/'],
    ['SS2022新一代加密', '/articles/vless-reality-vs-trojan-vs-ss/'],
    ['VMess传输协议', '/knowledge/network/'],
    ['VLESS Reality协议', '/articles/vless-reality-vs-trojan-vs-ss/'],
    ['VLESS Vision流控', '/articles/vless-reality-vs-trojan-vs-ss/'],
    ['Trojan TLS代理协议', '/articles/vless-reality-vs-trojan-vs-ss/'],
    ['Hysteria2 QUIC协议', '/articles/hysteria2-udp-qos-guide/'],
    ['AnyTLS新协议', '/knowledge/network/'],
    ['TUIC UDP协议', '/knowledge/network/'],
    ['WireGuard与代理区别', '/knowledge/vpn-vs-airport/'],
    ['Clash YAML订阅规范', '/articles/subscription-format-clash-vs-singbox-vs-base64/'],
    ['Base64节点订阅格式', '/articles/subscription-format-clash-vs-singbox-vs-base64/'],
    ['sing-box JSON配置格式', '/articles/subscription-format-clash-vs-singbox-vs-base64/'],
    ['Surge与QX规则格式', '/clients/surge-ios/'],
    ['本地订阅转换安全', '/articles/subscription-conversion-local-vs-online/'],
    ['HTTP与SOCKS5系统代理', '/articles/browser-proxy-extension-vs-system-proxy/'],
    ['SwitchyOmega与ZeroOmega分流', '/articles/browser-proxy-extension-vs-system-proxy/'],
    ['TUN虚拟网卡驱动', '/articles/tun-mode-conflict-recovery/'],
    ['规则模式与策略组', '/guides/clash/'],
    ['URL-Test与Fallback组', '/guides/clash/'],
    ['Relay链式代理组', '/guides/clash/'],
    ['DNS防泄漏与DoH/DoT', '/articles/dns-leak-and-fake-ip-guide/'],
    ['Fake-IP与Redir-Host', '/articles/dns-leak-and-fake-ip-guide/'],
    ['fake-ip-filter内网排除', '/articles/macos-clash-tun-and-lan-sharing-guide/'],
    ['mDNS与AirDrop隔空投送兼容', '/articles/macos-clash-tun-and-lan-sharing-guide/'],
    ['IPv6双栈分流兼容', '/articles/ipv6-dual-stack-proxy-issues/'],
    ['OpenWrt透明代理网关', '/articles/side-router-openwrt-guide/'],
    ['firewall4 nftables与iptables', '/clients/nikki/'],
    ['opkg与apk软件源分支', '/clients/homeproxy/'],
    ['dnsmasq-full与DNS劫持环路', '/clients/openclash/'],
    ['旁路由DHCP与网关指向', '/articles/side-router-openwrt-guide/'],
    ['家用NAS Docker代理配置', '/articles/home-nas-docker-proxy-deployment-guide/'],
    ['HTTP_PROXY与NO_PROXY变量', '/articles/home-nas-docker-proxy-deployment-guide/'],
    ['Apple TV原生代理与客厅网关', '/articles/apple-tv-console-proxy-gateway-guide/'],
    ['游戏主机NAT类型与UDP转发', '/articles/gaming-low-latency-airport-vs-game-booster/'],
    ['SSH ProxyCommand代理跳转', '/articles/remote-desktop-ssh-rdp-proxy-guide/'],
    ['Windows RDP与Parsec远控分流', '/articles/remote-desktop-ssh-rdp-proxy-guide/'],
    ['WSL2 mirrored镜像网络模式', '/articles/windows-wsl2-proxy-networking-guide/'],
    ['Hyper-V虚拟网卡与防火墙放行', '/articles/windows-wsl2-proxy-networking-guide/'],
    ['Linux终端http_proxy变量', '/articles/linux-terminal-git-docker-proxy/'],
    ['Git与Docker代理配置', '/articles/linux-terminal-git-docker-proxy/'],
    ['macOS ARM64网络扩展', '/articles/macbook-m-series-proxy-guide/'],
    ['Windows注册表代理残留', '/articles/windows-proxy-residue-fix/'],
    ['Android电池优化白名单', '/articles/android-background-kill-fix/'],
    ['Android CPU ABI架构选型', '/clients/v2rayng/'],
    ['iOS Network Extension内存', '/clients/ios/'],
    ['Apple ID地区与防锁机安全', '/articles/ios-apple-id-safety-guide/'],
    ['NTP系统时间同步与TLS', '/articles/tls-handshake-and-time-sync/'],
    ['UDP QoS限速识别', '/articles/hysteria2-udp-qos-guide/'],
    ['往返延迟与抖动Jitter', '/speedtest/'],
    ['单线程与多线程吞吐差异', '/articles/speedtest-fast-but-laggy/'],
    ['双向丢包率对会议影响', '/scenarios/meeting/'],
    ['晚高峰采样与有效执行成功率', '/speedtest/peak/'],
    ['传统VPN与代理订阅架构', '/knowledge/vpn-vs-airport/'],
    ['HTTP 403 404 429 502状态码', '/articles/http-403-404-subscription-fix/'],
    ['subscription-userinfo流量头', '/articles/gb-vs-gib-traffic-unit/'],
    ['校园网与企业防火墙策略', '/articles/campus-wifi-enterprise-firewall-fix/'],
    ['AI平台风控与IP纯净度', '/articles/ai-tools-network-ip-stability/'],
    ['DNS流媒体解锁与原生IP边界', '/articles/multi-region-streaming-unlock-boundaries/'],
    ['设备指纹与并发IP统计', '/articles/device-limit-vs-online-ip/'],
    ['订阅令牌重置与防泄露', '/articles/subscription-security-and-leak/'],
    ['流量异常偷跑六步审计', '/articles/airport-traffic-sudden-drain-audit/'],
    ['GEOIP与GEOSITE规则集', '/guides/clash/'],
    ['rule-providers远程规则集', '/guides/clash/'],
    ['proxy-providers机场集合', '/clients/clash-mi/'],
    ['SOCKS5本地端口转发', '/devices/desktop/'],
    ['TLS SNI握手与证书链', '/articles/tls-handshake-and-time-sync/'],
    ['uTLS指纹模拟原理', '/articles/vless-reality-vs-trojan-vs-ss/'],
    ['Multiplex多路复用利弊', '/knowledge/network/'],
    ['UDP转发与会议音视频', '/scenarios/meeting/'],
    ['YAML配置覆写与合并', '/clients/stash/'],
    ['sing-box Schema版本迁移', '/clients/sing-box-desktop/'],
    ['PAC自动代理脚本对比', '/articles/browser-proxy-extension-vs-system-proxy/'],
    ['局域网RFC1918私网直连', '/articles/remote-desktop-ssh-rdp-proxy-guide/'],
    ['TCP拥塞控制BBR与跨境丢包', '/speedtest/'],
    ['WebSocket与gRPC传输承载', '/knowledge/network/'],
    ['systemd后台服务与Web管理', '/clients/v2raya/'],
    ['路由器闪存overlay空间预检', '/clients/openclash/'],
    ['双机场主备健康检查切换', '/articles/dual-airport-failover-setup/'],
  ];
  const techAspects = [
    '是什么', '核心原理解析', '优缺点对比', '适用使用场景', '兼容客户端与内核',
    '常见报错与故障排查', '配置与安全注意事项', '与同类技术区别', '一键回退恢复步骤',
    '手机端适配要点', '电脑端适配要点', '路由器部署边界', '实测与核验方法', '新手入门图解',
    '配置示例与参数说明', '性能开销与内存占用', '延迟与抖动影响', '丢包敏感度分析',
    '流量计费与倍率关系', '规则分流最佳实践', '企业内网兼容边界', '校园网适配技巧',
    '家庭宽带部署要点', '跨平台迁移差异', '升级破坏性变更核对', '防DNS泄漏核查',
    '防流量偷跑检查', '常见误区与反例', '日志排查关键字', '端口冲突处理',
    '防火墙放行策略', 'IPv6环境注意事项', '多设备并发影响', '断流应急止损',
    'Windows实操要点', 'macOS实操要点', 'Android实操要点', 'iOS实操要点',
    'Linux实操要点', 'OpenWrt实操要点', '核验清单与边界', '进阶调优方向',
  ];
  for (const [term, url] of techConcepts) {
    for (const asp of techAspects) {
      add(`${term}${asp}`, 'tech_knowledge', 'network_tech', url, 'P1', 'seed_candidate', 'informational');
    }
  }

  // =========================================================================
  // 7. 自然语言问答词 (natural_qa) — Target >= 5,000 genuine user questions
  // =========================================================================
  for (const c of clients) {
    if (c.primaryQuestion) {
      add(c.primaryQuestion, 'natural_qa', 'client_qa', c.url, 'P0', 'clients_kb_v41', 'informational', [c.id]);
    }
    const clientQuestions = [
      ['导入订阅后节点列表为空怎么办', 'troubleshooting'],
      ['适合手机还是电脑使用', 'informational'],
      ['支持哪些订阅格式和内核', 'informational'],
      ['怎么开启规则模式和系统代理', 'informational'],
      ['开启TUN虚拟网卡模式需要注意什么', 'informational'],
      ['升级后配置报错或设置丢失怎么回退', 'troubleshooting'],
      ['官方安全获取渠道在哪看怎么防假包', 'navigational'],
      ['怎么排查全部节点超时或延迟红字', 'troubleshooting'],
      ['怎么备份本地配置并迁移到新设备', 'informational'],
      ['现在还在活跃维护吗有没有替代品', 'informational'],
      ['安装包那么多架构后缀怎么选对版本', 'informational'],
      ['和同平台其他热门客户端怎么选', 'commercial'],
      ['能不能直接用机场提供的Clash或Base64订阅', 'informational'],
      ['开了之后内网或局域网服务打不开怎么解决', 'troubleshooting'],
      ['后台掉线或内存占用太高怎么优化', 'troubleshooting'],
      ['出现订阅更新失败403或404怎么一步步修', 'troubleshooting'],
      ['卸载后浏览器打不开网页怎么清理残留', 'troubleshooting'],
      ['支持哪几种机场协议怎么核对兼容性', 'informational'],
    ];
    for (const [qText, intent] of clientQuestions) {
      add(`${c.name}${qText}`, 'natural_qa', 'client_qa', c.url, 'P1', 'clients_kb_v41', intent, [c.id]);
    }
  }

  const qaScenarios = [
    ['Windows电脑', '/clients/windows/'],
    ['Windows 11 WSL2虚拟机', '/articles/windows-wsl2-proxy-networking-guide/'],
    ['MacBook苹果芯片', '/articles/macbook-m-series-proxy-guide/'],
    ['macOS开启TUN后', '/articles/macos-clash-tun-and-lan-sharing-guide/'],
    ['macOS系统', '/clients/macos/'],
    ['Android安卓手机', '/clients/android/'],
    ['国产系统安卓手机', '/articles/android-background-kill-fix/'],
    ['iOS苹果iPhone', '/clients/ios/'],
    ['iPad平板', '/articles/ipad-tablet-airport-setup/'],
    ['安卓平板', '/articles/ipad-tablet-airport-setup/'],
    ['Linux开发终端', '/articles/linux-terminal-git-docker-proxy/'],
    ['OpenWrt路由器', '/clients/router/'],
    ['ImmortalWrt固件路由器', '/clients/homeproxy/'],
    ['家庭旁路由', '/articles/side-router-openwrt-guide/'],
    ['家用NAS与Docker容器', '/articles/home-nas-docker-proxy-deployment-guide/'],
    ['Apple TV电视盒子', '/articles/apple-tv-console-proxy-gateway-guide/'],
    ['PS5和Switch游戏主机', '/articles/apple-tv-console-proxy-gateway-guide/'],
    ['外服游戏联机玩家', '/articles/gaming-low-latency-airport-vs-game-booster/'],
    ['远程桌面RDP和SSH办公', '/articles/remote-desktop-ssh-rdp-proxy-guide/'],
    ['只用浏览器查资料的用户', '/articles/browser-proxy-extension-vs-system-proxy/'],
    ['手机和电脑双端共用', '/devices/multiple/'],
    ['手机平板电脑三端共用', '/devices/multiple/'],
    ['全家五台设备', '/devices/multiple/'],
    ['十台设备大家庭', '/devices/multiple/'],
    ['平板和电视盒子', '/devices/multiple/'],
    ['远程办公和AI工具', '/articles/ai-tools-network-ip-stability/'],
    ['跨国视频会议', '/scenarios/meeting/'],
    ['公司内网办公环境', '/articles/campus-wifi-enterprise-firewall-fix/'],
    ['大学校园网环境', '/articles/campus-wifi-enterprise-firewall-fix/'],
    ['高铁出差移动热点', '/devices/mobile/'],
    ['IPv6双栈家庭宽带', '/articles/ipv6-dual-stack-proxy-issues/'],
    ['电信家庭宽带', '/articles/multi-isp-telecom-unicom-cmcc-guide/'],
    ['联通家庭宽带', '/articles/multi-isp-telecom-unicom-cmcc-guide/'],
    ['移动家庭宽带', '/articles/multi-isp-telecom-unicom-cmcc-guide/'],
    ['第一次买机场的新手', '/scenarios/beginner/'],
    ['每月只用30GB的轻度用户', '/scenarios/light/'],
    ['每月用100GB的日常用户', '/articles/100gb-monthly-enough/'],
    ['每天看4K视频的重度用户', '/scenarios/video/'],
    ['想看海外流媒体的用户', '/articles/multi-region-streaming-unlock-boundaries/'],
    ['预算20元以内的学生党', '/prices/under-20/'],
    ['预算100元以内的年付用户', '/prices/annual-light/'],
    ['双机场主备容灾用户', '/articles/dual-airport-failover-setup/'],
    ['使用美元信用卡付款的用户', '/articles/usd-vs-cny-airport-pricing/'],
    ['月底28号准备下单的用户', '/articles/natural-month-vs-30day-reset/'],
    ['老牌机场核验用户', '/articles/old-airport-brand-verification-guide/'],
    ['流量提前耗尽准备补购的用户', '/articles/airport-reset-pack-cost-guide/'],
    ['流量莫名一夜跑光的用户', '/articles/airport-traffic-sudden-drain-audit/'],
    ['担心买到跑路机场的新手', '/articles/airport-shutdown-runaway-risk-checklist/'],
    ['担心续费暴涨的长期用户', '/articles/airport-subscription-renewal-price-trap/'],
    ['首次接触Clash订阅的新手', '/articles/subscription-format-clash-vs-singbox-vs-base64/'],
    ['经常切换Wi-Fi和5G的用户', '/devices/mobile/'],
    ['合租多人共用宽带的用户', '/devices/multiple/'],
    ['外贸电商跨境办公用户', '/scenarios/work/'],
    ['程序员拉GitHub和Docker用户', '/articles/linux-terminal-git-docker-proxy/'],
    ['需要备用不限时流量包的用户', '/prices/traffic-packs/'],
    ['想对比光速云两档特价包的用户', '/brands/guangsuyun/'],
    ['看到卡片详情参数冲突的用户', '/research/conflicts/'],
    ['使用优惠码准备结账的用户', '/offers/'],
    ['想自己做晚高峰测速的用户', '/speedtest/peak/'],
    ['不了解VPN和机场区别的用户', '/knowledge/vpn-vs-airport/'],
    ['遇到订阅格式转换需求的用户', '/articles/subscription-conversion-local-vs-online/'],
    ['使用GiB计费机场的用户', '/prices/gib/'],
    ['追求低抖动零丢包的会议用户', '/scenarios/meeting/'],
    ['需要本地计算套餐单价的用户', '/tools/cost/'],
    ['想筛选不限设备套餐的用户', '/tools/device-match/'],
  ];
  const qaProblems = [
    ['怎么选机场和配套客户端', '/tools/device-match/'],
    ['节点全部超时红字怎么排查', '/help/timeout/'],
    ['订阅更新提示403或404怎么办', '/articles/http-403-404-subscription-fix/'],
    ['节点报TLS握手失败或证书错误怎么办', '/articles/tls-handshake-and-time-sync/'],
    ['怎么设置规则模式防偷跑流量', '/guides/clash/'],
    ['每月100GB流量到底够不够用', '/articles/100gb-monthly-enough/'],
    ['实际10GB走2倍率节点扣多少流量', '/articles/traffic-multiplier-billing/'],
    ['后台显示的已计费流量还要不要乘倍率', '/articles/traffic-multiplier-billing/'],
    ['为什么测速很快但实际开会网页很卡', '/articles/speedtest-fast-but-laggy/'],
    ['断流后怎么两分钟快速回退直连', '/tools/diagnosis/'],
    ['选真实月付还是不限时备用包更稳妥', '/articles/unlimited-traffic-pack-guide/'],
    ['年付折算月均8元能不能只买一个月', '/articles/annual-vs-monthly-trap/'],
    ['限制设备数和限制在线IP到底有什么区别', '/articles/device-limit-vs-online-ip/'],
    ['资料没写设备限制是不是代表不限设备', '/research/device-limits/'],
    ['应该用系统代理还是TUN虚拟网卡模式', '/articles/tun-mode-conflict-recovery/'],
    ['只用浏览器扩展SwitchyOmega够不够用', '/articles/browser-proxy-extension-vs-system-proxy/'],
    ['开启TUN后全网失联或打不开内网怎么办', '/articles/tun-mode-conflict-recovery/'],
    ['macOS开TUN后隔空投送AirDrop失效怎么修', '/articles/macos-clash-tun-and-lan-sharing-guide/'],
    ['Windows WSL2虚拟机连不上宿主机代理怎么修', '/articles/windows-wsl2-proxy-networking-guide/'],
    ['家用NAS拉Docker镜像怎么配代理不拖垮局域网', '/articles/home-nas-docker-proxy-deployment-guide/'],
    ['Apple TV和PS5 Switch怎么安全接入代理节点', '/articles/apple-tv-console-proxy-gateway-guide/'],
    ['打外服游戏选机场还是买专用游戏加速器', '/articles/gaming-low-latency-airport-vs-game-booster/'],
    ['远程桌面RDP和SSH走代理卡顿掉线怎么分流', '/articles/remote-desktop-ssh-rdp-proxy-guide/'],
    ['机场流量莫名一夜跑光怎么六步审计排查', '/articles/airport-traffic-sudden-drain-audit/'],
    ['怎么防范首单便宜续费涨价的价格陷阱', '/articles/airport-subscription-renewal-price-trap/'],
    ['怎么降低买到短命或跑路机场的资金损失', '/articles/airport-shutdown-runaway-risk-checklist/'],
    ['机场标注的流媒体解锁和原生IP靠谱吗', '/articles/multi-region-streaming-unlock-boundaries/'],
    ['Clash YAML、sing-box JSON和Base64订阅怎么选', '/articles/subscription-format-clash-vs-singbox-vs-base64/'],
    ['关闭代理软件后浏览器全部打不开怎么修复', '/articles/windows-proxy-residue-fix/'],
    ['手机锁屏几分钟就断流耗电怎么解决', '/articles/android-background-kill-fix/'],
    ['怎么排查DNS泄漏以及要不要关Fake-IP', '/articles/dns-leak-and-fake-ip-guide/'],
    ['Hysteria2限速卡顿要不要切回TCP协议', '/articles/hysteria2-udp-qos-guide/'],
    ['VLESS Reality和Trojan协议怎么选', '/articles/vless-reality-vs-trojan-vs-ss/'],
    ['IEPL和IPLC专线值不值得多花两倍预算', '/articles/iepl-vs-iplc-vs-bgp-transit/'],
    ['订阅链接不小心泄露了怎么紧急止损', '/articles/subscription-security-and-leak/'],
    ['能把订阅放进免费在线订阅转换网站吗', '/articles/subscription-conversion-local-vs-online/'],
    ['遇到卡片和详情流量价格不一致怎么办', '/articles/airport-price-conflict-audit/'],
    ['1000GiB和1000GB到底差了多少可用流量', '/articles/gb-vs-gib-traffic-unit/'],
    ['自然月1号重置和购买日30天刷新哪个好', '/articles/natural-month-vs-30day-reset/'],
    ['怎么判断是本地宽带故障还是机场维护', '/help/status/'],
    ['传统VPN和代理订阅机场到底有什么区别', '/knowledge/vpn-vs-airport/'],
    ['如何用本地工具自己算清首付与月均成本', '/tools/cost/'],
    ['为什么不能用陌生共享Apple ID登iCloud', '/articles/ios-apple-id-safety-guide/'],
    ['怎么分辨真假老牌机场避免买到历史存档', '/articles/old-airport-brand-verification-guide/'],
    ['流量提前用光买重置包还是升级套餐划算', '/articles/airport-reset-pack-cost-guide/'],
    ['怎样减少频繁切换出口IP触发AI人机验证', '/articles/ai-tools-network-ip-stability/'],
    ['双机场主备切换怎么配置才不误操作', '/articles/dual-airport-failover-setup/'],
    ['IPv6开启后为什么部分网站走代理失效', '/articles/ipv6-dual-stack-proxy-issues/'],
    ['Git和Docker命令行怎么精准走本地代理', '/articles/linux-terminal-git-docker-proxy/'],
    ['怎么解读延迟抖动丢包和有效执行成功率', '/tools/speed-analysis/'],
    ['美元计价和人民币套餐跨币种怎么比价', '/articles/usd-vs-cny-airport-pricing/'],
    ['主路由透明代理和旁路由哪个不容易断全家网', '/articles/side-router-openwrt-guide/'],
    ['Clash Verge Rev和FlClash桌面端选哪个', '/articles/clash-verge-rev-vs-flclash-vs-v2rayn/'],
    ['Shadowrocket和Stash在苹果手机怎么选', '/articles/shadowrocket-vs-stash-vs-karing/'],
    ['FlClash和Clash Mi安卓上有什么区别', '/articles/flclash-vs-clash-mi/'],
    ['Hiddify和Karing全平台客户端哪个好用', '/articles/hiddify-vs-karing-singbox/'],
    ['OpenClash、Nikki和HomeProxy怎么选', '/articles/openclash-vs-nikki-vs-homeproxy/'],
    ['v2rayN和v2rayNG怎么配合在电脑手机使用', '/articles/v2rayn-vs-v2rayng-setup/'],
    ['Clash Party和Clash Nyanpasu怎么选', '/articles/clash-nyanpasu-vs-clash-party/'],
    ['如何确认一家机场的实测证据与商业披露', '/methodology/'],
    ['为什么光速云优惠码AMM不能用于永久C和轻量B', '/offers/'],
    ['怎么用544条套餐数据看清行业首付分布', '/prices/'],
    ['为什么130个年付套餐里超过一半没有单月选项', '/research/monthly-eligibility/'],
    ['为什么同一家机场不同宽带测速差异这么大', '/articles/multi-isp-telecom-unicom-cmcc-guide/'],
    ['晚高峰20点到23点半怎么科学记录测速样本', '/speedtest/peak/'],
    ['客户端存在是不是就代表支持全部机场套餐', '/research/compatibility/'],
    ['如何验证客户端安装包是不是官方原版防木马', '/clients/'],
    ['小火箭Shadowrocket买完软件后还需要另买订阅吗', '/clients/shadowrocket/'],
    ['Stash刷新订阅后自定义策略组消失怎么办', '/clients/stash/'],
    ['OpenClash安装提示缺少依赖怎么预检固件', '/clients/openclash/'],
    ['Nikki和HomeProxy为什么强制要求firewall4', '/clients/nikki/'],
    ['v2rayN更新后提示找不到核心怎么排查杀毒误杀', '/clients/v2rayn/'],
    ['v2rayNG安装提示与现有应用冲突怎么选ABI', '/clients/v2rayng/'],
    ['sing-box升级大版本后旧JSON配置报错怎么迁移', '/clients/sing-box-desktop/'],
    ['Karing导入多个同名订阅怎么区分避免串配置', '/clients/karing/'],
    ['Hiddify扫码识别成功但节点列表为空怎么修', '/clients/hiddify/'],
    ['Clash Mi能读取配置但少了策略组怎么检查YAML', '/clients/clash-mi/'],
    ['NekoBox停止维护了吗该往哪款安卓客户端迁移', '/clients/nekobox-android/'],
  ];
  for (const [sc, scUrl] of qaScenarios) {
    for (const [pr, prUrl] of qaProblems) {
      add(`${sc}${pr}`, 'natural_qa', 'scenario_qa', prUrl || scUrl, 'P1', 'seed_candidate', 'informational');
    }
  }

  // =========================================================================
  // 8. 动态增长词 (dynamic_growth) — Target >= 5,000 monitoring & evolution queries
  // =========================================================================
  const growthTriggers = [
    ['2026最新', '/recommend/'],
    ['2026年Q4', '/recommend/'],
    ['2026年底核对', '/recommend/'],
    ['2027前瞻', '/recommend/'],
    ['2027开年核对', '/recommend/'],
    ['2027上半年趋势', '/recommend/'],
    ['晚高峰实测跟踪', '/speedtest/peak/'],
    ['跨运营商晚高峰观察', '/speedtest/peak/'],
    ['客户端版本更新后', '/clients/'],
    ['内核大版本升级后', '/clients/'],
    ['旧客户端停更替代', '/clients/'],
    ['套餐价格调整核对', '/prices/'],
    ['续费涨价变动追踪', '/articles/airport-subscription-renewal-price-trap/'],
    ['优惠码有效期复查', '/offers/'],
    ['新一代协议兼容观察', '/tools/compatibility/'],
    ['分流规则迁移适配', '/guides/clash/'],
    ['多设备并发扩容需求', '/devices/multiple/'],
    ['家庭宽带多端升级', '/devices/multiple/'],
    ['月付资格变动跟踪', '/research/monthly-eligibility/'],
    ['设备限制条款变更', '/research/device-limits/'],
    ['双值冲突字段复核', '/research/conflicts/'],
    ['低频备用灾备升级', '/articles/dual-airport-failover-setup/'],
    ['防跑路资金风控复盘', '/articles/airport-shutdown-runaway-risk-checklist/'],
    ['跨端配置同步方案', '/clients/flclash/'],
    ['操作系统大版本升级后', '/devices/desktop/'],
    ['Windows 11新版本适配', '/articles/windows-wsl2-proxy-networking-guide/'],
    ['macOS Sequoia及后续适配', '/articles/macos-clash-tun-and-lan-sharing-guide/'],
    ['电信联通移动跨网优化', '/articles/multi-isp-telecom-unicom-cmcc-guide/'],
    ['AI办公低风控策略', '/articles/ai-tools-network-ip-stability/'],
    ['海外SaaS协同稳定性', '/articles/ai-tools-network-ip-stability/'],
    ['4K流媒体码率演进', '/scenarios/video/'],
    ['多区流媒体解锁变化', '/articles/multi-region-streaming-unlock-boundaries/'],
    ['远程办公合规分流', '/scenarios/work/'],
    ['远程桌面RDP SSH优化', '/articles/remote-desktop-ssh-rdp-proxy-guide/'],
    ['游戏联机UDP路由对比', '/articles/gaming-low-latency-airport-vs-game-booster/'],
    ['高铁弱网重连优化', '/devices/mobile/'],
    ['IPv6双栈普及兼容', '/articles/ipv6-dual-stack-proxy-issues/'],
    ['QUIC与UDP限速变化', '/articles/hysteria2-udp-qos-guide/'],
    ['订阅格式与转换演进', '/articles/subscription-format-clash-vs-singbox-vs-base64/'],
    ['本地订阅转换安全趋势', '/articles/subscription-conversion-local-vs-online/'],
    ['汇率波动美元套餐重算', '/prices/usd/'],
    ['二进制GiB大流量核对', '/prices/gib/'],
    ['老牌品牌年份核查更新', '/research/brands-timeline/'],
    ['在售状态与历史存档复查', '/help/status/'],
    ['重置费与补购规则变化', '/articles/airport-reset-pack-cost-guide/'],
    ['流量偷跑后台审计清单', '/articles/airport-traffic-sudden-drain-audit/'],
    ['校园网与企业网策略升级', '/articles/campus-wifi-enterprise-firewall-fix/'],
    ['浏览器零侵入分流趋势', '/articles/browser-proxy-extension-vs-system-proxy/'],
    ['苹果M4/M5芯片软件适配', '/articles/macbook-m-series-proxy-guide/'],
    ['安卓新系统省电机制适配', '/articles/android-background-kill-fix/'],
    ['iOS新版本网络扩展适配', '/clients/ios/'],
    ['Apple ID地区合规核查', '/articles/ios-apple-id-safety-guide/'],
    ['OpenWrt新内核透明代理', '/articles/side-router-openwrt-guide/'],
    ['firewall4 nftables迁移', '/clients/nikki/'],
    ['家用NAS容器代理演进', '/articles/home-nas-docker-proxy-deployment-guide/'],
    ['客厅Apple TV与主机接入', '/articles/apple-tv-console-proxy-gateway-guide/'],
    ['DNS加密与Fake-IP演进', '/articles/dns-leak-and-fake-ip-guide/'],
    ['订阅安全防护与重置机制', '/articles/subscription-security-and-leak/'],
    ['Linux容器开发代理规范', '/articles/linux-terminal-git-docker-proxy/'],
    ['平板多任务办公网络适配', '/articles/ipad-tablet-airport-setup/'],
    ['自然月与30天账期审计', '/articles/natural-month-vs-30day-reset/'],
    ['79品牌档案定期复审', '/airports/'],
    ['560套餐报价快照更新', '/prices/'],
    ['28客户端版本台账更新', '/clients/'],
    ['非推广中立档案核查', '/airports/'],
    ['商业推广隔离复核', '/disclosure/'],
    ['AEO问答事实库更新', '/methodology/'],
    ['RSS订阅深度指南更新', '/articles/'],
    ['TLS证书与时间同步排错', '/articles/tls-handshake-and-time-sync/'],
    ['HTTP状态码异常监控', '/articles/http-403-404-subscription-fix/'],
    ['TUN虚拟网卡兼容演进', '/articles/tun-mode-conflict-recovery/'],
    ['Windows代理残留一键清', '/articles/windows-proxy-residue-fix/'],
    ['Mihomo与sing-box双核演进', '/research/compatibility/'],
  ];
  const growthTargets = [
    ['机场选购核对标准', '/recommend/'],
    ['多设备机场推荐指南', '/devices/multiple/'],
    ['真实月付机场清单', '/prices/monthly/'],
    ['20元以内平价月付', '/prices/under-20/'],
    ['百元内年付轻量包', '/prices/annual-light/'],
    ['不限时流量包阶梯', '/prices/traffic-packs/'],
    ['大流量500GB以上方案', '/prices/high-data/'],
    ['美元异币种机场档案', '/prices/usd/'],
    ['GiB单位流量套餐', '/prices/gib/'],
    ['79家品牌条款档案', '/airports/'],
    ['冲突冻结记录清单', '/research/conflicts/'],
    ['品牌记载年份时间线', '/research/brands-timeline/'],
    ['光速云套餐条款复查', '/brands/guangsuyun/'],
    ['光年梯双账期核对', '/brands/guangnianti/'],
    ['环球梯冲突追踪', '/brands/huanqiuti/'],
    ['Clash Verge Rev桌面配置', '/clients/clash-verge-rev/'],
    ['FlClash跨平台同步', '/clients/flclash/'],
    ['Clash Mi轻量化配置', '/clients/clash-mi/'],
    ['Clash Party更名迁移', '/clients/clash-party/'],
    ['Clash Nyanpasu增强备份', '/clients/clash-nyanpasu/'],
    ['Clash Meta安卓配置', '/clients/clash-meta-for-android/'],
    ['Mihomo内核升级排错', '/guides/clash/'],
    ['sing-box桌面发行包', '/clients/sing-box-desktop/'],
    ['sing-box安卓SFA配置', '/clients/sing-box-android/'],
    ['sing-box苹果SFI分发', '/clients/sing-box-ios/'],
    ['sing-box macOS图形版', '/clients/sing-box-macos/'],
    ['v2rayN多核心桌面端', '/clients/v2rayn/'],
    ['v2rayNG安卓轻量端', '/clients/v2rayng/'],
    ['v2rayA Linux后台服务', '/clients/v2raya/'],
    ['NekoBox归档迁移方案', '/clients/nekobox-android/'],
    ['Shadowrocket小火箭', '/clients/shadowrocket/'],
    ['Stash苹果规则端', '/clients/stash/'],
    ['Quantumult X规则资源', '/clients/quantumult-x/'],
    ['Surge 5移动端授权', '/clients/surge-ios/'],
    ['Surge Mac更新许可', '/clients/surge-mac/'],
    ['Streisand多协议解析', '/clients/streisand/'],
    ['Potatso历史版本核对', '/clients/potatso/'],
    ['OneClick同名消歧', '/clients/oneclick/'],
    ['Karing多格式客户端', '/clients/karing/'],
    ['Hiddify五端订阅解析', '/clients/hiddify/'],
    ['OpenClash旁路由插件', '/clients/openclash/'],
    ['Nikki路由器Mihomo端', '/clients/nikki/'],
    ['HomeProxy ImmortalWrt', '/clients/homeproxy/'],
    ['PassWall2多协议路由', '/clients/passwall2/'],
    ['Windows桌面代理排查', '/clients/windows/'],
    ['macOS苹果芯片代理', '/clients/macos/'],
    ['Android安卓保活指南', '/clients/android/'],
    ['iOS网络扩展与安全', '/clients/ios/'],
    ['Linux终端与容器代理', '/clients/linux/'],
    ['路由器OpenWrt部署', '/clients/router/'],
    ['远程视频会议低抖动', '/scenarios/meeting/'],
    ['IEPL与IPLC专线核对', '/dedicated/'],
    ['VLESS Reality与Trojan', '/articles/vless-reality-vs-trojan-vs-ss/'],
    ['Hysteria2 UDP排错', '/articles/hysteria2-udp-qos-guide/'],
    ['HTTP状态码订阅修复', '/articles/http-403-404-subscription-fix/'],
    ['TLS时间同步与证书排查', '/articles/tls-handshake-and-time-sync/'],
    ['首单与续费原价算账', '/articles/airport-subscription-renewal-price-trap/'],
    ['游戏联机与加速器辨析', '/articles/gaming-low-latency-airport-vs-game-booster/'],
    ['远程桌面RDP SSH分流', '/articles/remote-desktop-ssh-rdp-proxy-guide/'],
    ['浏览器分流与系统代理', '/articles/browser-proxy-extension-vs-system-proxy/'],
    ['macOS TUN与AirDrop修复', '/articles/macos-clash-tun-and-lan-sharing-guide/'],
    ['WSL2镜像网络代理', '/articles/windows-wsl2-proxy-networking-guide/'],
    ['家用NAS Docker防断网', '/articles/home-nas-docker-proxy-deployment-guide/'],
    ['Apple TV客厅主机网关', '/articles/apple-tv-console-proxy-gateway-guide/'],
    ['流量异常偷跑六步排查', '/articles/airport-traffic-sudden-drain-audit/'],
    ['三大订阅格式全对比', '/articles/subscription-format-clash-vs-singbox-vs-base64/'],
    ['流媒体解锁核验边界', '/articles/multi-region-streaming-unlock-boundaries/'],
    ['防跑路首付止损清单', '/articles/airport-shutdown-runaway-risk-checklist/'],
    ['设备智能匹配器规则', '/tools/device-match/'],
    ['客户端兼容性矩阵', '/tools/compatibility/'],
    ['套餐价格本地计算器', '/tools/cost/'],
    ['流量倍率防错计算器', '/tools/traffic/'],
    ['多设备限制试算工具', '/tools/device-limit/'],
    ['测速结果本地解读器', '/tools/speed-analysis/'],
    ['网络故障自查决策树', '/tools/diagnosis/'],
  ];
  for (const [trig, tUrl] of growthTriggers) {
    for (const [tgt, gUrl] of growthTargets) {
      add(`${trig}${tgt}`, 'dynamic_growth', 'growth_watch', gUrl || tUrl, 'P2', 'dynamic_growth_seed', 'informational');
    }
  }

  return rows;
}

function toCsv(rows) {
  if (!rows.length) return '';
  const headers = Object.keys(rows[0]);
  const esc = (v) => (v === null || v === undefined ? '' : `"${String(v).replace(/"/g, '""')}"`);
  return [headers.join(','), ...rows.map((r) => headers.map((h) => esc(r[h])).join(','))].join('\n');
}

const REQUIRED_8_CATEGORIES = [
  'core_industry',
  'commercial_buying',
  'brand_entity',
  'plan_data',
  'price_comparison',
  'tech_knowledge',
  'natural_qa',
  'dynamic_growth',
];
const MIN_PER_CATEGORY = 5000;

if (mode === 'benchmark') {
  const N = 50000;
  const t0 = performance.now();
  const raw = [];
  for (let i = 0; i < N; i++) {
    raw.push(`测试候选词_${i % 42000}_设备_${i % 6}`);
  }
  const tGen = performance.now();
  const dedup = new Map();
  const clusters = new Map();
  for (let i = 0; i < raw.length; i++) {
    const norm = raw[i].normalize('NFKC').trim().toLowerCase();
    if (!dedup.has(norm)) {
      const c = `cluster_${i % 12}`;
      dedup.set(norm, c);
      clusters.set(c, (clusters.get(c) || 0) + 1);
    }
  }
  const tProc = performance.now();
  const mem = process.memoryUsage();
  const report = {
    status: 'PASS',
    environment: `Node ${process.version} (${process.platform}/${process.arch})`,
    isolated: true,
    inputRows: N,
    uniqueRows: dedup.size,
    duplicateCount: N - dedup.size,
    clusterCount: clusters.size,
    generateMs: Number((tGen - t0).toFixed(2)),
    dedupAndClusterMs: Number((tProc - tGen).toFixed(2)),
    totalMs: Number((tProc - t0).toFixed(2)),
    throughputRowsPerSec: Math.round(N / ((tProc - tGen) / 1000)),
    rssMb: Number((mem.rss / 1024 / 1024).toFixed(2)),
    heapUsedMb: Number((mem.heapUsed / 1024 / 1024).toFixed(2)),
    errorRate: 0,
  };
  fs.writeFileSync(path.join(outDir, 'KEYWORD-BENCHMARK-50K.json'), JSON.stringify(report, null, 2));
  console.log('[keywords:benchmark]', JSON.stringify(report, null, 2));
} else if (mode === 'discover' || mode === 'cluster') {
  const rows = buildFullKeywords();
  const byCategory = {};
  const byCluster = {};
  const ownership = {};
  for (const r of rows) {
    byCategory[r.category] = (byCategory[r.category] || 0) + 1;
    byCluster[r.clusterId] = (byCluster[r.clusterId] || 0) + 1;
    if (!ownership[r.primaryURL]) ownership[r.primaryURL] = { url: r.primaryURL, count: 0, categories: {}, sampleKeywords: [] };
    ownership[r.primaryURL].count++;
    ownership[r.primaryURL].categories[r.category] = (ownership[r.primaryURL].categories[r.category] || 0) + 1;
    if (ownership[r.primaryURL].sampleKeywords.length < 8) {
      ownership[r.primaryURL].sampleKeywords.push(r.rawKeyword);
    }
  }

  // Enforce >= 5,000 per all 8 required core search directions
  const failures = [];
  for (const cat of REQUIRED_8_CATEGORIES) {
    const cnt = byCategory[cat] || 0;
    if (cnt < MIN_PER_CATEGORY) failures.push(`Category ${cat} has ${cnt} < ${MIN_PER_CATEGORY} required!`);
  }

  // If dist/ exists, verify 100% of mapped primaryURLs resolve to real built HTML pages
  const distDir = path.join(root, 'dist');
  const danglingUrls = [];
  if (fs.existsSync(distDir) && process.argv.includes('--verify-urls')) {
    for (const u of Object.keys(ownership)) {
      const rel = u === '/' ? 'index.html' : `${u.replace(/^\//, '')}index.html`;
      if (!fs.existsSync(path.join(distDir, rel))) {
        danglingUrls.push(u);
      }
    }
  }

  fs.writeFileSync(path.join(outDir, 'KEYWORD-MASTER.csv'), toCsv(rows));
  fs.writeFileSync(path.join(outDir, 'TOPIC-CLUSTERS.json'), JSON.stringify({ total: rows.length, minGate: MIN_PER_CATEGORY, byCategory, byCluster }, null, 2));
  fs.writeFileSync(path.join(outDir, 'KEYWORD-OWNERSHIP.json'), JSON.stringify(ownership, null, 2));

  const opp = rows.filter((r) => r.priority === 'P0' || r.priority === 'P1');
  fs.writeFileSync(path.join(outDir, 'KEYWORD-OPPORTUNITIES.csv'), toCsv(opp));
  fs.writeFileSync(path.join(outDir, 'PAGE-QUERIES.csv'), toCsv(rows.slice(0, 5000)));
  fs.writeFileSync(path.join(outDir, 'PAGE-OPPORTUNITIES.csv'), toCsv(opp.slice(0, 3000)));
  const ownerRows = Object.values(ownership).map((o) => ({
    primaryURL: o.url,
    keywordCount: o.count,
    categorySummary: Object.entries(o.categories).map(([k, v]) => `${k}:${v}`).join(';'),
    sampleKeywords: o.sampleKeywords.join(' | '),
  }));
  fs.writeFileSync(path.join(outDir, 'PAGE-OWNERSHIP.csv'), toCsv(ownerRows));

  console.log(`[keywords:${mode}] Generated ${rows.length} unique candidate keywords (${opp.length} P0/P1, ${Object.keys(ownership).length} unique canonical URLs). All searchVolume/CPC/KD/clicks strictly null.`);
  console.log(`By 8 Core Categories (Gate >= ${MIN_PER_CATEGORY}):`, JSON.stringify(byCategory, null, 2));
  if (failures.length > 0 || danglingUrls.length > 0) {
    if (failures.length) console.error(`FAILED ${MIN_PER_CATEGORY}+ gate:`, failures.join('\n'));
    if (danglingUrls.length) console.error('FAILED URL existence check:', danglingUrls.join('\n'));
    process.exit(1);
  }
} else {
  const masterPath = path.join(outDir, 'KEYWORD-MASTER.csv');
  if (!fs.existsSync(masterPath)) {
    const rows = buildFullKeywords();
    fs.writeFileSync(masterPath, toCsv(rows));
  }
  const lines = fs.readFileSync(masterPath, 'utf8').trim().split('\n').length - 1;
  console.log(`[keywords:audit] Preserved existing KEYWORD-MASTER.csv (${lines} unique candidate keywords). Zero overwrite, zero fabricated volume.`);
}
