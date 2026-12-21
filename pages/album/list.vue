<template>
	<view class="album-page">
		<!-- 唱片墙头部 -->
		<view class="wall-head">
			<view class="wall-head__left">
				<text class="wall-head__kicker">VINYL WALL · 流行 ACG OST</text>
				<text class="wall-head__title">二次元<text class="grad-text grad-text--pink">唱片墙</text></text>
			</view>
			<view class="wall-head__right">
				<text class="wall-head__count">{{ total }}</text>
				<text class="wall-head__unit">张在墙</text>
			</view>
			<view class="wall-head__disc"></view>
		</view>
		<view class="wall-tip">
			<text class="wall-tip__dot"></text>
			<text>点任意一张黑胶：唱片旋转 · 唱臂落下 · 歌词逐行亮起</text>
		</view>

		<!-- 吸顶筛选 -->
		<view class="filter-card">
			<view class="search-row">
				<view class="search-box">
					<text class="search-box__icon">🔍</text>
					<input class="search-box__input" v-model="keyword" placeholder="搜唱片 / 歌手 / 专辑…" placeholder-class="search-box__ph" confirm-type="search" @confirm="applyFilters" />
					<text v-if="keyword" class="search-box__clear" @tap="clearKeyword">✕</text>
				</view>
				<view class="sort-btn" hover-class="sort-btn--hover" @tap="openSort">
					<text>{{ currentSortLabel }}</text>
					<text class="sort-btn__arrow">▾</text>
				</view>
			</view>

			<scroll-view class="chips" scroll-x :show-scrollbar="false">
				<view class="chips__inner">
					<view class="chip-item" :class="{ 'chip-item--on': category === '' }" @tap="setCategory('')">全部分类</view>
					<view v-for="c in ALBUM_CATEGORIES" :key="c" class="chip-item" :class="{ 'chip-item--on': category === c }" @tap="setCategory(c)">{{ c }}</view>
				</view>
			</scroll-view>

			<scroll-view class="chips" scroll-x :show-scrollbar="false">
				<view class="chips__inner">
					<view class="chip-item chip-item--sm" v-for="(y, yi) in YEAR_RANGES" :key="yi" :class="{ 'chip-item--on': yearIdx === yi }" @tap="setYear(yi)">{{ y.label }}</view>
				</view>
			</scroll-view>
		</view>

		<!-- 黑胶墙 -->
		<view v-if="list.length" class="wall">
			<view v-for="(item, i) in list" :key="item._id" class="vinyl-card" :style="{ animationDelay: (Math.min(i, 8) * 0.05) + 's' }" hover-class="vinyl-card--hover" @tap="openPlayer(i)">
				<view class="vinyl-card__stage">
					<!-- 露出的黑胶 -->
					<view class="vinyl-card__vinyl" :class="{ 'vinyl-card__vinyl--playing': playerVisible && playerIndex === i }">
						<view class="vinyl-card__groove"></view>
						<view class="vinyl-card__vinyl-label"></view>
					</view>
					<!-- 正面封套 -->
					<view class="vinyl-card__sleeve">
						<image class="vinyl-card__cover" :src="item.cover" mode="aspectFill" />
						<view class="vinyl-card__shade"></view>
						<text class="vinyl-card__cat">{{ item.category }}</text>
						<view class="vinyl-card__play">
							<view class="vinyl-card__tri"></view>
						</view>
					</view>
				</view>
				<view class="vinyl-card__meta">
					<text class="vinyl-card__title ellipsis">{{ item.title }}</text>
					<text class="vinyl-card__artist ellipsis">{{ item.artist }}</text>
					<view class="vinyl-card__bottom">
						<view class="vinyl-card__stars">
							<text v-for="n in 5" :key="n" class="vinyl-card__star" :class="{ 'vinyl-card__star--on': n <= Math.round(item.rating / 2) }">★</text>
						</view>
						<text class="vinyl-card__year">{{ item.year ? item.year : '—' }}</text>
					</view>
				</view>
			</view>
		</view>

		<!-- 空态 -->
		<view v-else-if="!loading" class="empty">
			<view class="empty__disc"></view>
			<text class="empty__title">这面墙暂时空着</text>
			<text class="empty__desc">换个筛选条件试试，或者发布一张你喜欢的唱片</text>
			<view class="empty__btn" hover-class="empty__btn--hover" @tap="resetFilters">重置筛选</view>
		</view>

		<!-- 加载中骨架 -->
		<view v-if="loading" class="wall">
			<view v-for="n in 4" :key="'sk' + n" class="vinyl-card vinyl-card--sk">
				<view class="vinyl-card__stage">
					<view class="sk-block sk-block--cover"></view>
				</view>
				<view class="sk-block sk-block--line"></view>
				<view class="sk-block sk-block--line sk-block--short"></view>
			</view>
		</view>

		<view v-if="!loading && list.length" class="loadmore">
			<text v-if="loadingMore">正在续播更多唱片…</text>
			<text v-else-if="!hasMore">— 已展示全部 {{ total }} 张唱片 —</text>
			<text v-else>上滑加载更多</text>
		</view>

		<!-- 悬浮：随机放一张 -->
		<view v-if="list.length" class="fab" hover-class="fab--hover" @tap="playRandom">
			<text class="fab__icon">🎲</text>
			<text class="fab__text">随机放一张</text>
		</view>

		<!-- 排序弹层 -->
		<view v-if="sortVisible" class="mask" @tap="closeSort"></view>
		<view class="sheet" :class="{ 'sheet--open': sortVisible }">
			<view class="sheet__title">排序方式</view>
			<view v-for="s in ALBUM_SORTS" :key="s.key" class="sheet__item" :class="{ 'sheet__item--on': sort === s.key }" @tap="chooseSort(s.key)">
				<text>{{ s.label }}</text>
				<text v-if="sort === s.key" class="sheet__check">✓</text>
			</view>
			<view class="sheet__cancel" hover-class="sheet__item--hover" @tap="closeSort">取消</view>
		</view>

		<!-- 黑胶播放器（一镜到底覆盖层） -->
		<vinyl-player
			:visible="playerVisible"
			:playlist="list"
			:index="playerIndex"
			@change="onPlayerChange"
			@close="playerVisible = false"
			@detail="onPlayerDetail"
		/>
	</view>
