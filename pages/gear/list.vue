<template>
	<view class="gear-page">
		<!-- ===== 头部 ===== -->
		<view class="head">
			<text class="head__kicker">GEAR ARCHIVE · 装备图鉴</text>
			<text class="head__title">烧友装备库</text>
			<text class="head__sub">共 {{ total }} 件装备 · 6 大 HiFi 品类 · {{ GEAR_BRANDS.length }} 个品牌</text>
		</view>

		<!-- ===== 搜索 ===== -->
		<view class="search">
			<text class="search__icon">⌕</text>
			<input class="search__input" v-model="keyword" placeholder="搜装备 / 品牌 / 标签 / 听感…" placeholder-class="search__ph" confirm-type="search" @confirm="onSearch" />
			<view v-if="keyword" class="search__clear" @tap="clearKeyword"><text>×</text></view>
			<view class="search__go" hover-class="press" @tap="onSearch"><text>搜索</text></view>
		</view>

		<!-- ===== 分类筛选 ===== -->
		<view class="chip-row">
			<view class="chip" :class="{ 'chip--active': activeCategory === '' }" @tap="pickCategory('')">全部</view>
			<view v-for="c in GEAR_CATEGORIES" :key="c" class="chip" :class="{ 'chip--active': activeCategory === c }" @tap="pickCategory(c)">{{ c }}</view>
		</view>

		<!-- ===== 价位筛选 ===== -->
		<view class="chip-row">
			<view v-for="(r, i) in PRICE_RANGES" :key="r.label" class="chip chip--sm" :class="{ 'chip--active': activePrice === i }" @tap="pickPrice(i)">{{ r.label }}</view>
		</view>

		<!-- ===== 工具条：结果数 + 品牌 + 排序 ===== -->
		<view class="toolbar">
			<text class="toolbar__count">共 {{ total }} 件</text>
			<view class="toolbar__right">
				<view class="pill" :class="{ 'pill--on': !!brand }" hover-class="press" @tap="openBrand">
					<text class="pill__label ellipsis">品牌：{{ brand || '全部' }}</text>
					<text class="pill__caret">⌄</text>
				</view>
				<view class="pill" hover-class="press" @tap="openSort">
					<text class="pill__label ellipsis">{{ sortLabel(GEAR_SORTS, sort) }}</text>
					<text class="pill__caret">⌄</text>
				</view>
			</view>
		</view>

		<!-- 已选筛选摘要 -->
		<view v-if="hasFilter" class="active-filters">
			<text class="active-filters__txt">已筛选</text>
			<view v-if="keyword.trim()" class="tag" @tap="clearKeyword"><text>“{{ keyword.trim() }}”</text><text class="tag__x">×</text></view>
			<view v-if="activeCategory" class="tag" @tap="pickCategory('')"><text>{{ activeCategory }}</text><text class="tag__x">×</text></view>
			<view v-if="activePrice > 0" class="tag" @tap="pickPrice(0)"><text>{{ PRICE_RANGES[activePrice].label }}</text><text class="tag__x">×</text></view>
			<view v-if="brand" class="tag" @tap="pickBrand('')"><text>{{ brand }}</text><text class="tag__x">×</text></view>
			<text class="active-filters__reset" @tap="resetAll">重置</text>
		</view>

		<!-- ===== 列表 ===== -->
		<view v-if="loading && !list.length" class="skeleton">
			<view v-for="n in 5" :key="n" class="sk-card">
				<view class="sk-card__cover"></view>
				<view class="sk-card__body">
					<view class="sk-card__line sk-card__line--w70"></view>
					<view class="sk-card__line sk-card__line--w45"></view>
					<view class="sk-card__line sk-card__line--w55"></view>
				</view>
			</view>
		</view>

		<empty-state v-else-if="!loading && !list.length" icon="🎧" title="没有找到匹配的装备" :desc="hasFilter ? '换个关键词，或者放宽筛选条件试试' : '成为第一个分享装备的烧友吧'" :actionText="hasFilter ? '重置筛选' : '发布装备'" @action="onEmptyAction" />

		<view v-else class="list">
			<item-card v-for="it in list" :key="it._id" :item="it" type="gear" @tap="goDetail(it._id)" />
			<view v-if="loadingMore" class="loadmore"><text>加载更多装备…</text></view>
			<view v-else-if="!hasMore && list.length" class="loadmore"><text>— 已展示全部 {{ total }} 件 —</text></view>
		</view>

		<!-- 发布按钮 -->
		<view class="fab" hover-class="press" @tap="goPublish">
			<text class="fab__plus">＋</text>
		</view>

		<!-- 品牌筛选弹层 -->
		<uni-popup ref="brandPopup" type="bottom" background-color="transparent">
			<view class="sheet">
				<view class="sheet__bar"></view>
				<view class="sheet__head">
					<text class="sheet__title">按品牌筛选</text>
					<text class="sheet__hint">{{ GEAR_BRANDS.length }} 个品牌 · 按收录数排序</text>
				</view>
				<scroll-view class="brand-scroll" scroll-y>
					<view class="brand-grid">
						<view class="brand-chip" :class="{ 'brand-chip--on': brand === '' }" @tap="pickBrand('')">全部品牌</view>
						<view v-for="b in GEAR_BRANDS" :key="b" class="brand-chip" :class="{ 'brand-chip--on': brand === b }" @tap="pickBrand(b)">{{ b }}</view>
					</view>
				</scroll-view>
			</view>
		</uni-popup>

		<!-- 排序弹层 -->
		<uni-popup ref="sortPopup" type="bottom" background-color="transparent">
			<view class="sheet">
				<view class="sheet__bar"></view>
				<text class="sheet__title">排序方式</text>
				<view v-for="s in GEAR_SORTS" :key="s.key" class="sheet__item" :class="{ 'sheet__item--on': sort === s.key }" @tap="pickSort(s.key)">
					<text>{{ s.label }}</text>
					<text v-if="sort === s.key" class="sheet__check">✓</text>
				</view>
				<view class="sheet__cancel" @tap="closeSort">取消</view>
			</view>
		</uni-popup>

		<!-- 全局迷你播放条 + 全屏黑胶播放器 -->
		<mini-player page="gear" tab />
	</view>
