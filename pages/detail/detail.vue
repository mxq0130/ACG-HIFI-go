<template>
	<view class="detail-page">
		<view v-if="loading" class="loading-tip">
			<view class="loading-tip__spinner"></view>
			<text>加载中…</text>
		</view>

		<empty-state
			v-else-if="!item"
			icon="👻"
			title="内容不存在或已被删除"
			desc="它可能已经被发布者删除了"
			action-text="返回上一页"
			@action="goBack"
		/>

		<template v-else>
			<!-- ===== 头图 ===== -->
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
					<view class="hero__sub">{{ heroSub }}</view>
				</view>
			</view>

			<!-- ===== 唱片：黑胶播放入口 ===== -->
			<view v-if="!isGear" class="panel play-panel">
				<view class="play-panel__disc" :class="{ 'play-panel__disc--on': isThisPlaying }">
					<view class="play-panel__vinyl">
						<image v-if="item.cover" class="play-panel__cover" :src="item.cover" mode="aspectFill" />
						<view class="play-panel__hole"></view>
					</view>
				</view>
				<view class="play-panel__info">
					<text class="play-panel__title ellipsis">{{ item.title }}</text>
					<text class="play-panel__sub ellipsis">{{ item.artist }}<text v-if="item.album"> · 《{{ item.album }}》</text></text>
					<text class="play-panel__meta">{{ item.duration ? formatDuration(item.duration) : '时长未知' }} · {{ item.neteaseId ? '外链音源已就绪' : '暂无音源' }}</text>
					<view class="play-panel__btns">
						<view class="play-panel__btn play-panel__btn--main" :class="{ 'play-panel__btn--off': !item.neteaseId }" hover-class="press" @tap="openPlayer">
							<text class="play-panel__btn-icon">▶</text>
							<text>黑胶舞台播放</text>
						</view>
						<view class="play-panel__btn play-panel__btn--ghost" hover-class="press" @tap="openNetease">网易云 ↗</view>
					</view>
				</view>
			</view>

			<!-- ===== 评分与热度 ===== -->
			<view class="panel score-panel">
				<view class="score-panel__left">
					<text class="score-panel__num">{{ scoreText }}</text>
					<view class="score-panel__stars">
						<rate-stars :value="stars" :size="26" />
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
				<text class="chip chip--sm" v-for="t in tags" :key="t"># {{ t }}</text>
			</view>

			<!-- ===== v3.0 听感搭配：装备库 × 唱片墙 ===== -->
			<view class="panel pairing">
				<view class="panel__title">
					{{ isGear ? '这副装备适合听的唱片' : '这张唱片适合的耳机' }}
					<text class="panel__hint">听感搭配 · 五维评分 × 标签特征</text>
				</view>
				<view v-if="pairingLoading" class="pairing__loading">正在根据声学特征计算搭配…</view>
				<view v-else-if="pairingList.length" class="pairing__list">
					<view
						v-for="(row, i) in pairingList"
						:key="row.item._id"
						class="pairing-row"
						hover-class="press"
						@tap="goPairing(row)"
					>
						<view class="pairing-row__rank mono">{{ String(i + 1).padStart(2, '0') }}</view>
						<image v-if="row.item.cover" class="pairing-row__cover" :src="row.item.cover" mode="aspectFill" />
						<view v-else class="pairing-row__cover pairing-row__cover--empty">{{ isGear ? '💿' : '🎧' }}</view>
						<view class="pairing-row__main">
							<text class="pairing-row__name ellipsis">{{ isGear ? row.item.title : row.item.name }}</text>
							<text class="pairing-row__sub ellipsis">{{ isGear ? `${row.item.artist} · ${row.item.category}` : `${row.item.brand} · ${row.item.category}` }}</text>
							<text class="pairing-row__reason">{{ row.reasons.join(' · ') }}</text>
						</view>
						<view class="pairing-row__score">
							<text class="pairing-row__num">{{ row.score }}</text>
							<text class="pairing-row__unit mono">MATCH</text>
						</view>
					</view>
					<view class="pairing__note">
						{{ isGear ? '按唱片分类倾向与装备五维能力加权计算，满分 99；结果来自内置搭配引擎，仅供选歌参考。' : '仅从耳机类装备（头戴大耳 / 入耳式 / 真无线 HiFi）中推荐，不含前端播放器；满分 99。' }}
					</view>
				</view>
				<view v-else class="pairing__empty">暂时没有可搭配的{{ isGear ? '唱片' : '耳机' }}，先去发布一张吧。</view>
			</view>

			<!-- ===== 装备：参数 + 频响曲线 + 五维雷达 ===== -->
			<template v-if="isGear">
				<view class="panel">
					<view class="panel__title">参考参数</view>
					<view class="spec-grid">
						<view class="spec" v-for="(s, si) in gearSpecs" :key="si">
							<text class="spec__label">{{ s.k }}</text>
							<text class="spec__value" :class="{ 'spec__value--price': s.k === '参考价格' }">{{ s.v }}</text>
						</view>
					</view>
				</view>

				<view v-if="hasFreq" class="panel">
					<view class="panel__title">频响曲线 <text class="panel__hint">31 个对数频点</text></view>
					<freq-curve :fr="item.fr" :height-rpx="340" canvas-id="gearFreq" />
					<view class="freq-note">横轴 20Hz–20kHz 对数刻度，纵轴 -15 ~ +15 dB；以 1kHz 为 0 dB 基准，共 31 个对数等距频点。越平直代表三频越均衡，峰值代表该频段能量越突出。</view>
					<view class="lab-cta" hover-class="press" @tap="goLab">
						<view class="lab-cta__main">
							<text class="mono lab-cta__k">ACOUSTIC LAB · 声学实验室</text>
							<text class="lab-cta__t">把这条曲线放进实验室：多机对比 / PEQ 模拟 / 同频推荐</text>
						</view>
						<text class="lab-cta__arrow">↗</text>
					</view>
				</view>

				<view class="panel">
					<view class="panel__title">五维听感 <text class="panel__hint">{{ isSource ? '前端设备维度：分离度 / 使用体验' : '耳机器材维度' }}</text></view>
					<view class="radar-wrap">
						<gear-radar :scores="item.scores || {}" :dims="dims" :size-rpx="540" />
					</view>
					<view class="dim-list">
						<view class="dim" v-for="d in dims" :key="d.key">
							<text class="dim__label">{{ d.label }}</text>
							<view class="dim__track">
								<view class="dim__bar" :style="{ width: dimPercent(d.key) }"></view>
							</view>
							<text class="dim__val">{{ dimValue(d.key) }}</text>
						</view>
					</view>
				</view>
			</template>

			<!-- ===== 唱片：信息 + 歌词 ===== -->
			<template v-else>
				<view class="panel listen-panel">
					<view class="panel__title">我的聆听状态 <text class="panel__hint">仅保存在本机</text></view>
					<view class="listen-opts">
						<view
							v-for="s in LISTEN_STATUSES"
							:key="s.key"
							class="listen-opt"
							:class="{ 'listen-opt--on': listenStatus === s.key }"
							hover-class="press"
							@tap="toggleStatus(s)"
						>
							<text class="listen-opt__icon">{{ s.icon }}</text>
							<text>{{ s.label }}</text>
						</view>
					</view>
					<text class="listen-tip">{{ listenStatus ? '再次点击可取消标记 · 唱片墙可按状态筛选' : '标记后可在唱片墙按「想听 / 在听 / 听过」筛选' }}</text>
				</view>

				<view class="panel">
					<view class="panel__title">唱片信息</view>
					<view class="info-row">
						<text class="info-row__label">艺术家 / 社团</text>
						<text class="info-row__value">{{ item.artist || '—' }}</text>
					</view>
					<view v-if="item.album" class="info-row">
						<text class="info-row__label">专辑</text>
						<text class="info-row__value">{{ item.album }}</text>
					</view>
					<view v-if="item.source" class="info-row">
						<text class="info-row__label">收录歌单</text>
						<text class="info-row__value">{{ item.source }}</text>
					</view>
					<view v-if="item.year" class="info-row">
						<text class="info-row__label">发行年份</text>
						<text class="info-row__value">{{ item.year }} 年</text>
					</view>
					<view class="info-row">
						<text class="info-row__label">分类</text>
						<text class="info-row__value">{{ item.category }}</text>
					</view>
					<view class="info-row">
						<text class="info-row__label">时长</text>
						<text class="info-row__value">{{ item.duration ? formatDuration(item.duration) : '—' }}</text>
					</view>
				</view>

				<view v-if="lyricLines.length" class="panel">
					<view class="panel__title">歌词 <text class="panel__hint">LRC 逐行解析</text></view>
					<view class="lyric-box" :class="{ 'lyric-box--open': lyricOpen }">
						<text v-for="(l, li) in lyricPreview" :key="li" class="lyric-box__line">{{ l }}</text>
					</view>
					<view class="lyric-toggle" hover-class="press" @tap="lyricOpen = !lyricOpen">{{ lyricOpen ? '收起歌词 ▴' : `展开全部 ${lyricLines.length} 行歌词 ▾` }}</view>
				</view>
			</template>

			<!-- ===== 点评 ===== -->
			<view class="panel">
				<view class="panel__title">{{ isGear ? '听感点评' : '乐评短评' }}</view>
				<text class="review-text">{{ item.review }}</text>
				<view class="review-meta">—— {{ item.ownerName || '匿名烧友' }} · {{ dateText(item.createdAt) }}</view>
			</view>

			<!-- ===== 互动 ===== -->
			<view class="actions">
				<view class="action-btn" :class="{ 'action-btn--on': liked }" hover-class="press" @tap="toggleLike">
					<text class="action-btn__icon">{{ liked ? '♥' : '♡' }}</text>
					<text>点赞 {{ item.likes || 0 }}</text>
				</view>
				<view class="action-btn" :class="{ 'action-btn--on': favorited }" hover-class="press" @tap="toggleFavorite">
					<text class="action-btn__icon">{{ favorited ? '★' : '☆' }}</text>
					<text>{{ isGear ? '心愿单' : '收藏' }} {{ item.favorites || 0 }}</text>
				</view>
			</view>

			<view class="mine-actions" v-if="isOwner">
				<view class="mine-actions__btn mine-actions__btn--ghost" hover-class="press" @tap="goEdit">编辑</view>
				<view class="mine-actions__btn mine-actions__btn--danger" hover-class="press" @tap="onRemove">删除</view>
			</view>

			<!-- ===== 评论区 ===== -->
			<view class="panel comments">
				<view class="panel__title">评论 <text class="panel__count">{{ comments.length }}</text></view>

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
				<view v-else class="comment-empty">
					<text class="comment-empty__title">还没有评论</text>
					<text class="comment-empty__desc">来抢个沙发，说说你的听感吧</text>
				</view>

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
					<view class="comment-input__btn" :class="{ 'comment-input__btn--disabled': sending }" hover-class="press" @tap="submitComment">
						{{ sending ? '发送中' : '发送' }}
					</view>
				</view>
				<view class="comment-input__tip">以「{{ displayName }}」的身份发表 · 昵称可在「我的柜子」修改</view>
			</view>
		</template>

		<!-- 全局迷你播放条 + 全屏黑胶播放器 -->
		<mini-player page="detail" />
	</view>