</template>

<script setup>
/**
 * 二次元唱片墙 · 列表页（重写版）
 * - 黑胶封套 + 露出的唱片 + 播放三角：每张唱片都是一张可点亮的黑胶
 * - 点任意唱片弹出 <vinyl-player> 全屏沉浸播放器：旋转 / 唱臂 / 均衡器 / LRC 歌词
 * - 播放队列 = 当前已加载的整面墙；切歌时通过 @change 回写 playerIndex
 * - 保留：搜索 / 分类 / 年份 / 排序 / 分页 / 下拉刷新
 */
import { ref, computed, watch } from 'vue'
import { onLoad, onShow, onReachBottom, onPullDownRefresh } from '@dcloudio/uni-app'
import { callApi } from '@/common/api.js'
import { ALBUM_CATEGORIES, YEAR_RANGES, ALBUM_SORTS, PAGE_SIZE, sortLabel } from '@/common/constants.js'

const list = ref([])
const total = ref(0)
const page = ref(1)
const hasMore = ref(false)
const loading = ref(true)
const loadingMore = ref(false)

const keyword = ref('')
const category = ref('')
const yearIdx = ref(0)
const sort = ref('latest')

const sortVisible = ref(false)
const dirty = ref(false)

// 播放器
const playerVisible = ref(false)
const playerIndex = ref(0)

const currentSortLabel = computed(() => sortLabel(ALBUM_SORTS, sort.value))

function buildParams(pg) {
	const yr = YEAR_RANGES[yearIdx.value] || YEAR_RANGES[0]
	return {
		type: 'album',
		page: pg,
		pageSize: PAGE_SIZE,
		keyword: keyword.value.trim(),
		category: category.value,
		yearFrom: yr.min,
		yearTo: yr.max,
		sort: sort.value
	}
}

async function fetchList(reset = true) {
	if (reset) {
		loading.value = true
		page.value = 1
	} else {
		loadingMore.value = true
	}
	try {
		const targetPage = reset ? 1 : page.value + 1
		const res = await callApi('list', buildParams(targetPage))
		const rows = (res && res.list) || []
		if (reset) list.value = rows
		else list.value = list.value.concat(rows)
		total.value = (res && res.total) || 0
		hasMore.value = !!(res && res.hasMore)
		page.value = targetPage
	} catch (e) {
		console.warn('[album list] fetch failed:', e)
		if (reset) { list.value = []; total.value = 0; hasMore.value = false }
		uni.showToast({ title: '加载失败，请稍后重试', icon: 'none' })
	} finally {
		loading.value = false
		loadingMore.value = false
	}
}

