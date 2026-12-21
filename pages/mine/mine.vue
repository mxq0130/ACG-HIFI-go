<template>
	<view class="mine-page">
		<!-- 个人资料 -->
		<view class="profile">
			<view class="profile__avatar">{{ avatarChar }}</view>
			<view class="profile__main">
				<view class="profile__name-row">
					<text class="profile__name ellipsis">{{ nickname }}</text>
					<text class="profile__edit" hover-class="press" @tap="openEdit">修改昵称</text>
				</view>
				<view class="profile__id">本地匿名身份 · {{ shortKey }} · 无需登录</view>
			</view>
		</view>

		<!-- 统计 -->
		<view class="stats-row">
			<view class="stat-card">
				<text class="stat-card__num">{{ myGears }}</text>
				<text class="stat-card__label">我发布装备</text>
			</view>
			<view class="stat-card">
				<text class="stat-card__num">{{ myAlbums }}</text>
				<text class="stat-card__label">我发布唱片</text>
			</view>
			<view class="stat-card">
				<text class="stat-card__num">{{ favCount }}</text>
				<text class="stat-card__label">收藏 / 心愿</text>
			</view>
			<view class="stat-card">
				<text class="stat-card__num">{{ totalLikes }}</text>
				<text class="stat-card__label">获赞总数</text>
			</view>
		</view>

		<!-- v2.0 工具入口 -->
		<view class="tools-row">
			<view class="tool-card" hover-class="press" @tap="goReport">
				<text class="mono tool-card__k">REPORT</text>
				<text class="tool-card__t">听歌报告</text>
				<text class="tool-card__d">{{ reportLine }}</text>
				<text class="tool-card__arrow">查看档案 ↗</text>
			</view>
			<view class="tool-card tool-card--dark" hover-class="press" @tap="goLab">
				<text class="mono tool-card__k">LAB</text>
				<text class="tool-card__t">声学实验室</text>
				<text class="tool-card__d">频响对比 · PEQ · 同频推荐 · 本命测试</text>
				<text class="tool-card__arrow">进入实验室 ↗</text>
			</view>
		</view>

		<!-- 切换 -->
		<view class="seg">
			<view class="seg__item" :class="{ 'seg__item--on': tabIndex === 0 }" @tap="onTab({ currentIndex: 0 })">我的发布</view>
			<view class="seg__item" :class="{ 'seg__item--on': tabIndex === 1 }" @tap="onTab({ currentIndex: 1 })">我的收藏 / 心愿单</view>
		</view>

		<view v-if="loading" class="loading-tip">
			<view class="loading-tip__spinner"></view>
			<text>加载中…</text>
		</view>
		<template v-else>
			<view v-if="tabIndex === 0">
				<view v-if="myList.length">
					<item-card
						v-for="row in myList"
						:key="row.type + row.item._id"
						:item="row.item"
						:type="row.type"
						@tap="goDetail(row.type, row.item._id)"
					/>
				</view>
				<empty-state
					v-else
					icon="📦"
					title="你还没有发布过内容"
					desc="发布一件装备或一张唱片，把柜子填满吧"
					action-text="去发布"
					@action="goPublish"
				/>
			</view>

			<view v-else>
				<view v-if="favList.length">
					<item-card
						v-for="row in favList"
						:key="'fav' + row.type + row.item._id"
						:item="row.item"
						:type="row.type"
						@tap="goDetail(row.type, row.item._id)"
					/>
				</view>
				<empty-state
					v-else
					icon="⭐"
					title="还没有收藏 / 心愿单"
					desc="逛图鉴和唱片墙时点亮星标，喜欢的内容就会出现在这里"
					action-text="去逛装备图鉴"
					@action="goGearTab"
				/>
			</view>
		</template>

		<!-- 昵称编辑弹层 -->
		<uni-popup ref="editPopup" type="bottom" background-color="transparent">
			<view class="edit-sheet">
				<view class="edit-sheet__bar"></view>
				<view class="edit-sheet__title">修改昵称</view>
				<input
					class="edit-sheet__input"
					v-model="nickInput"
					placeholder="1-12 个字，用于评论与发布署名"
					placeholder-class="input-ph"
					maxlength="12"
				/>
				<view class="edit-sheet__error" v-if="nickError">{{ nickError }}</view>
				<view class="edit-sheet__btns">
					<view class="edit-sheet__btn edit-sheet__btn--ghost" hover-class="press" @tap="closeEdit">取消</view>
					<view class="edit-sheet__btn edit-sheet__btn--main" hover-class="press" @tap="saveNick">保存</view>
				</view>
			</view>
		</uni-popup>

		<!-- 全局迷你播放条 + 全屏黑胶播放器 -->
		<mini-player page="mine" tab />
	</view>
</template>