</template>

<script setup>
/**
 * 详情页（装备 / 唱片共用）· 纸感编辑排版风
 * 功能：详情展示、五维雷达图、点赞、收藏/心愿单、评论增删、本人编辑/删除
 * 播放：接入 common/player.js 全局单例，播放中跳转其他页面音乐不中断
 */
import { ref, computed } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { callApi, toastError, toastSuccess } from '@/common/api.js'
import { getOwnerKey, getDisplayName } from '@/common/store.js'
import { SCORE_DIMS, SOURCE_CATEGORIES, scoreDimsOf, neteaseSongUrl } from '@/common/constants.js'
import { formatPrice, formatDuration, dateText, timeAgo, firstChar, colorIndex } from '@/common/format.js'
import { markDirty } from '@/common/dirty.js'
import { playerState, currentTrack, playTrack, openFull, setActivePage } from '@/common/player.js'
import { topGearForAlbum, topAlbumsForGear } from '@/common/pairing.js'
import { LISTEN_STATUSES, getAlbumStatus, setAlbumStatus } from '@/common/listen-status.js'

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
const lyricOpen = ref(false)
const pairingList = ref([])
const pairingLoading = ref(false)
const listenStatus = ref('')
let pairingSeq = 0

const isGear = computed(() => type.value === 'gear')
const isSource = computed(() => !!(item.value && SOURCE_CATEGORIES.indexOf(item.value.category) > -1))
const dims = computed(() => (item.value ? scoreDimsOf(item.value.category) : SCORE_DIMS))
const heroSub = computed(() => {
	if (!item.value) return ''
	if (isGear.value) return `${item.value.brand} · ${item.value.owner === 'official' ? '收录档案' : '烧友分享'}`
	const parts = [item.value.artist]
	if (item.value.year) parts.push(item.value.year + ' 年')
	if (item.value.source) parts.push(item.value.source)
	return parts.filter(Boolean).join(' · ')
})

