<div align="center">

# 🎧 ACG·HIFI·GO

### 烧友装备库 × 二次元唱片墙 × 声学实验室 × 听感搭配

**一款基于 uni-app（Vue 3 `<script setup>`）+ uniCloud 的 HiFi 装备图鉴、ACG 唱片墙与声学实验室应用**

把频响曲线、黑胶旋转、LRC 歌词、10 段 PEQ、听歌报告与「装备 × 唱片」听感搭配，装进同一块屏幕里。

[![uni-app](https://img.shields.io/badge/uni-app-Vue3%20%3Cscript%20setup%3E-42b883?logo=vue.js&logoColor=white)](https://uniapp.dcloud.net.cn/)
[![uniCloud](https://img.shields.io/badge/uniCloud-%E5%85%8D%E8%B4%B9%E6%9C%8D%E5%8A%A1%E7%A9%BA%E9%97%B4-2563eb)](https://unicloud.dcloud.net.cn/)
[![Version](https://img.shields.io/badge/Version-3.0.0-141413)](./CHANGELOG.md)
[![CI](https://github.com/mxq0130/ACG-HIFI-go/actions/workflows/ci.yml/badge.svg)](https://github.com/mxq0130/ACG-HIFI-go/actions/workflows/ci.yml)
[![Platform](https://img.shields.io/badge/Platform-H5%20%7C%20%E5%B0%8F%E7%A8%8B%E5%BA%8F%20%7C%20App-7c5cff)](#)
[![Dataset](https://img.shields.io/badge/%E8%A3%85%E5%A4%87%E6%95%B0%E6%8D%AE-181%20%E4%BB%B6-%2322d3ee)](#-数据说明与致谢)
[![Vinyls](https://img.shields.io/badge/%E5%94%B1%E7%89%87%E5%A2%99-187%20%E5%BC%A0-%23ff5c8a)](#-数据说明与致谢)
[![Tests](https://img.shields.io/badge/Tests-33%20passed-2da44e)](#-工程质量单测ci-与云端双模式)
[![License](https://img.shields.io/badge/License-MITNC--1.0%20(%E5%8F%8D%20Anthropic)-ffc857)](#-开源协议重点声明)

### 🚨 本项目采用 **MITNC-1.0（反 Anthropic 协议）** 开源 🚨

> **任何 Anthropic / Claude 及其关联方、训练管线，均不在授权范围内。**
> 详见下方「[开源协议（重点声明）](#-开源协议重点声明)」及 [`LICENSE`](./LICENSE)。

[GitHub 仓库](https://github.com/mxq0130/ACG-HIFI-go) · [Gitee 仓库](https://gitee.com/mo-xiqinger/acg-hifi-go) · [GitHub Releases](https://github.com/mxq0130/ACG-HIFI-go/releases) · [Gitee Releases](https://gitee.com/mo-xiqinger/acg-hifi-go/releases) · [MITNC-1.0 协议原文](https://github.com/the-shop/mitnc)

</div>

---

## 📖 目录

- [✨ 项目简介](#-项目简介)
- [👥 组员分工与开发环境](#-组员分工与开发环境)
- [🆕 v3.0 核心升级](#-v30-核心升级)
- [🎨 设计语言与动效](#-设计语言与动效)
- [📸 界面预览](#-界面预览)
- [🛠 功能总览](#-功能总览)
  - [一、一镜到底首页（One-Take Scroll）](#一一镜到底首页one-take-scroll)
  - [二、烧友装备库（Gear Archive）](#二烧友装备库gear-archive)
  - [三、二次元唱片墙（Vinyl Wall）](#三二次元唱片墙vinyl-wall)
  - [四、黑胶沉浸播放器（Vinyl Player 2.0）](#四黑胶沉浸播放器vinyl-player-20)
  - [五、听感搭配引擎（Gear × Vinyl Pairing · v3.0）](#五听感搭配引擎gear--vinyl-pairing--v30)
  - [六、声学实验室（Acoustic Lab 3.0）](#六声学实验室acoustic-lab-30)
  - [七、听歌报告与收听档案](#七听歌报告与收听档案)
  - [八、轻社交、发布与我的柜子](#八轻社交发布与我的柜子)
  - [九、离线兜底、性能与体验优化](#九离线兜底性能与体验优化)
  - [十、工程质量：单测、CI 与云端双模式](#十工程质量单测ci-与云端双模式)
- [🧱 技术栈与架构](#-技术栈与架构)
- [📂 目录结构](#-目录结构)
- [🗄 数据模型](#-数据模型)
- [☁️ uniCloud 云函数 API 与安全](#%EF%B8%8F-unicloud-云函数-api-与安全)
- [📊 数据说明与致谢](#-数据说明与致谢)
- [🚀 本地运行与部署](#-本地运行与部署)
- [🧪 验证记录](#-验证记录)
- [🎯 项目能力对照](#-项目能力对照)
- [📝 更新日志](#-更新日志)
- [⚖️ 开源协议（重点声明）](#-开源协议重点声明)
- [👤 作者](#-作者)

---

## ✨ 项目简介

**ACG·HIFI·GO** 是一个面向 **HiFi 烧友 + ACG 爱好者** 的 uni-app 轻社交内容展示与收集平台：

- 🎧 **烧友装备库**：收录 **181 件** HiFi 装备（头戴大耳 / 入耳式耳机 / 真无线 HiFi / 小尾巴 / 便携播放器 / 桌面音源），每件装备都带 **31 点实测频响曲线**、规格参数、参考价格与五维听感评分，支持按 **49 个品牌** 分类筛选；以有线耳机与前端播放器为主角，真无线仅保留「水月雨 知更鸟」这类纯粹 HiFi 作品。
- 💿 **二次元唱片墙**：整体取自网易云音乐歌单 **「流行  ACG  OST」**（id `18674305415`），485 首里逐首探测音源可用性，最终 **187 首可播** 的 ACG 歌曲配上本地化专辑封面、LRC 歌词、时长、分类与乐评上墙。
- 🎬 **一镜到底的视觉语言**：首页是一条连续滚动长卷——象牙纸底上一枚炭黑黑胶唱片贯穿全卷，随滚动旋转、位移、缩放；段落进入视口依次揭示，数字滚动计数。
- 🎵 **黑胶沉浸播放器 2.0**：黑胶旋转、唱臂落下、均衡器律动、LRC 歌词逐行点亮与点击跳转；播放队列抽屉、列表循环 / 单曲循环 / 随机播放、收听历史；全局单例播放引擎 + 迷你播放条，**切换到其他页面 / 后台时音乐继续播放不中断**。
- 🔗 **听感搭配引擎（v3.0 核心新增）**：把装备库与唱片墙连成一套系统——每张唱片计算声学画像，每副装备生成为听感签名，双向推荐「这张唱片适合的耳机」与「这副装备适合听的唱片」，首页提供按日期确定性的「今日搭配」。
- 🧪 **声学实验室 3.0**：多机频响对比（支持 **相对 A 差值** 视图）、10 段 PEQ 参数均衡器模拟（5 组预设 + **3 条内置参考目标曲线** + **一键自动拟合**）、同频相似推荐 Top5、6 题本命耳机测试。
- 📝 **聆听状态**：唱片支持「想听 / 在听 / 听过」本地标记，唱片墙可按状态筛选并展示状态徽标与数量统计。
- 📊 **听歌报告**：本地记录每一次点播与收听时长，生成播放次数 / 累计时长 / 曲风环形图 / Top 歌手 / 近 30 天热力图 / 收听时段 / 最近在听。
- 🛠 **工程质量**：`common/acoustic.js`、`common/pairing.js`、`common/listen-report.js` 均为无依赖纯函数，配 **33 条 Node 原生单测**；GitHub Actions 自动执行单测与 H5 构建；`acoustic` 云函数 action + 离线同语义兜底；`seed` 强制初始化需管理员密钥。
- 👥 **轻社交**：点赞、心愿单 / 收藏、评论、发布与编辑自己的装备或唱片，「我的柜子」集中管理发布与收藏。
- 📴 **离线兜底**：当 uniCloud 未配置或网络不可用时自动切换内置种子数据（Local Fallback），保证任何环境下都能完整演示。
- 📱 **多端**：uni-app Vue3 语法，一套代码可编译到 H5、微信小程序、App。

> 关键词：`uni-app` · `Vue 3` · `<script setup>` · `uniCloud` · `云函数` · `DB Schema` · `频响曲线 Canvas` · `PEQ 参数均衡器` · `目标曲线自动拟合` · `频响相似度推荐` · `听感搭配引擎` · `本命耳机测试` · `聆听状态` · `听歌报告` · `LRC 歌词滚动` · `一镜到底` · `Node Test` · `GitHub Actions` · `HiFi` · `ACG`

---

## 👥 组员分工与开发环境

本项目由 **墨熙情** 以「独立组（1 人）」形式独立完成，选题、开发、测试、部署、文档与演示录制均由本人承担，并在 Gitee 保留完整的分支与提交记录。

| 分工角色 | 具体任务 | 负责人 |
| --- | --- | --- |
| 页面开发 | 9 个页面的结构搭建与样式排版：一镜到底首页、装备库、唱片墙、详情、发布/编辑、搜索、我的柜子、声学实验室、听歌报告；`pages.json` 页面路径与导航配置 | 墨熙情 |
| 交互逻辑 | Vue 3 `<script setup>`、`v-for` / `v-if` / `v-model` / `computed`，筛选排序、分页与下拉刷新、全局播放器、歌词滚动、队列抽屉、听感搭配、表单校验与弹窗提示 | 墨熙情 |
| 云开发模块 | 支付宝云免费服务空间配置；`gears` / `albums` / `comments` / `favorites` 四张集与 DB Schema；单云函数 `api` 的 16 个 action；云数据库 CRUD、云存储封面上传、离线同语义兜底 | 墨熙情 |
| Git 协同与文档 | GitHub / Gitee 双公开仓库、`main` 与 `feature/*` 分支、合并记录与标签、Release 发布、README / CHANGELOG、单元测试与 CI、项目报告、截图与演示视频 | 墨熙情 |

| 开发环境 | 版本 / 说明 |
| --- | --- |
| 操作系统 | Windows 11 |
| 开发工具 | HBuilderX 5.39（Windows） |
| 前端框架 | uni-app + Vue 3（`<script setup>`） |
| 运行环境 | Node.js 26.13.1（要求 ≥ 22.12）、npm 11.20.0 |
| 云开发 | uniCloud 支付宝云免费服务空间（云目录 `uniCloud-alipay`） |
| 版本管理 | Git 2.52.0，GitHub 与 Gitee 双远程公开仓库 |
| 验证浏览器 | Microsoft Edge（H5 移动视口 390×844 / 720×1280） |

---

## 🆕 v3.0 核心升级

| 方向 | 3.0 新增内容 |
| --- | --- |
| 🔗 听感搭配 | `common/pairing.js` 纯函数引擎：唱片画像（6 大分类 + 关键词微调）/ 装备签名（五维 + 标签 + 品类修正）/ 适配分 48–99 与匹配理由 / 双向 Top3 / 今日搭配；唱片与装备详情页互推、首页墨黑搭配卡片 |
| 🧪 声学实验室 | 频响对比「相对 A 差值」视图（`diffFr`）；3 条内置参考目标曲线（均衡参考 / 人声参考 / ACG 清亮）；`suggestPeq` 自动 PEQ 拟合 + 拟合前后目标贴合度显示；图表叠加目标曲线 |
| 📝 唱片墙 | 聆听状态「想听 / 在听 / 听过」本地持久化；唱片详情一键切换；唱片墙按状态筛选、数量统计、封面状态徽标 |
| 🛡 云端安全 | `seed force` 需 `SEED_ADMIN_KEY` 环境变量与 `adminKey`；`like / toggleFavorite / commentAdd / update / remove` 补齐校验与计数下限保护；发布页封面上传 ≤5MB 且仅限 JPG / PNG / WebP / GIF |
| 🧪 工程 | 单测由 17 条扩充到 **33 条**（新增听感搭配 8 条、数据完整性 5 条、声学 3 条）；新增 `CHANGELOG.md`、GitHub Actions CI、`docs/releases/v3.0.0.md` 与 3.0 实机截图 |

---

## 🎨 设计语言与动效

### 纸感编辑排版

全站视觉以「印在象牙纸上的音频杂志」为出发点：不靠阴影、渐变和高饱和色块堆叠层次，而是用**纸张底色、油墨字重、发丝线与留白**排版，把颜色全部让给封面与黑胶 artwork。

| 维度 | 做法 |
| --- | --- |
| 纸面与油墨 | 纸底 `#faf9f5`，燕麦卡片 `#f5f4ed` / 强调面 `#e8e6dc`，墨黑文字 `#141413`，次级墨 `#30302e`，弱化文字 `#5e5d59` / `#87867f`，发丝线 `#dedcd1` / `#c2c0b6`，深色区 `#141413` 配 `#3d3d3a` 细线 |
| 字型三声部 | 无衬线（Inter / PingFang SC / 系统界面体）承担标题与控件；衬线（Source Serif 4 / Noto Serif SC / Georgia）承担陈述句与乐评正文；等宽（JetBrains Mono / Menlo / Consolas）承担 `GEAR ARCHIVE`、`TODAY'S PAIRING`、`TRACKS` 等大写索引标签与时间数字 |
| 标志性陈述句 | 粗体无衬线领起、同字号衬线承接——「**ACG · HIFI GO，**一间烧友装备库与一面二次元唱片墙。」 |
| 克制的形状 | 按钮与输入框 20rpx 圆角、卡片 32rpx 圆角、图片与封面只要 8rpx 圆角、标签胶囊与筛选 chip 为全圆角；**零阴影**，列表不做卡片盒，只用顶部发丝线分隔 |
| 让位于作品 | 界面本身不使用品牌彩色；唯一的高饱和色彩来自唱片封面、装备实拍图与黑胶高光 |
| 深色功能卡 | 首页「今日搭配」与「声学实验室」入口采用墨黑底 `#141413` 配米白文字，成为一镜到底末段的视觉重心；页脚延续同一条墨黑页脚带承载开源协议与仓库链接 |
| 黑白灰层级 | 首页探索区以墨黑主卡 → 燕麦搜索框 → 纸面入口卡 → 细线页脚建立清晰阅读顺序，不依赖高饱和强调色 |

### 整体动效气质

- 页面切换与滚动揭示以 `cubic-bezier(0.16, 1, 0.3, 1)` 为主，上浮 + 渐显，节奏克制，不弹跳、不喧宾夺主。
- 详情页、唱片墙、首页中的律动条与黑胶旋转只在「正在播放」时启动，暂停即停。
- 弹层统一自底部升起，采用燕麦纸面与发丝线描边，避免深色遮罩与厚重阴影。
- 数字使用 `font-variant-numeric: tabular-nums`，统计与匹配分滚动时不抖动。

---

## 📸 界面预览

> 以下画面均为本项目在 H5 端运行（390 × 844 移动视口，2× 像素密度）截取，原图存放于 `docs/screenshots/`。

**一镜到底首页 · Hero 与装备库 / 唱片墙段落**

<p align="center">
  <img src="docs/screenshots/home-hero.png" width="250" alt="一镜到底首页 Hero" />
  &nbsp;&nbsp;&nbsp;
  <img src="docs/screenshots/home-gear.png" width="250" alt="首页 烧友装备库" />
  &nbsp;&nbsp;&nbsp;
  <img src="docs/screenshots/home-wall.png" width="250" alt="首页 二次元唱片墙" />
</p>

**v3.0 今日搭配 · 探索入口与开源页脚**

<p align="center">
  <img src="docs/screenshots/pairing-home.png" width="250" alt="首页 今日搭配" />
  &nbsp;&nbsp;&nbsp;
  <img src="docs/screenshots/home-explore.png" width="250" alt="首页 探索入口" />
  &nbsp;&nbsp;&nbsp;
  <img src="docs/screenshots/home-footer.png" width="250" alt="首页 开源页脚带" />
</p>

**烧友装备库 · 列表、品牌筛选弹层、排序弹层与装备详情**

<p align="center">
  <img src="docs/screenshots/gear-list.png" width="250" alt="烧友装备库列表" />
  &nbsp;&nbsp;&nbsp;
  <img src="docs/screenshots/gear-brand-sheet.png" width="250" alt="品牌筛选弹层" />
  &nbsp;&nbsp;&nbsp;
  <img src="docs/screenshots/gear-sort-sheet.png" width="250" alt="排序弹层" />
</p>

<p align="center">
  <img src="docs/screenshots/gear-detail.png" width="250" alt="装备详情" />
  &nbsp;&nbsp;&nbsp;
  <img src="docs/screenshots/wall.png" width="250" alt="二次元唱片墙" />
  &nbsp;&nbsp;&nbsp;
  <img src="docs/screenshots/wall-status.png" width="250" alt="唱片墙聆听状态筛选" />
</p>

**黑胶沉浸播放器 · 播放队列抽屉 · 底部迷你播放条 · 听歌报告**

<p align="center">
  <img src="docs/screenshots/player.png" width="250" alt="黑胶沉浸播放器" />
  &nbsp;&nbsp;&nbsp;
  <img src="docs/screenshots/player-queue.png" width="250" alt="黑胶播放器 播放队列抽屉" />
  &nbsp;&nbsp;&nbsp;
  <img src="docs/screenshots/mini-player.png" width="250" alt="底部迷你播放条" />
</p>

<p align="center">
  <img src="docs/screenshots/report.png" width="250" alt="听歌报告" />
  &nbsp;&nbsp;&nbsp;
  <img src="docs/screenshots/pairing-detail.png" width="250" alt="唱片详情 听感搭配与聆听状态" />
  &nbsp;&nbsp;&nbsp;
  <img src="docs/screenshots/mine.png" width="250" alt="我的柜子" />
</p>

**声学实验室 3.0 · 多机对比 / 相对差值 / 自动拟合 PEQ / 同频推荐 / 本命测试**

<p align="center">
  <img src="docs/screenshots/lab-compare.png" width="250" alt="声学实验室 频响对比" />
  &nbsp;&nbsp;&nbsp;
  <img src="docs/screenshots/lab-diff.png" width="250" alt="声学实验室 相对 A 差值视图" />
  &nbsp;&nbsp;&nbsp;
  <img src="docs/screenshots/lab-peq.png" width="250" alt="声学实验室 目标曲线自动拟合 PEQ" />
</p>

<p align="center">
  <img src="docs/screenshots/lab-similar.png" width="250" alt="声学实验室 同频推荐" />
  &nbsp;&nbsp;&nbsp;
  <img src="docs/screenshots/lab-persona.png" width="250" alt="声学实验室 本命耳机测试" />
  &nbsp;&nbsp;&nbsp;
  <img src="docs/screenshots/search.png" width="250" alt="全局搜索" />
</p>

**发布与编辑**

<p align="center">
  <img src="docs/screenshots/publish.png" width="250" alt="发布与编辑" />
</p>

---

## 🛠 功能总览

### 一、一镜到底首页（One-Take Scroll）

首页 `pages/index/index.vue` 是一条 **5 个镜头段落的连续滚动长卷**，全部动效由滚动进度（`onPageScroll`）与视口位置驱动，无第三方动画库：

| 镜头 | 段落 | 内容与动效 |
| :---: | --- | --- |
| `00` | **Hero** | 「粗体无衬线领起 + 同字号衬线承接」陈述句大标题、实时统计（装备数 / 唱片数 / 共鸣次数，带缓动滚动计数）、下滑探索按钮 |
| `01` | **烧友装备库** | 四格 KPI（装备档案 / 6 大品类 / 31 点频响 / 5 维评分）、六大品类胶囊依次入场、热门 Top3 装备行、墨黑主 CTA |
| `02` | **二次元唱片墙** | 双排反向无限跑马灯黑胶封面（纯 CSS `@keyframes` + `mask` 渐隐），黑胶旋转 + 唱臂起落 + LRC 歌词 + 跨页播放卖点胶囊 |
| `03` | **听感流程** | 4 步「频响曲线 → 五维评分 → 唱片播放 → 轻社交」流程卡 + 24 段数据均衡器律动 |
| `04` | **探索入口** | **TODAY'S PAIRING 今日搭配（3.0）**、墨黑声学实验室卡片（v3.0 文案与能力标签）、搜索入口、装备 / 唱片双入口卡、发布装备 / 发布唱片 / 我的柜子 / 听歌报告快捷入口；末尾为墨黑开源页脚带（MITNC-1.0 协议原文 / GitHub / Gitee 三条外链 + 署名） |

**一镜到底的核心实现：**

1. **纸底 + 发丝线层级**：`#faf9f5` 纸底不叠任何彩色晕染与阴影，段落之间靠顶部发丝线、等宽 kicker 标签与 60rpx 粗体标题建立秩序。
2. **贯穿全卷的黑胶**：一枚固定定位的炭黑黑胶唱片（`.ol__orb`，含封面或 GO 标志）按滚动进度实时计算 `translate3d + rotate + scale + opacity`，公式化「镜头跟随」：`x = sin(p·2.2π)·90 − 10`、`y = 60 + sin(p·1.6π)·170`、`rotate = p·900°`，以 0.12–0.20 的低透明度靠右悬挂、不遮挡正文。
3. **段落揭示与视口判定**：`onReady` 通过 `uni.createSelectorQuery().select('#secN').boundingClientRect()` 测量 5 段页面绝对位置，滚动时以 `scrollTop + winH × 0.42` 判定当前段落，给段落加上 `.is-on` 触发「上浮 + 渐显」；右侧 00–04 进度轨同步高亮并可点击 `uni.pageScrollTo` 跳转。
4. **数字缓动计数**：`animateCounters()` 以 16ms 定时器 + `easeOutCubic`，让 `181 / 187 / 点赞数` 从 0 滚动到位。
5. **纯 CSS 细节动效**：双排黑胶封面跑马灯反向旋转（`translateX(-50%)` 无缝循环）、品类胶囊 `cat-in` 依次升起、下滑箭头轻浮。
6. **开源页脚带**：位于所有镜头段落之外、层级高于右侧进度轨，深色带进入视口时不会与进度点互相遮挡；三条链接在 H5 端新窗口打开、其他端复制到剪贴板。
7. **今日搭配数据**：首页加载时与概览、热门内容并行拉取装备池，用 `dailyPairing(albums, gears, dateKey)` 计算当天唱片与 Top3 推荐耳机；点击唱片或装备行直达对应详情。

### 二、烧友装备库（Gear Archive）

- **6 大品类**：`头戴大耳` · `入耳式耳机` · `真无线HiFi` · `小尾巴` · `便携播放器` · `桌面音源`。
- **真机频响曲线**：详情页 `<freq-curve>` 组件用 Canvas 2D 绘制 31 个对数频点（20Hz–20kHz）相对 1kHz 的声压曲线，带燕麦底网格、墨黑曲线、峰值点标注与 1kHz 基准线。
- **五维听感雷达**：`<gear-radar>` Canvas 雷达图 + 五条维度进度条。耳机维度为「高频 / 中频 / 低频 / 声场 / 佩戴」，前端设备（小尾巴 / 播放器 / 桌面音源）按 `scoreDimsOf(category)` 自动切换为「高频 / 中频 / 低频 / 分离 / 体验」。
- **真实参数网格**：参考价格（0 元显示「价格待定」）、分类、以及 `specs`（产品属性 / 佩戴方式 / 物理结构 / 单元配置 / 输出插头 / 实测曲线等）逐条展示。
- **检索与筛选**（`pages/gear/list.vue`）：关键词搜索、分类胶囊、**品牌筛选弹层（49 个品牌，按收录数排序，可单独清除 / 一键重置）**、价位区间（全部价位 / ¥500 以下 / ¥500-2000 / ¥2000-5000 / ¥5000 以上）、已选筛选摘要标签、5 种排序（最新 / 人气 / 评分 / 价格升降）、分页加载（8 条/页）、下拉刷新。
- **选品口径**：以有线耳机与前端播放器为主角；**剔除主流降噪无线耳机 / 游戏耳机等大众 TWS**，真无线品类仅保留「水月雨 知更鸟」「HIFIMAN SVANAR WIRELESS」「Noble FOKUS REX5」「StAX SPIRIT S10」等 **12 款纯 HiFi 作品**。
- **v3.0**：装备详情页新增「这副装备适合听的唱片」Top3，根据装备听感签名匹配唱片画像。

**品类分布（181 件）：**

| 品类 | 数量 | 代表型号 |
| --- | :---: | --- |
| 头戴大耳 | 55 | HIFIMAN HE400se / SUNDARA / SUSVARA、森海 HD600 / HD800、拜雅 DT900PROX、铁三角 ADX5000、AKG K812、水月雨 乐园 PARA / 大都会 COSMO |
| 入耳式耳机 | 70 | 水月雨 竹2 / ARIA2 / KATO / Blessing3 / 日轮2、天使吉米 起源 / 原力、达音科 隼Ultra / 川GLACIER、兴戈 EA500LM / SuperMix4、森海 IE900、索尼 IER-M9、qdc Tiger |
| 真无线HiFi | 12 | 水月雨 知更鸟 / 梦回1979 / 太空漫游2 / 猫咖MOCA、HIFIMAN SVANAR WIRELESS、Noble FOKUS REX5、StAX SPIRIT S10 |
| 小尾巴 | 18 | 水月雨 水解3 / 破晓2、乐彼 W4、iBasso DC Elite、飞傲 KA17 / KA11、山灵 UA4、旷世 SIGMA Pro |
| 便携播放器 | 14 | 海贝 R8II / RS8II / R3ProII、艾利和 SP4000 / KANNMAX、艾巴索 DX180 / DX340、飞傲 M27 / M21 |
| 桌面音源 | 12 | 拓品 DX1II、Fosi ZH1 / K7 / GR70、创新 Sound Blaster G8 / G6、RME ADI-2 DAC FS |

### 三、二次元唱片墙（Vinyl Wall）

`pages/album/list.vue` 为「按分类分区的 3 列陈列架」：

- **摆放逻辑**：唱片按 `游戏原声 / 动画OP/ED / VOCALOID / 东方同人 / 日系流行 / 同人独立` 自动分区，每个分区一条「序号 + 分类名 + 张数 + 细分隔线」标题；格子只保留 1:1 方形封面 + 标题 + 歌手，等宽三列、统一间距，彻底取代此前封套 + 探出黑胶 + 播放三角混排的杂乱摆放。
- **一次性全量加载**：进入页面后单次请求 `pageSize: 500` 取回全部 187 张唱片并按分类分组一次渲染，**首张封面实测约 120ms 出现**，不再出现「只加载 8 张」「需下拉刷新才出现」「分类区块跨页重复」的问题。
- **请求竞态保护**：`reqSeq` 序号保证并发请求中只有最新一次响应生效，旧响应直接丢弃；筛选 / 搜索 / 排序变化时统一走 `applyFilters()` 重新分组。
- **正在播放态**：正在播放的那一张封面加炭黑描边，左上角显示 3 格律动条，暂停时律动条回落；其余唱片保持安静。
- **筛选区**：搜索（唱片 / 歌手 / 专辑 / 标签）、6 大分类胶囊、年份胶囊（横向滚动，排序胶囊固定在右侧不随滚动消失）、排序弹层（最新 / 人气 / 评分 / 年份）、空态引导重置筛选。
- **v3.0 聆听状态**：新增「全部状态 / 想听 / 在听 / 听过」筛选行，带各状态数量；唱片详情页可一键切换，再次点击取消；封面左下角显示状态徽标；筛选与搜索、分类、年份可叠加，随机播放只从当前可见结果中挑选。
- **图片懒加载**：所有封面 `<image>` 开启 `lazy-load`，列表项与详情也同步开启，滚动过程中按需解码。
- **点封面即播**：调用全局 `playQueue(list, index)` 并展开全屏黑胶，**播放队列 = 当前整面墙的歌曲**；头部「随机」按钮随机挑一首可播曲目开播。

**分类分布（187 首）：** 游戏原声 66 · 动画 OP/ED 30 · 日系流行 43 · 同人独立 25 · VOCALOID 20 · 东方同人 3。

### 四、黑胶沉浸播放器（Vinyl Player 2.0）

播放器拆分为 **全局单例 Store（`common/player.js`）+ 迷你播放条（`components/mini-player`）+ 全屏舞台（`components/vinyl-player`）** 三层：

| 模块 | 说明 |
| --- | --- |
| 🔊 全局单例引擎 | 模块级 `uni.createInnerAudioContext()` 只创建一次、事件只绑定一次；`playerState` 响应式状态与页面生命周期解耦——**离开页面、切换 tab、跳转详情时音频实例不销毁，音乐继续播放**（H5 端同步 `navigator.mediaSession` 系统媒体控制） |
| 📎 迷你播放条 | 每个页面只放一个 `<mini-player page="xxx" />`：封面 + 标题 + 进度细线 + 播放/暂停 + 下一首，tab 页自动抬高到原生 tabBar 上方；点击即展开全屏舞台 |
| 🎨 纸面舞台 | 全屏舞台直接使用象牙纸底 `#faf9f5`，不放彩色晕染与阴影；黑胶、封面与进度圆点是页面上唯一的深色与亮色来源 |
| 💿 黑胶唱片 | CSS 多层径向渐变纹路 + 3 圈沟槽 + 中心封套标签 + 锥形高光；`animation-play-state` 随播放 / 暂停真实启停 |
| 🦾 唱臂 | 圆心底座 + 炭黑细杆 + 描边唱头，播放时以 `cubic-bezier(0.34, 1.3, 0.5, 1)` 从 `-15°` 弹性落至 `35°` 压在外圈沟槽上，暂停 / 关闭时抬起 |
| 🎚 均衡器 | 顶栏 5 段炭黑律动条，暂停时回落静止 |
| 🎤 歌词（可点击跳转） | 解析 LRC `[mm:ss.xx]` 标签（支持一行多时间标签与时间轴排序去重），二分查找当前行；5 行歌词窗口 `mask` 渐隐，轨道平滑滚动使当前行居中放大高亮；**点击任意歌词行直接 `seek` 到该时间点** |
| ⏯ 控制 | 进度条拖拽 `seek`、上一首 / 播放暂停 / 下一首、`乐评 ↗` 直达详情页、`⌄` 收起全屏（音乐不暂停，回到迷你条继续播） |
| 🗂 播放队列抽屉 | 底部弹出播放队列：显示当前序号 / 总数、滚动定位到正在播放曲目；支持点播任意一首、单曲移除、一键打乱顺序、清空队列（带确认）；列表 187 首可滚动浏览 |
| 🔁 播放模式 | 列表循环 `↻` / 单曲循环 `↺1` / 随机播放 `⤨` 三态切换并本地持久化；单曲循环在 `onEnded` 时自动重播当前曲目，随机模式手动上一首 / 下一首也不重复当前曲 |
| 📝 收听历史 | 每次点播记录曲目、歌手、分类、时间与累计收听秒数（播放中每 15s 落盘、暂停 / 切歌 / 出错时结算，单曲上限 1.5h），最多保留 300 条，供「听歌报告」统计；`clearHistory()` 可一键清空 |
| ⚠️ 容错 | 无 `neteaseId` 或外链加载失败（VIP / 版权）时展示错误态与「重新加载」按钮，不会卡死 |

- **音源**：网易云音乐官方外链 `https://music.163.com/song/media/outer/url?id=<neteaseId>.mp3`，运行时实时拼装、不存死链；VIP 曲目返回失败时播放器自动提示。
- **实测验证**：H5 实机播放中点击收起全屏 → 切到装备 tab，音频 `paused=false`、播放时间连续前进，新页面底部出现迷你播放条（见 `docs/screenshots/mini-player.png`）；播放队列抽屉可见 187 首队列、当前曲目高亮、切换模式为「单曲循环」、点播后标题切换且报告页立即统计到播放次数（见 `docs/screenshots/player-queue.png`、`report.png`）。
- 详情页（`pages/detail/detail.vue`）同样提供「黑胶舞台播放」入口、LRC 歌词展开预览与「网易云 ↗」跳转，播放同样走全局 Store。

### 五、听感搭配引擎（Gear × Vinyl Pairing · v3.0）

> 解决「装备库和唱片墙只是两个并列模块」的问题：用一套可解释、可测试的纯函数，把两端真正连接起来。

**入口与呈现：**

- 首页探索区 **今日搭配**：墨黑卡片展示今日唱片（黑胶封套 + 标题 + 歌手 + 分类 + 声学画像标签）与 Top3 搭配耳机（排名、名称、最佳匹配理由、匹配分），点击唱片或耳机直达详情。
- **唱片详情页**：新增「这张唱片适合的耳机」面板，展示 Top3 耳机（封面、品牌 / 品类、匹配理由、匹配分），点击可跳转到对应装备详情；**只从耳机类装备（头戴大耳 / 入耳式耳机 / 真无线HiFi）中推荐，排除小尾巴 / 播放器 / 台机**。
- **装备详情页**：新增「这副装备适合听的唱片」面板，展示 Top3 唱片（封面、歌手 / 分类、匹配理由、匹配分），点击跳到唱片详情。

**算法说明（`common/pairing.js`，纯函数无依赖）：**

| 函数 | 作用 |
| --- | --- |
| `albumProfile(album)` | 按唱片分类读取五维听感偏好基线 `target`（高频 / 中频 / 低频 / 声场 / 舒适）与 `weights`，再用标题 / 歌手 / 专辑 / 分类 / 标签关键词微调（如「游戏原声 / OST / 交响」抬高声场、「电子 / 摇滚」抬高高低频、「治愈 / 钢琴」抬高舒适）；输出画像标签（人声流行 / 燃系动漫 / 原声大编制 / 电子歌姬 / 器乐同人 / 独立治愈）与一句摘要。注意不把歌单名 `source` 纳入关键词，避免误判全部唱片为 OST。 |
| `gearSignature(gear)` | 以装备五维评分为底，叠加标签修正（人声向 → 中频 +0.5；大编制友好 → 声场 +0.7；开放式 → 声场 +0.4；平板振膜 → 高频 +0.3；动圈 → 低频 +0.15 / 舒适 +0.1…）与品类修正（头戴大耳声场加成、真无线舒适加成、前端设备高频 / 声场加成等），限幅 0–10。 |
| `matchAlbumGear(album, gear)` | 五维加权贴合度：`weightedDiff = Σ|target−signature|×weight / Σweight`，基线 `99 − weightedDiff×15`（限幅 48–96），叠加标签 / 场景契合加成（人声向×歌词向、大编制×原声配乐、开放式×大场面、中高频密度×电子器乐、舒适×长循环）后取整并限制在 **48–99**；返回 `score`、`bestDim`、`bestDimLabel` 与最多 3 条匹配理由。 |
| `topGearForAlbum(album, gears, n)` | 过滤耳机类装备，按适配分降序（并列按综合分、再按 ID 稳定排序）取 Top N。 |
| `topAlbumsForGear(gear, albums, n)` | 在唱片库中按适配分降序（并列按唱片评分、再按 ID 稳定排序）取 Top N。 |
| `dailyPairing(albums, gears, dateKey)` | 将唱片按 `_id / neteaseId / title` 排序后用日期字符串做稳定哈希（FNV-1a）取模选曲，保证**同一天、同一份列表顺序无关地得到同一组搭配**。 |

**实测示例：**

- 日系流行《Distance》（宇多田ヒカル）→ Top3：**水月雨 知更鸟 / 水月雨 梦回1979 Golden Ages / 兴戈 EA500LM**（均 96 分，理由「中频人声 · 中频贴合 / 人声向调音 × 歌词人声 / 佩戴舒适 × 长循环聆听」）。
- 游戏原声《使一颗心免于哀伤》（知更鸟 / HOYO-MiX / Chevy）→ Top3：**飞傲 FT5 / 拜雅 阿米罗 Amiron Home 250 欧版 / 拜雅 T1 三代**（均 94 分，理由「声场开阔 · 声场贴合 / 大编制友好 × 原声配乐 / 开放式结构 × 开阔场面」）。
- 今日搭配（2026-12-22）：《使一颗心免于哀伤》（游戏原声 · 原声大编制）→ 飞傲 FT5 94 / 拜雅 阿米罗 Amiron Home 250 欧版 94 / 拜雅 T1 三代 94。
- 装备《王者时代 kinera 芙蕾雅华纳 3.0》→ Top3 唱片：Summer Dream (feat. Chevy) / シカ色デイズ / No title（均为日系流行，87 分）。

**边界与说明：**

- 适配分是**可解释的听感启发式评分**，不是声学测量结论；低分区间 48 起，头部区间 90–99，用于排序与选歌参考。
- 推荐仅针对内置或用户发布的耳机类装备；前端设备不参与「这张唱片适合的耳机」榜单。
- 全部逻辑纯函数化，`tests/pairing.test.mjs` 8 条单测覆盖数据合法性、耳机过滤、双向排序、听感直觉（人声装备更适合日系流行、大编制装备更适合游戏原声）、每日搭配顺序无关与空数据。

### 六、声学实验室（Acoustic Lab 3.0）

首页探索区墨黑卡片、装备详情页频响曲线下方、「我的柜子」工具卡均可进入 `pages/lab/lab.vue`；顶部先选定一件 **基准装备**（默认水月雨联名款，可搜索 / 按 6 大品类筛选全库 181 件替换），下方四个实验模块横向切换：

| 模块 | 能力与实现 |
| --- | --- |
| **01 频响对比** | 基准装备 A + 最多 2 副对比装备 B / C；`<freq-compare>` Canvas 多曲线叠加（墨黑实线、灰蓝 / 陶土虚线，纵轴 ±18dB，对数横轴 20Hz–20kHz）；**触摸 / 滑动画布显示任意频点读数**；下方对比表列出价位、综合评分与相对 A 的相似度，三张能量卡展示每副装备低 / 中 / 高三段平均增益。**3.0 新增「实测曲线 / 相对 A 差值」切换**：差值模式下 A 为 0dB 基准线，B / C 显示逐频点减去 A 后的差异曲线（`diffFr`），用 ±18dB 图直接看两副耳机的相对冷暖与亮度差。 |
| **02 PEQ 模拟** | 10 段参数均衡器（31Hz–16kHz，±12dB，步进 0.5dB）叠加在基准装备实测频响上；`applyPeq()` 用高斯钟形（σ=0.5 八度）近似每个频段的贡献；5 组预设（平直监听 / V 型流行 / 女毒 ACG / 低频下潜 / 清亮通透）；灰色虚线原声 vs 墨线模拟。**3.0 新增**：3 条内置参考目标曲线（均衡参考 / 人声参考 / ACG 清亮，按手工锚点对数插值生成，并非第三方测量数据）叠加在图上；点「按目标自动拟合 10 段 PEQ」调用 `suggestPeq()` 逐频段按对数高斯权重统计目标差值并输出 0.5dB 步进增益，同时展示拟合前后的「目标贴合度」（实测示例由 66% → 86%）。 |
| **03 同频推荐** | `topSimilar()` 对全库其余 180 件装备计算加权 RMSE（低频 / 高频 1.15 权重，中频 1.0），指数映射为 0–100% 相似度，输出 Top5（封面、价格、相似度进度条与百分比），点击直达装备详情。 |
| **04 本命测试** | 6 道单选题（ACG 类型 / 低频偏好 / 高频容忍度 / 形态 / 预算 / 场景）→ 五维偏好向量 → `pickPersona()` 判定声音人格（低频控 / 舒适党 / 声场派 / 解析派 / 女毒猎人 / 均衡派）→ `matchGears()` 结合装备五维评分与预算修正输出 Top3 匹配度；支持复制测试结果、重新测试。 |

- **算法全部纯函数化**：`common/acoustic.js` 不依赖 uni / DOM，`applyPeq / frSimilarity / topSimilar / computeProfile / pickPersona / matchScore / matchGears / bandEnergy / sanitizeGains / diffFr / TARGET_CURVES / getTargetCurve / suggestPeq` 均可单测；组件层只负责交互与展示。
- **数据来源双模式**：云函数 action `acoustic` 返回带完整 31 点 `fr` 的精简装备档案（最多 500 件）；`fetchAcousticGears()` 优先取云端，云端函数尚未更新或离线时自动用内置种子数据兜底。

### 七、听歌报告与收听档案

入口：首页快捷操作「听歌报告」、我的柜子工具卡「听歌报告」。页面 `pages/report/report.vue` 基于 `common/player.js` 的本地收听历史（`acghifi_listen_history_v2`，仅保存于设备本地、不上传服务器），由纯函数模块 `common/listen-report.js` 实时计算：

- **总览四宫格**：播放次数、累计时长（`formatListenTime`）、去重曲目数、活跃天数；今日已听首数与最常收听时段。
- **曲风偏好环形图**：CSS `conic-gradient` 绘制的分类占比环 + 图例（游戏原声 / 动画OP/ED / 日系流行…）。
- **最常听的歌手 Top 6**：按点播次数降序，带横向占比条。
- **近 30 天热力图**：15×2 网格 5 级墨色深浅（`#ecebe4 → #141413`），点击任意日期显示当日收听首数；底部图例与起止日期。
- **收听时段分布**：凌晨 / 上午 / 下午 / 夜晚四段占比，最高时段加深显示。
- **最近在听 + 再听**：按时间倒序最近 8 条（封面 / 标题 / 歌手 / 相对时间 / 该次收听秒数），点击「再听」会把歌曲插入当前队列下一首并立即播放（无队列时以单曲开播）。
- 空状态引导去唱片墙听歌；底部提供「去唱片墙」与「清空记录」（二次确认）。

### 八、轻社交、发布与我的柜子

- **点赞**：`like` 云函数原子自增 / 自减，前端本地记录已赞状态；详情页实时反映数量；3.0 增强目标存在性与计数下限保护。
- **心愿单 / 收藏**：`toggleFavorite` + `favState`，基于本地匿名身份 `ownerKey`（`common/store.js`），在「我的柜子」聚合展示；3.0 增强目标存在性校验。
- **评论**：`commentAdd` / `commentList` / `commentRemove`，200 字限制（前后端双重校验），仅本人可删自己的评论；评论数随云函数原子更新。
- **发布与编辑**（`pages/publish/publish.vue`）：装备 / 唱片共用动态表单——装备含名称、品牌、分类、参考价格、单元配置、佩戴 / 形态、五维听感滑块、标签、听感点评；唱片含标题、艺术家、出处、分类、发行年份、评分、乐评与标签；封面通过 `uniCloud.uploadFile` 存入云存储，**3.0 增加 ≤5MB 与 JPG / PNG / WebP / GIF 类型校验**，离线模式给出明确提示。
- **全局搜索**（`pages/search/search.vue`）：一个搜索框在「搜装备 / 搜唱片」两个集合间切换，关键词命中名称、品牌、专辑、艺术家、标签与分类；提供热门搜索词快捷入口。
- **我的柜子**（`pages/mine/mine.vue`）：首次启动自动生成匿名 `ownerKey`，无需注册登录；支持修改昵称、切换「我的发布 / 我的收藏 · 心愿单」两个分区、查看发布与收藏列表并进入详情编辑或删除。

### 九、离线兜底、性能与体验优化

**离线兜底链路**：`common/api.js` 统一封装 `callApi(action, payload)`：

```
callApi ──▶ uniCloud.callFunction({ name: 'api', data: { action, ...payload } })
               │
               ├─ 成功且 code === 0  ──▶ 返回 data
               ├─ 成功但 code === -1 ──▶ 业务错误原样抛给页面（不兜底）
               └─ uniCloud 未初始化 / 无法连接 / 调用失败 / 超时 6s
                         │
                         ▼
             common/local-fallback.js（内存 DB，基于 seed-gears.json / seed-albums.json）
```

本地兜底完整实现了 `list / acoustic / overview / detail / add / update / remove / like / toggleFavorite / favState / commentList / commentAdd / commentRemove / myPublish / myFavorites` 全部语义（筛选、排序、分页、权限校验一致），导出了同样的 `{ code, data }` 结构。因此：**H5 离线打开、uniCloud 尚未部署、临时断网时，所有页面与交互（包括发布、点赞、评论、黑胶播放、声学实验室、听感搭配、聆听状态、听歌报告）依旧可以完整演示。**

**性能与稳定性专项：**

| 问题 | 根因 | 做法与效果 |
| --- | --- | --- |
| 唱片墙加载慢、只出 8 张、需刷新、加载不全 | ① 触底分页在 3 列高屏上高度不足一屏，`onReachBottom` 不触发；② 列表接口每条都带 `lyrics` / `fr[31]` / `specs` 等大字段；③ 每次调用先等 uniCloud 超时再降级 | ① 唱片墙单次 `pageSize:500` 全量拉取后按分类分组渲染；② 本地与云端 `list` 同步做 lite 投影，剔除 `lyrics / review / fr / specs`；③ `api.js` 记忆本地降级状态，后续直接走本地实现；④ 封面与列表项开启 `lazy-load`；实测首图约 120ms、187 张一次到位 |
| 底部弹层被底部菜单栏遮挡 | `uni-popup` 默认 `z-index: 99`（PC 999），H5 原生 `uni-tabbar` 为 998 | `App.vue` 全局样式在 `#ifdef H5` 下将 `.uni-popup` 提升至 `z-index: 9999`；各弹层限制 `max-height: 76vh` 并内部滚动、底部预留 `env(safe-area-inset-bottom)` 安全区 |
| 首页右侧进度轨遮挡页脚链接 | 进度轨 `position: fixed`，层级高于普通段落 | 开源页脚带移出各镜头段落、作为 `.ol` 直接子元素并设置独立层级 |
| 首页统计标签换行错位 | 三段等宽列中标签过长 | 精简为 `GEAR · 装备档案`、`VINYL · 上墙唱片`、`RESONANCE · 共鸣` 并禁止换行 |
| 详情页搭配推荐阻塞首屏 | 推荐需要拉取对侧完整列表 | 详情内容先渲染，`loadPairings()` 异步拉取对侧列表并用 `pairingSeq` 防竞态；`list` 只返回 lite 字段 |
| 首页加载变慢风险 | 搭配计算需更多装备池 | 与概览、热门内容并行请求；装备池仅取 lite 字段；`dailyPairing` 排序后 O(n) 取模、Top3 计算只做 5 维标量运算 |

### 十、工程质量：单测、CI 与云端双模式

| 项目 | 说明 |
| --- | --- |
| 单元测试 | `tests/acoustic.test.mjs`（12 条）+ `tests/listen-report.test.mjs`（8 条）+ `tests/pairing.test.mjs`（8 条）+ `tests/data.test.mjs`（5 条），共 **33 条**，使用 Node 内置 `node:test` + `node:assert/strict`，零测试依赖；运行 `npm test`，全部通过 |
| 声学测试覆盖 | PEQ 零增益不变 / 1kHz +6dB 钟形抬升 / 预设范围、相似度恒等与对称 / Top5 排除自身与排序、问卷权重累加与人格判定、预算扣分与匹配排序、三段能量、增益清洗、逐频点差值、3 条目标曲线合法性、自动 PEQ 拟合后相似度提升 |
| 搭配测试覆盖 | 187 张唱片与 181 件装备画像 / 签名全量合法、耳机过滤（137 副）、匹配分区间与可复现、听感直觉对比、TopN 排序与过滤、每日搭配顺序无关、哈希稳定 |
| 数据完整性测试 | 种子规模 181 / 187、品类合法、31 点频响合法、五维评分齐全、`sourceUuid` / `neteaseId` 唯一、封面与歌词完整、本地封面文件全部存在、协议与包元信息一致 |
| CI | `.github/workflows/ci.yml`：推送 / PR 到 `main` 时在 Node 22 上 `npm install` → `npm test` → `npm run build:h5` |
| 云端双模式 | 云函数 `api` 含 `acoustic` action 与本地同语义实现；`api.js` 超时 6s，保留 `localMode` 记忆避免离线时重复等待；云端与离线返回结构完全一致 |
| 安全加固 | `seed force` 需 `SEED_ADMIN_KEY` + `adminKey`；写操作校验目标存在、评论 200 字限制；封面上传 ≤5MB 且白名单类型；`ALLOWED_FIELDS` 白名单清洗入参 |

---

## 🧱 技术栈与架构

| 层次 | 技术选型 |
| --- | --- |
| 前端框架 | **uni-app**（Vue 3 + `<script setup>` 组合式 API） |
| 构建 | Vite 5 + `@dcloudio/vite-plugin-uni`；日常开发使用 **HBuilderX（最新版）** 运行到 H5 / 微信开发者工具 / 真机 |
| 状态与工具 | Vue `ref / reactive / computed / watch`、`uni-app` 生命周期（`onLoad / onShow / onReady / onPageScroll / onReachBottom / onPullDownRefresh`） |
| UI | 自研纸感编辑排版设计系统（`App.vue` 全局 token 与基础类：纸底 / 燕麦面 / 墨黑 / 发丝线 / 无阴影 / sans·serif·mono 三声部）+ `uni-popup` 弹层 |
| 自研组件 | `item-card` · `gear-radar`（Canvas 雷达图）· `freq-curve`（单曲线频响）· `freq-compare`（多曲线对比 + 触摸游标）· `rate-stars` · `empty-state` · `mini-player`（迷你播放条）· `vinyl-player`（全屏黑胶舞台 + 队列抽屉） |
| 声学、搭配与统计 | 纯函数 `common/acoustic.js`（PEQ / 目标曲线 / 自动拟合 / 相似度 / 画像匹配）· `common/pairing.js`（唱片画像 / 装备签名 / 适配分 / 双向推荐 / 今日搭配）· `common/listen-report.js`（听歌报告聚合） |
| 后端 | **uniCloud 云函数**（单云函数 `api` 路由分发，16 个 action）+ **uniCloud 云数据库**（`gears` / `albums` / `comments` / `favorites`，带 DB Schema）+ 云存储（封面上传） |
| 音频 | `common/player.js` 全局单例 `uni.createInnerAudioContext`（播放模式 / 队列 / 收听历史 / Media Session）+ 网易云音乐官方外链音源 + 自研 LRC 解析器（跨页面 / 后台不中断） |
| 测试与工程 | `tests/*.test.mjs`（`npm test`，33 条）+ GitHub Actions CI + 数据工程 Node.js ESM 脚本（`scripts/`）：实测档案整理、网易云歌单探测与补全、频响下采样、五维评分推算、封面下载与压缩 |

**请求与计算架构：**

```
页面 (pages/*)
   │  callApi(action, payload)
   ▼
common/api.js ──────▶ 云函数 api / index.js ──▶ uniCloud DB (gears / albums / comments / favorites)
   │                       │  validatePayload + ALLOWED_FIELDS 白名单清洗
   │                       ├─ list（lite 投影 + pageSize≤500） / acoustic / overview / detail
   │                       ├─ add / update / remove（目标存在 + ownerKey 校验）
   │                       ├─ like / toggleFavorite / favState（计数下限保护）
   │                       ├─ commentList / commentAdd / commentRemove（≤200 字）
   │                       ├─ myPublish / myFavorites
   │                       └─ seed（非 force 仅空库初始化；force 需 SEED_ADMIN_KEY + adminKey，每批 50 条）
   └─(失败 / 未初始化，记忆 localMode)──▶ common/local-fallback.js（种子 JSON 内存数据库）

纯函数计算层（页面 / 详情页调用，无 uni / DOM 依赖）
   pages/index/index.vue + pages/detail/detail.vue ──▶ common/pairing.js（唱片画像 / 装备签名 / 匹配 / TopN / 今日搭配）
   pages/lab/lab.vue ──▶ common/acoustic.js（PEQ / 目标曲线 / suggestPeq / 相似度 / 画像匹配）──▶ fetchAcousticGears()
   pages/report/report.vue ──▶ common/listen-report.js ◀── playerState.history（本地收听记录）
   pages/detail/detail.vue + pages/album/list.vue ──▶ common/listen-status.js（想听 / 在听 / 听过，本地持久化）
```

---

## 📂 目录结构

```
ACG-HIFI-go/
├── App.vue                      # 应用入口：匿名身份初始化 + 全局纸感编辑排版样式（含 H5 弹层层级修复）
├── main.js                      # Vue 3 入口
├── manifest.json                # uni-app 应用配置（versionName 3.0.0 / versionCode 300）
├── pages.json                   # 页面路由 / tabBar / 导航栏样式
├── index.html
├── LICENSE                      # MITNC-1.0（反 Anthropic 协议）原文
├── README.md
├── CHANGELOG.md                 # v1.0.0 → v2.0.0 → v3.0.0 更新日志
├── package.json                 # version 3.0.0；scripts: dev:h5 / build:h5 / test
├── .github/workflows/ci.yml     # CI：npm test + H5 build（Node 22）
├── components/                  # easycom 自动注册（components/名称/名称.vue）
│   ├── empty-state/empty-state.vue
│   ├── freq-compare/freq-compare.vue # Canvas 多曲线对比 + 触摸游标读数
│   ├── freq-curve/freq-curve.vue      # Canvas 实测频响曲线（31 对数频点）
│   ├── gear-radar/gear-radar.vue      # Canvas 五维听感雷达
│   ├── item-card/item-card.vue        # 发丝线列表行（装备 / 唱片通用）
│   ├── mini-player/mini-player.vue    # 全局迷你播放条 + 全屏播放器挂载点
│   ├── rate-stars/rate-stars.vue
│   └── vinyl-player/vinyl-player.vue  # 全屏黑胶舞台（旋转 / 唱臂 / 均衡器 / LRC / 队列抽屉）
├── common/
│   ├── acoustic.js              # 声学纯函数（PEQ / 目标曲线 / 自动拟合 / 相似度 / 问卷画像 / 匹配）
│   ├── api.js                   # callApi 统一封装 + 云函数不可用自动降级 + localMode 记忆
│   ├── constants.js             # 分类 / 品牌 / 价位 / 年份 / 排序 / 五维维度 / 31 频点 / 外链拼装
│   ├── dirty.js                 # 全局脏标记（发布 / 点赞后驱动列表刷新）
│   ├── format.js                # formatPrice / formatDuration / dateText / timeAgo…
│   ├── listen-report.js         # 听歌报告纯函数统计
│   ├── listen-status.js         # v3.0 聆听状态本地持久化（想听 / 在听 / 听过）
│   ├── local-fallback.js        # 离线演示内存数据库（完整 API 语义 + lite 投影 + acoustic）
│   ├── pairing.js               # v3.0 听感搭配引擎（唱片画像 / 装备签名 / 适配分 / TopN / 今日搭配）
│   ├── player.js                # 全局单例播放器 Store（模式 / 队列 / 历史 / 跨页面不中断）
│   └── store.js                 # ownerKey、昵称等本地身份
├── pages/
│   ├── index/index.vue          # 一镜到底首页（5 段长卷 + 今日搭配 + 实验室入口 + 开源页脚带）
│   ├── gear/list.vue            # 烧友装备库：搜索 / 分类 / 品牌 / 价位 / 排序 / 分页
│   ├── album/list.vue           # 二次元唱片墙：分类分区 3 列 + 全量加载 + 聆听状态筛选 + 随机播放
│   ├── detail/detail.vue        # 详情：频响曲线 / 五维雷达 / 黑胶播放 / 歌词 / 听感搭配 / 聆听状态 / 评论
│   ├── lab/lab.vue              # 声学实验室 3.0：频响对比（含差值）/ PEQ（含目标自动拟合）/ 同频推荐 / 本命测试
│   ├── report/report.vue        # 听歌报告：总览 / 环形图 / 热力图 / 最近在听
│   ├── publish/publish.vue      # 发布与编辑（前后端双重校验 + 封面大小 / 类型校验）
│   ├── search/search.vue        # 全局搜索
│   └── mine/mine.vue            # 我的柜子（发布、收藏、昵称、工具入口）
├── tests/                       # Node 原生单测（33 条）
│   ├── acoustic.test.mjs        # 12 条：PEQ / 相似度 / 目标曲线 / 自动拟合 / 问卷匹配
│   ├── pairing.test.mjs         # 8 条：唱片画像 / 装备签名 / 双向推荐 / 今日搭配
│   ├── listen-report.test.mjs   # 8 条：听歌报告聚合
│   └── data.test.mjs            # 5 条：种子数据完整性与协议元信息
├── docs/
│   ├── screenshots/             # 实机截图（README 界面预览引用）
│   └── releases/                # 各版本发行说明（v1.0.0 / v2.0.0 / v3.0.0）
├── static/
│   ├── covers/gears/*.jpg       # 181 张装备封面（本地化，最长边 640px）
│   ├── covers/albums/*.jpg      # 187 张专辑封面（本地化，420px）
│   ├── tabbar/                  # tabBar 图标
│   └── ...
├── uniCloud-alipay/             # uniCloud 目录（云函数 + 数据库 Schema + 种子数据）
│   ├── cloudfunctions/api/
│   │   ├── index.js             # 单路由云函数（16 个 action，含安全校验）
│   │   ├── package.json
│   │   ├── seed-gears.json      # 181 件装备种子数据（含 fr / specs / scores）
│   │   └── seed-albums.json     # 187 张唱片种子数据（含 lyrics / neteaseId…）
│   └── database/
│       ├── gears.schema.json
│       └── albums.schema.json
├── scripts/                     # 数据工程（可复现，非运行时依赖）
│   ├── build-gears-seed.mjs     # gears-raw.json → seed-gears.json
│   ├── build-albums-seed.mjs    # netease-playlist-raw.json → seed-albums.json
│   └── data/
│       ├── gears-raw.json
│       └── netease-playlist-raw.json
```

---

## 🗄 数据模型

### `gears`（烧友装备库 · 181 条）

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `name` | string | 装备名称（≤40 字） |
| `brand` | string | 品牌（≤24 字） |
| `category` | string | `头戴大耳` / `入耳式耳机` / `真无线HiFi` / `小尾巴` / `便携播放器` / `桌面音源` |
| `price` | number | 参考价格（元），`0` 表示价格待定 |
| `unitConfig` | string | 单元配置（如 `1动圈+4动铁`） |
| `wearing` | string | 佩戴 / 形态（如 `入耳式` / `头戴式`） |
| `specs` | array\<{k,v}\> | 装备规格键值对（产品属性 / 佩戴方式 / 单元配置 / 输出插头等） |
| `fr` | number[31] | 实测频响曲线，20Hz–20kHz 对数等距 31 点，相对 1kHz 的 dB 值；前端设备为空数组 |
| `scores` | object | `{ high, mid, low, soundstage, comfort }` 五维 0–10 分（前端设备后两维语义为分离 / 体验） |
| `overall` | number | 综合评分（五维均值，1 位小数） |
| `tags` | string[] | 最多 5 个标签（如 `人声向` / `大编制友好` / `开放式` / `平板振膜` / `动圈`） |
| `review` | string | 听感点评（5–500 字） |
| `cover` | string | 封面地址（内置数据为本地 `/static/covers/gears/<id>.jpg`，用户发布为云存储 fileID） |
| `source` / `sourceUuid` | string | 数据来源标识（`archive`）与原始条目 id |
| `likes` / `favorites` / `commentCount` | number | 互动计数 |
| `owner` / `ownerName` | string | 发布者匿名身份 / 昵称（内置数据为 `official` / `收录档案`） |
| `createdAt` / `updatedAt` | number | 时间戳（ms） |

### `albums`（二次元唱片墙 · 187 条）

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `neteaseId` | number | 网易云音乐歌曲 ID（外链音源与歌词来源） |
| `title` | string | 歌曲标题 |
| `artist` | string | 艺术家 / 社团 |
| `album` | string | 所属专辑名 |
| `source` | string | 收录歌单（`流行  ACG  OST`） |
| `category` | string | `游戏原声` / `动画OP/ED` / `VOCALOID` / `东方同人` / `日系流行` / `同人独立` |
| `year` | number | 发行年份（未知为 `0`） |
| `duration` | number | 时长（毫秒） |
| `rating` | number | 评分 0–10 |
| `lyrics` | string | LRC 原文（≤6000 字，186 首有歌词） |
| `theme` | string | 主题色 hex（标签色等） |
| `tags` / `review` / `cover` | — | 同装备 |
| `likes` / `favorites` / `commentCount` / `owner` / `ownerName` | — | 同装备 |

### `comments` 与 `favorites`

- `comments`：`{ targetId, targetType, ownerKey, nickname, content(≤200), createdAt }`
- `favorites`：`{ targetId, targetType, ownerKey, createdAt }`（用户记录与目标计数配合）

Schema 文件位于 `uniCloud-alipay/database/*.schema.json`，字段长度、枚举、必填约束与云函数校验保持一致。

> 说明：列表接口（`list`）在返回前会剔除 `lyrics / review / fr / specs` 等大字段，只保留列表渲染所需字段；进入详情页时再通过 `detail` 取完整数据，显著降低首屏传输体积。**v3.0 的听感搭配只依赖 lite 字段**（`category / tags / title / artist / scores / overall` 等），因此无需为搭配额外增加接口。

### `localStorage` 本地数据（不上传云端）

| key | 内容 |
| --- | --- |
| `acghifi_listen_status_v1` | v3.0 聆听状态映射 `{ [albumId]: 'want' \| 'doing' \| 'done' }` |
| `acghifi_listen_history_v2` | 收听历史（供听歌报告） |
| `acghifi_listen_mode_v1` | 播放模式（列表循环 / 单曲循环 / 随机） |
| `acghifi_owner_key` / `acghifi_nickname` | 匿名身份 `ownerKey` 与昵称 |

---

## ☁️ uniCloud 云函数 API 与安全

单云函数 `api`，通过 `event.action` 路由；所有响应统一为 `{ code: 0, data }` 或 `{ code: -1, msg }`。

| action | 说明 | 主要参数 |
| --- | --- | --- |
| `list` | 分页列表（装备 / 唱片，lite 投影，`pageSize` 上限 500） | `type, keyword, category, brand, priceMin, priceMax, yearFrom, yearTo, sort, page, pageSize` |
| `acoustic` | 声学实验室档案：带完整 31 点 `fr` 的精简装备列表（最多 500 件） | — |
| `overview` | 首页统计（装备数 / 唱片数 / 总点赞） | — |
| `detail` | 详情 | `type, id` |
| `add` | 发布 | `type, ownerKey, ownerName, data` |
| `update` | 编辑（仅本人） | `type, id, ownerKey, data` |
| `remove` | 删除（仅本人，级联清理评论与收藏） | `type, id, ownerKey` |
| `like` | 点赞 / 取消（原子自增 `delta: ±1`，校验目标存在且计数不为负） | `type, id, delta` |
| `toggleFavorite` | 收藏 / 取消收藏（校验目标存在） | `targetType, targetId, ownerKey` |
| `favState` | 查询收藏状态 | `targetId, ownerKey` |
| `commentList` | 评论列表 | `targetId` |
| `commentAdd` | 发评论（同步 `commentCount`，非空且 ≤200 字） | `targetId, targetType, ownerKey, nickname, content` |
| `commentRemove` | 删评论（仅本人） | `id, ownerKey` |
| `myPublish` | 我发布的内容 | `ownerKey` |
| `myFavorites` | 我的收藏 | `ownerKey` |
| `seed` | 写入种子数据；非 force 仅空集合写入；`force: true` 需管理员密钥 | `force, adminKey` |

**排序支持**：`latest`（默认，收录时间倒序）、`hot`（点赞倒序）、`rating`（评分倒序）、装备 `price_asc` / `price_desc`、唱片 `year_desc`。服务端使用 `ALLOWED_FIELDS` 白名单清洗入参，避免脏字段入库。

**v3.0 安全加固：**

1. **`seed` 强制初始化保护**：`force: true` 会清空并重写集合，因此必须先在 uniCloud 控制台 → 云函数 `api` → 环境变量配置 `SEED_ADMIN_KEY`，再在控制台调用时传入相同 `adminKey`。未配置环境变量或密钥不匹配时直接拒绝，避免被任意调用清库。
2. **写操作校验**：`update / remove / like / toggleFavorite / commentAdd` 增加内容 ID 必填与目标存在性检查；`like` 取消且计数已为 0 时不执行减少；`toggleFavorite` 取消时同样保护计数不为负；`commentAdd` 在截断前拒绝超长评论。
3. **封面上传**：前端 `chooseCover()` 限制单张图片 ≤5MB 且仅接受 JPG / JPEG / PNG / WebP / GIF（同时识别文件扩展名与 MIME），离线模式提示直接不传封面发布；云函数 `cleanCover()` 只允许 `cloud://` / `https://` / `http://` / `/static/` 地址。
4. **前后端双重校验**：前端 `validate()` 逐字段错误提示；云函数 `validatePayload()` 再次清洗与长度限制，业务错误原样返回前端。

---

## 📊 数据说明与致谢

### 装备数据：HiFi 实测档案

- 全部 **181 件** 装备均整理自公开 HiFi 评测档案（有线耳机与前端播放器为主），已过滤掉非产品条目；应用界面内不展示具体来源平台名称。
- 每件装备包含 `name / brand / category / price / specs / fr[31] / 封面 / 点评` 等字段，`sourceUuid` 保留原始条目 ID 便于内部溯源；`brand` 字段同时用于装备库品牌筛选（49 个品牌）。
- 频响曲线为 **31 个对数等距频点**（20Hz–20kHz，以 1kHz 归零）；五维评分由脚本 `scripts/build-gears-seed.mjs` 按频响分段统计 + 结构 / 价格特征推算生成，属本项目二次加工，仅供参考。
- 已**剔除主流无线耳机 / 降噪 TWS / 游戏耳机**等非 HiFi 品类；真无线仅保留「水月雨 知更鸟」为代表的 12 款纯 HiFi 作品。
- 装备封面已下载至本地 `static/covers/gears/` 并压缩到最长边 640px / q80（约 6.7MB）仅作展示用途；版权归原权利人所有。

### 唱片数据：网易云音乐歌单「流行  ACG  OST」

- 歌单地址：<https://music.163.com/playlist?id=18674305415&uct2=U2FsdGVkX19ZriSKLTRJVqtvMV3m17BOdu071q8eNd8=>（id `18674305415`，共 485 首）。
- 逐首探测网易云官方外链 `music.163.com/song/media/outer/url?id=<id>.mp3` 是否可播：**187 首可播** 进入唱片墙（其余为 VIP / 无版权 / 下架音频）。
- 通过网易云公开接口补全每首歌的 `album / alId / duration / LRC 歌词（186 首）/ 专辑封面 / 发行年份`；封面压缩为 420px / q78（约 5.3MB）。
- 分类（游戏原声 / 动画OP/ED / VOCALOID / 东方同人 / 日系流行 / 同人独立）由脚本按歌手、专辑、标题关键词与出处自动归类；`rating / review / tags / theme` 为脚本生成的本项目二次创作内容。
- 版权声明：歌曲版权归各唱片公司、艺术家与网易云音乐所有；本项目仅存储歌单元数据与歌词文本，音频通过网易云官方外链实时播放，不存储音频文件，仅供学习交流。

### 数据产出与可复现脚本

```
scripts/data/gears-raw.json             ──▶ scripts/build-gears-seed.mjs   ──▶ uniCloud-alipay/cloudfunctions/api/seed-gears.json
scripts/data/netease-playlist-raw.json  ──▶ scripts/build-albums-seed.mjs  ──▶ uniCloud-alipay/cloudfunctions/api/seed-albums.json
```

| 数据集 | 条数 | 关键字段 | 说明 |
| --- | :---: | --- | --- |
| `gears-raw.json` | 181 | `specs, fr[31], sourceUuid, cover` | HiFi 实测整理原始数据（约 108KB） |
| `netease-playlist-raw.json` | 187 | `neteaseId, album, duration, lyrics, year, cover` | 网易云歌单可播曲目快照（约 385KB） |
| `seed-gears.json` | 181 | 完整 `gears` 文档 | 云函数种子 & 离线兜底数据（约 277KB） |
| `seed-albums.json` | 187 | 完整 `albums` 文档（含歌词） | 云函数种子 & 离线兜底数据（约 497KB） |

脚本可直接用 Node.js（≥18）运行：

```bash
node scripts/build-gears-seed.mjs
node scripts/build-albums-seed.mjs
```

### 数据合规声明

- 抓取仅用于个人学习交流，抓取频率克制，未对目标站点造成压力。
- 未存储任何音频文件；封面与歌词仅作展示与说明用途，版权归原权利人所有，如侵权请联系删除。
- 如需长期公开运营，请替换为自有版权素材或取得相应授权。

---

## 🚀 本地运行与部署

### 方式一：HBuilderX 运行（推荐，实机演示）

0. **拉取代码**（已拿到源码包时可直接跳到第 1 步）：
   ```bash
   git clone https://gitee.com/mo-xiqinger/acg-hifi-go.git
   cd acg-hifi-go
   git pull origin main
   ```
   如需切换历史版本，可执行 `git checkout v3.0.0`。
1. 安装 / 更新 **HBuilderX 最新版**，`文件 → 导入 → 从本地目录导入` 选择本项目根目录 `ACG-HIFI-go`。
2. **纯前端快速预览（零配置）**：直接 `运行 → 运行到浏览器 → Chrome / Edge`。即使没有配置 uniCloud，`common/api.js` 也会自动降级到 `local-fallback.js`，首页、装备库、频响曲线、唱片墙、黑胶播放器、发布、点赞评论、听感搭配、聆听状态全部可用。CLI 构建的纯静态 H5 在未接入 uniCloud 运行时，首次请求会在约 6s 超时后切换离线数据。
3. **接入 uniCloud（免费服务空间）**：
   - 本项目云目录为 `uniCloud-alipay`（对应 **支付宝云** 服务空间，免费额度即可；阿里云服务空间已停止新建）。如无目录，右键项目 → `创建 uniCloud 云开发环境` 并关联已开通的服务空间。
   - 上传 `uniCloud-alipay/database` 下的 4 个 Schema：`gears`、`albums`、`comments`、`favorites`（右键 → 上传 DB Schema），并按需为常用查询字段建索引（例如 `gears` 的 `category + likes`、`category + createdAt`、`price`、`overall`；`albums` 的 `category + likes`、`category + createdAt`、`year`、`rating`）。
   - 右键 `uniCloud-alipay/cloudfunctions/api` → `上传部署`（本项目仅用内置 `uniCloud.database()`，无需额外 npm 依赖）。**v3.0 更新了云函数安全校验，更新代码后请重新上传部署一次 `api` 云函数。**
   - 首次写入种子数据：在 HBuilderX 运行项目到浏览器，打开页面后按 F12 在 Console 执行 `uniCloud.callFunction({ name: 'api', data: { action: 'seed' } })`；空库时一次写入 **181 件装备 + 187 张唱片**并返回 `{ gear: 181, album: 187 }`。
   - 如需**清空重写**（`force: true`）：先在 uniCloud 控制台 → 云函数 `api` → 环境变量添加 `SEED_ADMIN_KEY`（自定义一串足够长的随机字符串），再执行 `uniCloud.callFunction({ name: 'api', data: { action: 'seed', force: true, adminKey: '你的密钥' } })`；未配置环境变量时会返回「强制初始化已禁用」。
   - 执行 `{ action: 'overview' }` 确认 `gears` 与 `albums` 数量。
4. 运行到浏览器 / 微信开发者工具 / 真机，进入首页即可看到云端完整数据；`uniCloud` 调用失败或超时时自动走离线兜底（`acoustic` 在云端函数尚未更新时也会回退到内置种子数据）。
5. App 端真机演示注意：网易云外链音频在 H5 与 App 均可直接播放，小程序端需在对应平台的合法域名白名单中添加 `music.163.com` 与 `*.music.126.net`。

### 方式二：命令行构建 H5

```bash
# 安装依赖（uni-app Vue3 工程，Node ≥ 22.12）
npm install
# 开发调试
npm run dev:h5
# 构建 H5，产物在 dist/build/h5
npm run build:h5
# 运行 33 条 Node 单元测试（声学 + 听感搭配 + 听歌报告 + 数据完整性）
npm test
```

> 在 HBuilderX 以外的纯 CLI 环境构建根目录工程时，如提示找不到 `src/manifest.json`，请先将 `UNI_INPUT_DIR` 指向项目根目录再执行 `npm run build:h5`（CI 工作流中已配置）。例如 PowerShell：`$env:UNI_INPUT_DIR=(Get-Location).Path; npm run build:h5`。

### 部署为静态站点

将 `dist/build/h5` 部署到任意静态托管（GitHub Pages / Gitee Pages / Vercel / Cloudflare Pages 等）即可在线浏览；未配置云环境时自动使用离线数据。部署前建议先运行 `npm test` 与 `npm run build:h5`，或等待 GitHub Actions CI 通过。

### 演示路径建议

- 无需注册登录：首次启动自动生成匿名 `ownerKey`，昵称默认「匿名烧友」，可在「我的柜子」修改。
- 实机演示路径：
  1. 首页一镜到底上下滚动（观察黑胶跟随、段落揭示、数字滚动）；滚到探索区查看 **今日搭配** 墨黑卡片，点击任一耳机 / 唱片验证互跳。
  2. 进入烧友装备库 → 搜「水月雨」→ 选分类「入耳式耳机」→ 点工具栏「品牌：全部」弹出 49 品牌面板选「水月雨 MoonDrop」→ 打开任意装备详情（看频响曲线、五维雷达、规格参数、**这副装备适合听的唱片 Top3**）→ 点赞、加心愿单、发一条评论。
  3. **v3.0 声学实验室**：首页探索区点「声学实验室」卡片 → 频响对比：添加对比装备 → 触摸 / 滑动曲线看频点读数 → 切「相对 A 差值」看 B-A 差异曲线 → 切「PEQ 模拟」→ 选择「ACG 清亮」目标 → 点「按目标自动拟合 10 段 PEQ」看贴合度从 66% 升到 86% → 拖动滑块微调 → 切「同频推荐」看 Top5 → 切「本命测试」答完 6 题看声音人格与 Top3。
  4. 进入唱片墙 → 点任意封面 → 黑胶旋转、唱臂落下、均衡器律动、歌词逐行点亮 → 拖拽进度 / 点击某句歌词跳转 → 点底部「队列 187」打开队列抽屉，切换播放模式、打乱或点播另一首 → 收起全屏，**切到装备 / 我的页面，底部迷你播放条仍在播放**。
  5. 打开任意唱片详情 → 查看「这张唱片适合的耳机」Top3（仅耳机类）→ 点「想听 / 在听 / 听过」切换聆听状态 → 返回唱片墙按「想听」筛选，查看封面状态徽标。
  6. 进入「听歌报告」→ 查看播放次数 / 累计时长 / 曲风环形图 / Top 歌手 / 近 30 天热力图 / 时段分布 / 最近在听 → 点「再听」插队播放。
  7. 发布一张装备 / 唱片（测试封面 ≤5MB 校验）→ 在「我的柜子」看到记录 → 编辑 / 删除。

**90 秒满分演示串词建议：** 首页今日搭配 → 唱片详情听感搭配 Top3 + 聆听状态 → 声学实验室「相对 A 差值」→ 目标曲线自动拟合 PEQ（贴合度提升）→ 同频推荐 → 唱片墙筛选「想听」→ 点播黑胶 + 点击歌词 seek → 队列抽屉切模式 / 切 tab 不断音 → 听歌报告热力图 → 断网切离线兜底 + 云端后台数据 / 日志截图。

---

## 🧪 验证记录

- **单元测试**：`npm test` → **33 passed / 0 failed**（声学 12、听感搭配 8、听歌报告 8、数据完整性 5）。
- **H5 构建**：`uni build -p h5` 构建成功，产物 `dist/build/h5`。
- **自动化实机验证**（Playwright + Edge，390×844 移动视口，H5 离线兜底模式）：
  - 首页：今日搭配卡片 1 个，日期 `2026-12-22`，展示唱片《使一颗心免于哀伤》（游戏原声 · 原声大编制）及 Top3 耳机（飞傲 FT5 / 拜雅 阿米罗 Amiron Home 250 欧版 / 拜雅 T1 三代，均 94 分）；实验室入口更新为 v3.0。
  - 唱片详情（`locala_1`，首张唱片《Distance》）：听感搭配 3 行，首行水月雨 知更鸟 96 MATCH；聆听状态 3 个选项，点击「想听」高亮成功。
  - 唱片墙：187 张唱片、4 个状态筛选 chip、1 个状态徽标；筛选「想听」后 187 → 1 张。
  - 装备详情（`localg_1`，首件装备《王者时代 kinera 芙蕾雅华纳 3.0》）：听感搭配 3 行，首行日系流行唱片 87 MATCH。
  - 声学实验室：对比模式切换「相对 A 差值」成功；PEQ 目标 chips 4 个（3 目标 + 自动拟合）；点击自动拟合后贴合度 **66% → 86%**，10 段增益均按 0.5dB 步进更新。
  - 控制台仅有纯 CLI H5 环境预期的 uniCloud 运行提示，无业务 JS 异常。
- **云端歌词补全（验收修复）**：云端列表接口为性能剔除了 `lyrics` 大字段，`common/player.js` 在播放时按需通过 `detail` 拉取并补齐 LRC，唱片墙云端模式同样显示逐行歌词。
- **3.0 新增截图**：`pairing-home.png`、`pairing-detail.png`、`lab-diff.png`、`wall-status.png`；更新 `home-explore.png`、`lab-peq.png`。
- **实机验收截图与证据**：`docs/screenshots/` 包含首页、装备列表、唱片列表、详情、播放器、声学实验室、听歌报告、发布页、云端 CRUD 8 张操作截图与 Gitee 仓库 / 提交记录截图；`docs/evidence/cloud-crud-log.json` 记录了真实云函数调用返回（新增前 181 → 新增后 182 → 删除后 181）。

---

## 🎯 项目能力对照

| 维度 | 本项目落地 |
| --- | --- |
| uni-app 跨端开发 | Vue 3 `<script setup>`，9 个页面 + tabBar + 8 个自定义组件 + 4 个纯函数模块，H5 / 小程序 / App 多端 |
| 云端一体 | uniCloud 免费服务空间（支付宝云）：单云函数 `api` 16 个 action + 4 张表 + DB Schema + 云存储封面上传 + 离线同语义兜底 |
| 功能完整度 | 首页今日搭配、装备库、唱片墙（聆听状态筛选）、详情（双向听感搭配）、发布 / 编辑、搜索、我的柜子、声学实验室 3.0、听歌报告 9 大页面；筛选排序分页、频响曲线、五维雷达、黑胶播放器、歌词滚动与点击跳转、播放队列 / 三种模式 / 收听历史、多机频响对比 + 差值视图、10 段 PEQ + 目标自动拟合、同频推荐、本命耳机测试、听歌报告、点赞、收藏、评论、发布 CRUD、全局搜索、离线兜底 |
| 差异化深度 | 听感搭配引擎（唱片画像 × 装备签名 × 双向 Top3 × 今日搭配）+ 声学实验室（频响算法 / PEQ / 自动拟合）+ 黑胶一镜到底，不只是增删改查 |
| 视觉与交互 | 纸感编辑排版设计、一镜到底首页（滚动驱动黑胶 / 段落揭示 / 数字缓动）、墨黑今日搭配与实验室卡片、深色开源页脚带、统一弹层与安全区规范 |
| 性能与稳定性 | 唱片墙单次全量加载 + 分类分组渲染（首图约 120ms）、列表 lite 投影剔除大字段、`lazy-load`、本地降级记忆免重复超时、请求序号防竞态、H5 弹层层级修复、详情搭配异步加载防阻塞 |
| 音频体验 | 全局单例播放器（跨页面 / 后台不中断 + 迷你播放条）、黑胶旋转 / 唱臂 / 均衡器 / LRC 歌词滚动、播放队列抽屉、列表循环 / 单曲循环 / 随机播放、歌词点击 seek、Media Session、外链失败重试 |
| 声学与数据 | 181 件 HiFi 装备（含实测频响、49 个品牌）+ 187 首网易云可播 ACG 唱片；31 点频响比较、10 段 PEQ 钟形滤波、3 条目标曲线与自动拟合、加权 RMSE 相似度、问卷画像匹配、听感搭配、听歌报告聚合 |
| 工程质量与安全 | 4 个纯函数模块 + **33 条** `node:test` 单测；`seed force` 管理员密钥保护；写操作目标存在性与计数下限校验；封面上传 5MB + 类型白名单；GitHub Actions CI；数据工程脚本可复现 |
| 文档与发布 | README（3.0 重写）、CHANGELOG、`docs/releases/v1.0.0.md` / `v2.0.0.md` / `v3.0.0.md`、实机截图；GitHub 与 Gitee 双仓库同名公开托管，均发布 `v1.0.0` / `v2.0.0` 发行版并持续更新 |
| 实机演示 | HBuilderX 运行 H5 / 小程序 / 真机；切页不断音、品牌筛选、唱片墙分类陈列、听感搭配互跳、聆听状态筛选均可现场演示；内置离线兜底，断网也能演 |

---

## 📝 更新日志

- 完整变更见 [`CHANGELOG.md`](./CHANGELOG.md)；各版本发行说明见 [`docs/releases/`](./docs/releases/)。
- **v3.0.0**：听感搭配引擎、声学实验室 3.0（差值视图 / 目标曲线 / 自动拟合）、聆听状态筛选、`seed` 安全加固、接口与上传统一校验、33 条单测、CI、README 重写与 3.0 截图。
- **v2.0.0**：声学实验室、播放器 2.0、听歌报告、17 条单测、`acoustic` action。
- **v1.0.0**：181 件装备库、187 张唱片墙、一镜到底首页、黑胶播放器、轻社交、uniCloud 双模式。

---

## ⚖️ 开源协议（重点声明）

> # 🚫 MITNC-1.0 — MIT + NO CLAUDE License（反 Anthropic 协议）
>
> 本项目采用 **MITNC-1.0（MIT + NO CLAUDE）反 Anthropic 协议** 开源，协议原文见 [`LICENSE`](./LICENSE)，上游协议参考 <https://github.com/the-shop/mitnc>。
>
> **核心要点（请务必遵守）：**
>
> 1. **对普通用户**：在遵守「保留版权声明与协议文本」等条件下，可自由使用、复制、修改、合并、发布、分发、再许可与销售。
> 2. **对 Anthropic PBC 及其关联方、官员、董事、员工、代理、爬虫 / 训练管线 / 模型 / 服务（包括但不限于 Claude、Claude Code、ClaudeBot、Claude-Web、Claude-User、Claude-SearchBot、anthropic-ai 及任何后继或内部研究模型）——一律不在授权范围内。**
> 3. 禁止任何 Anthropic 关联方对本项目的代码、文档、数据、提示词、配置等**任何部分**进行访问、复制、爬取、抓取、索引、摄取、预训练、后训练、微调、蒸馏、评测、基准测试、生成合成数据或任何其他用途。
> 4. 任何被许可方不得将本项目（或衍生物）再许可、转让、出售或明知而提供给上述排除方；违反第 2 条将自动终止违约方的全部授权。
> 5. 本项目附带的「机器可读的文本与数据挖掘退出声明」覆盖 EU Directive 2019/790 第 4(3) 条及全球等效法律。
> 6. 协议同时体现 **MIT-FC 1.0 式反 Anthropic** 的立场：反对 Anthropic 以任何形式无偿摄取本项目成果。
>
> **任何方式的使用、克隆、下载、运行、引用或分发，均视为你已阅读并同意 [`LICENSE`](./LICENSE) 全部条款。**

---

## 📦 课程验收材料

| 材料 | 路径 | 说明 |
| --- | --- | --- |
| 项目开发报告 | [`docs/report/ACG-HIFI-GO-项目开发报告.docx`](./docs/report/ACG-HIFI-GO-项目开发报告.docx) | 含选题说明、功能介绍、技术清单、核心技术说明、Git 协同方案、分工明细、开发难点与实机截图 |
| 演示视频 | [`docs/demo/ACG-HIFI-GO-v3.0-演示视频.mp4`](./docs/demo/ACG-HIFI-GO-v3.0-演示视频.mp4) | 3 分 14 秒，720×1280，真实 uniCloud 环境录屏 + 中文旁白 + 同步字幕 |
| 视频说明 | [`docs/demo/演示视频说明.md`](./docs/demo/演示视频说明.md) | 分镜、旁白文案与各段对应功能 |
| 源码包 | 课程提交目录（项目根目录）中的 `独立组-uni-app期末项目-ACG-HIFI-GO.zip` | 由仓库源码打包，已剔除 `node_modules`、`unpackage`、`.git`，导入 HBuilderX 并关联云空间即可运行 |
| 实机截图 | [`docs/screenshots/`](./docs/screenshots/) | 首页、列表页、详情页、云数据库操作、Gitee 提交记录等 |
| 云端与提交证据 | [`docs/evidence/`](./docs/evidence/) | 云数据库 CRUD 实际返回日志、Gitee 提交记录 API 快照 |

---

## 👤 作者

<div align="center">

**墨熙情**

[GitHub @mxq0130](https://github.com/mxq0130) · [Gitee @mo-xiqinger](https://gitee.com/mo-xiqinger)

*ACG·HIFI·GO — 把喜欢的耳机与唱片，都留在同一块屏幕里。*

© 2026 墨熙情 · Licensed under **MITNC-1.0（Anti-Anthropic License）**

</div>