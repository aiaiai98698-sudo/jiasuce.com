# CHANGELOG

## V2.1.1 (2026-12-29) — 预防性 SEO/GEO/AEO V4.2 审计 P2 闭环修复
- **全站侧边栏动态同步（`ISS-001`）**：`Sidebar.astro` 改由 `ARTICLES_META.length` 动态渲染「深度指南库（52）」，消除跨页计数不一致。
- **Sitemap 分层 `lastmod` 与 HTML 地图 100% 覆盖（`ISS-002`）**：`sitemap.xml.ts` 按实质改动分层输出 `2026-12-27`/`2026-12-28`/`2026-12-29`；`/sitemap/` 补入首页 `/` 实现 228/228 覆盖。
- **78 个品牌档案页数据化差异正文（`ISS-003`）**：基于各品牌真实报价区间、容量跨度、最低首付档名与币种/GiB 口径动态生成摘要与 FAQ，全站 230 页去模板 5-gram Jaccard ≥ 0.80 对数由 **18 对降至 0 对**。
- **静态配置与内链卫生（`ISS-004`/`ISS-005`/`OBS-01`）**：同步 `public/.htaccess` 中 `rss.xml`/`.json` 缓存与 `mod_deflate` 规则；移除页脚 `/contact/` 内部链接多余的 `rel="nofollow"`；为 `/search/` 补充显式 `<noscript>` 提示。

## V2.1.0 (2026-12-29) — 首页就地实时匹配 + 79 品牌客观同条件互链 + 9 价格专题交互筛选
- **首页「快速设备匹配」就地实时出结果（`src/pages/index.astro` + `src/pages/tools/device-match.astro`）**：首页卡片内直接增加「设备总数 + 付款周期 + 预算参考」轻量控制项；点击 Windows / Android / iOS / macOS / Linux / 路由器即刻按需拉取 `/data/match-entities.json`（零额外首屏 HTML 负担），本地执行纯客观四态规则引擎并就地展示 Top 5 匹配结果与状态徽章，支持一键携参数跳转 `/tools/device-match/` 查看全部 560 条。
- **79 家品牌档案页全量新增「同条件横向对比推荐」（`src/lib/brand-peers.ts` + `BrandPeers.astro`）**：纯客观算法按同计价币种（严格隔离 CNY/USD）、相近首付门槛、同设备规则与周期重合度自动匹配 4 家可比品牌，零推广加权；全站语义内链边由 14,615 升至 **15,060（0 孤页 0 断链）**。
- **全部 9 个 `/prices/*` 价格专题页补强本地交互筛选（`PriceTableFilter.astro`）**：支持关键词搜索、设备规则筛选、价格升/降序、按账面单 GB 成本升序排序与「仅看资料注明 1 倍计费（未实测）」勾选；全站 E2E、CWV 实验室 6 代表页 **LCP 232–632ms / 全线 CLS = 0** 及 `PROMO_ENABLED=false` 0 泄露全绿通过。

## V2.0.0 (2026-12-29) — 8 大核心方向每类 5,000+ 词库引擎 + 28/28 客户端全深挖 + 52 篇长尾指南 + 230 页全站验收
- **词库引擎 5,000+ 强门禁升级（`scripts/keywords-engine.mjs`）**：总计生成 **44,785** 条 NFKC 规范化去重候选词（29,746 条 P0/P1），8 类核心方向全部突破 5,000+ 硬门禁（核心行业 **6,141**、商业选购 **5,520**、品牌实体 **5,368**、套餐数据 **5,720**、价格比较 **5,516**、技术知识 **5,443**、自然语言问答 **5,602**、动态增长 **5,475**），214 个映射规范 URL 100% 通过 `--verify-urls` 存在性校验，所有搜索量/CPC/KD/点击严格保持 `null`。
- **新增 12 篇高价值自然搜索长尾指南（`/articles/` 扩至 52 篇）**：覆盖首单与续费原价陷阱、游戏联机 vs 专用加速器、RDP/SSH/Parsec 远控分流、SwitchyOmega/ZeroOmega 浏览器分流 vs 系统代理/TUN、macOS TUN 与隔空投送 AirDrop 修复、Windows WSL2 镜像网络代理、家用 NAS Docker 防断网、Apple TV/PS5/Switch 客厅网关、流量一夜跑光六步审计、Clash YAML vs sing-box JSON vs Base64 订阅格式对比、流媒体解锁与原生 IP 核验边界、防跑路六项首付止损清单；全站升至 **230 页**，`/rss.xml` 自动扩至 **58 条**。
- **全面消灭薄弱内容（28/28 客户端 100% 全深挖 + 4 核心研究/优惠页深挖）**：补齐剩余全部 16 款客户端详情页深度指南（`Clash Nyanpasu`、`Clash Party`、`Clash Meta for Android`、`NekoBox`、`sing-box Android/iOS/macOS`、`Quantumult X`、`Surge 5/Mac`、`Streisand`、`Potatso`、`OneClick`、`v2rayA`、`PassWall2`、`Nikki`），实现全站 28 款客户端 100% 深度全覆盖；同步深挖 `/research/conflicts/`、`/research/brands-timeline/`、`/speedtest/peak/`、`/offers/` 四个核心研究与优惠页。
- **全站检索、内链、Schema 与性能全绿**：Pagefind 索引升至 **228 页 / 77,930 词**，语义内链图谱达 **230 节点 / 14,582 边（0 孤页 0 断链）**，**209 页 FAQPage（470 条 AEO 问答）0 错位**，`astro check` 0 错误、`PROMO_ENABLED=false` 0 泄露、`perf:audit` 6 代表页本地实验室 LCP 240–600ms / CLS ≤ 0.0335、`test:e2e` 全部 PASS。

