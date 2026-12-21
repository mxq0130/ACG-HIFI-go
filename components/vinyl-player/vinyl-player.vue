<template>
	<view v-if="show && track" class="vp">
		<!-- 顶栏 -->
		<view class="vp__top">
			<view class="vp__pill" hover-class="vp__hover" @tap="onClose">
				<text class="vp__pill-icon">⌄</text>
			</view>
			<view class="vp__now">
				<text class="vp__now-label">NOW PLAYING</text>
				<view class="vp__eq" :class="{ 'vp__eq--paused': !playerState.playing }">
					<view class="vp__eq-bar" v-for="n in 5" :key="n" :style="{ animationDelay: (n * 0.12) + 's', animationDuration: (0.6 + (n % 3) * 0.16) + 's' }"></view>
				</view>
			</view>
			<view class="vp__ghost" hover-class="vp__hover" @tap="onDetail">乐评 ↗</view>
		</view>

		<!-- 唱机舞台 -->
		<view class="vp__stage">
			<view class="vp__shadow"></view>
			<view class="vp__disc" :class="{ 'vp__disc--playing': playerState.playing }">
				<view class="vp__groove vp__groove--1"></view>
				<view class="vp__groove vp__groove--2"></view>
				<view class="vp__groove vp__groove--3"></view>
				<view class="vp__label">
					<image v-if="track.cover" class="vp__cover" :src="track.cover" mode="aspectFill" />
					<text v-else class="vp__label-fallback">GO</text>
					<view class="vp__spindle"></view>
				</view>
				<view class="vp__shine"></view>
			</view>
			<!-- 唱臂 -->
			<view class="vp__arm" :class="{ 'vp__arm--down': playerState.playing }">
				<view class="vp__arm-base"></view>
				<view class="vp__arm-rod"></view>
				<view class="vp__arm-head"></view>
			</view>
		</view>

		<!-- 歌曲信息 -->
		<view class="vp__info">
			<text class="vp__title ellipsis">{{ track.title }}</text>
			<text class="vp__artist ellipsis">{{ track.artist }}</text>
			<view class="vp__badges">
				<text v-if="track.category" class="vp__badge">{{ track.category }}</text>
				<text v-if="track.album" class="vp__badge ellipsis">《{{ track.album }}》</text>
				<text v-if="track.year" class="vp__badge">{{ track.year }}</text>
			</view>
		</view>

		<!-- 歌词 -->
		<view class="vp__lyrics">
			<view v-if="playerState.errorMsg" class="vp__error">
				<text class="vp__error-text">{{ playerState.errorMsg }}</text>
				<view class="vp__ghost vp__ghost--sm" hover-class="vp__hover" @tap="retry">重新加载</view>
			</view>
			<view v-else-if="!lyricLines.length" class="vp__lyric-empty">纯音乐 / 暂无歌词，请静静聆听</view>
			<view v-else class="vp__lyric-window">
				<view class="vp__lyric-track" :style="{ transform: 'translateY(' + lyricOffset + 'rpx)' }">
					<view v-for="(l, i) in lyricLines" :key="i" class="vp__lyric-line" :class="{ 'vp__lyric-line--active': i === activeLine }" @tap="onLyricTap(i)">
						{{ l.text }}
					</view>
				</view>
			</view>
		</view>

		<!-- 进度 -->
		<view class="vp__progress">
			<text class="vp__time">{{ formatDuration(playerState.curSec * 1000) }}</text>
			<slider class="vp__slider" :value="playerState.curSec" :max="playerState.durationSec || 1" activeColor="#141413" backgroundColor="#dedcd1" block-size="14" block-color="#141413" @change="onSeek" />
			<text class="vp__time">{{ formatDuration((playerState.durationSec || 0) * 1000) }}</text>
		</view>

		<!-- 控制 -->
		<view class="vp__controls">
			<view class="vp__ctrl vp__ctrl--side" hover-class="vp__hover" @tap="prev"><text>⏮</text></view>
			<view class="vp__ctrl vp__ctrl--main" hover-class="vp__hover" @tap="togglePlay">
				<text v-if="playerState.loading" class="vp__ctrl-icon">◌</text>
				<text v-else class="vp__ctrl-icon">{{ playerState.playing ? '⏸' : '▶' }}</text>
			</view>
			<view class="vp__ctrl vp__ctrl--side" hover-class="vp__hover" @tap="next"><text>⏭</text></view>
		</view>
		<view class="vp__queue">
			<view class="vp__qbtn" hover-class="vp__hover" @tap="onOpenQueue">
				<text class="vp__qbtn-icon">☰</text>
				<text>队列 {{ playerState.playlist.length }}</text>
			</view>
			<text class="vp__qmeta">第 {{ playerState.index + 1 }} / {{ playerState.playlist.length }} 首</text>
			<view class="vp__qbtn" hover-class="vp__hover" @tap="onCycleMode">
				<text>{{ modeInfo.icon }} {{ modeInfo.label }}</text>
			</view>
		</view>

		<!-- 播放队列抽屉 -->
		<view v-if="playerState.queueOpen" class="vp__qmask" @tap="closeQueue">
			<view class="vp__qsheet" @tap.stop>
				<view class="vp__qsheet-head">
					<view class="vp__qsheet-titles">
						<text class="mono vp__qsheet-k">PLAY QUEUE · 播放队列</text>
						<text class="serif vp__qsheet-title">接下来听什么</text>
						<text class="vp__qsheet-sub">第 {{ playerState.index + 1 }} / {{ playerState.playlist.length }} 首 · 切页不断音</text>
					</view>
					<view class="vp__pill" hover-class="vp__hover" @tap="closeQueue"><text class="vp__pill-icon">×</text></view>
				</view>
				<view class="vp__qtools">
					<view class="vp__qtool" hover-class="vp__hover" @tap="onCycleMode"><text>{{ modeInfo.icon }} {{ modeInfo.label }}</text></view>
					<view class="vp__qtool" hover-class="vp__hover" @tap="onShuffleQueue"><text>⤨ 打乱顺序</text></view>
					<view class="vp__qtool vp__qtool--danger" hover-class="vp__hover" @tap="onClearQueue"><text>清空队列</text></view>
				</view>
				<scroll-view scroll-y class="vp__qlist" :scroll-into-view="queueAnchor" :show-scrollbar="false">
					<view
						v-for="(t, i) in playerState.playlist"
						:key="(t._id || t.neteaseId || t.title) + '-' + i"
						:id="'vpq-' + i"
						class="vp__qitem"
						:class="{ 'vp__qitem--on': i === playerState.index }"
						@tap="onPickQueue(i)"
					>
						<image v-if="t.cover" class="vp__qitem-cover" :src="t.cover" mode="aspectFill" lazy-load />
						<view v-else class="vp__qitem-cover vp__qitem-cover--ph"><text class="mono">GO</text></view>
						<view class="vp__qitem-main">
							<text class="vp__qitem-title ellipsis">{{ t.title }}</text>
							<text class="vp__qitem-artist ellipsis">{{ t.artist }}<text v-if="t.category"> · {{ t.category }}</text></text>
						</view>
						<view class="vp__qitem-side">
							<text v-if="i === playerState.index" class="mono vp__qitem-now">{{ playerState.playing ? 'PLAYING' : 'PAUSED' }}</text>
							<view class="vp__qitem-x" hover-class="vp__hover" @tap.stop="onRemoveQueue(i)"><text>×</text></view>
						</view>
					</view>
					<view class="vp__qpad"></view>
				</scroll-view>
			</view>
		</view>
	</view>
