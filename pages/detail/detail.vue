<template>
	<view class="page detail-page">
		<view v-if="loading" class="loading-tip">加载中…</view>

		<empty-state
			v-else-if="!item"
			icon="👻"
			title="内容不存在或已被删除"
			desc="它可能已经被发布者删除了"
			action-text="返回上一页"
			@action="goBack"
		/>

		<template v-else>
			<!-- 头图 -->
			<view class="hero" :class="'tone-' + tone">
				<image v-if="item.cover" class="hero__img" :src="item.cover" mode="aspectFill" />
				<view v-else class="hero__fallback">
					<text class="hero__fallback-icon">{{ isGear ? '🎧' : '💿' }}</text>
					<text class="hero__fallback-text">{{ isGear ? item.brand : item.artist }}</text>
				</view>
				<view class="hero__mask"></view>
				<view class="hero__badge">{{ item.category }}</view>
				<view class="hero__info">
					<view class="hero__title">{{ isGear ? item.name : item.title }}</view>
					<view class="hero__sub">{{ isGear ? `${item.brand} · ${item.owner === 'official' ? '官方图鉴' : '烧友分享'}` : `${item.artist} · ${item.source} · ${item.year}` }}</view>
				</view>
			</view>

			<!-- 评分与热度 -->
			<view class="card panel score-panel">
				<view class="score-panel__left">
					<text class="score-panel__num">{{ scoreText }}</text>
					<view class="score-panel__stars">
						<rate-stars :value="stars" :size="30" />
					</view>
					<text class="score-panel__label">{{ isGear ? '综合听感评分' : '唱片评分' }}</text>
				</view>
				<view class="score-panel__stats">
					<view class="stat">
						<text class="stat__num">{{ item.likes || 0 }}</text>
						<text class="stat__label">点赞</text>
					</view>
					<view class="stat">
						<text class="stat__num">{{ item.favorites || 0 }}</text>
						<text class="stat__label">{{ isGear ? '心愿单' : '收藏' }}</text>
					</view>
					<view class="stat">
						<text class="stat__num">{{ item.commentCount || 0 }}</text>
						<text class="stat__label">评论</text>
					</view>
				</view>
			</view>

			<!-- 标签 -->
			<view class="tags-row" v-if="tags.length">
				<text class="chip chip--sm" v-for="t in tags" :key="t">#{{ t }}</text>
			</view>

			<!-- 装备：参数 + 五维雷达图 -->
			<template v-if="isGear">
				<view class="card panel">
					<view class="panel__title">⚙️ 参考参数</view>
					<view class="spec-grid">
						<view class="spec">
							<text class="spec__label">参考价格</text>
							<text class="spec__value spec__value--price">{{ formatPrice(item.price) }}</text>
						</view>
						<view class="spec">
							<text class="spec__label">阻抗</text>
							<text class="spec__value">{{ item.impedance ? item.impedance + ' Ω' : '—' }}</text>
						</view>
						<view class="spec">
							<text class="spec__label">灵敏度</text>
							<text class="spec__value">{{ item.sensitivity ? item.sensitivity + ' dB' : '—' }}</text>
						</view>
						<view class="spec">
							<text class="spec__label">分类</text>
							<text class="spec__value">{{ item.category }}</text>
						</view>
					</view>
				</view>

				<view class="card panel">
					<view class="panel__title">📡 五维听感</view>
					<gear-radar :scores="item.scores || {}" :size-rpx="560" />
					<view class="dim-list">
						<view class="dim" v-for="d in SCORE_DIMS" :key="d.key">
							<text class="dim__label">{{ d.label }}</text>
							<view class="dim__track">
								<view class="dim__bar" :style="{ width: dimPercent(d.key) }"></view>
							</view>
							<text class="dim__val">{{ dimValue(d.key) }}</text>
						</view>
					</view>
				</view>
			</template>

			<!-- 唱片：信息 -->
			<template v-else>
				<view class="card panel">
					<view class="panel__title">💿 唱片信息</view>
					<view class="info-row">
						<text class="info-row__label">艺术家 / 社团</text>
						<text class="info-row__value">{{ item.artist }}</text>
					</view>
					<view class="info-row">
						<text class="info-row__label">出处</text>
						<text class="info-row__value">{{ item.source }}</text>
					</view>
					<view class="info-row">
						<text class="info-row__label">发行年份</text>
						<text class="info-row__value">{{ item.year }} 年</text>
					</view>
					<view class="info-row">
						<text class="info-row__label">分类</text>
						<text class="info-row__value">{{ item.category }}</text>
					</view>
				</view>
			</template>

			<!-- 点评 -->
			<view class="card panel">
				<view class="panel__title">{{ isGear ? '🎙 听感点评' : '📝 乐评短评' }}</view>
				<text class="review-text">{{ item.review }}</text>
				<view class="review-meta">—— {{ item.ownerName || '匿名烧友' }} · {{ dateText(item.createdAt) }}</view>
			</view>

			<!-- 互动操作 -->
			<view class="actions">
				<view class="action-btn" :class="{ 'action-btn--liked': liked }" hover-class="btn-hover" @tap="toggleLike">
					<text class="action-btn__icon">{{ liked ? '❤️' : '🤍' }}</text>
					<text>点赞 {{ item.likes || 0 }}</text>
				</view>
				<view class="action-btn" :class="{ 'action-btn--faved': favorited }" hover-class="btn-hover" @tap="toggleFavorite">
					<text class="action-btn__icon">{{ favorited ? '⭐' : '☆' }}</text>
					<text>{{ isGear ? '心愿单' : '收藏' }} {{ item.favorites || 0 }}</text>
				</view>
			</view>

			<view class="mine-actions" v-if="isOwner">
				<view class="btn btn--ghost mine-actions__btn" hover-class="btn-hover" @tap="goEdit">✏️ 编辑</view>
				<view class="btn btn--danger mine-actions__btn" hover-class="btn-hover" @tap="onRemove">🗑 删除</view>
			</view>

			<!-- 评论区 -->
			<view class="card panel comments">
				<view class="panel__title">💬 评论 <text class="panel__count">{{ comments.length }}</text></view>

				<view v-if="comments.length" class="comment-list">
					<view class="comment" v-for="c in comments" :key="c._id">
						<view class="comment__avatar">{{ firstChar(c.nickname) }}</view>
						<view class="comment__main">
							<view class="comment__head">
								<text class="comment__nick">{{ c.nickname }}</text>
								<text class="comment__time">{{ timeAgo(c.createdAt) }}</text>
							</view>
							<text class="comment__content">{{ c.content }}</text>
							<text v-if="c.ownerKey === ownerKey" class="comment__del" @tap="removeComment(c)">删除</text>
						</view>
					</view>
				</view>
				<empty-state v-else icon="💬" title="还没有评论" desc="来抢个沙发，说说你的听感吧" />

				<view class="comment-input">
					<input
						class="comment-input__field"
						v-model="commentText"
						placeholder="写下你的听感 / 评价…"
						placeholder-class="input-ph"
						maxlength="200"
						confirm-type="send"
						@confirm="submitComment"
					/>
					<view class="comment-input__btn" :class="{ 'comment-input__btn--disabled': sending }" hover-class="btn-hover" @tap="submitComment">
						{{ sending ? '发送中' : '发送' }}
					</view>
				</view>
				<view class="comment-input__tip">以「{{ displayName }}」的身份发表 · 昵称可在「我的柜子」修改</view>
			</view>
		</template>
	</view>
