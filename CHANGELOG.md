# 更新日志

本文件记录 ACG·HIFI·GO 的主要版本变更；每个版本的详细发行说明见 `docs/releases/`。

## v3.0.0 — 2026-12-22

### 新增

- **听感搭配引擎（Gear × Vinyl Pairing）**：`common/pairing.js` 纯函数模块，基于唱片声学画像与装备五维签名计算适配分（48–99）与匹配理由。
  - 唱片详情页：「这张唱片适合的耳机」Top3（仅耳机类，排除前端设备）。
  - 装备详情页：「这副装备适合听的唱片」Top3。
  - 首页探索区：「今日搭配」卡片，按日期确定性生成。
- **声学实验室 3.0**
  - 频响对比新增「相对 A 差值」视图（`diffFr`）。
  - 新增 3 条内置参考目标曲线（均衡参考 / 人声参考 / ACG 清亮）。
  - 新增自动 PEQ 建议与拟合（`suggestPeq`），显示拟合前后目标贴合度。
- **唱片聆听状态**：想听 / 在听 / 听过，本地持久化；唱片墙支持按状态筛选、数量统计与封面状态徽标；唱片详情页可切换。
- **工程与文档**：GitHub Actions CI、`CHANGELOG.md`、`docs/releases/v3.0.0.md`、3.0 实机截图（`pairing-home.png`、`pairing-detail.png`、`lab-diff.png`、`wall-status.png` 等）。

### 安全与校验

- 云函数 `seed`：`force: true` 需要 `SEED_ADMIN_KEY` 环境变量与正确的 `adminKey`，未配置时拒绝强制清库。
- `like / toggleFavorite / commentAdd / update / remove`：补齐目标存在性、ID、评论长度与计数下限保护。
- 发布页封面上传：≤5MB，仅 JPG / PNG / WebP / GIF，离线模式提示明确。

### 测试

- 测试总数由 17 条提升至 **33 条**：声学 12 条、听感搭配 8 条、听歌报告 8 条、种子数据完整性 5 条。
- `npm test` 全部通过；H5 构建通过；390×844 视口自动化验证 3.0 功能正常。

### 变更

- `package.json` 版本升至 `3.0.0`，`manifest.json` 版本升至 `3.0.0`（versionCode 300）。
- 首页与实验室入口文案更新为 v3.0。

## v2.0.0 — 2026-12-21

- 新增声学实验室：多机频响对比、10 段 PEQ 模拟、同频推荐、本命耳机测试。
- 播放器 2.0：播放队列抽屉、列表循环 / 单曲循环 / 随机播放、点击歌词跳转、收听历史。
- 新增听歌报告：总览、曲风环形图、Top 歌手、近 30 天热力图、时段分布、最近在听。
- 抽出 `common/acoustic.js`、`common/listen-report.js` 纯函数与 17 条单测；`api.js` 超时放宽至 6s；新增 `acoustic` 云函数 action 与离线兜底。
- 详见 `docs/releases/v2.0.0.md`。

## v1.0.0 — 2026-12-20

- 首个正式版本：181 件 HiFi 装备档案（31 点频响 / 五维评分 / 品牌筛选）、187 张二次元唱片墙、一镜到底首页、黑胶沉浸播放器、LRC 歌词、轻社交互动、发布编辑、全局搜索、我的柜子、uniCloud 云函数与离线兜底。
- 详见 `docs/releases/v1.0.0.md`。