const isThisPlaying = computed(() => !!(item.value && currentTrack.value && currentTrack.value._id === item.value._id && playerState.playing))

/** 装备参数：参考价格 / 分类 / specs 列表（过滤空值） */
const gearSpecs = computed(() => {
	if (!item.value || !isGear.value) return []
	const base = [
		{ k: '参考价格', v: formatPrice(item.value.price) },
		{ k: '分类', v: item.value.category || '—' }
	]
	const extra = Array.isArray(item.value.specs) ? item.value.specs.filter((s) => s && s.k).map((s) => ({ k: s.k, v: s.v || '—' })) : []
	return base.concat(extra)
})

const hasFreq = computed(() => !!(isGear.value && item.value && Array.isArray(item.value.fr) && item.value.fr.length >= 8))

/** 唱片 LRC 歌词解析（用于详情页歌词预览） */
const lyricLines = computed(() => {
	if (isGear.value || !item.value || !item.value.lyrics) return []
	const out = []
	String(item.value.lyrics).split(/\r?\n/).forEach((line) => {
		const text = line.replace(/\[\d{1,3}:\d{1,2}(?:[.:]\d{1,3})?\]/g, '').trim()
		if (text) out.push(text)
	})
	return out
})
const lyricPreview = computed(() => (lyricOpen.value ? lyricLines.value : lyricLines.value.slice(0, 10)))

