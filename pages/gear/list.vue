<template>
	<view class="page page--tab list-page">
		<!-- 顶部搜索 + 筛选 -->
		<view class="sticky-head">
			<view class="search-row">
				<uni-search-bar
					v-model="keyword"
					placeholder="搜装备名称 / 品牌 / 标签"
					bg-color="#171a2e"
					text-color="#f2f3ff"
					:radius="18"
					cancel-button="none"
					@confirm="onSearch"
					@clear="onSearch"
				/>
			</view>

			<scroll-view scroll-x class="chips-scroll" :show-scrollbar="false">
				<view class="chips-row">
					<view class="chip" :class="{ 'chip--active': activeCategory === '' }" @tap="pickCategory('')">全部</view>
					<view
						class="chip"
						v-for="c in GEAR_CATEGORIES"
						:key="c"
						:class="{ 'chip--active': activeCategory === c }"
						@tap="pickCategory(c)"
					>{{ c }}</view>
				</view>
			</scroll-view>

			<scroll-view scroll-x class="chips-scroll" :show-scrollbar="false">
				<view class="chips-row">
					<view
						class="chip"
						v-for="(r, i) in PRICE_RANGES"
						:key="i"
						:class="{ 'chip--active': activePrice === i }"
						@tap="pickPrice(i)"
					>{{ r.label }}</view>
				</view>
			</scroll-view>

			<view class="toolbar">
				<text class="toolbar__count">共 <text class="text-accent">{{ total }}</text> 件装备</text>
				<view class="toolbar__sort" hover-class="btn-hover" @tap="openSort">
					<text>{{ currentSortLabel }}</text>
					<text class="toolbar__caret">▾</text>
				</view>
			</view>
		</view>

		<!-- 列表 -->
		<view v-if="loading" class="loading-tip">加载中…</view>
		<template v-else>
			<view v-if="list.length">
				<item-card v-for="it in list" :key="it._id" :item="it" type="gear" @tap="goDetail(it._id)" />
				<uni-load-more :status="loadMoreStatus" :icon-size="22" color="#626889" />
			</view>
			<empty-state
				v-else
				icon="🎧"
				title="没有找到符合条件的装备"
				:desc="hasFilter ? '换个关键词或筛选条件试试' : '发布第一件装备，开启你的图鉴'"
				:action-text="hasFilter ? '重置筛选' : '去发布装备'"
				@action="onEmptyAction"
			/>
		</template>

		<!-- 悬浮发布按钮 -->
		<view class="fab" hover-class="btn-hover" @tap="goPublish">
			<text class="fab__plus">+</text>
		</view>

		<!-- 排序弹层 -->
		<uni-popup ref="sortPopup" type="bottom" background-color="#171a2e">
			<view class="sort-sheet">
				<view class="sort-sheet__title">排序方式</view>
				<view
					v-for="s in GEAR_SORTS"
					:key="s.key"
					class="sort-sheet__item"
					:class="{ 'sort-sheet__item--active': sort === s.key }"
					@tap="pickSort(s.key)"
				>
					<text>{{ s.label }}</text>
					<text v-if="sort === s.key" class="sort-sheet__check">✓</text>
				</view>
				<view class="sort-sheet__close" @tap="closeSort">取消</view>
			</view>
		</uni-popup>
	</view>
</template>

<script setup>
/**
 * 装备图鉴列表：关键词搜索 + 分类/价格区间筛选 + 排序 + 分页加载 + 下拉刷新
 */
import { ref, computed } from 'vue'
import { onLoad, onShow, onPullDownRefresh, onReachBottom } from '@dcloudio/uni-app'
import { callApi, toastError } from '@/common/api.js'
import { GEAR_CATEGORIES, PRICE_RANGES, GEAR_SORTS, PAGE_SIZE, sortLabel } from '@/common/constants.js'
import { consumeDirty, markDirty } from '@/common/dirty.js'

const keyword = ref('')
const activeCategory = ref('')
const activePrice = ref(0)
const sort = ref('latest')

const list = ref([])
const total = ref(0)
const page = ref(1)
const hasMore = ref(true)
const loading = ref(false)
const loadingMore = ref(false)
const initialized = ref(false)

