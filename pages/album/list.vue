<template>
	<view class="wall-page">
		<!-- ===== 头部 ===== -->
		<view class="wall-head">
			<view class="wall-head__left">
				<text class="wall-head__kicker">VINYL WALL · NETEASE PLAYLIST</text>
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

			<!-- 聆听状态筛选 -->
			<view class="chip-row chip-row--status">
				<view class="chip chip--sm" :class="{ 'chip--active': statusFilter === '' }" @tap="statusFilter = ''">全部状态</view>
				<view
					v-for="s in LISTEN_STATUSES"
					:key="s.key"
					class="chip chip--sm"
					:class="{ 'chip--active': statusFilter === s.key }"
					@tap="statusFilter = statusFilter === s.key ? '' : s.key"
				>
					<text>{{ s.icon }} {{ s.label }}</text>
					<text v-if="statusCounts[s.key]" class="chip__count">{{ statusCounts[s.key] }}</text>
				</view>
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
		<view v-if="loading && !list.length" class="grid grid--sk">
			<view v-for="n in 9" :key="n" class="sk">
				<view class="sk__cover"></view>
				<view class="sk__line"></view>
				<view class="sk__line sk__line--short"></view>
			</view>
		</view>

		<!-- ===== 空态 ===== -->
		<empty-state v-else-if="!loading && !visibleRows.length" icon="💿" title="这面墙暂时是空的" desc="换个关键词、状态或筛选条件，或者重置全部筛选" actionText="重置筛选" @action="resetFilters" />

		<!-- ===== 唱片墙：按分类分区的 3 列陈列 ===== -->
		<view v-else class="sections">
			<view v-for="(g, gi) in groups" :key="g.name" class="group">
				<view class="group__head">
					<text class="group__no">{{ String(gi + 1).padStart(2, '0') }}</text>
					<text class="group__name">{{ g.name }}</text>
					<text class="group__count">{{ g.items.length }} TRACKS</text>
					<view class="group__rule"></view>
				</view>
				<view class="grid">
					<view v-for="row in g.items" :key="row.item._id" class="cell" :class="{ 'cell--playing': nowId === row.item._id && nowPlaying }" hover-class="cell--hover" @tap="openPlayer(row.index)">
						<view class="cell__cover-wrap">
							<image v-if="row.item.cover" class="cell__cover" :src="row.item.cover" mode="aspectFill" lazy-load />
							<view v-else class="cell__cover cell__cover--fallback"><text>{{ (row.item.title || 'ACG').slice(0, 2) }}</text></view>
							<view v-if="nowId === row.item._id" class="cell__now">
								<view class="cell__eq" :class="{ 'cell__eq--paused': !nowPlaying }">
									<view class="cell__eq-bar" v-for="n in 3" :key="n"></view>
								</view>
							</view>
							<text v-if="statusMap[row.item._id]" class="cell__status">{{ statusLabel(statusMap[row.item._id]) }}</text>
						</view>
						<text class="cell__title ellipsis">{{ row.item.title }}</text>
						<text class="cell__artist ellipsis">{{ row.item.artist }}</text>
					</view>
				</view>
			</view>

			<view v-if="visibleRows.length" class="wall-end"><text>{{ statusFilter ? visibleRows.length : total }} TRACKS · 已到墙底</text></view>
		</view>

		<!-- 排序弹层 -->
		<uni-popup ref="sortPopup" type="bottom" background-color="transparent" @change="onPopupChange">
			<view class="sheet">
				<view class="sheet__bar"></view>
				<text class="sheet__label">SORT BY</text>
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
 * 二次元唱片墙 · 分类陈列架（纸感编辑排版风）
 * - 一次拉取全部匹配唱片（列表接口只返回轻量字段），按分类分区后一次性完整呈现，不再依赖触底分页
 * - 3 列等宽方形封面网格 + 4px 圆角 + 发丝线分隔，正在播放的封面显示墨色描边与律动条
 * - 封面图片懒加载，187 张封面不再阻塞首屏
 * 播放：接入 common/player.js 全局单例，点封面即 playQueue(list, index) + 展开全屏黑胶，切页不中断
 */
