<div align="center">
  <img src="./public/favicon.svg" width="84" height="84" alt="加速测 JiasuCe Logo" />
  <h1>加速测 JiasuCe</h1>
  <p><strong>你的设备，适合哪种机场？</strong></p>
  <p>紫色 3D 设备匹配 · 28 款全深度客户端指南 · 79 品牌 560 套餐客观数据库 · 原创可复算研究平台</p>

  <p>
    <img src="https://img.shields.io/badge/Astro-5.7-7938DB?style=for-the-badge&logo=astro&logoColor=white" alt="Astro 5" />
    <img src="https://img.shields.io/badge/TypeScript-Strict-48158F?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript Strict" />
    <img src="https://img.shields.io/badge/Pagefind-77%2C963_Words-6D28D9?style=for-the-badge" alt="Pagefind Search" />
    <img src="https://img.shields.io/badge/Node-%3E%3D20_(22)-FFD65A?style=for-the-badge&labelColor=48158F" alt="Node 22" />
  </p>
  <p>
    <img src="https://img.shields.io/badge/Indexable-true_(Production)-13795B?style=flat-square" alt="Indexable True" />
    <img src="https://img.shields.io/badge/Pages-230_Static_HTML-7938DB?style=flat-square" alt="230 Pages" />
    <img src="https://img.shields.io/badge/Brands-79_(34_Promo_%2F_45_Neutral)-7938DB?style=flat-square" alt="79 Brands" />
    <img src="https://img.shields.io/badge/Plans-560_(716_Branches)-7938DB?style=flat-square" alt="560 Plans" />
    <img src="https://img.shields.io/badge/Clients-28%2F28_Deep_Guides-7938DB?style=flat-square" alt="28 Deep Clients" />
    <img src="https://img.shields.io/badge/FAQPage-209_Pages_%2F_0_Mismatch-13795B?style=flat-square" alt="209 FAQPage" />
    <img src="https://img.shields.io/badge/Lab_CLS-0.000-13795B?style=flat-square" alt="CLS 0" />
  </p>
</div>

---

## 项目简介