</template>

<script setup>
/**
 * 装备图鉴列表（Lovable 暖纸风格）
 * 关键词搜索 + 分类 / 价位 / 品牌 筛选 + 排序 + 分页加载 + 下拉刷新
 * 品牌筛选参数 brand 已同步到云函数与本地离线数据源
 */
import { ref, computed } from 'vue'
import { onLoad, onShow, onPullDownRefresh, onReachBottom } from '@dcloudio/uni-app'
import { callApi, toastError } from '@/common/api.js'
import { GEAR_CATEGORIES, PRICE_RANGES, GEAR_SORTS, GEAR_BRANDS, PAGE_SIZE, sortLabel } from '@/common/constants.js'
import { consumeDirty, markDirty } from '@/common/dirty.js'
import { setActivePage } from '@/common/player.js'

const keyword = ref('')
const activeCategory = ref('')
const activePrice = ref(0)
const brand = ref('')
const sort = ref('latest')

const list = ref([])
const total = ref(0)
const page = ref(1)
const hasMore = ref(true)
const loading = ref(false)
const loadingMore = ref(false)
const initialized = ref(false)

const sortPopup = ref(null)
const brandPopup = ref(null)

const hasFilter = computed(() => !!keyword.value.trim() || !!activeCategory.value || activePrice.value > 0 || !!brand.value)

async function loadPage(reset = false) {
	if (reset) {
		if (loading.value) return
		loading.value = true
		page.value = 1
		hasMore.value = true
	} else {
		if (loading.value || loadingMore.value || !hasMore.value) return
		loadingMore.value = true
	}
	try {
		const range = PRICE_RANGES[activePrice.value] || PRICE_RANGES[0]
		const res = await callApi('list', {
			type: 'gear',
			keyword: keyword.value.trim(),
			category: activeCategory.value,
			brand: brand.value,
			priceMin: range.min,
			priceMax: range.max,
			sort: sort.value,
			page: page.value,
			pageSize: PAGE_SIZE
		})
		const rows = res.list || []
		total.value = res.total || 0
		list.value = reset ? rows : list.value.concat(rows)
		hasMore.value = !!res.hasMore
		if (res.hasMore) page.value = (res.page || page.value) + 1
		initialized.value = true
	} catch (e) {
		toastError(e, '加载装备列表失败')
	} finally {
		loading.value = false
		loadingMore.value = false
	}
}

onLoad(() => {
	loadPage(true)
})

onShow(() => {
	setActivePage('gear')
	if (consumeDirty() && initialized.value) loadPage(true)
})

onPullDownRefresh(async () => {
	await loadPage(true)
	uni.stopPullDownRefresh()
})

onReachBottom(() => {
	loadPage(false)
})

function onSearch() {
	loadPage(true)
}

function clearKeyword() {
	keyword.value = ''
	loadPage(true)
}

function pickCategory(c) {
	if (activeCategory.value === c) return
	activeCategory.value = c
	loadPage(true)
}

function pickPrice(i) {
	if (activePrice.value === i) return
	activePrice.value = i
	loadPage(true)
}

function openBrand() {
	if (brandPopup.value && brandPopup.value.open) brandPopup.value.open('bottom')
}