import { ref, computed, watch } from 'vue'
import { onLoad, onShow, onPullDownRefresh } from '@dcloudio/uni-app'
import { callApi } from '@/common/api.js'
import { ALBUM_CATEGORIES, YEAR_RANGES, ALBUM_SORTS, sortLabel } from '@/common/constants.js'
import { playerState, currentTrack, playQueue, openFull, setActivePage } from '@/common/player.js'
import { LISTEN_STATUSES, readStatusMap, statusLabel } from '@/common/listen-status.js'

const list = ref([])
const total = ref(0)
const loading = ref(true)

const keyword = ref('')
const category = ref('')
const yearIdx = ref(0)
const sort = ref('latest')
const statusFilter = ref('')
const statusMap = ref({})

const sortPopup = ref(null)
const sortVisible = ref(false)
const dirty = ref(false)

const nowId = computed(() => (currentTrack.value && currentTrack.value._id) || '')
const nowPlaying = computed(() => playerState.playing)

const currentSortLabel = computed(() => sortLabel(ALBUM_SORTS, sort.value))

const visibleRowsRaw = computed(() => list.value.map((item, index) => ({ item, index })))
const statusCounts = computed(() => {
	const counts = {}
	visibleRowsRaw.value.forEach((row) => {
		const s = statusMap.value[row.item._id]
		if (s) counts[s] = (counts[s] || 0) + 1
	})
	return counts
})

/** 按聆听状态筛选后的行（保留原始索引，播放队列仍按完整列表定位） */
const visibleRows = computed(() => {
	const rows = visibleRowsRaw.value
	if (!statusFilter.value) return rows
	return rows.filter((row) => statusMap.value[row.item._id] === statusFilter.value)
})

/** 按分类分区：保持 ALBUM_CATEGORIES 顺序，未知分类归到「其他」 */
const groups = computed(() => {
	const buckets = {}
	visibleRows.value.forEach((row) => {
		const key = row.item.category || '其他'
		if (!buckets[key]) buckets[key] = []
		buckets[key].push(row)
	})
	const order = ALBUM_CATEGORIES.slice()
	const names = []
	order.forEach((c) => { if (buckets[c] && buckets[c].length) names.push(c) })
	Object.keys(buckets).forEach((c) => { if (!names.includes(c)) names.push(c) })
	return names.map((name) => ({ name, items: buckets[name] }))
})

function buildParams() {
	const yr = YEAR_RANGES[yearIdx.value] || YEAR_RANGES[0]
	return {
		type: 'album',
		page: 1,
		// 唱片总量约 187 张，一次取全，避免分页导致分类区块重复/加载不全
		pageSize: 500,
		keyword: keyword.value.trim(),
		category: category.value,
		yearFrom: yr.min,
		yearTo: yr.max,
		sort: sort.value
	}
}

let reqSeq = 0
async function fetchList() {
	const seq = ++reqSeq
	loading.value = true
	try {
		const res = await callApi('list', buildParams())
		if (seq !== reqSeq) return
		list.value = (res && res.list) || []
		total.value = (res && res.total) || 0
		dirty.value = false
	} catch (e) {
		if (seq !== reqSeq) return
		console.warn('[album list] fetch failed:', e)
		list.value = []
		total.value = 0
		uni.showToast({ title: '加载失败，请稍后重试', icon: 'none' })
	} finally {
		if (seq === reqSeq) loading.value = false
	}
}

function applyFilters() {
	fetchList()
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
	statusFilter.value = ''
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
	if (!visibleRows.value.length) return
	const candidates = []
	visibleRows.value.forEach((row) => { if (row.item.neteaseId) candidates.push(row.index) })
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
	fetchList()
})

onShow(() => {
	setActivePage('album')
	statusMap.value = readStatusMap()
	if (dirty.value) {
		dirty.value = false
		fetchList()
	}
})

onPullDownRefresh(async () => {
	await fetchList()
	uni.stopPullDownRefresh()
})
</script>

<style scoped>
.wall-page {
	min-height: 100vh;
	background-color: #faf9f5;
	padding: 16rpx 40rpx 360rpx;
	box-sizing: border-box;
	color: #141413;
}