**加速测 JiasuCe**（[`https://jiasuce.com`](https://jiasuce.com)）是一个面向全球中文用户的**设备匹配、客户端兼容性、套餐资格判断、价格透明拆解与原创网络研究**独立静态网站，采用 **Astro 5 + TypeScript + Pagefind + 纯规则引擎** 构建，零后端依赖、零跟踪埋点，原生适配 **Cloudflare Pages** 零配置静态部署。

### 核心用户路径

```text
设备选择（首页就地实时匹配） → 使用场景 → 套餐资格判断 → 品牌同条件横向比较 → 证据与冲突核对 → 自愿注册 → 28 款客户端与排错教程
```

---

## 核心特色与工程原则

- **紫色 3D 科技视觉体系**：紫白渐变卡片（`#7938DB` / `#48158F` / `#F5EFFF` / `#FCFAFF` / `#FFD65A`）、原创紫色火箭 SVG Logo、3D 耳机机器人主视觉与插画页脚（AVIF / WebP 显式尺寸，实验室 `CLS = 0`），桌面端左侧三组 **24 个常驻专题导航**，移动端可访问抽屉（`Escape` 关闭 + `prefers-reduced-motion` 支持）。
- **商业展示与客观算法物理隔离**：光速云（`JC-001`）为唯一独立商业展示品牌；`JC-035` 至 `JC-079`（45 家）强制非推广中立档案，永不出现返佣链接或促销按钮。推广开关 `PROMO_ENABLED=false` 构建经自动化全站扫描（含 HTML / JSON / XML）确认 **0 推广泄露**，且匹配结果、价格排序与研究统计保持完全一致。
- **严谨的数据与证据纪律**：
  - 未知设备限制绝不默认视为无限（严格输出 `UNKNOWN`）；
  - 在线 IP 上限不等同于设备绑定数；
  - 年付折算月均绝不混入真实月付榜；
  - 异币种（人民币 CNY / 美元 USD）严格分栏隔离；
  - 价格或流量双值冲突记录（如环球梯 `JC-030-P11` 650GB vs 1000GB）自动冻结排除排序；
  - 无自有授权测试环境的晚高峰实测明确标注 `BLOCKED`，绝不虚构速度、评分或搜索量。
- **按需静态 JSON 轻量化架构**：将大体积检索与匹配数据剥离至纯客观 `/data/search-entities.json`、`/data/match-entities.json`、`/data/airports-drawer.json`，首页就地匹配与工具页零冗余首屏 HTML 负载（减重 55%–90%）。

---

## 站点核实规模与质量指标（V2.1.1）

| 指标维度 | 实测数值 | 口径与门禁说明 |
| :--- | :---: | :--- |
| **静态 HTML 页面总数** | **230 页** | 228 个公开可索引规范页 + `/search/` + `/404.html`，另生成 `/rss.xml`（58 条）与 3 个 `/data/*.json` |
| **左侧常驻专题导航** | **3 组 / 24 项** | 全部真实可用（HTTP 200），无空壳或占位入口 |
| **S++ 万字核心支柱** | **13,486 汉字** | `/devices/multiple/` 去重可见正文 Unicode Han 统计（承诺 ≥ 10,000） |
| **授权品牌独立档案页** | **79 页** | `/brands/<slug>/` 全覆盖（34 推广资料组 + 45 非推广中立档案），每页均附 4 家纯客观同条件横向对比推荐 |
| **去重套餐 / 报价分支** | **560 / 716** | 含 9 个配备本地交互筛选与单 GB 成本排序的 `/prices/*` 专题页及 3 组原生轻量 SVG 决策图 |
| **代理客户端专题与详页** | **28 详页 + 6 平台页** | **28/28 款客户端 100% 深度全覆盖（3,348–4,583 汉字/页）**；6 大平台专题 2,956–3,583 汉字 |
| **高意图长尾决策指南** | **52 篇** | `/articles/` 每篇 2,398–3,547 汉字，配自动目录、独立 FAQPage 并全量接入 `/rss.xml` |
| **Pagefind 多维站内搜索** | **228 页 / 77,963 词** | 支持章节 `sub_results`、分类过滤、URL 状态同步恢复 + 79 品牌 / 560 套餐 / 28 客户端同步检索 |
| **语义内链图谱** | **15,062 边 / 0 孤页** | 全站 0 断链、0 错锚点、0 孤页、0 语境孤页 |
| **FAQPage 结构化数据** | **209 页 / 470 问答** | JSON-LD `Question.name` 与可见 `<h3>` **0 错位**；0 语法错、0 虚构评分 |
| **内容查重与排版质量** | **0 高相似 / 0 `**`** | 全站去模板 5-gram Jaccard ≥ 0.80 对数为 **0**；0 未解析 `**`、0 重复 `<h2>` |
| **本地 Chromium 实验室 CWV** | **LCP 232–632ms / CLS 0** | 6 代表页（1440×900 本地回环实验室诊断；真实用户现场 INP 需上线后接入 CrUX/RUM 观测） |

---

## 工程目录结构

```text
.
├── src/
│   ├── components/
│   │   ├── article/         # 通用专题模板 TopicPage、逐字同步 FaqList
│   │   ├── brand/           # 紫色火箭 Logo、线性 SVG 图标集
│   │   ├── comparison/      # 客观同条件品牌对比 BrandPeers、价格页筛选 PriceTableFilter
│   │   ├── evidence/        # 独立商业展示横幅 GuangsuyunBanner
│   │   ├── layout/          # 页头 Topbar、插画页脚 Footer
│   │   └── navigation/      # 左侧三组 24 项导航 Sidebar（含移动端抽屉）
│   ├── content/
│   │   ├── pillars/         # S++ 万字核心支柱（multiple-devices.md）
│   │   ├── topics-deep/     # S+ / S / A 专题及原创研究深度正文
│   │   ├── clients-deep/    # 全部 28 款代理客户端深度教程与排错指南
│   │   └── articles-deep/   # 52 篇高意图长尾决策指南 Markdown
│   ├── data/approved/       # 已清洗授权结构化数据（brands / plans / clients / affiliates / research）
│   ├── layouts/             # BaseLayout（SEO Meta、JSON-LD、INDEXABLE 开关、RSS 发现、无障碍抽屉）
│   ├── lib/                 # 站点配置、导航事实源、规则匹配引擎、价格流量计算器、客观同条件匹配
│   ├── pages/               # 230 个静态页面路由 + sitemap.xml.ts + robots.txt.ts + rss.xml.ts + data/*.json.ts
│   └── styles/              # Design Tokens 与响应式模块化样式
├── public/                  # AVIF/WebP 3D 视觉资产、favicon.svg、Cloudflare _headers、Apache .htaccess
├── scripts/                 # 生产/预览构建、数据校验、研究复算、词库引擎、SEO/内链/隐私/CWV 审计
├── tests/                   # 核心规则单元测试与 Playwright 6 视口端到端验收
├── docs/                    # 工程验收总表、决策记录、回退说明与版本变更日志
├── .node-version            # 锁定 Node 22（Cloudflare Pages 零配置自动识别）
└── package.json
```

---

## 快速开始与常用命令

> 环境要求：**Node.js >= 20**（仓库已内置 `.node-version = 22`）

```bash
# 1. 安装依赖
npm install

# 2. 本地开发服务（127.0.0.1:4321）
npm run dev

# 3. 生产构建（默认 INDEXABLE=true，输出完整 robots.txt / sitemap.xml / rss.xml + Pagefind 索引）
npm run build

# 4. 私有预览构建（INDEXABLE=false，强制 noindex）与回环预览（127.0.0.1:4173）
npm run build:preview
npm run preview
```

### 自动化验收与审计命令

```bash
# TypeScript & Astro 严格类型检查
npm run check

# 一键发布全门禁（数据校验 / 研究复算 / 字数与排版 / 内链图谱 / SEO 与 FAQPage / 隐私隔离 / 单元测试）
npm run release:check

# Playwright 多视口 E2E 验收（360 / 390 / 768 / 1280 / 1440 / 1920px）
npm run test:e2e

# 本地 Chromium Core Web Vitals 实验室基准测试
npm run perf:audit

# 离线词库引擎（8 大核心方向每类 ≥ 5,000，44,785 去重规范词）与 50K 隔离压测
npm run keywords:discover
npm run keywords:benchmark

# IndexNow 推送演练（默认安全 dry-run，不发真实网络请求）
npm run indexnow:dry
```

---

## 正式部署上线指南

### 方式一：Cloudflare Pages（推荐 · 零配置）

仓库已针对 Cloudflare Pages 完成生产零配置适配：

1. 在 Cloudflare Pages 中连接本 GitHub 仓库（`main` 分支）。
2. 构建配置填写：
   - **Framework preset**：`Astro`（或 `None`）
   - **Build command**：`npm run build`
   - **Build output directory**：`dist`
   - **Node version**：自动读取仓库根目录 `.node-version`（`22`），无需手工配置。
3. 生产环境变量说明：
   - **默认已开启公网索引**（`INDEXABLE` 未设置或为 `true` 时输出 `Allow: /` + `Sitemap: https://jiasuce.com/sitemap.xml` + `index, follow`；如需临时锁站仅需设置 `INDEXABLE=false`）。
   - 商业开关默认 `PROMO_ENABLED=true`（设为 `false` 可一键零推广运行）。
   - 可选站长验证（零占位钩子，未设置时不渲染多余标签）：`SITE_VERIFY_GOOGLE`、`SITE_VERIFY_BING`、`SITE_VERIFY_BAIDU`、`SITE_VERIFY_SHENMA`。
4. 响应头与缓存：`public/_headers` 构建后自动输出至 `dist/_headers`，包含全局安全头（`X-Frame-Options: SAMEORIGIN`、`nosniff`、`Permissions-Policy`）、`/robots.txt`（300s）、`/sitemap.xml` 与 `/rss.xml`（`max-age=0`）、`/data/*`（3600s）、`/_astro/*`（immutable）、`/images/*`（30d），**生产配置绝不包含 `X-Robots-Tag: noindex`**。

### 方式二：Apache / 常规静态主机

- 运行 `npm run build` 后将 `dist/` 目录内全部静态文件上传至站点根目录（切勿上传 `private/`）。
- 参考 `public/.htaccess`（已包含 `ErrorDocument 404 /404.html`、MIME 类型、压缩与缓存策略，上线后按需取消单跳 HTTPS 301 注释并在目标实机核验）。

---

## 隐私、商业披露与联系

- **隐私保护**：全站 8 个实用工具与首页匹配器均在浏览器本地计算，不收集账号、密码、订阅链接或访问记录。
- **商业透明**：推广链接明确标注 `rel="nofollow sponsored noopener"` 及邻近佣金说明，详见站内 `/disclosure/` 与 `/editorial-policy/`。
- **联系与纠错**：站长 Telegram `@XXFF555333`（仅用于本站资料纠错与功能反馈，非任何第三方服务商官方客服）。