</template>

<script setup>
/**
 * VinylPlayer 全屏黑胶播放器（暖纸极简风）
 * 直接读写 common/player.js 全局 Store：切换页面 / 跳转详情时音频继续播放
 */
import { ref, computed, watch, nextTick } from 'vue'
import {
	playerState, currentTrack, togglePlay, next, prev, seek, retry, closeFull, currentMode,
	cyclePlayMode, openQueue, closeQueue, playQueueAt, removeFromQueue, clearQueue, shuffleQueue
} from '@/common/player.js'
import { formatDuration } from '@/common/format.js'

const props = defineProps({
	page: { type: String, default: '' }
})

const track = currentTrack
const show = computed(() => playerState.visible && (!props.page || playerState.activePage === props.page))
const activeLine = ref(0)

/** LRC 解析：[mm:ss.xx] 时间标签 → 时间轴数组 */
function parseLrc(raw) {
	if (!raw) return []
	const out = []
	const lines = String(raw).split(/\r?\n/)
	for (const line of lines) {
		const re = /\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g
		const times = []
		let m
		while ((m = re.exec(line))) {
			const min = parseInt(m[1], 10)
			const sec = parseInt(m[2], 10)
			let ms = 0
			if (m[3]) ms = parseInt(m[3].padEnd(3, '0').slice(0, 3), 10)
			times.push(min * 60 + sec + ms / 1000)
		}
		const text = line.replace(re, '').trim()
		if (text && times.length) times.forEach((t) => out.push({ t, text }))
	}
	out.sort((a, b) => a.t - b.t)
	return out.filter((x, i) => i === 0 || x.t !== out[i - 1].t)
}