function openPlayer() {
	if (!item.value) return
	if (!item.value.neteaseId) {
		uni.showToast({ title: '这首唱片暂无外链音源', icon: 'none' })
		return
	}
	playTrack(item.value)
	openFull()
}

function openNetease() {
	if (!item.value || !item.value.neteaseId) {
		uni.showToast({ title: '暂无网易云歌曲 ID', icon: 'none' })
		return
	}
	// #ifdef H5
	window.open(neteaseSongUrl(item.value.neteaseId), '_blank')
	// #endif
	// #ifndef H5
	uni.setClipboardData({ data: neteaseSongUrl(item.value.neteaseId) })
	// #endif
}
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
	listenStatus.value = type.value === 'album' ? getAlbumStatus(id.value) : ''
	uni.setNavigationBarTitle({ title: isGear.value ? '装备详情' : '唱片详情' })
	try {
		liked.value = !!uni.getStorageSync(likedStorageKey())
	} catch (e) {
		liked.value = false
	}
	await loadAll()
})

onShow(() => {
	setActivePage('detail')
})

function goLab() {
	uni.navigateTo({ url: `/pages/lab/lab?id=${id.value}` })
}

/** v3.0 听感搭配：拉取对侧内容库（精简字段）后用纯函数引擎计算 Top3 */
async function loadPairings() {
	const seq = ++pairingSeq
	pairingList.value = []
	if (!item.value) return
	pairingLoading.value = true
	try {
		if (isGear.value) {
			const res = await callApi('list', { type: 'album', sort: 'rating', page: 1, pageSize: 500 })
			if (seq !== pairingSeq) return
			pairingList.value = topAlbumsForGear(item.value, (res && res.list) || [], 3)
		} else {
			const res = await callApi('list', { type: 'gear', sort: 'rating', page: 1, pageSize: 500 })
			if (seq !== pairingSeq) return
			pairingList.value = topGearForAlbum(item.value, (res && res.list) || [], 3)
		}
	} catch (e) {
		console.warn('[detail] pairing load failed:', e)
		if (seq === pairingSeq) pairingList.value = []
	} finally {
		if (seq === pairingSeq) pairingLoading.value = false
	}
}

function goPairing(row) {
	if (!row || !row.item) return
	const nextType = isGear.value ? 'album' : 'gear'
	const nextId = row.item._id
	uni.navigateTo({ url: `/pages/detail/detail?type=${nextType}&id=${nextId}` })
}

function toggleStatus(s) {
	if (isGear.value || !s) return
	const next = listenStatus.value === s.key ? '' : s.key
	listenStatus.value = setAlbumStatus(id.value, next)
	uni.showToast({ title: next ? `已标记为「${s.label}」` : '已清除聆听状态', icon: 'none', duration: 1400 })
}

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
		loadPairings()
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
		confirmColor: '#141413',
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
		confirmColor: '#141413',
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
	min-height: 100vh;
	background-color: #faf9f5;
	padding: 20rpx 32rpx 300rpx;
	box-sizing: border-box;
	color: #141413;
}

