<template>
	<view class="wall-page">
		<!-- ===== 头部 ===== -->
		<view class="wall-head">
			<view class="wall-head__left">
				<text class="wall-head__kicker">VINYL WALL · 网易云歌单</text>
				<text class="wall-head__title">二次元唱片墙</text>
				<text class="wall-head__sub">流行 ACG OST · 共 {{ total }} 张 · 点封面即播</text>
			</view>
			<view class="wall-head__random" hover-class="press" @tap="playRandom">
				<text class="wall-head__random-icon">⤨</text>
				<text>随机</text>
			</view>
		</view>

		<!-- ===== 搜索 + 筛选 ===== -->
		<view class="filters">
			<view class="search">
				<text class="search__icon">⌕</text>
				<input class="search__input" v-model="keyword" placeholder="搜唱片 / 歌手 / 专辑 / 标签…" placeholder-class="search__ph" confirm-type="search" @confirm="applyFilters" />
				<view v-if="keyword" class="search__clear" @tap="clearKeyword"><text>×</text></view>
			</view>

			<view class="chip-row">
				<view class="chip" :class="{ 'chip--active': category === '' }" @tap="setCategory('')">全部</view>
				<view v-for="c in ALBUM_CATEGORIES" :key="c" class="chip" :class="{ 'chip--active': category === c }" @tap="setCategory(c)">{{ c }}</view>
			</view>

			<view class="filter-row">
				<view class="chip-row chip-row--flex">
					<view v-for="(y, i) in YEAR_RANGES" :key="y.label" class="chip chip--sm" :class="{ 'chip--active': yearIdx === i }" @tap="setYear(i)">{{ y.label }}</view>
				</view>
				<view class="chip chip--sm chip--sort" @tap="openSort">
					<text>{{ currentSortLabel }}</text>
					<text class="chip__caret">⌄</text>
				</view>
			</view>
		</view>

		<!-- ===== 骨架屏 ===== -->
		<view v-if="loading && !list.length" class="grid">
			<view v-for="n in 9" :key="n" class="sk">
				<view class="sk__cover"></view>
				<view class="sk__line"></view>
				<view class="sk__line sk__line--short"></view>
			</view>
		</view>

		<!-- ===== 空态 ===== -->
		<empty-state v-else-if="!loading && !list.length" icon="💿" title="这面墙暂时是空的" desc="换个关键词或筛选条件，或者重置全部筛选" actionText="重置筛选" @action="resetFilters" />

		<!-- ===== 唱片墙：按分类分区的整齐 3 列陈列 ===== -->
		<view v-else class="sections">
			<view v-for="g in groups" :key="g.name" class="group">
				<view class="group__head">
					<text class="group__name">{{ g.name }}</text>
					<text class="group__count">{{ g.items.length }} 张</text>
					<view class="group__rule"></view>
				</view>
				<view class="grid">
					<view v-for="row in g.items" :key="row.item._id" class="cell" :class="{ 'cell--playing': nowId === row.item._id && nowPlaying }" hover-class="cell--hover" @tap="openPlayer(row.index)">
						<view class="cell__cover-wrap">
							<image v-if="row.item.cover" class="cell__cover" :src="row.item.cover" mode="aspectFill" />
							<view v-else class="cell__cover cell__cover--fallback"><text>{{ (row.item.title || 'ACG').slice(0, 2) }}</text></view>
							<view v-if="nowId === row.item._id" class="cell__now">
								<view class="cell__eq" :class="{ 'cell__eq--paused': !nowPlaying }">
									<view class="cell__eq-bar" v-for="n in 3" :key="n"></view>
								</view>
							</view>
							<view class="cell__play">
								<text class="cell__play-icon">▶</text>
							</view>
						</view>
						<text class="cell__title ellipsis">{{ row.item.title }}</text>
						<text class="cell__artist ellipsis">{{ row.item.artist }}</text>
					</view>
				</view>
			</view>

			<view v-if="loadingMore" class="loadmore"><text>加载更多唱片…</text></view>
			<view v-else-if="!hasMore && list.length" class="loadmore"><text>— 已到墙底 · 共 {{ total }} 张 —</text></view>
		</view>

		<!-- 排序弹层 -->
		<uni-popup ref="sortPopup" type="bottom" background-color="transparent" @change="onPopupChange">
			<view class="sheet">
				<view class="sheet__bar"></view>
				<text class="sheet__title">排序方式</text>
				<view v-for="s in ALBUM_SORTS" :key="s.key" class="sheet__item" :class="{ 'sheet__item--on': sort === s.key }" @tap="chooseSort(s.key)">
					<text>{{ s.label }}</text>
					<text v-if="sort === s.key" class="sheet__check">✓</text>
				</view>
				<view class="sheet__cancel" @tap="closeSort">取消</view>
			</view>
		</uni-popup>

		<!-- 全局迷你播放条 + 全屏黑胶播放器 -->
		<mini-player page="album" tab />
	</view>
