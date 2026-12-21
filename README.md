# ACG·HIFI·GO

> 烧友装备库 × 二次元唱片墙 —— 一个写给 ACG 与 HiFi 爱好者的轻社交图鉴应用

[![License](https://img.shields.io/badge/license-MITNC--1.0-7c5cff)](#-开源协议)
[![uni-app](https://img.shields.io/badge/uni--app-Vue3%20%3Cscript%20setup%3E-42b883)](https://uniapp.dcloud.net.cn/)
[![uniCloud](https://img.shields.io/badge/uniCloud-%E4%BA%91%E5%87%BD%E6%95%B0%2B%E4%BA%91%E6%95%B0%E6%8D%AE%E5%BA%93-ff5c8a)](https://unicloud.dcloud.net.cn/)

---

## 一、项目简介

**ACG·HIFI·GO** 是一款基于 **uni-app（Vue 3 `<script setup>`）+ uniCloud** 的移动应用期末综合项目。

它把两个看似小众却高度重合的爱好放进同一个 App：

- **烧友装备库**：收录头戴大耳、入耳耳塞、解码小尾巴、随身播放器与桌面音箱，五维听感雷达图（高频 / 中频 / 低频 / 声场 / 佩戴）+ 综合评分 + 参考价格，一眼看懂一副装备的“声音性格”。
- **二次元唱片墙**：收录 ACG 动画 OST、OP/ED、角色歌、同人音乐与游戏原声，按出处、年份、分类沉淀成一面可以收藏、评论、点赞的“赛博唱片架”。

项目全部数据读写均通过 **uniCloud 云数据库 + 统一云函数 `api`** 完成，支持用户发布自己的装备与唱片、编辑与删除、点赞、心愿单收藏、评论互动，是一个完整可运行的 CRUD 轻社区应用。

| 项目信息 | 内容 |
| --- | --- |
| 项目名称 | ACG·HIFI·GO（仓库名 `ACG-HIFI-go`） |
| 课程 | 《uni-app 移动应用开发》期末综合项目 |
| 组别 | 独立一组（1 人成组） |
| 作者 | 墨熙情 |
| 技术选型 | uni-app Vue3（`<script setup>`）+ uniCloud（支付宝云免费版）+ uni-ui |
| 交付时间 | 2026-12-23 |

---

## 二、功能总览

### 2.1 页面结构（7 个页面，4 个 tabBar）

| # | 页面 | 路径 | 说明 |
| --- | --- | --- | --- |
| 1 | 首页 | `pages/index/index` | 概览数据（收录装备数 / 唱片数 / 总点赞）、搜索入口、热门装备榜、热门唱片榜、功能入口 |
| 2 | 装备图鉴（列表页） | `pages/gear/list` | 分类筛选 + 价位筛选 + 排序 + 分页加载 + 下拉刷新 |
| 3 | 二次元唱片墙（列表页） | `pages/album/list` | 分类筛选 + 年代筛选 + 排序 + 分页加载 + 下拉刷新 |
| 4 | 我的柜子 | `pages/mine/mine` | 本地身份（ownerKey + 昵称）、我发布的、我心愿单的、统计 |
| 5 | 搜索页 | `pages/search/search` | 关键词搜索（装备 / 唱片切换）、历史热词、实时搜索 + 分页 |
| 6 | 详情页 | `pages/detail/detail` | 装备五维雷达图 / 唱片信息、点赞、收藏、评论区（发表 / 删除）、编辑 / 删除（本人） |
| 7 | 发布 / 编辑页 | `pages/publish/publish` | 装备或唱片表单、`v-model` 双向绑定、完整表单校验、提交入库 |

### 2.2 核心功能清单

- **首页**：概览统计卡片、搜索框入口、热门装备 / 热门唱片榜单、发布入口。
- **装备图鉴**：5 个分类（头戴大耳 / 入耳耳塞 / 小尾巴 / 播放器 / 音箱）、4 档价位筛选、4 种排序（最新 / 人气 / 评分 / 价格升降）、分页（每页 8 条）与下拉刷新。
- **唱片墙**：5 个分类（OST / OP/ED / 角色歌 / 同人 / 游戏原声）、4 档年代筛选、4 种排序、分页与下拉刷新。
- **搜索**：`uni-search-bar` 关键词搜索，支持按装备 / 唱片切换，支持清空、历史热词、空结果状态。
- **详情**：装备展示五维雷达图（canvas 自绘）+ 参数表；唱片展示封面、出处、年份、艺术家；点赞（原子自增 `_.inc`）、心愿单收藏、评论列表与发表 / 删除、本人可编辑或删除。
- **发布 / 编辑**：装备 11 个字段 / 唱片 8 个字段，前端校验 + 云函数二次校验，支持编辑回填、`v-model` 实时字数统计。
- **我的柜子**：本地匿名身份（`ownerKey` 持久化在本地存储）、昵称修改、我发布的（可编辑 / 删除）、我心愿单的、个人统计。
- **自定义组件多处复用**：`item-card`（首页 / 装备列表 / 唱片列表 / 搜索 / 我的柜子 5 处复用）、`rate-stars`（卡片与详情评分）、`gear-radar`（详情五维雷达）、`empty-state`（无数据 / 无网络 / 空搜索状态）。
- **uni-ui 组件**：`uni-search-bar`、`uni-segmented-control`（分类切换）、`uni-load-more`（加载中 / 没有更多）、`uni-popup`、`uni-tag`、`uni-icons`、`uni-transition`。

### 2.3 加分项覆盖对照

| 加分项 | 分值 | 本项目实现 |
| --- | --- | --- |
| 条件筛选 + 关键词搜索 | +6 | 装备：分类 + 价位 + 关键词；唱片：分类 + 年代 + 关键词；云函数 `list` 用 `db.command.gte/lte/and` + `db.RegExp` 服务端筛选 |
| 自定义组件多处复用 | +5 | `components/item-card` 5 处复用；`rate-stars` / `empty-state` / `gear-radar` 多处复用 |
| uni-ui 组件 | +4 | `uni-search-bar`、`uni-segmented-control`、`uni-load-more`、`uni-popup`、`uni-tag`、`uni-icons`、`uni-transition`（源码位于 `uni_modules/`） |
| 分页加载 + 下拉刷新 | +5 | `pages.json` 开启 `enablePullDownRefresh` + `onReachBottomDistance`，云函数 `skip().limit()` + `hasMore`，页面 `onPullDownRefresh` / `onReachBottom` |
| 表单校验 | +4 | 发布页逐字段校验（必填、长度、数值范围、五维评分 0-10）+ 错误提示；云函数 `validatePayload` 二次校验 |
| 规范分支 + PR 合并 + 代码评审 | +6 | 见「六、Git 协作流程」，功能分支 `feature/xxx` 开发后提交 Pull Request 合并到 `main` |

---

## 三、技术栈与工程结构

### 3.1 技术栈

- **前端框架**：uni-app（Vue 3，`<script setup>` 组合式 API）
- **UI 组件库**：`@dcloudio/uni-ui`（源码复制进 `uni_modules`，无 npm 依赖）
- **后端服务**：uniCloud 支付宝云免费版 —— 云函数 `api`（路由式统一入口）+ 云数据库 4 张表
- **数据请求**：`uniCloud.callFunction({ name: 'api', data: { action, ... } })`
- **本地存储**：`uni.getStorageSync / uni.setStorageSync`（匿名身份、昵称、点赞记录、搜索历史）

### 3.2 目录结构

```
ACG-HIFI-go/
├── App.vue                     # 全局暗色主题与通用样式（.page / .card / .chip / .btn 等）
├── main.js                     # Vue3 入口
├── manifest.json               # 应用配置（vueVersion: 3）
├── pages.json                  # 页面路由、tabBar、下拉刷新配置
├── uni.scss                    # 主题变量
├── LICENSE                     # MITNC-1.0 协议全文
├── common/
│   ├── api.js                  # 云函数调用封装 callApi(action, payload)
│   ├── constants.js            # 分类、价位/年代区间、排序项、分页大小、评分维度
│   ├── store.js                # 本地匿名身份（ownerKey / 昵称）与点赞记录
│   ├── dirty.js                # 跨页面刷新标记（发布/编辑/删除后列表自动刷新）
│   └── format.js               # 价格、日期、数字等格式化工具
├── components/
│   ├── item-card/              # 通用条目卡片（装备 / 唱片两用，5 处复用）
│   ├── rate-stars/             # 星级评分展示
│   ├── gear-radar/             # canvas 五维听感雷达图
│   └── empty-state/            # 空状态 / 无网络组件
├── pages/
│   ├── index/index.vue         # 首页
│   ├── gear/list.vue           # 装备图鉴列表
│   ├── album/list.vue          # 二次元唱片墙列表
│   ├── search/search.vue       # 搜索页
│   ├── detail/detail.vue       # 详情页
│   ├── publish/publish.vue     # 发布 / 编辑页
│   └── mine/mine.vue           # 我的柜子
├── uni_modules/                # uni-ui 组件源码（uni-icons / uni-search-bar / uni-segmented-control ...）
├── static/
│   ├── tabbar/                 # tabBar 图标（8 张 png）
│   └── covers/                 # 唱片墙封面（34 张 jpg）
├── scripts/
│   ├── fetch-albums.mjs        # 抓取 iTunes 公开专辑元数据与封面 → seed-albums.json
│   └── build-gears-seed.mjs    # 生成人工整理的装备种子数据 → seed-gears.json
└── uniCloud-alipay/
    ├── cloudfunctions/api/
    │   ├── index.js            # 统一云函数（list / detail / add / update / remove / like / toggleFavorite ...）
    │   ├── package.json
    │   ├── seed-gears.json     # 装备种子数据（28 条）
    │   └── seed-albums.json    # 唱片种子数据（34 条）
    └── database/
        ├── gears.schema.json
        ├── albums.schema.json
        ├── comments.schema.json
        └── favorites.schema.json
```

---

## 四、云开发设计（uniCloud）

### 4.1 数据库集合

| 集合 | 用途 | 关键字段 |
| --- | --- | --- |
| `gears` | 烧友装备库 | `name, brand, category, price, impedance, sensitivity, scores{high,mid,low,soundstage,comfort}, overall, tags[], review, cover, likes, favorites, commentCount, owner, ownerName, createdAt, updatedAt` |
| `albums` | 二次元唱片墙 | `title, artist, source, category, year, rating, tags[], review, cover, likes, favorites, commentCount, owner, ownerName, createdAt, updatedAt` |
| `comments` | 评论 | `targetId, targetType, ownerKey, nickname, content(≤200), createdAt` |
| `favorites` | 心愿单 / 收藏 | `targetId, targetType, ownerKey, createdAt` |

> 所有集合在 schema 中关闭了客户端直接写权限（`create/update/delete: false`），写操作统一走云函数 `api`，由云函数做字段清洗、权限判断（只能编辑 / 删除自己发布的内容）与二次校验。

### 4.2 统一云函数 `api`

调用方式：`uniCloud.callFunction({ name: 'api', data: { action: 'xxx', ...payload } })`，统一返回 `{ code: 0, data }` 或 `{ code: -1, msg }`。

| action | 说明 | 用到的数据库 API |
| --- | --- | --- |
| `list` | 列表：关键词搜索 + 条件筛选 + 排序 + 分页 | `where().count()`、`where().orderBy().skip().limit().get()`、`db.command.gte/lte/and/or`、`db.RegExp` |
| `overview` | 首页概览：装备数 / 唱片数 / 总点赞 | `count()`、`aggregate().group().end()` |
| `detail` | 详情 | `doc(id).get()` |
| `add` | 新增装备 / 唱片（字段校验 + 清洗） | `collection.add()` |
| `update` | 修改（仅本人） | `doc(id).get()` + `doc(id).update()` |
| `remove` | 删除（仅本人，联动清理评论与收藏） | `doc(id).remove()`、`where().remove()` |
| `like` | 点赞 / 取消点赞 | `doc(id).update({ likes: _.inc(±1) })` |
| `toggleFavorite` / `favState` | 收藏切换 / 查询收藏状态 | `add()` / `remove()` / `doc().update(_.inc)` / `where().count()` |
| `commentList` / `commentAdd` / `commentRemove` | 评论列表 / 发表 / 删除 | `where().orderBy().limit().get()`、`add()`、`remove()`、`_.inc` 维护评论数 |
| `myPublish` / `myFavorites` | 我发布的 / 我心愿单的 | `where({ owner }).orderBy().limit().get()`、`where({ _id: _.in([...]) })` |
| `seed` | 一键写入种子数据（已存在则跳过，`force: true` 强制重写） | `count()` + `collection.add(docs[])` |

### 4.3 页面中用到的 Vue 3 基础语法

- `v-for` + `:key`：装备 / 唱片列表、评论列表、标签、分类选项等
- `v-if / v-else / v-else-if`：加载骨架、空状态、封面兜底、登录态按钮
- `v-model`：搜索关键词、发布表单全部输入项、昵称输入
- `computed` / `watch` / `ref` / `reactive` / `onMounted`（`<script setup>` 组合式 API）
- `props` / `emit`：自定义组件通信
- `uni.showLoading()` / `uni.hideLoading()` / `uni.showToast()` / `uni.showModal()`：加载与反馈
- `onLoad` / `onShow` / `onPullDownRefresh` / `onReachBottom`：uni-app 页面生命周期
- `uni.navigateTo` / `uni.switchTab` / `uni.navigateBack`：页面跳转

---

## 五、快速开始（本地运行）

### 5.1 环境要求

- **HBuilderX**（建议 4.x 正式版，支付宝云空间与 Vue3 编译都更稳定）
- 已实名的 DCloud 账号，并已开通 **uniCloud 支付宝云免费版**服务空间
- 公众号 AppID / 手机浏览器（H5 预览）或 Android 真机（App 运行）

> 说明：项目从 2026-11 起阿里云已停止新建服务空间，腾讯云无免费版，因此工程目录按 **支付宝云** 命名为 `uniCloud-alipay`。如果你的服务空间是其他云，把该目录改名为对应的 `uniCloud-xxx` 即可。

### 5.2 运行步骤

1. 打开 HBuilderX →「文件」→「导入」→「从本地目录导入」，选择本项目根目录 `ACG-HIFI-go`。
2. 在左侧项目树右键 `uniCloud-alipay` →「关联云服务空间或项目」→ 选择你已开通的 **支付宝云免费版** 空间。
3. 右键 `uniCloud-alipay/cloudfunctions/api` →「上传部署」（上传云函数及依赖）。
4. 右键 `uniCloud-alipay/database` 下的 4 个 `*.schema.json` →「上传 DB Schema」（或在 uniCloud 控制台手动创建 `gears / albums / comments / favorites` 四个集合）。
5. 在 uniCloud 控制台「云函数 → 云函数列表 → api → 云端运行」中，传入测试参数写入种子数据（只需一次，已有数据会自动跳过）：
   ```json
   { "action": "seed" }
   ```
   写入成功后返回：`{ "code": 0, "data": { "gear": 28, "album": 34 } }`。
6. 回到 HBuilderX →「运行」→「运行到浏览器 → Chrome / 内置浏览器」（H5 预览）或「运行到手机或模拟器 → 运行到 Android App 基座」（真机演示）。
7. 首次进入首页即可看到 28 件装备与 34 张唱片的概览数据，开始体验筛选、搜索、详情、发布、收藏、评论等全部功能。

### 5.3 重新生成种子数据（可选）

`uniCloud-alipay/cloudfunctions/api/seed-*.json` 已随仓库提交，通常无需重新生成。如需复现：

```bash
# 重新生成装备种子数据（人工整理）
node scripts/build-gears-seed.mjs

# 重新抓取唱片元数据与封面（依赖 Apple iTunes Search API，需要外网）
node scripts/fetch-albums.mjs
```

---

## 六、Git 协作流程

尽管本项目由 1 人独立完成，仍严格按照课程要求采用分支 + Pull Request 的规范流程：

- `main` 分支：只存放已验收通过的稳定代码，每次合并通过 Gitee / GitHub 的 **Pull Request** 提交并附代码评审记录（自我 Review 清单 + 修改说明）。
- 功能分支命名：`feature/xxx`，如 `feature/home`、`feature/gear-list`、`feature/album-list`、`feature/search`、`feature/detail`、`feature/publish-form`、`feature/mine`、`feature/cloud-api`、`feature/seed-data`、`feature/docs` 等。
- 提交信息规范：`feat:` 新功能 / `fix:` 修复 / `docs:` 文档 / `chore:` 杂项 / `style:` 样式。
- 每个功能分支最小粒度提交，提交说明清楚描述“做了什么、为什么”，不一次性打包上传全部代码。

---

## 七、数据来源与声明

- **装备数据（`seed-gears.json`）**：作者根据公开评测与产品参数人工整理，共 28 条（头戴大耳 11 / 入耳耳塞 9 / 小尾巴 4 / 播放器 2 / 音箱 2）。价格为参考价，听感评分为主观整理，仅供参考，不构成购买建议。
- **唱片数据（`seed-albums.json`）**：由 `scripts/fetch-albums.mjs` 调用 Apple **iTunes Search / Lookup API** 的公开接口获取专辑名称、艺术家、发行年份与封面图（分辨率 600×600），并由作者人工补充出处、分类、短评、评分与标签，共 34 条。
  - 原计划爬取的「毁HiFi」网站（`huihifi.com`）受雷池 WAF 的 JS 挑战保护，脚本请求只能拿到挑战页，无法直接抓取，故改用公开 API 与人工整理。
  - 唱片封面与专辑元数据的权利归原权利人所有，本项目仅用于课程学习与作品展示，非商业用途；如需正式分发，请替换为自有或已授权素材。
- **uni-ui 组件**：来自 `@dcloudio/uni-ui`，遵循其原有开源协议，仅复制到 `uni_modules` 供离线编译。

---

## 八、开源协议

本项目采用 **[MITNC-1.0](https://github.com/the-shop/mitnc)** 开源协议（非商用原则的 MIT 衍生协议，全文见根目录 [LICENSE](./LICENSE)）。

- 允许：学习、研究、个人非商业使用、修改与再分发（保留版权与许可声明）。
- 限制：未经作者书面许可，不得将本项目或其衍生作品用于任何商业用途。

Copyright (c) 2026 墨熙情