.press {
	opacity: 0.8;
}

/* ===== 加载 ===== */
.loading-tip {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 20rpx;
	padding: 220rpx 0;
	font-size: 25rpx;
	color: #5e5d59;
}

.loading-tip__spinner {
	width: 48rpx;
	height: 48rpx;
	border-radius: 50%;
	border: 4rpx solid #dedcd1;
	border-top-color: #141413;
	animation: spin 0.8s linear infinite;
}

@keyframes spin {
	to { transform: rotate(360deg); }
}

/* ===== 头图 ===== */
.hero {
	position: relative;
	height: 560rpx;
	border-radius: 8rpx;
	overflow: hidden;
	border: 1rpx solid #dedcd1;
	background: #e8e6dc;
}

.hero__img {
	position: absolute;
	left: 0;
	top: 0;
	width: 100%;
	height: 100%;
	display: block;
}

.hero__fallback {
	position: absolute;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 14rpx;
}

.hero__fallback-icon {
	font-size: 110rpx;
	line-height: 1;
}

.hero__fallback-text {
	font-size: 34rpx;
	font-weight: 600;
	letter-spacing: 2rpx;
	color: #141413;
}

.hero__mask {
	position: absolute;
	left: 0;
	right: 0;
	bottom: 0;
	height: 62%;
	background: linear-gradient(180deg, rgba(20, 19, 17, 0) 0%, rgba(20, 19, 17, 0.72) 100%);
}

.hero__badge {
	position: absolute;
	left: 26rpx;
	top: 26rpx;
	padding: 8rpx 22rpx;
	border-radius: 999rpx;
	background-color: rgba(250, 249, 245, 0.94);
	color: #141413;
	font-size: 21rpx;
	font-weight: 600;
	letter-spacing: 0.5rpx;
}

.hero__info {
	position: absolute;
	left: 28rpx;
	right: 28rpx;
	bottom: 28rpx;
	display: flex;
	flex-direction: column;
}

.hero__title {
	font-size: 46rpx;
	font-weight: 600;
	letter-spacing: -1.2rpx;
	line-height: 1.2;
	color: #f5f4ed;
}

.hero__sub {
	margin-top: 10rpx;
	font-size: 24rpx;
	color: rgba(250, 249, 245, 0.82);
	line-height: 1.5;
}

/* ===== 通用卡片 ===== */
.panel {
	margin-top: 22rpx;
	padding: 32rpx;
	border-radius: 32rpx;
	background-color: #f5f4ed;
	border: 0;
	box-sizing: border-box;
}

.panel__title {
	display: flex;
	align-items: baseline;
	flex-wrap: wrap;
	gap: 12rpx;
	font-size: 30rpx;
	font-weight: 600;
	letter-spacing: -0.6rpx;
	color: #141413;
	margin-bottom: 22rpx;
}

.panel__hint {
	font-size: 20rpx;
	font-weight: 400;
	color: #5e5d59;
}

.panel__count {
	font-size: 21rpx;
	font-weight: 600;
	color: #5e5d59;
	padding: 2rpx 14rpx;
	border-radius: 999rpx;
	border: 1rpx solid #e8e6dc;
	background-color: #faf9f5;
}

/* ===== 唱片播放入口 ===== */
.play-panel {
	display: flex;
	align-items: center;
	padding: 26rpx;
}

