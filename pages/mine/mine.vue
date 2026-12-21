<template>
	<view class="page page--tab mine-page">
		<!-- 个人资料 -->
		<view class="profile card">
			<view class="profile__avatar">{{ avatarChar }}</view>
			<view class="profile__main">
				<view class="profile__name-row">
					<text class="profile__name">{{ nickname }}</text>
					<text class="profile__edit" @tap="openEdit">✏️ 修改昵称</text>
				</view>
				<view class="profile__id">本地匿名身份 · {{ shortKey }} · 无需登录</view>
			</view>
		</view>

		<!-- 统计 -->
		<view class="stats-row">
			<view class="stat-card card">
				<text class="stat-card__num">{{ myGears }}</text>
				<text class="stat-card__label">我发布装备</text>
			</view>
			<view class="stat-card card">
				<text class="stat-card__num">{{ myAlbums }}</text>
				<text class="stat-card__label">我发布唱片</text>
			</view>
			<view class="stat-card card">
				<text class="stat-card__num">{{ favCount }}</text>
				<text class="stat-card__label">收藏 / 心愿</text>
			</view>
			<view class="stat-card card">
				<text class="stat-card__num stat-card__num--gold">{{ totalLikes }}</text>
				<text class="stat-card__label">获赞总数</text>
			</view>
		</view>

		<!-- 切换 -->
		<view class="seg-wrap">
			<uni-segmented-control
				:current="tabIndex"
				:values="['我的发布', '我的收藏 / 心愿单']"
				style-type="button"
				active-color="#7c5cff"
				in-active-color="#1d2140"
				@clickItem="onTab"
			/>
		</view>

		<view v-if="loading" class="loading-tip">加载中…</view>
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
					desc="逛图鉴和唱片墙时点亮 ⭐，喜欢的内容就会出现在这里"
					action-text="去逛装备图鉴"
					@action="goGearTab"
				/>
			</view>
		</template>

		<!-- 昵称编辑弹层 -->
		<uni-popup ref="editPopup" type="bottom" background-color="#171a2e">
			<view class="edit-sheet">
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
					<view class="btn btn--ghost edit-sheet__btn" hover-class="btn-hover" @tap="closeEdit">取消</view>
					<view class="btn btn--primary edit-sheet__btn" hover-class="btn-hover" @tap="saveNick">保存</view>
				</view>
			</view>
		</uni-popup>
	</view>
</template>

<script setup>
/**
 * 我的柜子：本地匿名身份、昵称编辑、数据统计、我的发布 / 我的收藏（心愿单）
 */
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { callApi, toastError } from '@/common/api.js'
import { getOwnerKey, getDisplayName, getNickname, setNickname } from '@/common/store.js'
import { consumeDirty } from '@/common/dirty.js'
import { firstChar } from '@/common/format.js'

const ownerKey = ref('')
const nickname = ref('')
const tabIndex = ref(0)
const myList = ref([])
const favList = ref([])
const loading = ref(true)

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
	if (editPopup.value && editPopup.value.open) editPopup.value.open()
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
	padding-top: 20rpx;
}

.profile {
	display: flex;
	align-items: center;
	padding: 32rpx 28rpx;
	background: linear-gradient(140deg, #2a1e66 0%, #231a4d 55%, #171a2e 100%);
	border-color: rgba(155, 124, 255, 0.3);
}

.profile__avatar {
	width: 108rpx;
	height: 108rpx;
	border-radius: 50%;
	flex-shrink: 0;
	margin-right: 24rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 46rpx;
	font-weight: 800;
	color: #ffffff;
	background: linear-gradient(135deg, #7c5cff, #ff5c8a);
	box-shadow: 0 10rpx 24rpx rgba(124, 92, 255, 0.4);
}

.profile__main {
	flex: 1;
	min-width: 0;
}

.profile__name-row {
	display: flex;
	align-items: center;
	gap: 16rpx;
}

.profile__name {
	font-size: 36rpx;
	font-weight: 800;
	color: #ffffff;
}

.profile__edit {
	font-size: 22rpx;
	color: #c9b8ff;
	padding: 6rpx 16rpx;
	border-radius: 999rpx;
	background-color: rgba(255, 255, 255, 0.08);
	border: 1rpx solid rgba(255, 255, 255, 0.12);
}

.profile__id {
	margin-top: 10rpx;
	font-size: 21rpx;
	color: rgba(230, 226, 255, 0.6);
}

.stats-row {
	margin-top: 24rpx;
	display: flex;
	flex-wrap: wrap;
	gap: 16rpx;
}

.stat-card {
	width: calc(50% - 8rpx);
	padding: 24rpx 24rpx 20rpx;
	display: flex;
	flex-direction: column;
}

.stat-card__num {
	font-size: 44rpx;
	font-weight: 800;
	color: #f2f3ff;
	line-height: 1.1;
}

.stat-card__num--gold {
	color: #ffc857;
}

.stat-card__label {
	margin-top: 8rpx;
	font-size: 22rpx;
	color: #7d82a0;
}

.seg-wrap {
	margin-top: 28rpx;
	margin-bottom: 24rpx;
	padding: 0 4rpx;
}

.loading-tip {
	padding: 80rpx 0;
	text-align: center;
	font-size: 24rpx;
	color: #626889;
}

/* 昵称编辑弹层 */
.edit-sheet {
	padding: 32rpx 32rpx calc(32rpx + env(safe-area-inset-bottom));
	border-top-left-radius: 32rpx;
	border-top-right-radius: 32rpx;
}

.edit-sheet__title {
	font-size: 30rpx;
	font-weight: 700;
	color: #f2f3ff;
	margin-bottom: 24rpx;
}

.edit-sheet__input {
	height: 88rpx;
	padding: 0 24rpx;
	border-radius: 20rpx;
	background-color: #0f1224;
	border: 1rpx solid rgba(255, 255, 255, 0.08);
	font-size: 28rpx;
	color: #f2f3ff;
}

.input-ph {
	color: #626889;
}

.edit-sheet__error {
	margin-top: 12rpx;
	font-size: 22rpx;
	color: #ff7a88;
}

.edit-sheet__btns {
	margin-top: 28rpx;
	display: flex;
	gap: 20rpx;
}

.edit-sheet__btn {
	flex: 1;
	height: 84rpx;
	font-size: 28rpx;
}
</style>