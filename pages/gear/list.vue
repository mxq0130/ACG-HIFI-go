<template>
	<view class="gear-page">
		<!-- ===== 头部 ===== -->
		<view class="head">
			<text class="head__kicker mono">GEAR ARCHIVE · 装备图鉴</text>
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
			<text class="toolbar__count mono">{{ total }} ITEMS</text>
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
			<view v-if="loadingMore" class="loadmore"><text class="mono">LOADING…</text></view>
			<view v-else-if="!hasMore && list.length" class="loadmore"><text class="mono">{{ total }} ITEMS · 已展示全部</text></view>
		</view>

		<!-- 发布按钮 -->
		<view class="fab" hover-class="press" @tap="goPublish">
			<text class="fab__plus">＋</text>
		</view>

		<!-- 品牌筛选弹层 -->
		<uni-popup ref="brandPopup" type="bottom" background-color="transparent">
			<view class="sheet sheet--brand">
				<view class="sheet__bar"></view>
				<view class="sheet__head">
					<view>
						<text class="sheet__label mono">FILTER BY BRAND</text>
						<text class="sheet__title">按品牌筛选</text>
					</view>
					<text class="sheet__hint mono">{{ GEAR_BRANDS.length }} BRANDS</text>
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
				<text class="sheet__label mono">SORT BY</text>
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
 * 装备图鉴列表（Anthropic 编辑排版风）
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
	background-color: #faf9f5;
	padding: 16rpx 40rpx 360rpx;
	box-sizing: border-box;
	color: #141413;
}

/* ===== 头部 ===== */
.head {
	display: flex;
	flex-direction: column;
	padding: 12rpx 0 30rpx;
	border-bottom: 1rpx solid #dedcd1;
}

.head__kicker {
	font-size: 19rpx;
	color: #5e5d59;
}

.head__title {
	margin-top: 14rpx;
	font-size: 58rpx;
	font-weight: 700;
	letter-spacing: -1rpx;
	line-height: 1.08;
	color: #141413;
}

.head__sub {
	margin-top: 14rpx;
	font-size: 24rpx;
	color: #5e5d59;
}

/* ===== 搜索 ===== */
.search {
	display: flex;
	align-items: center;
	height: 68rpx;
	padding: 0 8rpx 0 20rpx;
	border-radius: 16rpx;
	background-color: #f5f4ed;
	border: 1rpx solid #e8e6dc;
	box-sizing: border-box;
	margin: 24rpx 0 18rpx;
}

.search__icon {
	font-size: 30rpx;
	color: #5e5d59;
	margin-right: 10rpx;
	line-height: 1;
}

.search__input {
	flex: 1;
	min-width: 0;
	height: 68rpx;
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
	margin-right: 8rpx;
}

.search__go {
	flex-shrink: 0;
	height: 52rpx;
	padding: 0 26rpx;
	border-radius: 12rpx;
	background-color: #141413;
	color: #faf9f5;
	font-size: 24rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	white-space: nowrap;
}

.press {
	opacity: 0.78;
}

/* ===== 筛选 chips ===== */
.chip-row {
	white-space: nowrap;
	overflow-x: auto;
	-webkit-overflow-scrolling: touch;
	padding: 2rpx 0 12rpx;
}

.chip-row::-webkit-scrollbar {
	display: none;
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

/* ===== 工具条 ===== */
.toolbar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-top: 6rpx;
	padding: 14rpx 0 16rpx;
	border-top: 1rpx solid #dedcd1;
}

.toolbar__count {
	font-size: 19rpx;
	color: #87867f;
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
	max-width: 260rpx;
	height: 54rpx;
	padding: 0 18rpx;
	border-radius: 999rpx;
	border: 1rpx solid #e8e6dc;
	background-color: #f5f4ed;
	color: #30302e;
	box-sizing: border-box;
}

.pill--on {
	background-color: #141413;
	border-color: #141413;
	color: #faf9f5;
}

