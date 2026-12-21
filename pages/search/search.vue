<template>
	<view class="search-page">
		<!-- 固定头部：搜索框 + 类型切换 -->
		<view class="search-head">
			<view class="search">
				<text class="search__icon">⌕</text>
				<input
					class="search__input"
					v-model="keyword"
					:focus="autoFocus"
					placeholder="输入关键词，回车搜索"
					placeholder-class="search__ph"
					confirm-type="search"
					@confirm="onSearch"
				/>
				<view v-if="keyword" class="search__clear" @tap="onClear"><text>×</text></view>
				<view class="search__go" hover-class="press" @tap="doSearch"><text>搜索</text></view>
			</view>

			<view class="seg">
				<view class="seg__item" :class="{ 'seg__item--on': typeIndex === 0 }" @tap="onSeg({ currentIndex: 0 })">搜装备</view>
				<view class="seg__item" :class="{ 'seg__item--on': typeIndex === 1 }" @tap="onSeg({ currentIndex: 1 })">搜唱片</view>
			</view>
		</view>

		<!-- 未搜索：热门标签 -->
		<view v-if="!searchedKeyword" class="hot">
			<text class="hot__title">热门搜索</text>
			<view class="hot__tags">
				<view class="chip" v-for="t in hotTags" :key="t" @tap="quickSearch(t)"># {{ t }}</view>
			</view>
			<view class="hot__card">
				<text class="hot__card-title">搜索整个收藏柜</text>
				<text class="hot__card-desc">可搜装备名称、品牌、专辑名、艺术家、出处与标签；支持搜装备 / 搜唱片 双集合切换。</text>
			</view>
		</view>

		<!-- 搜索结果 -->
		<template v-else>
			<view class="result-count" v-if="!loading">
				<text>找到 </text>
				<text class="result-count__num">{{ total }}</text>
				<text> 条与「{{ searchedKeyword }}」相关的内容</text>
			</view>

			<view v-if="loading && !list.length" class="skeleton">
				<view v-for="n in 4" :key="n" class="sk-card">
					<view class="sk-card__cover"></view>
					<view class="sk-card__body">
						<view class="sk-card__line sk-card__line--w70"></view>
						<view class="sk-card__line sk-card__line--w45"></view>
						<view class="sk-card__line sk-card__line--w55"></view>
					</view>
				</view>
			</view>

			<view v-else-if="list.length" class="list">
				<item-card v-for="it in list" :key="it._id" :item="it" :type="currentType" @tap="goDetail(it._id)" />
				<view v-if="loadingMore" class="loadmore"><text>加载更多…</text></view>
				<view v-else-if="!hasMore" class="loadmore"><text>— 已展示全部结果 —</text></view>
			</view>

			<empty-state
				v-else
				icon="🔍"
				:title="`没有找到「${searchedKeyword}」相关内容`"
				desc="换个关键词，或者切换上方「搜装备 / 搜唱片」试试"
				action-text="重新搜索"
				@action="resetSearch"
			/>
		</template>

		<!-- 全局迷你播放条 + 全屏黑胶播放器 -->
		<mini-player page="search" />
	</view>
</template>

<script setup>
/**
 * 统一搜索页（Anthropic 编辑排版风）：装备 / 唱片 双集合切换，关键词搜索 + 分页加载
 */
import { ref, computed } from 'vue'
import { onLoad, onShow, onReachBottom } from '@dcloudio/uni-app'
import { callApi, toastError } from '@/common/api.js'
import { PAGE_SIZE } from '@/common/constants.js'
import { setActivePage } from '@/common/player.js'

const autoFocus = ref(true)
const keyword = ref('')
const searchedKeyword = ref('')
const typeIndex = ref(0)
const list = ref([])
const total = ref(0)
const page = ref(1)
const hasMore = ref(false)
const loading = ref(false)
const loadingMore = ref(false)

const hotTags = ['水月雨', '森海塞尔', '泽野弘之', '孤独摇滚', '初音未来', '梶浦由记', 'RADWIMPS', '米津玄师']

const currentType = computed(() => (typeIndex.value === 0 ? 'gear' : 'album'))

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
		const res = await callApi('list', {
			type: currentType.value,
			keyword: searchedKeyword.value,
			sort: 'hot',
			page: page.value,
			pageSize: PAGE_SIZE
		})
		const rows = res.list || []
		total.value = res.total || 0
		list.value = reset ? rows : list.value.concat(rows)
		hasMore.value = !!res.hasMore
		if (res.hasMore) page.value = (res.page || page.value) + 1
	} catch (e) {
		toastError(e, '搜索失败')
	} finally {
		loading.value = false
		loadingMore.value = false
	}
}

onLoad((query) => {
	if (query && query.keyword) {
		keyword.value = decodeURIComponent(query.keyword)
		autoFocus.value = false
		doSearch()
	}
})

onShow(() => {
	setActivePage('search')
})

