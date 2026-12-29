# DECISIONS｜关键工程决策记录

- **D-001（框架选择）**：采用 Astro 5 静态输出 + TypeScript 严格模式 + Pagefind 单一站内搜索 + SQLite 私有研究库。
- **D-002（INDEXABLE 双模式）**：仓库代码遵循默认 `INDEXABLE !== 'false'` 生产就绪规范；私有预览通过 `npm run build:preview` 显式注入 `INDEXABLE=false` 与 `X-Robots-Tag: noindex, nofollow`。
- **D-003（商业物理隔离）**：`brands.json` / `plans.json` 零推广字段，推广链接仅存放于 `affiliates.json` 并受 `PROMO_ENABLED` 环境变量控制。
- **D-004（设备限制口径修复）**：初版导入正则遗漏 `设备：3台` 纯数字简写格式，已修复并复算确认 16 家明确设备上限、27 家声称不限、35 家未注明、1 家冲突冻结。
- **D-005（隐私文件名脱敏）**：`privacy:audit` 拦截到研究一页面包含原始 TXT 文件名，已替换为中立说明文案并复测 0 泄露。
- **D-006（视觉资源生成）**：原始确认截图缺失，通过原创 3D 生成工具制作紫色耳机机器人主视觉与火箭页脚横幅，经 Sharp 压缩为 AVIF（15KB / 8.3KB）与 WebP，零 EXIF 残留。
