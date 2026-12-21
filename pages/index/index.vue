<template>
	<view class="page page--tab home">
		<!-- Hero -->
		<view class="hero">
			<view class="hero__orb hero__orb--a"></view>
			<view class="hero__orb hero__orb--b"></view>
			<view class="hero__tag">HIFI × ACG COLLECTION</view>
			<view class="hero__brand">ACG·HIFI<text class="hero__go">GO</text></view>
			<view class="hero__slogan">烧友的装备图鉴 × 二次元唱片墙</view>
			<view class="hero__stats">
				<view class="hero__stat">
					<text class="hero__stat-num">{{ overview.gears }}</text>
					<text class="hero__stat-label">件装备</text>
				</view>
				<view class="hero__stat-divider"></view>
				<view class="hero__stat">
					<text class="hero__stat-num">{{ overview.albums }}</text>
					<text class="hero__stat-label">张唱片</text>
				</view>
				<view class="hero__stat-divider"></view>
				<view class="hero__stat">
					<text class="hero__stat-num">{{ overview.likes }}</text>
					<text class="hero__stat-label">次点赞</text>
				</view>
			</view>
		</view>

		<!-- 搜索入口 -->
		<view class="fake-search" hover-class="fake-search--hover" @tap="goSearch">
			<text class="fake-search__icon">🔍</text>
			<text class="fake-search__placeholder">搜装备 / 唱片 / 品牌 / 出处 / 标签</text>
			<text class="fake-search__go">搜索</text>
		</view>

		<!-- 双模块入口 -->
		<view class="entries">
			<view class="entry entry--gear" hover-class="entry--hover" @tap="goTab('/pages/gear/list')">
				<view class="entry__icon">🎧</view>
				<view class="entry__title">装备图鉴</view>
				<view class="entry__desc">头戴 · 入耳 · 前端 · 音箱</view>
				<view class="entry__arrow">去看看 →</view>
			</view>
			<view class="entry entry--album" hover-class="entry--hover" @tap="goTab('/pages/album/list')">
				<view class="entry__icon">💿</view>
				<view class="entry__title">唱片墙</view>
				<view class="entry__desc">OST · OP/ED · 角色歌</view>
				<view class="entry__arrow">去逛逛 →</view>
			</view>
		</view>

		<!-- 热门装备 -->
		<view class="section-head">
			<text class="section-head__title">🔥 热门装备</text>
			<text class="section-head__more" @tap="goTab('/pages/gear/list')">全部装备 →</text>
		</view>
		<view v-if="hotGears.length">
			<item-card v-for="it in hotGears" :key="it._id" :item="it" type="gear" @tap="goDetail('gear', it._id)" />
		</view>
		<empty-state
			v-else-if="!loading"
			icon="🎧"
			title="装备图鉴还没上货"
			desc="发布第一件装备，或在云函数里执行一次 seed 初始化种子数据"
			action-text="去发布装备"
			@action="goPublish('gear')"
		/>
		<view v-else class="loading-tip">加载中…</view>

		<!-- 热门唱片 -->
		<view class="section-head">
			<text class="section-head__title">🎵 人气唱片</text>
			<text class="section-head__more" @tap="goTab('/pages/album/list')">全部唱片 →</text>
		</view>
		<view v-if="hotAlbums.length">
			<item-card v-for="it in hotAlbums" :key="it._id" :item="it" type="album" @tap="goDetail('album', it._id)" />
		</view>
		<empty-state
			v-else-if="!loading"
			icon="💿"
			title="唱片墙还空着"
			desc="把喜欢的 ACG 专辑、OST 收进来吧"
			action-text="去发布唱片"
			@action="goPublish('album')"
		/>
		<view v-else class="loading-tip">加载中…</view>

		<view class="home__footer">
			<text>ACG·HIFI·GO · 课程设计作品 · 数据来自公开评测资料与 Bangumi</text>
		</view>
	</view>
</template>

<script setup>
/**
 * 首页：Hero 概览 + 搜索入口 + 双模块入口 + 热门榜单
 */
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { callApi } from '@/common/api.js'

const overview = ref({ gears: 0, albums: 0, likes: 0 })
const hotGears = ref([])
const hotAlbums = ref([])
const loading = ref(true)

async function loadData() {
	try {
		const [ov, gg, aa] = await Promise.all([
			callApi('overview'),
			callApi('list', { type: 'gear', sort: 'hot', page: 1, pageSize: 4 }),
			callApi('list', { type: 'album', sort: 'hot', page: 1, pageSize: 4 })
		])
		overview.value = ov || { gears: 0, albums: 0, likes: 0 }
		hotGears.value = (gg && gg.list) || []
		hotAlbums.value = (aa && aa.list) || []
	} catch (e) {
		console.warn('[home] load failed:', e)
	} finally {
		loading.value = false
	}
}

onShow(() => {
	loadData()
})

function goSearch() {
	uni.navigateTo({ url: '/pages/search/search' })
}

function goTab(url) {
	uni.switchTab({ url })
}