onReachBottom(() => {
	if (searchedKeyword.value) loadPage(false)
})

function doSearch() {
	const kw = keyword.value.trim()
	if (!kw) {
		uni.showToast({ title: '请输入搜索关键词', icon: 'none' })
		return
	}
	searchedKeyword.value = kw
	loadPage(true)
}

function onSearch() {
	doSearch()
}

function onClear() {
	keyword.value = ''
	searchedKeyword.value = ''
	list.value = []
	total.value = 0
}

function onSeg(e) {
	const idx = e && e.currentIndex !== undefined ? e.currentIndex : 0
	if (idx === typeIndex.value) return
	typeIndex.value = idx
	if (searchedKeyword.value) loadPage(true)
}

function quickSearch(t) {
	keyword.value = t
	doSearch()
}

function resetSearch() {
	keyword.value = ''
	searchedKeyword.value = ''
	list.value = []
	total.value = 0
}

function goDetail(id) {
	uni.navigateTo({ url: `/pages/detail/detail?type=${currentType.value}&id=${id}` })
}
</script>

<style scoped>
.search-page {
	min-height: 100vh;
	background-color: #faf9f5;
	padding: 12rpx 32rpx 300rpx;
	box-sizing: border-box;
	color: #141413;
}

.press {
	opacity: 0.8;
}

.search-head {
	position: sticky;
	top: 0;
	z-index: 20;
	background-color: #faf9f5;
	padding: 8rpx 0 18rpx;
}

.search {
	display: flex;
	align-items: center;
	height: 76rpx;
	padding: 0 8rpx 0 24rpx;
	border-radius: 16rpx;
	background-color: #f5f4ed;
	border: 1rpx solid #dedcd1;
	box-sizing: border-box;
}

.search__icon {
	font-size: 34rpx;
	color: #141413;
	margin-right: 12rpx;
	line-height: 1;
}

.search__input {
	flex: 1;
	min-width: 0;
	height: 88rpx;
	font-size: 26rpx;
	color: #141413;
}

.search__ph {
	color: rgba(20, 20, 19, 0.38);
}

.search__clear {
	width: 46rpx;
	height: 46rpx;
	border-radius: 50%;
	background-color: #e8e6dc;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 26rpx;
	color: #5e5d59;
	flex-shrink: 0;
	margin-right: 10rpx;
}

.search__go {
	flex-shrink: 0;
	height: 68rpx;
	padding: 0 30rpx;
	border-radius: 999rpx;
	background-color: #141413;
	color: #f5f4ed;
	font-size: 24rpx;
	font-weight: 600;
	display: flex;
	align-items: center;
	justify-content: center;
	white-space: nowrap;
}

.seg {
	display: flex;
	padding: 8rpx;
	border-radius: 999rpx;
	background-color: #e8e6dc;
	margin-top: 18rpx;
}

.seg__item {
	flex: 1;
	height: 68rpx;
	border-radius: 999rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 25rpx;
	font-weight: 600;
	color: #5e5d59;
	white-space: nowrap;
}

.seg__item--on {
	background-color: #141413;
	color: #f5f4ed;
}

/* ===== 热门搜索 ===== */
.hot {
	padding-top: 18rpx;
}

.hot__title {
	display: block;
	font-size: 22rpx;
	font-weight: 600;
	letter-spacing: 2rpx;
	color: #5e5d59;
	margin-bottom: 20rpx;
}

.hot__tags {
	display: flex;
	flex-wrap: wrap;
	gap: 14rpx;
}

.hot__card {
	margin-top: 44rpx;
	padding: 32rpx;
	border-radius: 32rpx;
	background-color: #f5f4ed;
	display: flex;
	flex-direction: column;
	gap: 12rpx;
}

.hot__card-title {
	font-size: 32rpx;
	font-weight: 600;
	letter-spacing: -0.6rpx;
	color: #141413;
}

.hot__card-desc {
	font-size: 24rpx;
	line-height: 1.7;
	color: #5e5d59;
}

/* ===== 结果 ===== */
.result-count {
	margin: 14rpx 4rpx 22rpx;
	font-size: 23rpx;
	color: #5e5d59;
}

.result-count__num {
	font-size: 28rpx;
	font-weight: 600;
	color: #141413;
	font-variant-numeric: tabular-nums;
}

.list {
	padding-top: 2rpx;
}

.loadmore {
	padding: 26rpx 0 8rpx;
	text-align: center;
	font-size: 22rpx;
	color: rgba(20, 20, 19, 0.42);
}

/* ===== 骨架屏 ===== */
.sk-card {
	display: flex;
	align-items: center;
	padding: 20rpx;
	background-color: #f5f4ed;
	border-radius: 24rpx;
	border: 1rpx solid #e8e6dc;
	margin-bottom: 20rpx;
}

.sk-card__cover {
	width: 152rpx;
	height: 152rpx;
	border-radius: 16rpx;
	background-color: #e8e6dc;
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
</style>