</template>

<script setup>
/**
 * 详情页（装备 / 唱片共用）
 * 功能：详情展示、五维雷达图、点赞、收藏/心愿单、评论增删、本人编辑/删除
 */
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { callApi, toastError, toastSuccess } from '@/common/api.js'
import { getOwnerKey, getDisplayName } from '@/common/store.js'
import { SCORE_DIMS } from '@/common/constants.js'
import { formatPrice, dateText, timeAgo, firstChar, colorIndex } from '@/common/format.js'
import { markDirty } from '@/common/dirty.js'

const type = ref('gear')
const id = ref('')
const item = ref(null)
const comments = ref([])
const loading = ref(true)
const favorited = ref(false)
const liked = ref(false)
const commentText = ref('')
const sending = ref(false)
const ownerKey = ref('')
const displayName = computed(() => getDisplayName())

const isGear = computed(() => type.value === 'gear')
const isOwner = computed(() => {
	if (!item.value || item.value.owner === 'official') return false
	return !!ownerKey.value && item.value.owner === ownerKey.value
})
const tags = computed(() => (item.value && Array.isArray(item.value.tags) ? item.value.tags : []))
const stars = computed(() => {
	if (!item.value) return 0
	const raw = isGear.value ? Number(item.value.overall) : Number(item.value.rating)
	return (isFinite(raw) ? raw : 0) / 2
})
const scoreText = computed(() => {
	if (!item.value) return '—'
	const raw = isGear.value ? item.value.overall : item.value.rating
	return raw === undefined || raw === null ? '—' : Number(raw).toFixed(1)
})
const tone = computed(() => {
	if (!item.value) return 0
	return colorIndex(`${type.value}${isGear.value ? item.value.brand : item.value.artist}`)
})