/* ===== 头部 ===== */
.wall-head {
	display: flex;
	align-items: flex-end;
	justify-content: space-between;
	padding: 12rpx 0 32rpx;
	border-bottom: 1rpx solid #dedcd1;
}

.wall-head__left {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
}

.wall-head__kicker {
	font-family: 'JetBrains Mono', ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace;
	font-size: 19rpx;
	letter-spacing: 2.5rpx;
	color: #5e5d59;
}

.wall-head__title {
	margin-top: 14rpx;
	font-size: 58rpx;
	font-weight: 700;
	letter-spacing: -1rpx;
	line-height: 1.08;
	color: #141413;
}

.wall-head__sub {
	margin-top: 14rpx;
	font-size: 24rpx;
	color: #5e5d59;
}

.wall-head__random {
	margin-left: 20rpx;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	gap: 6rpx;
	height: 60rpx;
	padding: 0 24rpx;
	border-radius: 16rpx;
	background-color: #141413;
	color: #faf9f5;
	font-size: 24rpx;
	font-weight: 400;
	white-space: nowrap;
}

.wall-head__random-icon {
	font-size: 24rpx;
	line-height: 1;
}

.press {
	opacity: 0.78;
}

/* ===== 筛选 ===== */
.filters {
	display: flex;
	flex-direction: column;
	gap: 16rpx;
	padding: 24rpx 0 8rpx;
}

.search {
	display: flex;
	align-items: center;
	height: 64rpx;
	padding: 0 20rpx;
	border-radius: 16rpx;
	background-color: #f5f4ed;
	border: 1rpx solid #e8e6dc;
	box-sizing: border-box;
}

.search__icon {
	font-size: 28rpx;
	color: #5e5d59;
	margin-right: 10rpx;
	line-height: 1;
}

.search__input {
	flex: 1;
	min-width: 0;
	height: 64rpx;
	font-size: 25rpx;
	color: #141413;
}

.search__ph {
	color: #87867f;
}

.search__clear {
	width: 40rpx;
	height: 40rpx;
	border-radius: 50%;
	background-color: #e8e6dc;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 24rpx;
	color: #5e5d59;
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
	height: 56rpx;
	padding: 0 24rpx;
	margin-right: 12rpx;
	border-radius: 999rpx;
	background-color: #f5f4ed;
	border: 1rpx solid #e8e6dc;
	font-size: 24rpx;
	color: #30302e;
	font-weight: 400;
	vertical-align: middle;
	box-sizing: border-box;
	white-space: nowrap;
}

.chip--sm {
	height: 52rpx;
	padding: 0 20rpx;
	font-size: 22rpx;
}

.chip--active {
	background-color: #e8e6dc;
	border-color: #dedcd1;
	color: #30302e;
	font-weight: 600;
}

.chip--sort {
	border-color: #c2c0b6;
	color: #141413;
	background-color: #faf9f5;
}

.chip__caret {
	margin-left: 6rpx;
	font-size: 20rpx;
}

/* ===== 分区 ===== */
.sections {
	margin-top: 8rpx;
}

.group {
	margin-top: 36rpx;
}

.group__head {
	display: flex;
	align-items: baseline;
	gap: 12rpx;
	margin-bottom: 20rpx;
	padding-bottom: 14rpx;
	border-bottom: 1rpx solid #dedcd1;
}

.group__no {
	font-family: 'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace;
	font-size: 20rpx;
	color: #87867f;
}

.group__name {
	font-size: 32rpx;
	font-weight: 700;
	letter-spacing: -0.4rpx;
	color: #141413;
	white-space: nowrap;
}

.group__count {
	font-family: 'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace;
	font-size: 19rpx;
	letter-spacing: 1rpx;
	color: #87867f;
	white-space: nowrap;
	margin-left: auto;
}

.group__rule {
	display: none;
}

/* ===== 3 列整齐陈列 ===== */
.grid {
	display: grid;
	grid-template-columns: repeat(3, 1fr);
	gap: 26rpx 16rpx;
}

