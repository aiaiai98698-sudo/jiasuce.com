# ACCEPTANCE｜工程验收总表（V2.1.0）

状态定义：`PASS`（有实际运行证据）/ `FAIL` / `BLOCKED` / `NOT_RUN` / `NEEDS_HUMAN_REVIEW` / `NOT_APPLICABLE`。

| 验收项 | 状态 | 实际证据 |
| :--- | :---: | :--- |
| Phase 00–01 目录审计、哈希清单与数据库复算 | PASS | `private/imports/raw-manifest.json`, `scripts/import_data.py` |
| 79 品牌 / 560 套餐 / 716 分支 / 28 客户端 / 34 推广链接校验 | PASS | `npm run data:validate`（0 errors） |
| TypeScript & Astro 严格类型检查（103 文件） | PASS | `npm run check`（0 errors, 0 warnings, 0 hints） |
| 紫色 3D 视觉系统（Logo、机器人主视觉、插画页脚） | PASS / NEEDS_HUMAN_REVIEW | 截图已生成于 `screenshots/`；建议真人最终目视复核 |
| 左侧三组共 24 个导航全部真实可用（HTTP 200） | PASS | `tests/e2e.mjs` 逐页访问验证 24/24 通过 |
| S++ 核心支柱 `/devices/multiple/` ≥ 10,000 有效汉字 | PASS | `npm run content:audit` 实测 **13,486** Unicode Han |
| **28/28 款全量客户端详情页深度全覆盖** | PASS | `content:audit` 实测全部 28 页均达深度标准（0 薄弱客户端页），0 未解析 `**`，0 重复 `<h2>` |
| **52 篇长尾指南 + 79 品牌档案 + 6 平台 + 4 深化研究/优惠页** | PASS | 全站 **230 页** 0 错位、0 断链、0 孤页 |
| 设备智能匹配器（含 4 态 SVG 分布条）与 7 个本地工具 | PASS | `tests/e2e.mjs` 实测交互 + `tests/core.test.mjs` 9/9 单测 |
| 3 组原生轻量 SVG 决策图表（`width`/`height` 显式，`CLS = 0`） | PASS | `/prices/`、`/brands/guangsuyun/`、`/tools/device-match/` 验证通过 |
| 静态按需 JSON 拆分与首屏 HTML 减重（55%–90%） | PASS | `/data/search-entities.json` (121.8KB)、`/data/match-entities.json` (413.3KB)、`/data/airports-drawer.json` (170.9KB) |
| Core Web Vitals 本地 Chromium 实验室基准（1440×900） | PASS | `npm run perf:audit` → `private/reports/PERF-LAB-AUDIT.json`：6 代表页 LCP **232–632ms**、**全线 CLS = 0**（明确区分：不含真实现场 INP） |
| 标准 RSS 2.0 订阅源（`/rss.xml`）与 `_headers` 缓存策略 | PASS | `dist/rss.xml`（58 条），`<link rel="alternate">` 与 `max-age=0` 已配置 |
| 商业隔离测试（`PROMO_ENABLED=false` 全站 HTML/JSON/XML 0 泄露） | PASS | 自动化扫描 34 条真实推广链接 → 泄露数 = **0** |
| 私有预览模式（`INDEXABLE=false` + 127.0.0.1 + noindex） | PASS | `npm run build:preview` 校验通过 |
| 站内多维搜索（Pagefind + URL 状态同步恢复 + 9 核心词 + 异常输入） | PASS | **228 页 / 77,930 词**索引；`"机场"` 命中 195 页/79 品牌/560 套餐；`?q=&tab=&cat=` 同步恢复通过 |
| 内链完整性（0 断链、0 孤页、规范 rel 属性） | PASS | `npm run links:audit`（**230 节点 / 15,060 边** / 0 孤页 / 0 错误） |
| 技术 SEO（Meta/H1/Canonical/209 页 FAQPage 0 错位/显式尺寸） | PASS | `npm run seo:audit`（230 页 / **209 FAQPage / 470 问答** / 0 错误） |
| 隐私与发布隔离（0 `/Users/` 路径、0 私有文件泄漏） | PASS | `npm run privacy:audit`（248 构建文件 + 源码目录 / 0 错误） |
| 6 视口响应式（360/390/768/1280/1440/1920px）无横向溢出 | PASS | `tests/e2e.mjs` 全通过，0 console/page error |
| **8 大方向每类 5,000+ 词库引擎（44,785 词）+ 50K 隔离压测** | PASS | 214 规范 URL 100% `--verify-urls` 通过，所有搜索量/点击为 `null`；50K 压测 285.5ms（0 错误） |
| 晚高峰网络测速实测 | BLOCKED | 缺少自有或明确授权测试环境 |
| 真实双引擎分市场 SERP 快照研究 | BLOCKED | 未获取授权自动采样快照，拒绝虚构排名 |
| 跨站正文相似度检测 | NOT_RUN | 未提供授权旧站正文 |
| Apache 生产环境实机配置验证 | NOT_RUN | 无实机 Apache；已提供 `public/.htaccess` 模板 |
| 正式部署 / DNS / 提交索引 / Git 推送 / 定时任务 | NOT_RUN | 按用户授权边界禁止执行 |