function goDetail(type, id) {
	uni.navigateTo({ url: `/pages/detail/detail?type=${type}&id=${id}` })
}

function goPublish(type) {
	uni.navigateTo({ url: `/pages/publish/publish?type=${type}` })
}
</script>

<style scoped>
.home {
	padding-top: 20rpx;
}

/* Hero */
.hero {
	position: relative;
	padding: 44rpx 36rpx 36rpx;
	border-radius: 36rpx;
	background: linear-gradient(140deg, #2a1e66 0%, #3a1d5c 45%, #1a1440 100%);
	border: 1rpx solid rgba(155, 124, 255, 0.35);
	overflow: hidden;
}

.hero__orb {
	position: absolute;
	border-radius: 50%;
	filter: blur(10rpx);
	opacity: 0.55;
}

.hero__orb--a {
	width: 320rpx;
	height: 320rpx;
	right: -90rpx;
	top: -120rpx;
	background: radial-gradient(circle, rgba(255, 92, 138, 0.75), rgba(255, 92, 138, 0) 70%);
}

.hero__orb--b {
	width: 260rpx;
	height: 260rpx;
	right: 120rpx;
	bottom: -150rpx;
	background: radial-gradient(circle, rgba(255, 200, 87, 0.5), rgba(255, 200, 87, 0) 70%);
}

.hero__tag {
	display: inline-block;
	padding: 6rpx 18rpx;
	border-radius: 999rpx;
	font-size: 20rpx;
	letter-spacing: 2rpx;
	color: #d9ccff;
	background-color: rgba(255, 255, 255, 0.1);
	border: 1rpx solid rgba(255, 255, 255, 0.14);
}

.hero__brand {
	position: relative;
	margin-top: 22rpx;
	font-size: 68rpx;
	font-weight: 800;
	letter-spacing: 2rpx;
	color: #ffffff;
	line-height: 1.1;
}

.hero__go {
	margin-left: 8rpx;
	color: #ffc857;
}

.hero__slogan {
	margin-top: 12rpx;
	font-size: 26rpx;
	color: rgba(230, 226, 255, 0.78);
}

.hero__stats {
	position: relative;
	margin-top: 34rpx;
	display: flex;
	align-items: center;
	background-color: rgba(13, 15, 28, 0.36);
	border-radius: 24rpx;
	padding: 20rpx 0;
	border: 1rpx solid rgba(255, 255, 255, 0.08);
}

.hero__stat {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
}

.hero__stat-num {
	font-size: 40rpx;
	font-weight: 800;
	color: #ffffff;
	line-height: 1.2;
}

.hero__stat-label {
	margin-top: 4rpx;
	font-size: 21rpx;
	color: rgba(230, 226, 255, 0.68);
}

.hero__stat-divider {
	width: 1rpx;
	height: 52rpx;
	background-color: rgba(255, 255, 255, 0.12);
}

/* 搜索入口 */
.fake-search {
	margin-top: 28rpx;
	display: flex;
	align-items: center;
	height: 92rpx;
	padding: 0 12rpx 0 28rpx;
	background-color: #171a2e;
	border-radius: 24rpx;
	border: 1rpx solid rgba(255, 255, 255, 0.08);
}

.fake-search--hover {
	background-color: #1d2140;
}

.fake-search__icon {
	font-size: 28rpx;
	margin-right: 14rpx;
}

.fake-search__placeholder {
	flex: 1;
	font-size: 26rpx;
	color: #7d82a0;
}

.fake-search__go {
	padding: 12rpx 26rpx;
	border-radius: 18rpx;
	font-size: 24rpx;
	font-weight: 600;
	color: #ffffff;
	background: linear-gradient(120deg, #7c5cff, #ff5c8a);
}

/* 双入口 */
.entries {
	margin-top: 28rpx;
	display: flex;
	gap: 20rpx;
}

.entry {
	flex: 1;
	padding: 28rpx 26rpx 24rpx;
	border-radius: 28rpx;
	position: relative;
	overflow: hidden;
	border: 1rpx solid rgba(255, 255, 255, 0.07);
}

.entry--gear {
	background: linear-gradient(150deg, #1b2a55 0%, #151a35 70%);
}

.entry--album {
	background: linear-gradient(150deg, #3a1b46 0%, #1d1733 70%);
}

.entry--hover {
	transform: scale(0.985);
	opacity: 0.92;
}

.entry__icon {
	font-size: 48rpx;
	line-height: 1;
}

.entry__title {
	margin-top: 18rpx;
	font-size: 32rpx;
	font-weight: 700;
	color: #ffffff;
}

.entry__desc {
	margin-top: 6rpx;
	font-size: 21rpx;
	color: #9aa0bb;
}

.entry__arrow {
	margin-top: 22rpx;
	font-size: 23rpx;
	color: #c9b8ff;
}

.loading-tip {
	padding: 60rpx 0;
	text-align: center;
	font-size: 24rpx;
	color: #626889;
}

.home__footer {
	margin-top: 48rpx;
	padding-bottom: 20rpx;
	text-align: center;
	font-size: 20rpx;
	color: #4b5070;
}
</style>