.play-panel__disc {
	width: 188rpx;
	height: 188rpx;
	flex-shrink: 0;
	margin-right: 24rpx;
	border-radius: 50%;
	background: repeating-radial-gradient(circle at 50% 50%, #161616 0rpx, #161616 3rpx, #262626 4rpx, #131313 8rpx);
	display: flex;
	align-items: center;
	justify-content: center;
	animation: disc-spin 14s linear infinite;
	animation-play-state: paused;
}

.play-panel__disc--on {
	animation-play-state: running;
}

@keyframes disc-spin {
	from { transform: rotate(0deg); }
	to { transform: rotate(360deg); }
}

.play-panel__vinyl {
	position: relative;
	width: 104rpx;
	height: 104rpx;
	border-radius: 50%;
	overflow: hidden;
	border: 5rpx solid #e8e6dc;
	background: linear-gradient(135deg, #f6c4a8, #f2ddb0 55%, #b9cdf2);
}

.play-panel__cover {
	width: 100%;
	height: 100%;
}

.play-panel__hole {
	position: absolute;
	left: 50%;
	top: 50%;
	width: 16rpx;
	height: 16rpx;
	margin-left: -8rpx;
	margin-top: -8rpx;
	border-radius: 50%;
	background-color: #141413;
	border: 3rpx solid #f5f4ed;
}

.play-panel__info {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
}

.play-panel__title {
	font-size: 32rpx;
	font-weight: 600;
	letter-spacing: -0.6rpx;
	color: #141413;
	line-height: 1.3;
}

.play-panel__sub {
	margin-top: 8rpx;
	font-size: 23rpx;
	color: #5e5d59;
}

.play-panel__meta {
	margin-top: 6rpx;
	font-size: 20rpx;
	color: rgba(20, 20, 19, 0.42);
}

.play-panel__btns {
	margin-top: 18rpx;
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 12rpx;
}

.play-panel__btn {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 8rpx;
	height: 68rpx;
	padding: 0 26rpx;
	border-radius: 20rpx;
	font-size: 23rpx;
	font-weight: 600;
	white-space: nowrap;
	box-sizing: border-box;
}

.play-panel__btn--main {
	background-color: #141413;
	color: #f5f4ed;
}

.play-panel__btn--off {
	opacity: 0.4;
}

.play-panel__btn--ghost {
	border: 1rpx solid rgba(20, 20, 19, 0.4);
	color: #141413;
	background-color: transparent;
}

.play-panel__btn-icon {
	font-size: 20rpx;
	line-height: 1;
}

/* ===== 评分面板 ===== */
.score-panel {
	display: flex;
	align-items: center;
	gap: 24rpx;
}

.score-panel__left {
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	padding-right: 26rpx;
	border-right: 1rpx solid #e8e6dc;
	flex-shrink: 0;
}

.score-panel__num {
	font-size: 88rpx;
	font-weight: 600;
	letter-spacing: -3rpx;
	line-height: 1;
	color: #141413;
	font-variant-numeric: tabular-nums;
}

.score-panel__stars {
	margin-top: 12rpx;
}

.score-panel__label {
	margin-top: 8rpx;
	font-size: 21rpx;
	color: #5e5d59;
}

.score-panel__stats {
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: space-around;
	min-width: 0;
}

.stat {
	display: flex;
	flex-direction: column;
	align-items: center;
}

.stat__num {
	font-size: 36rpx;
	font-weight: 600;
	letter-spacing: -0.8rpx;
	color: #141413;
	line-height: 1.1;
	font-variant-numeric: tabular-nums;
}

.stat__label {
	margin-top: 8rpx;
	font-size: 21rpx;
	color: #5e5d59;
}

/* ===== 标签 ===== */
.tags-row {
	margin-top: 22rpx;
	display: flex;
	flex-wrap: wrap;
	gap: 12rpx;
}

/* ===== 参数网格 ===== */
.spec-grid {
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: 14rpx;
}

.spec {
	display: flex;
	flex-direction: column;
	padding: 20rpx 22rpx;
	border-radius: 18rpx;
	background-color: #faf9f5;
	border: 1rpx solid #e8e6dc;
	min-width: 0;
}

.spec__label {
	font-size: 21rpx;
	color: #5e5d59;
}

.spec__value {
	margin-top: 8rpx;
	font-size: 26rpx;
	font-weight: 600;
	color: #141413;
	line-height: 1.4;
	word-break: break-all;
}

.spec__value--price {
	font-size: 30rpx;
	letter-spacing: -0.6rpx;
}

.freq-note {
	margin-top: 18rpx;
	font-size: 21rpx;
	line-height: 1.7;
	color: #5e5d59;
}

.lab-cta {
	margin-top: 20rpx;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 16rpx;
	padding: 22rpx 22rpx;
	border-radius: 20rpx;
	background: #141413;
	color: #faf9f5;
}

.lab-cta__main {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	gap: 8rpx;
}

.lab-cta__k {
	font-size: 17rpx;
	color: #b0aea5;
}

.lab-cta__t {
	font-size: 23rpx;
	line-height: 1.5;
	color: #faf9f5;
}

.lab-cta__arrow {
	font-size: 30rpx;
	color: #faf9f5;
	flex-shrink: 0;
}

/* ===== 雷达 ===== */
.radar-wrap {
	display: flex;
	justify-content: center;
}

.dim-list {
	margin-top: 14rpx;
	display: flex;
	flex-direction: column;
	gap: 18rpx;
}

.dim {
	display: flex;
	align-items: center;
	gap: 16rpx;
}

.dim__label {
	width: 84rpx;
	font-size: 23rpx;
	color: #5e5d59;
	flex-shrink: 0;
}

.dim__track {
	flex: 1;
	height: 10rpx;
	border-radius: 999rpx;
	background-color: #e8e6dc;
	overflow: hidden;
}

.dim__bar {
	height: 100%;
	border-radius: 999rpx;
	background-color: #141413;
	transition: width 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.dim__val {
	width: 56rpx;
	text-align: right;
	font-size: 24rpx;
	font-weight: 600;
	color: #141413;
	flex-shrink: 0;
	font-variant-numeric: tabular-nums;
}

/* ===== 信息行 ===== */
.info-row {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	gap: 24rpx;
	padding: 20rpx 0;
	border-bottom: 1rpx solid #e8e6dc;
}

.info-row:last-child {
	border-bottom: none;
	padding-bottom: 0;
}

.info-row__label {
	font-size: 23rpx;
	color: #5e5d59;
	flex-shrink: 0;
}

.info-row__value {
	font-size: 25rpx;
	font-weight: 600;
	color: #141413;
	text-align: right;
	word-break: break-all;
}

/* ===== 歌词 ===== */
.lyric-box {
	display: flex;
	flex-direction: column;
	gap: 12rpx;
	padding: 24rpx;
	border-radius: 18rpx;
	background-color: #faf9f5;
	border: 1rpx solid #e8e6dc;
	max-height: 520rpx;
	overflow: hidden;
}

.lyric-box--open {
	max-height: none;
}

.lyric-box__line {
	font-size: 25rpx;
	line-height: 1.6;
	color: #5e5d59;
	text-align: center;
}

.lyric-toggle {
	margin-top: 20rpx;
	height: 68rpx;
	border-radius: 999rpx;
	border: 1rpx solid rgba(20, 20, 19, 0.35);
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 23rpx;
	font-weight: 600;
	color: #141413;
}

/* ===== 点评 ===== */
.review-text {
	display: block;
	font-size: 27rpx;
	line-height: 1.8;
	color: #141413;
	white-space: pre-wrap;
}

.review-meta {
	margin-top: 18rpx;
	font-size: 22rpx;
	color: #5e5d59;
	text-align: right;
}

/* ===== 互动 ===== */
.actions {
	margin-top: 22rpx;
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: 16rpx;
}

.action-btn {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 10rpx;
	height: 92rpx;
	border-radius: 20rpx;
	border: 1rpx solid rgba(20, 20, 19, 0.35);
	background-color: #f5f4ed;
	font-size: 26rpx;
	font-weight: 600;
	color: #141413;
	white-space: nowrap;
	box-sizing: border-box;
	transition: all 0.18s ease;
}

.action-btn--on {
	background-color: #141413;
	border-color: #141413;
	color: #f5f4ed;
}

.action-btn__icon {
	font-size: 30rpx;
	line-height: 1;
}

.mine-actions {
	margin-top: 16rpx;
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: 16rpx;
}

.mine-actions__btn {
	display: flex;
	align-items: center;
	justify-content: center;
	height: 84rpx;
	border-radius: 16rpx;
	font-size: 25rpx;
	font-weight: 600;
	box-sizing: border-box;
}

.mine-actions__btn--ghost {
	border: 1rpx solid rgba(20, 20, 19, 0.4);
	color: #141413;
	background-color: transparent;
}

.mine-actions__btn--danger {
	color: #b42318;
	border: 1rpx solid rgba(180, 35, 24, 0.35);
	background-color: transparent;
}

/* ===== 评论 ===== */
.comment {
	display: flex;
	align-items: flex-start;
	gap: 18rpx;
	padding: 22rpx 0;
	border-bottom: 1rpx solid #e8e6dc;
}

.comment__avatar {
	width: 68rpx;
	height: 68rpx;
	border-radius: 50%;
	flex-shrink: 0;
	background-color: #e8e6dc;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 26rpx;
	font-weight: 600;
	color: #141413;
}

.comment__main {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
}

.comment__head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12rpx;
}

.comment__nick {
	font-size: 25rpx;
	font-weight: 600;
	color: #141413;
}

.comment__time {
	font-size: 20rpx;
	color: rgba(20, 20, 19, 0.42);
	flex-shrink: 0;
}

.comment__content {
	margin-top: 10rpx;
	font-size: 26rpx;
	line-height: 1.7;
	color: #141413;
	word-break: break-all;
}

.comment__del {
	margin-top: 10rpx;
	align-self: flex-start;
	font-size: 21rpx;
	color: #5e5d59;
	text-decoration: underline;
}

.comment-empty {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 8rpx;
	padding: 40rpx 0 46rpx;
}

.comment-empty__title {
	font-size: 27rpx;
	font-weight: 600;
	color: #141413;
}

.comment-empty__desc {
	font-size: 22rpx;
	color: #5e5d59;
}

.comment-input {
	display: flex;
	align-items: center;
	gap: 12rpx;
	margin-top: 24rpx;
}

.comment-input__field {
	flex: 1;
	min-width: 0;
	height: 82rpx;
	padding: 0 26rpx;
	border-radius: 999rpx;
	background-color: #faf9f5;
	border: 1rpx solid #dedcd1;
	font-size: 25rpx;
	color: #141413;
	box-sizing: border-box;
}

.input-ph {
	color: rgba(20, 20, 19, 0.38);
}

.comment-input__btn {
	flex-shrink: 0;
	height: 82rpx;
	padding: 0 34rpx;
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

.comment-input__btn--disabled {
	opacity: 0.5;
}

.comment-input__tip {
	margin-top: 18rpx;
	font-size: 20rpx;
	color: rgba(20, 20, 19, 0.42);
	text-align: center;
}

/* ===== v3.0 聆听状态 ===== */
.listen-opts {
	display: flex;
	gap: 12rpx;
}

.listen-opt {
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 8rpx;
	height: 78rpx;
	border-radius: 18rpx;
	border: 1rpx solid rgba(20, 20, 19, 0.25);
	background-color: #faf9f5;
	font-size: 24rpx;
	font-weight: 600;
	color: #141413;
	box-sizing: border-box;
	transition: all 0.18s ease;
}

.listen-opt--on {
	background-color: #141413;
	border-color: #141413;
	color: #faf9f5;
}

.listen-opt__icon {
	font-size: 22rpx;
	line-height: 1;
}

.listen-tip {
	display: block;
	margin-top: 16rpx;
	font-size: 20rpx;
	line-height: 1.5;
	color: rgba(20, 20, 19, 0.42);
}

/* ===== v3.0 听感搭配 ===== */
.pairing__loading,
.pairing__empty {
	padding: 22rpx 0 6rpx;
	font-size: 23rpx;
	color: #5e5d59;
	line-height: 1.6;
}

.pairing__list {
	display: flex;
	flex-direction: column;
	gap: 14rpx;
}

.pairing-row {
	display: flex;
	align-items: center;
	gap: 16rpx;
	padding: 18rpx;
	border-radius: 20rpx;
	background-color: #faf9f5;
	border: 1rpx solid #e8e6dc;
}

.pairing-row__rank {
	width: 34rpx;
	flex-shrink: 0;
	font-size: 19rpx;
	color: #87867f;
}

.pairing-row__cover {
	width: 92rpx;
	height: 92rpx;
	border-radius: 14rpx;
	flex-shrink: 0;
	background-color: #e8e6dc;
	display: block;
}

.pairing-row__cover--empty {
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 38rpx;
}

.pairing-row__main {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	gap: 4rpx;
}

.pairing-row__name {
	font-size: 26rpx;
	font-weight: 600;
	color: #141413;
	line-height: 1.35;
}

.pairing-row__sub {
	font-size: 20rpx;
	color: #5e5d59;
	line-height: 1.4;
}

.pairing-row__reason {
	font-size: 19rpx;
	color: #87867f;
	line-height: 1.45;
}

.pairing-row__score {
	flex-shrink: 0;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	min-width: 82rpx;
	padding: 8rpx 10rpx;
	border-radius: 14rpx;
	background-color: #141413;
	color: #faf9f5;
	box-sizing: border-box;
}

.pairing-row__num {
	font-size: 32rpx;
	font-weight: 600;
	line-height: 1.1;
	letter-spacing: -0.8rpx;
	font-variant-numeric: tabular-nums;
}

.pairing-row__unit {
	font-size: 14rpx;
	letter-spacing: 0.5rpx;
	color: #b0aea5;
	margin-top: 4rpx;
}

.pairing__note {
	margin-top: 6rpx;
	font-size: 19rpx;
	line-height: 1.6;
	color: rgba(20, 20, 19, 0.42);
}
</style>