function dimValue(key) {
	const v = Number(item.value && item.value.scores && item.value.scores[key])
	return isFinite(v) ? v.toFixed(1) : '—'
}

function dimPercent(key) {
	const v = Number(item.value && item.value.scores && item.value.scores[key])
	const safe = isFinite(v) ? Math.max(0, Math.min(10, v)) : 0
	return safe * 10 + '%'
}

function likedStorageKey() {
	return `acghifi_liked_${type.value}_${id.value}`
}

onLoad(async (query) => {
	type.value = query && query.type === 'album' ? 'album' : 'gear'
	id.value = (query && query.id) || ''
	ownerKey.value = getOwnerKey()
	uni.setNavigationBarTitle({ title: isGear.value ? '装备详情' : '唱片详情' })
	try {
		liked.value = !!uni.getStorageSync(likedStorageKey())
	} catch (e) {
		liked.value = false
	}
	await loadAll()
})

async function loadAll() {
	loading.value = true
	try {
		const [detail, cm, fav] = await Promise.all([
			callApi('detail', { type: type.value, id: id.value }),
			callApi('commentList', { targetId: id.value }),
			callApi('favState', { targetId: id.value, ownerKey: ownerKey.value })
		])
		item.value = detail
		comments.value = (cm && cm.list) || []
		favorited.value = !!(fav && fav.favorited)
	} catch (e) {
		toastError(e, '加载详情失败')
		item.value = null
	} finally {
		loading.value = false
	}
}

async function toggleLike() {
	if (!item.value) return
	const delta = liked.value ? -1 : 1
	try {
		const res = await callApi('like', { type: type.value, id: id.value, delta })
		item.value.likes = res.likes
		liked.value = delta === 1
		try {
			if (liked.value) uni.setStorageSync(likedStorageKey(), 1)
			else uni.removeStorageSync(likedStorageKey())
		} catch (e) {}
		markDirty()
	} catch (e) {
		toastError(e, '点赞失败')
	}
}

async function toggleFavorite() {
	if (!item.value) return
	try {
		const res = await callApi('toggleFavorite', { targetType: type.value, targetId: id.value, ownerKey: ownerKey.value })
		favorited.value = !!res.favorited
		const cur = Number(item.value.favorites) || 0
		item.value.favorites = Math.max(0, cur + (favorited.value ? 1 : -1))
		markDirty()
		uni.showToast({
			title: favorited.value ? (isGear.value ? '已加入心愿单' : '已收藏') : (isGear.value ? '已移出心愿单' : '已取消收藏'),
			icon: 'none'
		})
	} catch (e) {
		toastError(e, '操作失败')
	}
}

function goEdit() {
	uni.navigateTo({ url: `/pages/publish/publish?type=${type.value}&id=${id.value}` })
}

function onRemove() {
	uni.showModal({
		title: '确认删除',
		content: '删除后不可恢复，关联的评论与收藏也会一并清理',
		confirmColor: '#ff5c6c',
		success: (res) => {
			if (res.confirm) doRemove()
		}
	})
}

async function doRemove() {
	uni.showLoading({ title: '删除中…', mask: true })
	try {
		await callApi('remove', { type: type.value, id: id.value, ownerKey: ownerKey.value })
		markDirty()
		uni.hideLoading()
		toastSuccess('已删除')
		setTimeout(() => {
			goBack()
		}, 500)
	} catch (e) {
		uni.hideLoading()
		toastError(e, '删除失败')
	}
}

async function submitComment() {
	if (sending.value) return
	const content = commentText.value.trim()
	if (!content) {
		uni.showToast({ title: '评论内容不能为空', icon: 'none' })
		return
	}
	if (content.length > 200) {
		uni.showToast({ title: '评论最多 200 字', icon: 'none' })
		return
	}
	sending.value = true
	try {
		const created = await callApi('commentAdd', {
			targetId: id.value,
			targetType: type.value,
			ownerKey: ownerKey.value,
			nickname: getDisplayName(),
			content
		})
		comments.value.unshift(created)
		item.value.commentCount = (Number(item.value.commentCount) || 0) + 1
		commentText.value = ''
		markDirty()
		toastSuccess('评论成功')
	} catch (e) {
		toastError(e, '评论失败')
	} finally {
		sending.value = false
	}
}

function removeComment(c) {
	uni.showModal({
		title: '删除评论',
		content: '确定删除这条评论吗？',
		confirmColor: '#ff5c6c',
		success: async (res) => {
			if (!res.confirm) return
			try {
				await callApi('commentRemove', { id: c._id, ownerKey: ownerKey.value })
				comments.value = comments.value.filter((x) => x._id !== c._id)
				item.value.commentCount = Math.max(0, (Number(item.value.commentCount) || 0) - 1)
				markDirty()
				uni.showToast({ title: '已删除', icon: 'none' })
			} catch (e) {
				toastError(e, '删除评论失败')
			}
		}
	})
}

