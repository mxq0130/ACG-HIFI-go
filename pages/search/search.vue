<template>
	<view class="page search-page">
		<view class="search-head">
			<view class="search-row">
				<uni-search-bar
					v-model="keyword"
					:focus="autoFocus"
					placeholder="输入关键词，回车搜索"
					bg-color="#171a2e"
					text-color="#f2f3ff"
					:radius="18"
					cancel-button="none"
					@confirm="onSearch"
					@clear="onClear"
				/>
			</view>
			<view class="seg-wrap">
				<uni-segmented-control
					:current="typeIndex"
					:values="['搜装备', '搜唱片']"
					style-type="button"
					active-color="#7c5cff"
					in-active-color="#1d2140"
					@clickItem="onSeg"
				/>
			</view>
		</view>

		<!-- 未搜索：快捷标签 -->
		<view v-if="!searchedKeyword">
			<view class="hot-title">🔥 热门搜索</view>
			<view class="hot-tags">
				<view class="chip" v-for="t in hotTags" :key="t" @tap="quickSearch(t)">#{{ t }}</view>
			</view>
			<empty-state icon="🔍" title="搜索整个收藏柜" desc="可搜装备名称、品牌、专辑名、艺术家、出处与标签" />
		</view>

		<!-- 搜索结果 -->
		<template v-else>
			<view class="result-count" v-if="!loading">
				找到 <text class="text-accent">{{ total }}</text> 条与「{{ searchedKeyword }}」相关的内容
			</view>
			<view v-if="loading" class="loading-tip">搜索中…</view>
			<view v-else-if="list.length">
				<item-card v-for="it in list" :key="it._id" :item="it" :type="currentType" @tap="goDetail(it._id)" />
				<uni-load-more :status="loadMoreStatus" :icon-size="22" color="#626889" />
			</view>
			<empty-state
				v-else
				icon="🫥"
				:title="`没有找到「${searchedKeyword}」相关内容`"
				desc="换个关键词，或者切换上方「搜装备 / 搜唱片」试试"
				action-text="重新搜索"
				@action="resetSearch"
			/>
		</template>
	</view>
</template>

<script setup>
/**
 * 统一搜索页：装备 / 唱片 双集合切换，关键词搜索 + 分页加载
 */
import { ref, computed } from 'vue'
import { onLoad, onReachBottom } from '@dcloudio/uni-app'
import { callApi, toastError } from '@/common/api.js'
import { PAGE_SIZE } from '@/common/constants.js'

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

function onSearch(e) {
	keyword.value = extractVal(e)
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
.search-head {
	position: sticky;
	top: 0;
	z-index: 20;
	background-color: #0d0f1c;
	padding-bottom: 10rpx;
	margin: 0 -28rpx 10rpx;
	padding-left: 28rpx;
	padding-right: 28rpx;
}

.search-row {
	margin: 0 -18rpx;
}

.search-row ::v-deep .uni-searchbar {
	background-color: transparent;
	padding: 10rpx 18rpx 12rpx;
}

.seg-wrap {
	margin-top: 6rpx;
	padding: 0 6rpx;
}

.hot-title {
	margin: 28rpx 6rpx 18rpx;
	font-size: 26rpx;
	color: #9aa0bb;
}

.hot-tags {
	display: flex;
	flex-wrap: wrap;
	gap: 14rpx;
	padding: 0 6rpx;
}

.result-count {
	margin: 16rpx 6rpx 20rpx;
	font-size: 24rpx;
	color: #7d82a0;
}

.loading-tip {
	padding: 80rpx 0;
	text-align: center;
	font-size: 24rpx;
	color: #626889;
}
</style>