</template>

<script setup>
/**
 * 二次元唱片墙 · 陈列架版（Lovable 暖纸风格）
 * 摆放逻辑重构：
 *   - 不再把封套、探出黑胶、播放三角混排；改为「按分类分区的 3 列等宽方形封面网格」
 *   - 每个分类一条细线标题（分类名 + 张数），格子内只有封面 + 标题 + 歌手，视觉整齐统一
 *   - 正在播放的那一张在封面右上角显示 3 格律动条 + 深色播放标记
 * 播放：接入 common/player.js 全局单例，点封面即 playQueue(list, index) + 展开全屏黑胶，切页不中断
 * 保留：搜索 / 分类 / 年份 / 排序 / 分页 / 下拉刷新
 */
import { ref, computed, watch, nextTick } from 'vue'
import { onLoad, onShow, onReachBottom, onPullDownRefresh } from '@dcloudio/uni-app'
import { callApi } from '@/common/api.js'
import { ALBUM_CATEGORIES, YEAR_RANGES, ALBUM_SORTS, PAGE_SIZE, sortLabel } from '@/common/constants.js'
import { playerState, currentTrack, playQueue, openFull, setActivePage } from '@/common/player.js'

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

const sortPopup = ref(null)
const sortVisible = ref(false)
const dirty = ref(false)

const nowId = computed(() => (currentTrack.value && currentTrack.value._id) || '')
const nowPlaying = computed(() => playerState.playing)

const currentSortLabel = computed(() => sortLabel(ALBUM_SORTS, sort.value))

/** 按分类分区：保持 ALBUM_CATEGORIES 顺序，未知分类归到「其他」 */
const groups = computed(() => {
	const buckets = {}
	list.value.forEach((item, index) => {
		const key = item.category || '其他'
		if (!buckets[key]) buckets[key] = []
		buckets[key].push({ item, index })
	})
	const order = ALBUM_CATEGORIES.slice()
	const names = []
	order.forEach((c) => { if (buckets[c] && buckets[c].length) names.push(c) })
	Object.keys(buckets).forEach((c) => { if (!names.includes(c)) names.push(c) })
	return names.map((name) => ({ name, items: buckets[name] }))
})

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
	sortPopup.value && sortPopup.value.open('bottom')
}
function closeSort() {
	sortPopup.value && sortPopup.value.close()
}
function onPopupChange(e) {
	if (e && typeof e.show === 'boolean') sortVisible.value = e.show
}
function chooseSort(key) {
	sort.value = key
	closeSort()
	applyFilters()
}

// ---------- 播放（全局单例） ----------
function openPlayer(i) {
	const item = list.value[i]
	if (!item) return
	if (!item.neteaseId) {
		uni.showToast({ title: '这张唱片暂无音源，先看看乐评吧', icon: 'none' })
		return
	}
	playQueue(list.value, i)
	openFull()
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
	playQueue(list.value, pick)
	openFull()
}

// 筛选变化后标记，onShow 时刷新（例如从详情页返回后数据可能已改动）
watch([keyword, category, yearIdx, sort], () => { dirty.value = true })

onLoad(() => {
	fetchList(true)
})