function closeBrand() {
	if (brandPopup.value && brandPopup.value.close) brandPopup.value.close()
}

function pickBrand(b) {
	brand.value = b
	closeBrand()
	loadPage(true)
}

function openSort() {
	if (sortPopup.value && sortPopup.value.open) sortPopup.value.open('bottom')
}

function closeSort() {
	if (sortPopup.value && sortPopup.value.close) sortPopup.value.close()
}

function pickSort(key) {
	sort.value = key
	closeSort()
	loadPage(true)
}

function resetAll() {
	keyword.value = ''
	activeCategory.value = ''
	activePrice.value = 0
	brand.value = ''
	loadPage(true)
}

function onEmptyAction() {
	if (hasFilter.value) resetAll()
	else goPublish()
}

function goDetail(id) {
	uni.navigateTo({ url: `/pages/detail/detail?type=gear&id=${id}` })
}

function goPublish() {
	uni.navigateTo({ url: '/pages/publish/publish?type=gear' })
}
</script>

<style scoped>
.gear-page {
	min-height: 100vh;
	background-color: #f7f4ed;
	padding: 12rpx 32rpx 360rpx;
	box-sizing: border-box;
	color: #1c1c1c;
}

/* ===== 头部 ===== */
.head {
	display: flex;
	flex-direction: column;
	padding: 12rpx 4rpx 28rpx;
}

.head__kicker {
	font-size: 20rpx;
	font-weight: 600;
	letter-spacing: 2.5rpx;
	color: #5f5f5d;
}

.head__title {
	margin-top: 10rpx;
	font-size: 56rpx;
	font-weight: 600;
	letter-spacing: -1.8rpx;
	line-height: 1.1;
	color: #1c1c1c;
}

.head__sub {
	margin-top: 12rpx;
	font-size: 23rpx;
	color: #5f5f5d;
}

/* ===== 搜索 ===== */
.search {
	display: flex;
	align-items: center;
	height: 88rpx;
	padding: 0 10rpx 0 26rpx;
	border-radius: 999rpx;
	background-color: #fcfbf8;
	border: 1rpx solid #e5e2da;
	box-shadow: inset 0 2rpx 6rpx rgba(28, 28, 28, 0.04);
	box-sizing: border-box;
	margin-bottom: 20rpx;
}

.search__icon {
	font-size: 34rpx;
	color: #1c1c1c;
	margin-right: 12rpx;
	line-height: 1;
}

.search__input {
	flex: 1;
	min-width: 0;
	height: 88rpx;
	font-size: 25rpx;
	color: #1c1c1c;
}

.search__ph {
	color: rgba(28, 28, 28, 0.38);
}

.search__clear {
	width: 46rpx;
	height: 46rpx;
	border-radius: 50%;
	background-color: #eceae4;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 26rpx;
	color: #5f5f5d;
	flex-shrink: 0;
	margin-right: 10rpx;
}

.search__go {
	flex-shrink: 0;
	height: 68rpx;
	padding: 0 30rpx;
	border-radius: 999rpx;
	background-color: #1c1c1c;
	color: #fcfbf8;
	font-size: 24rpx;
	font-weight: 600;
	display: flex;
	align-items: center;
	justify-content: center;
	white-space: nowrap;
	box-shadow: inset 0 1rpx 0 0 rgba(255, 255, 255, 0.2), 0 2rpx 4rpx rgba(0, 0, 0, 0.08);
}

.press {
	opacity: 0.8;
}

/* ===== 筛选 chips ===== */
.chip-row {
	white-space: nowrap;
	overflow-x: auto;
	-webkit-overflow-scrolling: touch;
	padding: 2rpx 0 14rpx;
}

.chip-row::-webkit-scrollbar {
	display: none;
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

/* ===== 工具条 ===== */
.toolbar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-top: 4rpx;
	padding: 4rpx 2rpx 16rpx;
}

.toolbar__count {
	font-size: 22rpx;
	color: #5f5f5d;
	white-space: nowrap;
}

.toolbar__right {
	display: flex;
	align-items: center;
	gap: 12rpx;
	flex: 1;
	justify-content: flex-end;
	min-width: 0;
}

.pill {
	display: inline-flex;
	align-items: center;
	max-width: 250rpx;
	height: 56rpx;
	padding: 0 18rpx;
	border-radius: 999rpx;
	border: 1rpx solid rgba(28, 28, 28, 0.35);
	background-color: #fcfbf8;
	color: #1c1c1c;
	box-sizing: border-box;
}

.pill--on {
	background-color: #1c1c1c;
	border-color: #1c1c1c;
	color: #fcfbf8;
}