## V1.5.0 (2026-12-29) — 12 款主力客户端深挖 + 首屏 HTML 减重 + SVG 决策图 + RSS 2.0 + CWV 实验室基准
- **12 款主力客户端详情页深度扩写（`src/content/clients-deep/`）**：`Clash Verge Rev`、`v2rayN`、`FlClash`、`Hiddify`、`Karing`、`Clash Mi`、`v2rayNG`、`Shadowrocket`、`Stash`、`OpenClash`、`sing-box for Desktop`、`HomeProxy` 单页纯可见正文由 ~430 汉字跃升至 **3,348–4,572 汉字**（附自动目录、官方渠道核验、导入流程、故障止损回退、竞品选型分工与逐字同步 `FAQPage`）；Pagefind 站内搜索词库从 59,908 词增至 **64,966 词**，全站语义内链边增至 **13,537**（0 孤页 0 断链）。
- **静态按需 JSON 拆分与首屏 HTML 减重**：将 `/search/`、`/tools/device-match/`、`/airports/` 中的大体积内联 JSON 剥离至纯客观静态端点 `/data/search-entities.json`（121.8 KB）、`/data/match-entities.json`（413.3 KB）与 `/data/airports-drawer.json`（170.9 KB），三页初始 HTML 分别减重 **73.0%**、**90.4%** 与 **55.6%**；新增 `npm run perf:audit` 本地 Chromium 实验室基准（6 代表页 LCP **568–1,500 ms**、CLS **0–0.0335**，严格注明不含真实现场 INP）。
- **3 组原生轻量 SVG 决策图表（显式 `width`/`height`，`CLS = 0`）**：`/prices/` 新增 544 条含报价分支套餐首付档位分布图（人民币 5 档 + 美元独立分栏）；`/brands/guangsuyun/` 新增永久C（147元/247GB）vs 轻量B（99元/年）三场景年度支出公式对比图；`/tools/device-match/` 新增动态四态占比水平分布条。
- **站内搜索 URL 状态同步与 `/rss.xml` 标准订阅源**：`/search/` 支持 `?q=...&tab=...&cat=...` 实时 `history.replaceState` 同步与刷新/浏览器后退恢复；新增标准 RSS 2.0 订阅源 `/rss.xml`（46 条：S++ 支柱 + 5 项研究 + 40 篇长尾指南），接入 `BaseLayout.astro` `<link rel="alternate">` 与 `public/_headers` `max-age=0` 缓存策略。
- **全套门禁零告警通过**：新增 `src/env.d.ts` 使 `astro check`（103 文件）达 **0 errors / 0 warnings / 0 hints**；`PROMO_ENABLED=false` 全站 HTML/JSON/XML 扫描 34 条推广链接 **0 泄露**；`release:check` 与 `test:e2e` 全部 PASS。

## V1.4.0 (2026-12-29) — 8 大方向每类 1,500+ 词库引擎 + 218 页全站深度扩容
- **词库引擎 1,500+ 强门禁升级**：总计 **14,434** 条去重规范化候选词（9,268 条 P0/P1），8 类核心搜索方向全部突破 1,500+（核心行业 1,820、商业选购 1,612、品牌实体 2,173、套餐数据 2,469、价格比较 1,590、技术知识 1,566、自然语言问答 1,604、动态增长 1,600），100% 通过 `--verify-urls` 真实落页存在性校验，所有搜索量/点击保持 `null`。
- **新增 16 个高价值有机入口（全站增至 218 页 / 216 页 Pagefind 59,908 词）**：新增 10 篇长尾指南（`/articles/` 扩至 **40 篇**，2,398–3,240 汉字/篇）与 6 个真实数据/价格专题页（`/prices/under-20/`、`/prices/annual-light/`、`/prices/usd/`、`/prices/gib/`、`/research/conflicts/`、`/research/brands-timeline/`）。
- **核心薄弱页全面深挖**：6 大平台客户端专题扩至 2,956–3,583 汉字、3 项原创研究页扩至 2,504–2,745 汉字、光速云旗舰档案扩至 3,358 汉字、4 个原有价格子页补充决策分析与 `FAQPage`；全站达 **197 页 FAQPage 0 错位 / 13,380 内链 0 孤页 0 断链**。