const sortPopup = ref(null)

const currentSortLabel = computed(() => '排序：' + sortLabel(GEAR_SORTS, sort.value))
const hasFilter = computed(() => !!keyword.value.trim() || !!activeCategory.value || activePrice.value > 0)
const loadMoreStatus = computed(() => (loadingMore.value ? 'loading' : hasMore.value ? 'more' : 'noMore'))

function extractVal(e) {
	if (typeof e === 'string' || typeof e === 'number') return String(e)
	if (e && e.value !== undefined) return String(e.value)
	return keyword.value
}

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
	if (consumeDirty() && initialized.value) loadPage(true)
})

onPullDownRefresh(async () => {
	await loadPage(true)
	uni.stopPullDownRefresh()
})

onReachBottom(() => {
	loadPage(false)
})

function onSearch(e) {
	keyword.value = extractVal(e)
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

function openSort() {
	if (sortPopup.value && sortPopup.value.open) sortPopup.value.open()
}

function closeSort() {
	if (sortPopup.value && sortPopup.value.close) sortPopup.value.close()
}

function pickSort(key) {
	sort.value = key
	closeSort()
	loadPage(true)
}

function onEmptyAction() {
	if (hasFilter.value) {
		keyword.value = ''
		activeCategory.value = ''
		activePrice.value = 0
		loadPage(true)
	} else {
		goPublish()
	}
}

function goDetail(id) {
	uni.navigateTo({ url: `/pages/detail/detail?type=gear&id=${id}` })
}

function goPublish() {
	uni.navigateTo({ url: '/pages/publish/publish?type=gear' })
}
</script>

<style scoped>
.list-page {
	padding-top: 8rpx;
	padding-bottom: 180rpx;
}

.sticky-head {
	position: sticky;
	top: 0;
	z-index: 20;
	background-color: #0d0f1c;
	padding-bottom: 8rpx;
	margin: 0 -28rpx;
	padding-left: 28rpx;
	padding-right: 28rpx;
}

.search-row {
	margin: 0 -18rpx 4rpx;
}

.search-row ::v-deep .uni-searchbar {
	background-color: transparent;
	padding: 10rpx 18rpx 12rpx;
}

.chips-scroll {
	white-space: nowrap;
	width: 100%;
	margin-top: 8rpx;
}

.chips-row {
	display: inline-flex;
	align-items: center;
	gap: 14rpx;
	padding: 4rpx 0;
}

.toolbar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-top: 18rpx;
	padding: 0 4rpx;
}

.toolbar__count {
	font-size: 23rpx;
	color: #7d82a0;
}

.toolbar__sort {
	display: flex;
	align-items: center;
	gap: 6rpx;
	font-size: 24rpx;
	color: #c9cdee;
	padding: 8rpx 20rpx;
	border-radius: 999rpx;
	background-color: #171a2e;
	border: 1rpx solid rgba(255, 255, 255, 0.08);
}

.toolbar__caret {
	font-size: 22rpx;
	color: #9b7cff;
}

.loading-tip {
	padding: 80rpx 0;
	text-align: center;
	font-size: 24rpx;
	color: #626889;
}

/* 排序弹层 */
.sort-sheet {
	padding: 28rpx 32rpx calc(28rpx + env(safe-area-inset-bottom));
	border-top-left-radius: 32rpx;
	border-top-right-radius: 32rpx;
}

.sort-sheet__title {
	font-size: 26rpx;
	color: #7d82a0;
	margin-bottom: 12rpx;
}

.sort-sheet__item {
	display: flex;
	align-items: center;
	justify-content: space-between;
	height: 96rpx;
	font-size: 29rpx;
	color: #c9cdee;
	border-bottom: 1rpx solid rgba(255, 255, 255, 0.06);
}

.sort-sheet__item--active {
	color: #ffffff;
	font-weight: 700;
}

.sort-sheet__check {
	color: #9b7cff;
	font-size: 30rpx;
}

.sort-sheet__close {
	margin-top: 24rpx;
	height: 84rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 20rpx;
	background-color: rgba(255, 255, 255, 0.06);
	color: #9aa0bb;
	font-size: 28rpx;
}
</style>