.pill__label {
	font-size: 21rpx;
	font-weight: 600;
	min-width: 0;
}

.pill__caret {
	margin-left: 6rpx;
	font-size: 20rpx;
	flex-shrink: 0;
}

/* ===== 已选筛选摘要 ===== */
.active-filters {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 10rpx;
	padding-bottom: 18rpx;
}

.active-filters__txt {
	font-size: 21rpx;
	color: #5f5f5d;
}

.tag {
	display: inline-flex;
	align-items: center;
	height: 46rpx;
	padding: 0 14rpx 0 18rpx;
	border-radius: 999rpx;
	background-color: #eceae4;
	font-size: 21rpx;
	font-weight: 600;
	color: #1c1c1c;
	max-width: 280rpx;
	overflow: hidden;
	white-space: nowrap;
	text-overflow: ellipsis;
}

.tag__x {
	margin-left: 8rpx;
	font-size: 24rpx;
	color: #5f5f5d;
	font-weight: 400;
}

.active-filters__reset {
	margin-left: auto;
	font-size: 21rpx;
	font-weight: 600;
	color: #1c1c1c;
	text-decoration: underline;
	white-space: nowrap;
}

/* ===== 列表 ===== */
.list {
	padding-top: 4rpx;
}

.loadmore {
	padding: 30rpx 0 8rpx;
	text-align: center;
	font-size: 22rpx;
	color: rgba(28, 28, 28, 0.42);
}

/* ===== 骨架屏 ===== */
.skeleton {
	padding-top: 4rpx;
}

.sk-card {
	display: flex;
	align-items: center;
	padding: 20rpx;
	background-color: #fcfbf8;
	border-radius: 24rpx;
	border: 1rpx solid #eceae4;
	margin-bottom: 20rpx;
}

.sk-card__cover {
	width: 152rpx;
	height: 152rpx;
	border-radius: 16rpx;
	background-color: #eceae4;
	flex-shrink: 0;
	margin-right: 22rpx;
	animation: sk-pulse 1.4s ease-in-out infinite;
}

.sk-card__body {
	flex: 1;
	min-width: 0;
}

.sk-card__line {
	height: 22rpx;
	border-radius: 6rpx;
	background-color: #eceae4;
	margin-bottom: 14rpx;
	animation: sk-pulse 1.4s ease-in-out infinite;
}

.sk-card__line--w70 { width: 70%; }
.sk-card__line--w45 { width: 45%; }
.sk-card__line--w55 { width: 55%; margin-bottom: 0; }

@keyframes sk-pulse {
	0%, 100% { opacity: 1; }
	50% { opacity: 0.55; }
}

/* ===== 悬浮发布按钮 ===== */
.fab {
	position: fixed;
	right: 32rpx;
	bottom: calc(300rpx + env(safe-area-inset-bottom));
	z-index: 80;
	width: 108rpx;
	height: 108rpx;
	border-radius: 50%;
	background-color: #1c1c1c;
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: inset 0 1rpx 0 0 rgba(255, 255, 255, 0.2), inset 0 0 0 1rpx rgba(0, 0, 0, 0.2), 0 12rpx 28rpx rgba(28, 28, 28, 0.24);
}

.fab__plus {
	font-size: 48rpx;
	line-height: 1;
	font-weight: 400;
	color: #fcfbf8;
}

/* ===== 底部弹层 ===== */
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

.sheet__head {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	margin-bottom: 20rpx;
}

.sheet__title {
	display: block;
	font-size: 30rpx;
	font-weight: 600;
	letter-spacing: -0.6rpx;
	color: #1c1c1c;
	margin-bottom: 12rpx;
}

.sheet__head .sheet__title {
	margin-bottom: 0;
}

.sheet__hint {
	font-size: 20rpx;
	color: #5f5f5d;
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

/* 品牌滚动区 */
.brand-scroll {
	max-height: 56vh;
}

.brand-grid {
	display: flex;
	flex-wrap: wrap;
	gap: 14rpx;
	padding-bottom: 20rpx;
}

.brand-chip {
	padding: 14rpx 24rpx;
	border-radius: 999rpx;
	border: 1rpx solid #eceae4;
	background-color: #fcfbf8;
	font-size: 23rpx;
	font-weight: 600;
	color: #5f5f5d;
	white-space: nowrap;
	max-width: 100%;
	box-sizing: border-box;
	overflow: hidden;
	text-overflow: ellipsis;
}

.brand-chip--on {
	background-color: #1c1c1c;
	border-color: #1c1c1c;
	color: #fcfbf8;
	box-shadow: inset 0 1rpx 0 0 rgba(255, 255, 255, 0.2), 0 2rpx 4rpx rgba(0, 0, 0, 0.06);
}
</style>