## V1.3.0 (2026-12-29) — 站内多维搜索 + 79 品牌客观档案全覆盖 + 30 篇长尾深度库
- **多维站内搜索（`/search/`）**：接入 Pagefind 章节级 `sub_results`、分类过滤标签与加载更多/全部显示（消除 20 条硬截断），同步实时检索 79 家品牌、560 条套餐与 28 款客户端；搜索「机场」直接命中 **170 个页面 + 79 家品牌 + 560 条套餐**。
- **79 家品牌独立事实与条款核对页（`/brands/<slug>/`）**：全部 79 家授权品牌上线专属档案页，完整展示原套餐表、月付/年付/按次分布、冲突冻结提示、风险摘录与逐字同步 `FAQPage`，严格执行 `PROMO_ENABLED=false` 0 推广外链隔离与非推广组（JC-035..079）零商业化。
- **长尾深度指南库扩至 30 篇**：新增 18 篇高意图指南（客户端对比、HTTP 状态码/TLS/TUN/代理残留/安卓保活/DNS 排错、VLESS/Hysteria2 协议、美元/GiB/重置周期与双机场容灾），全站达 **202 页 / 200 页 Pagefind 索引（51,056+ 词）/ 177 页 FAQPage（388 问答）0 错位 / 11,964 条内链 0 孤页 0 断链**。

## V1.2.0 (2026-12-28) — SEO / GEO / AEO 全站深度扩容升级
- **8 大核心搜索方向词库引擎扩容**：总计生成 **7,005** 条去重规范化候选词（4,045 条 P0/P1），8 类方向全部突破 500+（核心行业 700、商业选购 580、品牌实体 1,660、套餐数据 1,767、价格比较 520、技术知识 624、自然语言问答 554、动态增长 600），所有搜索量与点击指标严格保持 `null`。
- **新增 19 个高价值自然搜索入口**：上线 6 大平台客户端专题页（`/clients/windows/`、`/macos/`、`/android/`、`/ios/`、`/linux/`、`/router/`）与 12 篇高意图长尾决策指南（`/articles/` + 12 篇，每篇 2,647–3,151 有效汉字），全站增至 **110** 页。
- **全站核心专题深度扩写**：6 篇 `S+` 专题扩至 5,400–6,350 汉字，4 篇 `S` 专题扩至 3,855–4,148 汉字，11 篇 `A` 级导航专题扩至 2,473–2,850 汉字；全站实现 0 未解析 `**`、0 重复 `<h2>`、85 页 `FAQPage` 零错位（140 问答）、6,270 条内链 0 孤页 0 断链。
- **全套 V4.2 台账导出**：补齐 `PAGE-AUDIT.csv`、`PROTECTION-LEVELS.json`、`PAGE-DECISIONS.json`、`ANSWER-REGISTRY.json`、`PAGE-QUERIES.csv`、`PAGE-OWNERSHIP.csv`、`CONTENT-PLAN.csv`、`CONTENT-STATUS.csv`、`RESEARCH-MANIFEST.json`、`CHANGE-IMPACT.json`、`ROLLBACK.md`。

## V1.1.0 (2026-12-28)
- 新增 4 个品牌研究案例专页（光年梯、环球梯、魔戒、JustMySocks）与 `/airports/` 全量 560 套餐展开弹窗。

## V1.0.0 (2026-12-28)
- 首次工程落地加速测 JiasuCe 旗舰独立网站（Astro 5 + TypeScript + Pagefind + SQLite）。
- 导入 79 家授权品牌、560 个去重套餐 ID、716 个报价分支、34 家核实推广链接与 28 款代理客户端。
- 完成紫色 3D 机器人主视觉、火箭 Logo、三组 24 专题左侧导航与原创插画页脚。
- 完成 S++ 核心支柱 `/devices/multiple/`（13,486 有效汉字）。
- 实现 8 个本地交互工具、4 项研究视图（晚高峰实测保持 BLOCKED）与全套自动化审计门禁。
