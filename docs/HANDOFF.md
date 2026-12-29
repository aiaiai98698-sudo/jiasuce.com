# HANDOFF｜交接、维护与回退说明

1. **本地启动私有预览**：
   - `npm run build:preview`（生成 `INDEXABLE=false`、`noindex` 的预览包）
   - `npm run preview`（仅监听 `http://127.0.0.1:4173/`）
2. **正式生产构建（需授权上线前使用）**：
   - `npm run build:production`（默认 `INDEXABLE=true`，自动生成 `robots.txt`、`sitemap.xml`、Pagefind 索引）
   - `npm run release:check`（跑通全部 7 道自动化门禁）
3. **增量更新数据**：
   - 将新版授权 TXT 放入受控本地目录，设置 `JIASUCE_SOURCE_DIR` 后执行 `python3 scripts/import_data.py --dry-run` 对比差异，确认后再写入。
   - 运行 `npm run data:validate && npm run research:recalculate && npm run growth:weekly`。
4. **回退方法**：
   - 本仓库已建立本地 Git 提交基线；若更新后出现异常，可通过 `git status` / `git diff` 核对并回退至上一稳定提交后重新执行 `npm run build:production && npm run release:check`。
5. **发布边界**：
   - 当前仅完成本地开发、私有构建、测试与轻量源码 ZIP 打包；未推送远程仓库、未部署现网、未提交搜索引擎、未启用定时任务。