onShow(() => {
	setActivePage('album')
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
.wall-page {
	min-height: 100vh;
	background-color: #f7f4ed;
	padding: 12rpx 32rpx 340rpx;
	box-sizing: border-box;
	color: #1c1c1c;
}

/* ===== 头部 ===== */
.wall-head {
	display: flex;
	align-items: flex-end;
	justify-content: space-between;
	padding: 12rpx 4rpx 28rpx;
}

.wall-head__left {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
}

.wall-head__kicker {
	font-size: 20rpx;
	font-weight: 600;
	letter-spacing: 2.5rpx;
	color: #5f5f5d;
}

.wall-head__title {
	margin-top: 10rpx;
	font-size: 56rpx;
	font-weight: 600;
	letter-spacing: -1.8rpx;
	line-height: 1.1;
	color: #1c1c1c;
}

.wall-head__sub {
	margin-top: 12rpx;
	font-size: 23rpx;
	color: #5f5f5d;
}

.wall-head__random {
	margin-left: 20rpx;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	gap: 6rpx;
	height: 68rpx;
	padding: 0 26rpx;
	border-radius: 999rpx;
	background-color: #1c1c1c;
	color: #fcfbf8;
	font-size: 23rpx;
	font-weight: 600;
	white-space: nowrap;
	box-shadow: inset 0 1rpx 0 0 rgba(255, 255, 255, 0.2), inset 0 0 0 1rpx rgba(0, 0, 0, 0.2), 0 2rpx 4rpx 0 rgba(0, 0, 0, 0.05);
}

.wall-head__random-icon {
	font-size: 24rpx;
	line-height: 1;
}

.press {
	opacity: 0.8;
}

/* ===== 筛选 ===== */
.filters {
	display: flex;
	flex-direction: column;
	gap: 18rpx;
	padding-bottom: 8rpx;
}

.search {
	display: flex;
	align-items: center;
	height: 84rpx;
	padding: 0 24rpx;
	border-radius: 999rpx;
	background-color: #fcfbf8;
	border: 1rpx solid #e5e2da;
	box-shadow: inset 0 2rpx 6rpx rgba(28, 28, 28, 0.04);
	box-sizing: border-box;
}

.search__icon {
	font-size: 32rpx;
	color: #1c1c1c;
	margin-right: 12rpx;
	line-height: 1;
}

.search__input {
	flex: 1;
	min-width: 0;
	height: 84rpx;
	font-size: 25rpx;
	color: #1c1c1c;
}

.search__ph {
	color: rgba(28, 28, 28, 0.38);
}

.search__clear {
	width: 48rpx;
	height: 48rpx;
	border-radius: 50%;
	background-color: #eceae4;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 26rpx;
	color: #5f5f5d;
	flex-shrink: 0;
}

.chip-row {
	white-space: nowrap;
	overflow-x: auto;
	-webkit-overflow-scrolling: touch;
	padding: 2rpx 0;
}

.chip-row::-webkit-scrollbar {
	display: none;
}

.filter-row {
	display: flex;
	align-items: center;
	gap: 12rpx;
	min-width: 0;
}

.chip-row--flex {
	flex: 1;
	min-width: 0;
	overflow-x: auto;
}

.chip--sort {
	flex-shrink: 0;
	margin-right: 0;
}

.chip {
	display: inline-flex;
	align-items: center;
	height: 60rpx;
	padding: 0 24rpx;
	margin-right: 12rpx;
	border-radius: 999rpx;
	background-color: #f7f4ed;
	border: 1rpx solid #eceae4;
	font-size: 23rpx;
	color: #5f5f5d;
	font-weight: 600;
	vertical-align: middle;
	box-sizing: border-box;
	white-space: nowrap;
}

.chip--sm {
	height: 54rpx;
	padding: 0 20rpx;
	font-size: 21rpx;
}

.chip--active {
	background-color: #1c1c1c;
	border-color: #1c1c1c;
	color: #fcfbf8;
	box-shadow: inset 0 1rpx 0 0 rgba(255, 255, 255, 0.2), 0 2rpx 4rpx rgba(0, 0, 0, 0.06);
}

.chip--sort {
	border-color: rgba(28, 28, 28, 0.35);
	color: #1c1c1c;
}

.chip__caret {
	margin-left: 6rpx;
	font-size: 20rpx;
}

/* ===== 分区 ===== */
.sections {
	margin-top: 10rpx;
}

.group {
	margin-top: 26rpx;
}

.group__head {
	display: flex;
	align-items: center;
	gap: 12rpx;
	margin-bottom: 20rpx;
	padding: 0 2rpx;
}

.group__name {
	font-size: 30rpx;
	font-weight: 600;
	letter-spacing: -0.6rpx;
	color: #1c1c1c;
	white-space: nowrap;
}

.group__count {
	font-size: 20rpx;
	color: #5f5f5d;
	padding: 2rpx 12rpx;
	border-radius: 999rpx;
	border: 1rpx solid #eceae4;
	background-color: #fcfbf8;
	white-space: nowrap;
}

.group__rule {
	flex: 1;
	height: 1rpx;
	background-color: #e5e2da;
	min-width: 20rpx;
}

/* ===== 3 列整齐陈列 ===== */
.grid {
	display: grid;
	grid-template-columns: repeat(3, 1fr);
	gap: 26rpx 16rpx;
}

.cell {
	min-width: 0;
	display: flex;
	flex-direction: column;
	transition: opacity 0.15s ease;
}

.cell--hover {
	opacity: 0.82;
}

.cell__cover-wrap {
	position: relative;
	width: 100%;
	padding-top: 100%;
	border-radius: 18rpx;
	overflow: hidden;
	border: 1rpx solid #eceae4;
	background-color: #eceae4;
	box-shadow: 0 4rpx 12rpx rgba(28, 28, 28, 0.06);
	box-sizing: border-box;
}

.cell--playing .cell__cover-wrap {
	border-color: #1c1c1c;
	box-shadow: 0 0 0 2rpx rgba(28, 28, 28, 0.14), 0 8rpx 20rpx rgba(28, 28, 28, 0.14);
}

.cell__cover {
	position: absolute;
	left: 0;
	top: 0;
	width: 100%;
	height: 100%;
	display: block;
}

.cell__cover--fallback {
	display: flex;
	align-items: center;
	justify-content: center;
	background: linear-gradient(135deg, #f6c4a8, #f2ddb0 55%, #b9cdf2);
	font-size: 30rpx;
	font-weight: 600;
	color: #1c1c1c;
}

.cell__now {
	position: absolute;
	left: 10rpx;
	top: 10rpx;
	height: 34rpx;
	padding: 0 10rpx;
	border-radius: 999rpx;
	background-color: #1c1c1c;
	display: flex;
	align-items: center;
	justify-content: center;
}

.cell__eq {
	display: flex;
	align-items: flex-end;
	gap: 4rpx;
	height: 18rpx;
}

.cell__eq-bar {
	width: 4rpx;
	height: 18rpx;
	border-radius: 2rpx;
	background-color: #fcfbf8;
	transform-origin: 50% 100%;
	animation: cell-eq 0.7s ease-in-out infinite alternate;
}

.cell__eq-bar:nth-child(2) { animation-delay: 0.18s; }
.cell__eq-bar:nth-child(3) { animation-delay: 0.36s; }

.cell__eq--paused .cell__eq-bar {
	animation-play-state: paused;
	transform: scaleY(0.35);
}

@keyframes cell-eq {
	0% { transform: scaleY(0.3); }
	100% { transform: scaleY(1); }
}

.cell__play {
	position: absolute;
	right: 10rpx;
	bottom: 10rpx;
	width: 44rpx;
	height: 44rpx;
	border-radius: 50%;
	background-color: rgba(252, 251, 248, 0.92);
	display: flex;
	align-items: center;
	justify-content: center;
	opacity: 0;
	transition: opacity 0.2s ease;
}

.cell__play-icon {
	font-size: 18rpx;
	color: #1c1c1c;
	margin-left: 2rpx;
}

.cell__title {
	margin-top: 12rpx;
	font-size: 24rpx;
	font-weight: 600;
	letter-spacing: -0.3rpx;
	color: #1c1c1c;
	line-height: 1.35;
}

.cell__artist {
	margin-top: 4rpx;
	font-size: 20rpx;
	color: #5f5f5d;
	line-height: 1.35;
}

/* ===== 骨架屏 ===== */
.sk {
	min-width: 0;
}

.sk__cover {
	width: 100%;
	padding-top: 100%;
	border-radius: 18rpx;
	background-color: #eceae4;
	animation: sk-pulse 1.4s ease-in-out infinite;
}

.sk__line {
	margin-top: 12rpx;
	height: 22rpx;
	border-radius: 6rpx;
	background-color: #eceae4;
	animation: sk-pulse 1.4s ease-in-out infinite;
}

.sk__line--short {
	width: 60%;
	height: 18rpx;
	margin-top: 8rpx;
}

@keyframes sk-pulse {
	0%, 100% { opacity: 1; }
	50% { opacity: 0.55; }
}

/* ===== 底部加载 ===== */
.loadmore {
	padding: 48rpx 0 8rpx;
	text-align: center;
	font-size: 22rpx;
	color: rgba(28, 28, 28, 0.42);
}

/* ===== 排序弹层 ===== */
.sheet {
	background-color: #f7f4ed;
	border-radius: 32rpx 32rpx 0 0;
	padding: 20rpx 36rpx calc(36rpx + env(safe-area-inset-bottom));
	border-top: 1rpx solid #eceae4;
}

.sheet__bar {
	width: 72rpx;
	height: 8rpx;
	border-radius: 999rpx;
	background-color: #d6d3cc;
	margin: 0 auto 24rpx;
}

.sheet__title {
	display: block;
	font-size: 30rpx;
	font-weight: 600;
	letter-spacing: -0.6rpx;
	color: #1c1c1c;
	margin-bottom: 12rpx;
}

.sheet__item {
	display: flex;
	align-items: center;
	justify-content: space-between;
	height: 96rpx;
	border-bottom: 1rpx solid #eceae4;
	font-size: 28rpx;
	color: #5f5f5d;
}

.sheet__item--on {
	color: #1c1c1c;
	font-weight: 600;
}

.sheet__check {
	font-size: 30rpx;
	color: #1c1c1c;
}

.sheet__cancel {
	margin-top: 24rpx;
	height: 88rpx;
	border-radius: 16rpx;
	border: 1rpx solid rgba(28, 28, 28, 0.35);
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 27rpx;
	font-weight: 600;
	color: #1c1c1c;
}
</style>