<script setup>
/**
 * 我的柜子（纸感编辑排版风）：本地匿名身份、昵称编辑、数据统计、我的发布 / 我的收藏（心愿单）
 */
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { callApi, toastError } from '@/common/api.js'
import { getOwnerKey, getDisplayName, getNickname, setNickname } from '@/common/store.js'
import { consumeDirty } from '@/common/dirty.js'
import { firstChar } from '@/common/format.js'
import { setActivePage, playerState } from '@/common/player.js'
import { buildReport, formatListenTime } from '@/common/listen-report.js'

const ownerKey = ref('')
const nickname = ref('')
const tabIndex = ref(0)
const myList = ref([])
const favList = ref([])
const loading = ref(true)
const reportLine = computed(() => {
	const r = buildReport(playerState.history, Date.now())
	if (!r.totalPlays) return '还没有收听记录，去唱片墙听一首'
	return `${r.totalPlays} 首 · ${formatListenTime(r.totalSeconds)}`
})

function goReport() {
	uni.navigateTo({ url: '/pages/report/report' })
}

function goLab() {
	uni.navigateTo({ url: '/pages/lab/lab' })
}

const editPopup = ref(null)
const nickInput = ref('')
const nickError = ref('')

let inited = false

const myGears = computed(() => myList.value.filter((r) => r.type === 'gear').length)
const myAlbums = computed(() => myList.value.filter((r) => r.type === 'album').length)
const favCount = computed(() => favList.value.length)
const totalLikes = computed(() => myList.value.reduce((sum, r) => sum + (Number(r.item.likes) || 0), 0))
const avatarChar = computed(() => firstChar(nickname.value || '烧'))
const shortKey = computed(() => (ownerKey.value ? ownerKey.value.slice(0, 10) + '…' : ''))

async function loadData() {
	loading.value = true
	try {
		const [mine, favs] = await Promise.all([
			callApi('myPublish', { ownerKey: ownerKey.value }),
			callApi('myFavorites', { ownerKey: ownerKey.value })
		])
		myList.value = (mine && mine.list) || []
		favList.value = (favs && favs.list) || []
	} catch (e) {
		toastError(e, '加载失败')
	} finally {
		loading.value = false
	}
}

onShow(() => {
	setActivePage('mine')
	ownerKey.value = getOwnerKey()
	nickname.value = getDisplayName()
	if (!inited) {
		inited = true
		loadData()
		return
	}
	if (consumeDirty()) loadData()
})

function onTab(e) {
	const idx = e && e.currentIndex !== undefined ? e.currentIndex : 0
	tabIndex.value = idx
}

function goDetail(type, id) {
	uni.navigateTo({ url: `/pages/detail/detail?type=${type}&id=${id}` })
}

function goPublish() {
	uni.navigateTo({ url: '/pages/publish/publish?type=gear' })
}

function goGearTab() {
	uni.switchTab({ url: '/pages/gear/list' })
}

function openEdit() {
	nickInput.value = getNickname()
	nickError.value = ''
	if (editPopup.value && editPopup.value.open) editPopup.value.open('bottom')
}

function closeEdit() {
	if (editPopup.value && editPopup.value.close) editPopup.value.close()
}

function saveNick() {
	const name = String(nickInput.value || '').trim()
	if (!name) {
		nickError.value = '昵称不能为空'
		return
	}
	if (name.length > 12) {
		nickError.value = '昵称最多 12 个字'
		return
	}
	setNickname(name)
	nickname.value = getDisplayName()
	closeEdit()
	uni.showToast({ title: '昵称已保存', icon: 'success' })
}
</script>

<style scoped>
.mine-page {
	min-height: 100vh;
	background-color: #faf9f5;
	padding: 20rpx 32rpx 340rpx;
	box-sizing: border-box;
	color: #141413;
}

.press {
	opacity: 0.8;
}

/* ===== 个人资料 ===== */
.profile {
	display: flex;
	align-items: center;
	padding: 36rpx 32rpx;
	border-radius: 32rpx;
	background-color: #f5f4ed;
}

.profile__avatar {
	width: 112rpx;
	height: 112rpx;
	border-radius: 50%;
	flex-shrink: 0;
	margin-right: 24rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 46rpx;
	font-weight: 600;
	color: #f5f4ed;
	background-color: #141413;
	border: 4rpx solid #f5f4ed;
}

.profile__main {
	flex: 1;
	min-width: 0;
}

.profile__name-row {
	display: flex;
	align-items: center;
	gap: 14rpx;
}

.profile__name {
	flex: 1;
	min-width: 0;
	font-size: 38rpx;
	font-weight: 600;
	letter-spacing: -1rpx;
	color: #141413;
	line-height: 1.3;
}

.profile__edit {
	flex-shrink: 0;
	font-size: 21rpx;
	font-weight: 600;
	color: #141413;
	padding: 8rpx 20rpx;
	border-radius: 999rpx;
	border: 1rpx solid rgba(20, 20, 19, 0.4);
	background-color: #f5f4ed;
	white-space: nowrap;
}