function applyFilters() {
	fetchList(true)
}

function clearKeyword() {
	keyword.value = ''
	applyFilters()
}

function setCategory(c) {
	if (category.value === c) return
	category.value = c
	applyFilters()
}

function setYear(i) {
	if (yearIdx.value === i) return
	yearIdx.value = i
	applyFilters()
}

function resetFilters() {
	keyword.value = ''
	category.value = ''
	yearIdx.value = 0
	sort.value = 'latest'
	applyFilters()
}

function openSort() {
	sortVisible.value = true
}
function closeSort() {
	sortVisible.value = false
}
function chooseSort(key) {
	sort.value = key
	sortVisible.value = false
	applyFilters()
}

// ---------- 播放器 ----------
function openPlayer(i) {
	if (!list.value[i]) return
	if (!list.value[i].neteaseId) {
		uni.showToast({ title: '这张唱片暂无网易云音源，先看看乐评吧', icon: 'none' })
		return
	}
	playerIndex.value = i
	playerVisible.value = true
}

function onPlayerChange(idx) {
	if (idx >= 0 && idx < list.value.length) playerIndex.value = idx
}

function onPlayerDetail(item) {
	playerVisible.value = false
	uni.navigateTo({ url: `/pages/detail/detail?type=album&id=${item._id}` })
}

function playRandom() {
	if (!list.value.length) return
	const candidates = []
	list.value.forEach((it, i) => { if (it.neteaseId) candidates.push(i) })
	if (!candidates.length) {
		uni.showToast({ title: '这些唱片暂无可播音源', icon: 'none' })
		return
	}
	const pick = candidates[Math.floor(Math.random() * candidates.length)]
	playerIndex.value = pick
	playerVisible.value = true
}

// 筛选变化后标记，onShow 时刷新（例如从详情页返回后数据可能已改动）
watch([keyword, category, yearIdx, sort], () => { dirty.value = true })

onLoad(() => {
	fetchList(true)
})

onShow(() => {
	if (dirty.value) {
		dirty.value = false
		fetchList(true)
	}
})

onReachBottom(() => {
	if (loading.value || loadingMore.value || !hasMore.value) return
	fetchList(false)
})

onPullDownRefresh(async () => {
	await fetchList(true)
	uni.stopPullDownRefresh()
})
</script>

<style scoped>
.album-page {
	min-height: 100vh;
	padding-bottom: 180rpx;
	background-color: #0d0f1c;
}

/* ===== 头部 ===== */
.wall-head {
	position: relative;
	display: flex;
	align-items: flex-end;
	justify-content: space-between;
	padding: 36rpx 32rpx 12rpx;
	overflow: hidden;
}

.wall-head__left {
	display: flex;
	flex-direction: column;
	position: relative;
	z-index: 2;
}

.wall-head__kicker {
	font-size: 19rpx;
	letter-spacing: 3rpx;
	color: #ff8aa8;
	font-weight: 700;
}

.wall-head__title {
	margin-top: 8rpx;
	font-size: 50rpx;
	font-weight: 900;
	color: #ffffff;
	line-height: 1.15;
}

.wall-head__right {
	display: flex;
	align-items: baseline;
	gap: 6rpx;
	position: relative;
	z-index: 2;
	padding-bottom: 6rpx;
}

.wall-head__count {
	font-size: 52rpx;
	font-weight: 900;
	color: #ffc857;
	line-height: 1;
}

.wall-head__unit {
	font-size: 20rpx;
	color: #8b90b3;
}