const lyricLines = computed(() => parseLrc(track.value && track.value.lyrics))

watch([() => playerState.curSec, lyricLines], () => {
	const arr = lyricLines.value
	if (!arr.length) { activeLine.value = 0; return }
	const t = playerState.curSec + 0.15
	let lo = 0, hi = arr.length - 1, ans = 0
	while (lo <= hi) {
		const mid = (lo + hi) >> 1
		if (arr[mid].t <= t) { ans = mid; lo = mid + 1 } else hi = mid - 1
	}
	activeLine.value = ans
})

const lyricOffset = computed(() => {
	const idx = Math.max(0, activeLine.value)
	return 160 - idx * 64 - 32
})

function onSeek(e) {
	const val = Number(e && e.detail && e.detail.value)
	if (isFinite(val)) seek(val)
}

function onClose() {
	closeFull()
}

function onDetail() {
	const t = track.value
	closeFull()
	closeQueue()
	if (t && t._id) uni.navigateTo({ url: `/pages/detail/detail?type=album&id=${t._id}` })
}

/* ---------------- 歌词点击跳转 ---------------- */
function onLyricTap(i) {
	const line = lyricLines.value[i]
	if (!line) return
	seek(Math.max(0, line.t))
}

/* ---------------- 2.0 队列 / 播放模式 ---------------- */
const modeInfo = currentMode
const queueAnchor = ref('')
const queueTick = ref(0)

function onOpenQueue() {
	openQueue()
	// 打开后滚动到当前播放曲目（延迟确保节点已渲染）
	setTimeout(() => {
		nextTick(() => { queueAnchor.value = 'vpq-' + playerState.index; queueTick.value++ })
	}, 80)
}

function onCycleMode() {
	const m = cyclePlayMode()
	try { uni.showToast({ title: m.label, icon: 'none', duration: 1000 }) } catch (e) {}
}

function onShuffleQueue() {
	shuffleQueue()
	queueAnchor.value = 'vpq-0'
	try { uni.showToast({ title: '队列已打乱', icon: 'none', duration: 1000 }) } catch (e) {}
}

function onPickQueue(i) {
	closeQueue()
	playQueueAt(i)
}

function onRemoveQueue(i) {
	removeFromQueue(i)
	queueAnchor.value = 'vpq-' + Math.max(0, Math.min(playerState.index, playerState.playlist.length - 1))
	if (!playerState.playlist.length) closeFull()
}

function onClearQueue() {
	uni.showModal({
		title: '清空播放队列',
		content: '将停止播放并清空当前队列，确定继续吗？',
		confirmColor: '#141413',
		success: (res) => {
			if (!res.confirm) return
			clearQueue()
			closeFull()
		}
	})
}
</script>

<style scoped>
.vp {
	position: fixed;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	z-index: 9999;
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 32rpx 44rpx calc(32rpx + env(safe-area-inset-bottom));
	background-color: #faf9f5;
	overflow: hidden;
	color: #141413;
}