function goBack() {
	const pages = getCurrentPages()
	if (pages && pages.length > 1) uni.navigateBack()
	else uni.switchTab({ url: '/pages/index/index' })
}
</script>

<style scoped>
.detail-page {
	padding-bottom: 80rpx;
}

.loading-tip {
	padding: 120rpx 0;
	text-align: center;
	font-size: 24rpx;
	color: #626889;
}

/* 头图 */
.hero {
	position: relative;
	height: 440rpx;
	border-radius: 32rpx;
	overflow: hidden;
	margin-bottom: 24rpx;
}

.hero__img {
	width: 100%;
	height: 100%;
}

.tone-0 { background: linear-gradient(135deg, #4338ca, #7c3aed); }
.tone-1 { background: linear-gradient(135deg, #0e7490, #2563eb); }
.tone-2 { background: linear-gradient(135deg, #be185d, #f97316); }
.tone-3 { background: linear-gradient(135deg, #4d7c0f, #0d9488); }
.tone-4 { background: linear-gradient(135deg, #7c2d12, #b91c1c); }
.tone-5 { background: linear-gradient(135deg, #334155, #0f766e); }

.hero__fallback {
	width: 100%;
	height: 100%;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
}

.hero__fallback-icon {
	font-size: 120rpx;
	line-height: 1;
}

.hero__fallback-text {
	margin-top: 16rpx;
	font-size: 34rpx;
	font-weight: 800;
	letter-spacing: 2rpx;
	color: rgba(255, 255, 255, 0.9);
}

.hero__mask {
	position: absolute;
	left: 0;
	right: 0;
	bottom: 0;
	height: 260rpx;
	background: linear-gradient(180deg, rgba(13, 15, 28, 0) 0%, rgba(13, 15, 28, 0.92) 100%);
}

.hero__badge {
	position: absolute;
	left: 28rpx;
	top: 28rpx;
	padding: 8rpx 20rpx;
	border-radius: 999rpx;
	font-size: 22rpx;
	color: #ffffff;
	background-color: rgba(13, 15, 28, 0.62);
	border: 1rpx solid rgba(255, 255, 255, 0.18);
}

.hero__info {
	position: absolute;
	left: 28rpx;
	right: 28rpx;
	bottom: 26rpx;
}

.hero__title {
	font-size: 44rpx;
	font-weight: 800;
	color: #ffffff;
	line-height: 1.25;
}

.hero__sub {
	margin-top: 8rpx;
	font-size: 25rpx;
	color: rgba(230, 226, 255, 0.8);
}

/* 面板 */
.panel {
	padding: 28rpx;
	margin-bottom: 24rpx;
}

.panel__title {
	font-size: 29rpx;
	font-weight: 700;
	color: #f2f3ff;
	margin-bottom: 20rpx;
}

.panel__count {
	margin-left: 6rpx;
	color: #9b7cff;
	font-size: 25rpx;
}

/* 评分面板 */
.score-panel {
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.score-panel__left {
	display: flex;
	flex-direction: column;
	align-items: flex-start;
}

.score-panel__num {
	font-size: 72rpx;
	font-weight: 800;
	line-height: 1;
	color: #ffc857;
}

.score-panel__stars {
	margin-top: 10rpx;
}

.score-panel__label {
	margin-top: 10rpx;
	font-size: 22rpx;
	color: #7d82a0;
}

.score-panel__stats {
	display: flex;
	gap: 36rpx;
}

.stat {
	display: flex;
	flex-direction: column;
	align-items: center;
}

.stat__num {
	font-size: 34rpx;
	font-weight: 700;
	color: #f2f3ff;
	line-height: 1.2;
}

.stat__label {
	margin-top: 6rpx;
	font-size: 21rpx;
	color: #7d82a0;
}

.tags-row {
	display: flex;
	flex-wrap: wrap;
	gap: 12rpx;
	margin: 0 4rpx 24rpx;
}

/* 参数 */
.spec-grid {
	display: flex;
	flex-wrap: wrap;
}

.spec {
	width: 50%;
	padding: 12rpx 0;
	display: flex;
	flex-direction: column;
}

.spec__label {
	font-size: 22rpx;
	color: #7d82a0;
}

.spec__value {
	margin-top: 6rpx;
	font-size: 30rpx;
	font-weight: 700;
	color: #f2f3ff;
}

.spec__value--price {
	color: #ffc857;
}

/* 维度条 */
.dim-list {
	margin-top: 8rpx;
}

.dim {
	display: flex;
	align-items: center;
	margin-top: 16rpx;
}

.dim__label {
	width: 84rpx;
	font-size: 24rpx;
	color: #9aa0bb;
}

.dim__track {
	flex: 1;
	height: 14rpx;
	border-radius: 999rpx;
	background-color: #262a4a;
	overflow: hidden;
}

.dim__bar {
	height: 100%;
	border-radius: 999rpx;
	background: linear-gradient(90deg, #7c5cff, #ff5c8a);
}

.dim__val {
	width: 70rpx;
	text-align: right;
	font-size: 24rpx;
	font-weight: 700;
	color: #ffc857;
}

/* 唱片信息行 */
.info-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 18rpx 0;
	border-bottom: 1rpx solid rgba(255, 255, 255, 0.06);
}

.info-row:last-child {
	border-bottom: none;
	padding-bottom: 0;
}

.info-row__label {
	font-size: 24rpx;
	color: #7d82a0;
}

.info-row__value {
	font-size: 27rpx;
	color: #f2f3ff;
	font-weight: 600;
	max-width: 70%;
	text-align: right;
}

/* 点评 */
.review-text {
	display: block;
	font-size: 28rpx;
	line-height: 1.8;
	color: #d5d8f0;
	white-space: pre-wrap;
}

.review-meta {
	margin-top: 18rpx;
	text-align: right;
	font-size: 22rpx;
	color: #626889;
}

/* 互动 */
.actions {
	display: flex;
	gap: 20rpx;
	margin-bottom: 24rpx;
}

.action-btn {
	flex: 1;
	height: 92rpx;
	border-radius: 24rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 10rpx;
	font-size: 27rpx;
	color: #d5d8f0;
	background-color: #171a2e;
	border: 1rpx solid rgba(255, 255, 255, 0.08);
}

.action-btn__icon {
	font-size: 32rpx;
}

.action-btn--liked {
	background-color: rgba(255, 92, 138, 0.14);
	border-color: rgba(255, 92, 138, 0.5);
	color: #ff9ebb;
}

.action-btn--faved {
	background-color: rgba(255, 200, 87, 0.12);
	border-color: rgba(255, 200, 87, 0.5);
	color: #ffd47f;
}

.mine-actions {
	display: flex;
	gap: 20rpx;
	margin-bottom: 24rpx;
}

.mine-actions__btn {
	flex: 1;
	height: 84rpx;
	font-size: 27rpx;
}

/* 评论 */
.comment-list {
	margin-bottom: 8rpx;
}

.comment {
	display: flex;
	padding: 20rpx 0;
	border-bottom: 1rpx solid rgba(255, 255, 255, 0.05);
}

.comment__avatar {
	width: 64rpx;
	height: 64rpx;
	border-radius: 50%;
	flex-shrink: 0;
	margin-right: 18rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 28rpx;
	font-weight: 700;
	color: #ffffff;
	background: linear-gradient(135deg, #7c5cff, #ff5c8a);
}

.comment__main {
	flex: 1;
	min-width: 0;
}

.comment__head {
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.comment__nick {
	font-size: 25rpx;
	font-weight: 600;
	color: #c9cdee;
}

.comment__time {
	font-size: 21rpx;
	color: #626889;
}

.comment__content {
	display: block;
	margin-top: 8rpx;
	font-size: 27rpx;
	color: #e6e8fa;
	line-height: 1.6;
	word-break: break-all;
}

.comment__del {
	display: inline-block;
	margin-top: 8rpx;
	font-size: 22rpx;
	color: #ff7a88;
}

.comment-input {
	display: flex;
	align-items: center;
	gap: 16rpx;
	margin-top: 20rpx;
}

.comment-input__field {
	flex: 1;
	height: 80rpx;
	padding: 0 24rpx;
	border-radius: 20rpx;
	background-color: #0f1224;
	border: 1rpx solid rgba(255, 255, 255, 0.08);
	font-size: 26rpx;
	color: #f2f3ff;
}

.input-ph {
	color: #626889;
}

.comment-input__btn {
	height: 80rpx;
	padding: 0 32rpx;
	border-radius: 20rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 26rpx;
	font-weight: 600;
	color: #ffffff;
	background: linear-gradient(120deg, #7c5cff, #ff5c8a);
}

.comment-input__btn--disabled {
	opacity: 0.5;
}

.comment-input__tip {
	margin-top: 14rpx;
	font-size: 20rpx;
	color: #4b5070;
}
</style>