.grid--sk {
	margin-top: 36rpx;
}

.cell {
	min-width: 0;
	display: flex;
	flex-direction: column;
	transition: opacity 0.15s ease;
}

.cell--hover {
	opacity: 0.78;
}

.cell__cover-wrap {
	position: relative;
	width: 100%;
	padding-top: 100%;
	border-radius: 8rpx;
	overflow: hidden;
	border: 1rpx solid #dedcd1;
	background-color: #e8e6dc;
	box-sizing: border-box;
}

.cell--playing .cell__cover-wrap {
	border-color: #141413;
	box-shadow: inset 0 0 0 2rpx #141413;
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
	background: linear-gradient(135deg, #e8e6dc, #f5f4ed);
	font-size: 30rpx;
	font-weight: 600;
	color: #141413;
}

.cell__now {
	position: absolute;
	left: 8rpx;
	top: 8rpx;
	height: 32rpx;
	padding: 0 10rpx;
	border-radius: 8rpx;
	background-color: #141413;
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
	background-color: #faf9f5;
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

.cell__title {
	margin-top: 12rpx;
	font-size: 24rpx;
	font-weight: 600;
	color: #141413;
	line-height: 1.35;
}

.cell__artist {
	margin-top: 4rpx;
	font-size: 21rpx;
	color: #5e5d59;
	line-height: 1.35;
}

/* ===== 骨架屏 ===== */
.sk {
	min-width: 0;
}

.sk__cover {
	width: 100%;
	padding-top: 100%;
	border-radius: 8rpx;
	background-color: #e8e6dc;
	animation: sk-pulse 1.4s ease-in-out infinite;
}

.sk__line {
	margin-top: 12rpx;
	height: 22rpx;
	border-radius: 4rpx;
	background-color: #e8e6dc;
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

/* ===== 底部 ===== */
.wall-end {
	padding: 56rpx 0 8rpx;
	text-align: center;
	font-family: 'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace;
	font-size: 19rpx;
	letter-spacing: 2rpx;
	color: #87867f;
}

/* ===== 排序弹层 ===== */
.sheet {
	background-color: #faf9f5;
	border-radius: 32rpx 32rpx 0 0;
	padding: 20rpx 40rpx calc(36rpx + env(safe-area-inset-bottom));
	border-top: 1rpx solid #dedcd1;
	max-height: 76vh;
	overflow-y: auto;
	box-sizing: border-box;
}

.sheet__bar {
	width: 64rpx;
	height: 8rpx;
	border-radius: 999rpx;
	background-color: #c2c0b6;
	margin: 0 auto 24rpx;
}

.sheet__label {
	display: block;
	font-family: 'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace;
	font-size: 19rpx;
	letter-spacing: 2.5rpx;
	color: #87867f;
}

.sheet__title {
	display: block;
	font-size: 36rpx;
	font-weight: 700;
	letter-spacing: -0.6rpx;
	color: #141413;
	margin: 8rpx 0 16rpx;
}

.sheet__item {
	display: flex;
	align-items: center;
	justify-content: space-between;
	height: 96rpx;
	border-top: 1rpx solid #dedcd1;
	font-size: 28rpx;
	color: #5e5d59;
}

.sheet__item--on {
	color: #141413;
	font-weight: 600;
}

.sheet__check {
	font-size: 30rpx;
	color: #141413;
}

.sheet__cancel {
	margin-top: 28rpx;
	height: 80rpx;
	border-radius: 20rpx;
	background-color: #e8e6dc;
	border: 1rpx solid #dedcd1;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 27rpx;
	color: #30302e;
}
.chip-row--status { margin-top: 14rpx; flex-wrap: wrap; }
.chip__count { margin-left: 6rpx; font-size: 18rpx; opacity: 0.7; font-variant-numeric: tabular-nums; }
.cell__status {
	position: absolute;
	left: 8rpx;
	bottom: 8rpx;
	padding: 3rpx 10rpx;
	border-radius: 999rpx;
	background-color: rgba(250, 249, 245, 0.94);
	color: #141413;
	font-size: 17rpx;
	font-weight: 600;
	line-height: 1.35;
}
</style>