.vp__top {
	position: relative;
	z-index: 2;
	width: 100%;
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.vp__pill {
	width: 72rpx;
	height: 72rpx;
	border-radius: 16rpx;
	background-color: #f5f4ed;
	border: 1rpx solid #e8e6dc;
	display: flex;
	align-items: center;
	justify-content: center;
}

.vp__pill-icon {
	font-size: 36rpx;
	line-height: 1;
	color: #141413;
}

.vp__now {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 8rpx;
}

.vp__now-label {
	font-family: 'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace;
	font-size: 19rpx;
	letter-spacing: 3rpx;
	color: #5e5d59;
}

.vp__eq {
	display: flex;
	align-items: flex-end;
	gap: 5rpx;
	height: 22rpx;
}

.vp__eq-bar {
	width: 5rpx;
	height: 22rpx;
	border-radius: 2rpx;
	background-color: #141413;
	transform-origin: 50% 100%;
	animation: vp-eq 0.8s ease-in-out infinite alternate;
}

.vp__eq--paused .vp__eq-bar {
	animation-play-state: paused;
	transform: scaleY(0.3);
}

@keyframes vp-eq {
	0% { transform: scaleY(0.25); }
	50% { transform: scaleY(1); }
	100% { transform: scaleY(0.45); }
}

.vp__ghost {
	height: 64rpx;
	padding: 0 24rpx;
	display: flex;
	align-items: center;
	border-radius: 16rpx;
	font-size: 24rpx;
	color: #30302e;
	border: 1rpx solid #dedcd1;
	background-color: #e8e6dc;
}

.vp__ghost--sm {
	height: 68rpx;
	padding: 0 32rpx;
	font-size: 26rpx;
}

.vp__hover {
	opacity: 0.75;
}

/* 唱机舞台 */
.vp__stage {
	position: relative;
	z-index: 2;
	width: 560rpx;
	height: 560rpx;
	margin-top: 26rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}

.vp__disc {
	position: relative;
	width: 440rpx;
	height: 440rpx;
	border-radius: 50%;
	background: repeating-radial-gradient(circle at 50% 50%, #141413 0rpx, #141413 5rpx, #262624 6rpx, #0e0e0d 11rpx);
	animation: vp-spin 14s linear infinite;
	animation-play-state: paused;
}

.vp__disc--playing {
	animation-play-state: running;
}

@keyframes vp-spin {
	from { transform: rotate(0deg); }
	to { transform: rotate(360deg); }
}

.vp__groove {
	position: absolute;
	border-radius: 50%;
	border: 1rpx solid rgba(250, 249, 245, 0.07);
}

.vp__groove--1 { left: 28rpx; top: 28rpx; right: 28rpx; bottom: 28rpx; }
.vp__groove--2 { left: 64rpx; top: 64rpx; right: 64rpx; bottom: 64rpx; border-color: rgba(250, 249, 245, 0.12); }
.vp__groove--3 { left: 100rpx; top: 100rpx; right: 100rpx; bottom: 100rpx; }

.vp__label {
	position: absolute;
	left: 50%;
	top: 50%;
	width: 236rpx;
	height: 236rpx;
	margin-left: -118rpx;
	margin-top: -118rpx;
	border-radius: 50%;
	overflow: hidden;
	border: 6rpx solid #e8e6dc;
	background: #e8e6dc;
	display: flex;
	align-items: center;
	justify-content: center;
}

.vp__cover {
	width: 100%;
	height: 100%;
}

.vp__label-fallback {
	font-size: 52rpx;
	font-weight: 700;
	letter-spacing: 2rpx;
	color: #141413;
}

.vp__spindle {
	position: absolute;
	left: 50%;
	top: 50%;
	width: 22rpx;
	height: 22rpx;
	margin-left: -11rpx;
	margin-top: -11rpx;
	border-radius: 50%;
	background-color: #141413;
	border: 4rpx solid #faf9f5;
}

.vp__shine {
	position: absolute;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	border-radius: 50%;
	background: conic-gradient(from 20deg, rgba(255, 255, 255, 0) 0deg, rgba(250, 249, 245, 0.14) 26deg, rgba(255, 255, 255, 0) 62deg, rgba(255, 255, 255, 0) 180deg, rgba(250, 249, 245, 0.08) 208deg, rgba(255, 255, 255, 0) 244deg);
	pointer-events: none;
}

/* 唱臂：细长墨黑 + 圆形底座 */
.vp__arm {
	position: absolute;
	right: -12rpx;
	top: -8rpx;
	width: 120rpx;
	height: 260rpx;
	transform-origin: 60rpx 46rpx;
	transform: rotate(-15deg);
	transition: transform 0.7s cubic-bezier(0.34, 1.3, 0.5, 1);
	pointer-events: none;
	z-index: 4;
}

.vp__arm--down {
	transform: rotate(35deg);
}

.vp__arm-base {
	position: absolute;
	left: 22rpx;
	top: 8rpx;
	width: 76rpx;
	height: 76rpx;
	border-radius: 50%;
	background-color: #f5f4ed;
	border: 2rpx solid #c2c0b6;
}

.vp__arm-base::after {
	content: '';
	position: absolute;
	left: 50%;
	top: 50%;
	width: 20rpx;
	height: 20rpx;
	margin-left: -10rpx;
	margin-top: -10rpx;
	border-radius: 50%;
	background-color: #141413;
}

.vp__arm-rod {
	position: absolute;
	left: 56rpx;
	top: 46rpx;
	width: 8rpx;
	height: 128rpx;
	border-radius: 4rpx;
	background-color: #141413;
}

.vp__arm-head {
	position: absolute;
	left: 43rpx;
	top: 164rpx;
	width: 34rpx;
	height: 56rpx;
	border-radius: 8rpx;
	background-color: #141413;
	border: 6rpx solid #faf9f5;
	box-sizing: border-box;
}

/* 信息 */
.vp__info {
	position: relative;
	z-index: 2;
	margin-top: 8rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	width: 100%;
}

.vp__title {
	max-width: 100%;
	font-size: 40rpx;
	font-weight: 700;
	letter-spacing: -0.6rpx;
	line-height: 1.2;
	color: #141413;
	text-align: center;
}

.vp__artist {
	margin-top: 10rpx;
	max-width: 100%;
	font-size: 26rpx;
	color: #5e5d59;
	text-align: center;
}

.vp__badges {
	margin-top: 16rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 10rpx;
	max-width: 100%;
	overflow: hidden;
}

.vp__badge {
	padding: 6rpx 18rpx;
	border-radius: 999rpx;
	font-size: 21rpx;
	color: #30302e;
	border: 1rpx solid #e8e6dc;
	background-color: #f5f4ed;
	white-space: nowrap;
}

/* 歌词 */
.vp__lyrics {
	position: relative;
	z-index: 2;
	margin-top: 20rpx;
	width: 100%;
	height: 300rpx;
	overflow: hidden;
	flex-shrink: 1;
	mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, #000 22%, #000 78%, rgba(0, 0, 0, 0) 100%);
	-webkit-mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, #000 22%, #000 78%, rgba(0, 0, 0, 0) 100%);
}

.vp__lyric-window {
	position: relative;
	width: 100%;
	height: 300rpx;
	overflow: hidden;
}

.vp__lyric-track {
	position: absolute;
	left: 0;
	top: 0;
	width: 100%;
	transition: transform 0.55s cubic-bezier(0.25, 0.8, 0.3, 1);
}

.vp__lyric-line {
	height: 64rpx;
	line-height: 64rpx;
	text-align: center;
	font-size: 26rpx;
	color: #b0aea5;
	transition: color 0.35s ease, font-size 0.35s ease;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	padding: 0 12rpx;
}

.vp__lyric-line--active {
	color: #141413;
	font-size: 32rpx;
	font-weight: 600;
}

.vp__lyric-empty {
	height: 100%;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 26rpx;
	color: #5e5d59;
}

.vp__error {
	height: 100%;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 20rpx;
	padding: 0 30rpx;
}

.vp__error-text {
	font-size: 24rpx;
	color: #5e5d59;
	text-align: center;
	line-height: 1.6;
}

/* 进度 */
.vp__progress {
	position: relative;
	z-index: 2;
	margin-top: 12rpx;
	width: 100%;
	display: flex;
	align-items: center;
	gap: 14rpx;
}

.vp__time {
	font-family: 'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace;
	font-size: 20rpx;
	color: #5e5d59;
	width: 80rpx;
	text-align: center;
	font-variant-numeric: tabular-nums;
}

.vp__slider {
	flex: 1;
	margin: 0 6rpx;
}

/* 控制：扁平方块按钮（10px 圆角） */
.vp__controls {
	position: relative;
	z-index: 2;
	margin-top: 16rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 40rpx;
}

.vp__ctrl {
	display: flex;
	align-items: center;
	justify-content: center;
	color: #141413;
}

.vp__ctrl--side {
	width: 88rpx;
	height: 88rpx;
	border-radius: 20rpx;
	font-size: 32rpx;
	background-color: #e8e6dc;
	border: 1rpx solid #dedcd1;
}

.vp__ctrl--main {
	width: 112rpx;
	height: 112rpx;
	border-radius: 20rpx;
	background-color: #141413;
	color: #faf9f5;
}

.vp__ctrl-icon {
	font-size: 40rpx;
	line-height: 1;
	color: #faf9f5;
}

.vp__queue {
	position: relative;
	z-index: 2;
	margin-top: 20rpx;
	width: 100%;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12rpx;
	font-family: 'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace;
	font-size: 18rpx;
	letter-spacing: 1rpx;
	color: #87867f;
}

.vp__qbtn {
	display: flex;
	align-items: center;
	gap: 8rpx;
	padding: 12rpx 20rpx;
	border: 1rpx solid #dedcd1;
	border-radius: 999rpx;
	background: #f5f4ed;
	color: #30302e;
	font-size: 20rpx;
	letter-spacing: 0;
	font-family: 'Inter', ui-sans-serif, system-ui, 'PingFang SC', sans-serif;
}

.vp__qbtn-icon { font-size: 22rpx; }

.vp__qmeta {
	font-size: 18rpx;
	color: #87867f;
	white-space: nowrap;
}

.vp__lyric-line { cursor: pointer; }

/* 队列抽屉 */
.vp__qmask {
	position: absolute;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	z-index: 20;
	background: rgba(20, 20, 19, 0.4);
	display: flex;
	flex-direction: column;
	justify-content: flex-end;
}

.vp__qsheet {
	background: #faf9f5;
	border-radius: 32rpx 32rpx 0 0;
	border-top: 1rpx solid #dedcd1;
	height: 74%;
	display: flex;
	flex-direction: column;
	padding: 28rpx 36rpx 0;
	box-sizing: border-box;
}

.vp__qsheet-head {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	gap: 20rpx;
}

.vp__qsheet-titles { display: flex; flex-direction: column; gap: 4rpx; }
.vp__qsheet-k { font-size: 18rpx; color: #87867f; }
.vp__qsheet-title { font-size: 36rpx; font-weight: 600; color: #141413; line-height: 1.3; }
.vp__qsheet-sub { font-size: 21rpx; color: #5e5d59; }

.vp__qtools {
	display: flex;
	flex-wrap: wrap;
	gap: 10rpx;
	margin: 20rpx 0 14rpx;
}

.vp__qtool {
	padding: 10rpx 20rpx;
	border-radius: 999rpx;
	background: #f5f4ed;
	border: 1rpx solid #dedcd1;
	font-size: 22rpx;
	color: #30302e;
}

.vp__qtool--danger { color: #b42318; border-color: rgba(180, 35, 24, 0.3); }

.vp__qlist { flex: 1; height: 0; }

.vp__qitem {
	display: flex;
	align-items: center;
	gap: 16rpx;
	padding: 16rpx 4rpx;
	border-bottom: 1rpx solid #e8e6dc;
}

.vp__qitem--on {
	background: #f5f4ed;
	margin: 0 -16rpx;
	padding: 16rpx 20rpx;
	border-radius: 16rpx;
	border-bottom-color: transparent;
}

.vp__qitem-cover { width: 78rpx; height: 78rpx; border-radius: 8rpx; background: #e8e6dc; flex-shrink: 0; }
.vp__qitem-cover--ph { display: flex; align-items: center; justify-content: center; font-size: 18rpx; color: #87867f; }
.vp__qitem-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4rpx; }
.vp__qitem-title { font-size: 25rpx; font-weight: 500; color: #141413; }
.vp__qitem--on .vp__qitem-title { font-weight: 700; }
.vp__qitem-artist { font-size: 21rpx; color: #5e5d59; }
.vp__qitem-side { display: flex; align-items: center; gap: 14rpx; flex-shrink: 0; }
.vp__qitem-now { font-size: 16rpx; color: #141413; letter-spacing: 1rpx; }
.vp__qitem-x { width: 44rpx; height: 44rpx; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: #e8e6dc; color: #5e5d59; font-size: 26rpx; line-height: 1; }
.vp__qpad { height: calc(40rpx + env(safe-area-inset-bottom)); }
</style>