.profile__id {
	margin-top: 12rpx;
	font-size: 21rpx;
	color: #5e5d59;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

/* ===== 统计 ===== */
.stats-row {
	margin-top: 22rpx;
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: 16rpx;
}

.stat-card {
	display: flex;
	flex-direction: column;
	padding: 28rpx 26rpx;
	border-radius: 24rpx;
	background-color: #f5f4ed;
	border: 1rpx solid #e8e6dc;
}

.stat-card__num {
	font-size: 50rpx;
	font-weight: 600;
	letter-spacing: -1.4rpx;
	color: #141413;
	line-height: 1.1;
	font-variant-numeric: tabular-nums;
}

.stat-card__label {
	margin-top: 10rpx;
	font-size: 22rpx;
	color: #5e5d59;
}

/* ===== v2.0 工具入口 ===== */
.tools-row {
	margin-top: 16rpx;
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: 16rpx;
}

.tool-card {
	display: flex;
	flex-direction: column;
	padding: 24rpx 22rpx;
	border-radius: 24rpx;
	background: #f5f4ed;
	border: 1rpx solid #e8e6dc;
	min-height: 220rpx;
	box-sizing: border-box;
}

.tool-card--dark {
	background: #141413;
	border-color: #141413;
}

.tool-card__k {
	font-size: 17rpx;
	color: #87867f;
}

.tool-card--dark .tool-card__k { color: #b0aea5; }

.tool-card__t {
	margin-top: 10rpx;
	font-size: 32rpx;
	font-weight: 600;
	color: #141413;
	letter-spacing: -0.3rpx;
}

.tool-card--dark .tool-card__t { color: #faf9f5; }

.tool-card__d {
	margin-top: 8rpx;
	font-size: 21rpx;
	line-height: 1.55;
	color: #5e5d59;
	flex: 1;
}

.tool-card--dark .tool-card__d { color: #c2c0b6; }

.tool-card__arrow {
	margin-top: 14rpx;
	font-size: 21rpx;
	font-weight: 500;
	color: #141413;
}

.tool-card--dark .tool-card__arrow { color: #faf9f5; }

/* ===== 切换 ===== */
.seg {
	display: flex;
	padding: 8rpx;
	border-radius: 999rpx;
	background-color: #e8e6dc;
	margin: 28rpx 0 24rpx;
}

.seg__item {
	flex: 1;
	height: 70rpx;
	border-radius: 999rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 24rpx;
	font-weight: 600;
	color: #5e5d59;
	white-space: nowrap;
}

.seg__item--on {
	background-color: #141413;
	color: #f5f4ed;
}

.loading-tip {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 18rpx;
	padding: 120rpx 0;
	font-size: 24rpx;
	color: #5e5d59;
}

.loading-tip__spinner {
	width: 44rpx;
	height: 44rpx;
	border-radius: 50%;
	border: 4rpx solid #dedcd1;
	border-top-color: #141413;
	animation: spin 0.8s linear infinite;
}

@keyframes spin {
	to { transform: rotate(360deg); }
}

/* ===== 昵称编辑弹层 ===== */
.edit-sheet {
	background-color: #faf9f5;
	border-radius: 32rpx 32rpx 0 0;
	padding: 20rpx 36rpx calc(36rpx + env(safe-area-inset-bottom));
	border-top: 1rpx solid #e8e6dc;
}

.edit-sheet__bar {
	width: 72rpx;
	height: 8rpx;
	border-radius: 999rpx;
	background-color: #c2c0b6;
	margin: 0 auto 24rpx;
}

.edit-sheet__title {
	font-size: 32rpx;
	font-weight: 600;
	letter-spacing: -0.6rpx;
	color: #141413;
	margin-bottom: 24rpx;
}

.edit-sheet__input {
	height: 88rpx;
	padding: 0 26rpx;
	border-radius: 18rpx;
	background-color: #f5f4ed;
	border: 1rpx solid #dedcd1;
	font-size: 27rpx;
	color: #141413;
	box-sizing: border-box;
}

.input-ph {
	color: rgba(20, 20, 19, 0.35);
}

.edit-sheet__error {
	margin-top: 12rpx;
	font-size: 22rpx;
	color: #b42318;
}

.edit-sheet__btns {
	margin-top: 28rpx;
	display: flex;
	gap: 16rpx;
}

.edit-sheet__btn {
	flex: 1;
	height: 88rpx;
	border-radius: 16rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 27rpx;
	font-weight: 600;
	box-sizing: border-box;
}

.edit-sheet__btn--ghost {
	border: 1rpx solid rgba(20, 20, 19, 0.4);
	color: #141413;
	background-color: transparent;
}

.edit-sheet__btn--main {
	background-color: #141413;
	color: #f5f4ed;
}
</style>