.pill__label {
	font-size: 22rpx;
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
	font-size: 22rpx;
	color: #87867f;
}

.tag {
	display: inline-flex;
	align-items: center;
	height: 46rpx;
	padding: 0 14rpx 0 18rpx;
	border-radius: 999rpx;
	background-color: #e8e6dc;
	font-size: 22rpx;
	color: #30302e;
	max-width: 280rpx;
	overflow: hidden;
	white-space: nowrap;
	text-overflow: ellipsis;
}

.tag__x {
	margin-left: 8rpx;
	font-size: 24rpx;
	color: #5e5d59;
}

.active-filters__reset {
	margin-left: auto;
	font-size: 22rpx;
	color: #141413;
	text-decoration: underline;
	white-space: nowrap;
}

/* ===== 列表 ===== */
.list {
	padding-top: 0;
	border-top: 1rpx solid #dedcd1;
}

.loadmore {
	padding: 32rpx 0 8rpx;
	text-align: center;
	font-size: 19rpx;
	letter-spacing: 1.5rpx;
	color: #87867f;
}

/* ===== 骨架屏 ===== */
.skeleton {
	padding-top: 8rpx;
}

.sk-card {
	display: flex;
	align-items: center;
	padding: 24rpx 0;
	border-bottom: 1rpx solid #dedcd1;
}

.sk-card__cover {
	width: 144rpx;
	height: 144rpx;
	border-radius: 8rpx;
	background-color: #e8e6dc;
	flex-shrink: 0;
	margin-right: 24rpx;
	animation: sk-pulse 1.4s ease-in-out infinite;
}

.sk-card__body {
	flex: 1;
	min-width: 0;
}

.sk-card__line {
	height: 22rpx;
	border-radius: 4rpx;
	background-color: #e8e6dc;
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

/* ===== 悬浮发布按钮：墨黑方块 ===== */
.fab {
	position: fixed;
	right: 36rpx;
	bottom: calc(300rpx + env(safe-area-inset-bottom));
	z-index: 80;
	width: 100rpx;
	height: 100rpx;
	border-radius: 20rpx;
	background-color: #141413;
	display: flex;
	align-items: center;
	justify-content: center;
}

.fab__plus {
	font-size: 46rpx;
	line-height: 1;
	font-weight: 400;
	color: #faf9f5;
}

/* ===== 底部弹层 ===== */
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

.sheet__head {
	display: flex;
	align-items: flex-end;
	justify-content: space-between;
	gap: 16rpx;
	margin-bottom: 20rpx;
}

.sheet__label {
	display: block;
	font-size: 18rpx;
	color: #87867f;
}

.sheet__title {
	display: block;
	margin-top: 8rpx;
	font-size: 36rpx;
	font-weight: 700;
	letter-spacing: -0.6rpx;
	color: #141413;
}

.sheet__head .sheet__title {
	margin-bottom: 0;
}

.sheet__hint {
	font-size: 18rpx;
	color: #87867f;
	white-space: nowrap;
	padding-bottom: 6rpx;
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

/* 品牌滚动区 */
.sheet--brand {
	padding-bottom: calc(28rpx + env(safe-area-inset-bottom));
}

.brand-scroll {
	max-height: 56vh;
}

.brand-grid {
	display: flex;
	flex-wrap: wrap;
	gap: 12rpx;
	padding-bottom: 16rpx;
}

.brand-chip {
	display: inline-flex;
	align-items: center;
	height: 56rpx;
	padding: 0 22rpx;
	border-radius: 999rpx;
	border: 1rpx solid #e8e6dc;
	background-color: #f5f4ed;
	font-size: 23rpx;
	color: #30302e;
	white-space: nowrap;
	max-width: 100%;
	box-sizing: border-box;
	overflow: hidden;
	text-overflow: ellipsis;
}

.brand-chip--on {
	background-color: #141413;
	border-color: #141413;
	color: #faf9f5;
	font-weight: 600;
}
</style>