.wall-head__disc {
	position: absolute;
	right: -70rpx;
	top: -50rpx;
	width: 260rpx;
	height: 260rpx;
	border-radius: 50%;
	background: repeating-radial-gradient(circle at 50% 50%, #131420 0rpx, #131420 5rpx, #20223a 6rpx, #101120 10rpx);
	opacity: 0.6;
	animation: wall-disc-spin 18s linear infinite;
}

@keyframes wall-disc-spin {
	from { transform: rotate(0deg); }
	to { transform: rotate(360deg); }
}

.wall-tip {
	margin: 8rpx 32rpx 0;
	display: flex;
	align-items: center;
	gap: 12rpx;
	padding: 14rpx 22rpx;
	border-radius: 20rpx;
	background: linear-gradient(100deg, rgba(255, 92, 138, 0.13), rgba(124, 92, 255, 0.10));
	border: 1rpx solid rgba(255, 92, 138, 0.22);
	font-size: 21rpx;
	color: #ffc2d2;
}

.wall-tip__dot {
	width: 12rpx;
	height: 12rpx;
	border-radius: 50%;
	background-color: #ff5c8a;
	box-shadow: 0 0 12rpx #ff5c8a;
	animation: tip-pulse 1.4s ease-in-out infinite;
	flex-shrink: 0;
}

@keyframes tip-pulse {
	0%, 100% { opacity: 1; transform: scale(1); }
	50% { opacity: 0.35; transform: scale(0.7); }
}

/* ===== 筛选 ===== */
.filter-card {
	position: sticky;
	top: 0;
	z-index: 30;
	margin-top: 18rpx;
	padding: 18rpx 32rpx 16rpx;
	background-color: rgba(13, 15, 28, 0.94);
	backdrop-filter: blur(20px);
	border-bottom: 1rpx solid rgba(255, 255, 255, 0.05);
}

.search-row {
	display: flex;
	align-items: center;
	gap: 14rpx;
}

.search-box {
	flex: 1;
	display: flex;
	align-items: center;
	height: 78rpx;
	padding: 0 22rpx;
	border-radius: 22rpx;
	background-color: #171a30;
	border: 1rpx solid rgba(255, 255, 255, 0.07);
}

.search-box__icon {
	font-size: 26rpx;
	margin-right: 12rpx;
}

.search-box__input {
	flex: 1;
	font-size: 25rpx;
	color: #f2f3ff;
	height: 78rpx;
	line-height: 78rpx;
}

.search-box__ph {
	color: #636888;
	font-size: 25rpx;
}

.search-box__clear {
	padding: 8rpx 10rpx;
	font-size: 22rpx;
	color: #8b90b3;
}

.sort-btn {
	display: flex;
	align-items: center;
	gap: 6rpx;
	height: 78rpx;
	padding: 0 22rpx;
	border-radius: 22rpx;
	font-size: 23rpx;
	color: #e7e2ff;
	background: linear-gradient(135deg, rgba(124, 92, 255, 0.35), rgba(255, 92, 138, 0.28));
	border: 1rpx solid rgba(155, 124, 255, 0.4);
}

.sort-btn--hover {
	opacity: 0.85;
}

.sort-btn__arrow {
	font-size: 20rpx;
	color: #b9a8ff;
}

.chips {
	margin-top: 14rpx;
	width: 100%;
	white-space: nowrap;
}

.chips__inner {
	display: inline-flex;
	align-items: center;
	gap: 12rpx;
	padding-right: 24rpx;
}

.chip-item {
	flex-shrink: 0;
	padding: 10rpx 24rpx;
	border-radius: 999rpx;
	font-size: 23rpx;
	color: #a9aecb;
	background-color: #171a30;
	border: 1rpx solid rgba(255, 255, 255, 0.06);
	transition: all 0.2s ease;
}

.chip-item--sm {
	padding: 8rpx 20rpx;
	font-size: 21rpx;
}

.chip-item--on {
	color: #ffffff;
	font-weight: 700;
	background: linear-gradient(120deg, #ff5c8a, #7c5cff);
	border-color: transparent;
	box-shadow: 0 8rpx 22rpx rgba(255, 92, 138, 0.3);
}

/* ===== 黑胶墙 ===== */
.wall {
	display: flex;
	flex-wrap: wrap;
	justify-content: space-between;
	padding: 26rpx 22rpx 0;
}

.vinyl-card {
	width: 340rpx;
	margin-bottom: 30rpx;
	animation: card-in 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
	transition: transform 0.2s ease;
}

.vinyl-card--hover {
	transform: scale(0.975);
	opacity: 0.94;
}

@keyframes card-in {
	from { opacity: 0; transform: translateY(36rpx) scale(0.96); }
	to { opacity: 1; transform: translateY(0) scale(1); }
}

/* 封套舞台：正方形区域，唱片从右侧探出 */
.vinyl-card__stage {
	position: relative;
	width: 340rpx;
	height: 340rpx;
}

.vinyl-card__vinyl {
	position: absolute;
	right: 0;
	top: 6rpx;
	width: 296rpx;
	height: 296rpx;
	border-radius: 50%;
	background: repeating-radial-gradient(circle at 50% 50%, #0c0d15 0rpx, #0c0d15 5rpx, #1c1e30 6rpx, #0b0c14 11rpx);
	box-shadow: 0 12rpx 30rpx rgba(0, 0, 0, 0.65), 0 0 0 2rpx rgba(255, 255, 255, 0.05);
	animation: vinyl-slip 3.6s ease-in-out infinite;
}

@keyframes vinyl-slip {
	0%, 100% { transform: translateX(10rpx) rotate(0deg); }
	50% { transform: translateX(16rpx) rotate(14deg); }
}

.vinyl-card__vinyl--playing {
	animation: vinyl-spin-slow 6s linear infinite;
}

@keyframes vinyl-spin-slow {
	from { transform: translateX(52rpx) rotate(0deg); }
	to { transform: translateX(52rpx) rotate(360deg); }
}

.vinyl-card__groove {
	position: absolute;
	left: 26rpx;
	top: 26rpx;
	right: 26rpx;
	bottom: 26rpx;
	border-radius: 50%;
	border: 1rpx solid rgba(255, 255, 255, 0.07);
}

.vinyl-card__vinyl-label {
	position: absolute;
	left: 50%;
	top: 50%;
	width: 104rpx;
	height: 104rpx;
	margin-left: -52rpx;
	margin-top: -52rpx;
	border-radius: 50%;
	background: radial-gradient(circle at 35% 30%, #ff5c8a, #7c5cff 60%, #2a1c5e);
	border: 6rpx solid rgba(0, 0, 0, 0.35);
}

.vinyl-card__sleeve {
	position: absolute;
	left: 0;
	top: 14rpx;
	width: 292rpx;
	height: 292rpx;
	border-radius: 26rpx;
	overflow: hidden;
	background: linear-gradient(135deg, #1d2050, #2c1746);
	box-shadow: 0 22rpx 44rpx rgba(0, 0, 0, 0.55), 0 0 0 1rpx rgba(255, 255, 255, 0.08);
	transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease;
}

.vinyl-card:hover .vinyl-card__sleeve,
.vinyl-card--hover .vinyl-card__sleeve {
	transform: translateX(-14rpx) rotate(-1.2deg);
	box-shadow: 0 28rpx 54rpx rgba(0, 0, 0, 0.65), 0 0 34rpx rgba(255, 92, 138, 0.28);
}

.vinyl-card__cover {
	width: 100%;
	height: 100%;
}

.vinyl-card__shade {
	position: absolute;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	background: linear-gradient(180deg, rgba(0, 0, 0, 0.05) 0%, rgba(0, 0, 0, 0) 45%, rgba(6, 7, 18, 0.78) 100%);
}

.vinyl-card__cat {
	position: absolute;
	left: 14rpx;
	top: 14rpx;
	padding: 4rpx 14rpx;
	border-radius: 999rpx;
	font-size: 18rpx;
	color: #ffffff;
	background-color: rgba(8, 9, 22, 0.62);
	border: 1rpx solid rgba(255, 255, 255, 0.16);
}

.vinyl-card__play {
	position: absolute;
	right: 14rpx;
	bottom: 14rpx;
	width: 62rpx;
	height: 62rpx;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	background: linear-gradient(135deg, #ff5c8a, #ffc857);
	box-shadow: 0 8rpx 20rpx rgba(255, 92, 138, 0.45);
}

.vinyl-card__tri {
	width: 0;
	height: 0;
	margin-left: 5rpx;
	border-top: 12rpx solid transparent;
	border-bottom: 12rpx solid transparent;
	border-left: 19rpx solid #ffffff;
}

.vinyl-card__meta {
	margin-top: 18rpx;
	padding: 0 4rpx;
	display: flex;
	flex-direction: column;
}

.vinyl-card__title {
	font-size: 27rpx;
	font-weight: 800;
	color: #f2f3ff;
}

.vinyl-card__artist {
	margin-top: 6rpx;
	font-size: 21rpx;
	color: #8b90b3;
}

.vinyl-card__bottom {
	margin-top: 10rpx;
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.vinyl-card__stars {
	display: flex;
	gap: 2rpx;
}

.vinyl-card__star {
	font-size: 20rpx;
	color: #2c3055;
}

.vinyl-card__star--on {
	color: #ffc857;
}

.vinyl-card__year {
	font-size: 20rpx;
	color: #636888;
	font-variant-numeric: tabular-nums;
}

/* 骨架 */
.vinyl-card--sk {
	pointer-events: none;
}

.sk-block {
	border-radius: 18rpx;
	background: linear-gradient(90deg, #161931 0%, #1f2344 50%, #161931 100%);
	background-size: 200% 100%;
	animation: sk-shine 1.2s linear infinite;
}

.sk-block--cover {
	width: 300rpx;
	height: 300rpx;
	border-radius: 26rpx;
}

.sk-block--line {
	margin-top: 14rpx;
	height: 26rpx;
	width: 90%;
}

.sk-block--short {
	width: 55%;
}

@keyframes sk-shine {
	from { background-position: 200% 0; }
	to { background-position: -200% 0; }
}

/* 空态 */
.empty {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 110rpx 60rpx 60rpx;
}

.empty__disc {
	width: 180rpx;
	height: 180rpx;
	border-radius: 50%;
	background: repeating-radial-gradient(circle at 50% 50%, #141627 0rpx, #141627 6rpx, #22254a 7rpx, #101120 12rpx);
	border: 2rpx solid rgba(255, 255, 255, 0.08);
}

.empty__title {
	margin-top: 36rpx;
	font-size: 32rpx;
	font-weight: 800;
	color: #e6e8ff;
}

.empty__desc {
	margin-top: 12rpx;
	font-size: 23rpx;
	color: #7d82a0;
	text-align: center;
}

.empty__btn {
	margin-top: 36rpx;
	padding: 18rpx 52rpx;
	border-radius: 999rpx;
	font-size: 25rpx;
	font-weight: 700;
	color: #ffffff;
	background: linear-gradient(120deg, #7c5cff, #ff5c8a);
}

.empty__btn--hover {
	opacity: 0.85;
}

.loadmore {
	padding: 20rpx 0 10rpx;
	text-align: center;
	font-size: 21rpx;
	color: #575c80;
}

/* 悬浮按钮 */
.fab {
	position: fixed;
	right: 26rpx;
	bottom: calc(140rpx + env(safe-area-inset-bottom));
	z-index: 40;
	display: flex;
	align-items: center;
	gap: 10rpx;
	padding: 18rpx 30rpx;
	border-radius: 999rpx;
	background: linear-gradient(120deg, #7c5cff, #ff5c8a);
	box-shadow: 0 16rpx 40rpx rgba(255, 92, 138, 0.42);
	color: #ffffff;
	font-size: 24rpx;
	font-weight: 700;
	white-space: nowrap;
	min-width: 236rpx;
	justify-content: center;
	box-sizing: border-box;
}

.fab--hover {
	transform: scale(0.95);
	opacity: 0.9;
}

.fab__icon {
	font-size: 28rpx;
	flex-shrink: 0;
	line-height: 1;
	white-space: nowrap;
}

.fab__text {
	white-space: nowrap;
	flex-shrink: 0;
}

/* 排序弹层 */
.mask {
	position: fixed;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	z-index: 60;
	background-color: rgba(4, 5, 14, 0.62);
}

.sheet {
	position: fixed;
	left: 0;
	right: 0;
	bottom: 0;
	z-index: 70;
	padding: 24rpx 28rpx calc(24rpx + env(safe-area-inset-bottom));
	border-radius: 36rpx 36rpx 0 0;
	background: linear-gradient(180deg, #1a1d3a, #0f1126);
	border-top: 1rpx solid rgba(155, 124, 255, 0.3);
	box-shadow: 0 -20rpx 60rpx rgba(0, 0, 0, 0.55);
	transform: translateY(110%);
	transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}

.sheet--open {
	transform: translateY(0);
}

.sheet__title {
	padding: 8rpx 12rpx 18rpx;
	font-size: 23rpx;
	color: #8b90b3;
	letter-spacing: 2rpx;
}

.sheet__item {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 28rpx 22rpx;
	border-radius: 20rpx;
	font-size: 28rpx;
	color: #d9dcf5;
}

.sheet__item--on {
	color: #ffffff;
	font-weight: 800;
	background: linear-gradient(100deg, rgba(124, 92, 255, 0.28), rgba(255, 92, 138, 0.2));
}

.sheet__item--hover {
	opacity: 0.7;
}

.sheet__check {
	color: #ffc857;
	font-size: 30rpx;
}

.sheet__cancel {
	margin-top: 16rpx;
	padding: 26rpx 0 10rpx;
	text-align: center;
	font-size: 27rpx;
	color: #8b90b3;
	border-top: 1rpx solid rgba(255, 255, 255, 0.06);
}
</style>