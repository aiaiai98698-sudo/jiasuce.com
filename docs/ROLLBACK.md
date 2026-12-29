# ROLLBACK｜安全回退指南

- 上一稳定提交基线：`06cf160`（V1.1）与 `2a8ab33`（V1.0）。
- 回退命令：`git checkout <commit> -- src/ scripts/ public/` 后执行 `npm run build:production && npm run release:check`。
- 预览隔离：任何本地调试均使用 `npm run build:preview && npm run preview`（127.0.0.1 + noindex）。
