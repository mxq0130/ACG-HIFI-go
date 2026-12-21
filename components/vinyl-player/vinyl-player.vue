<template>
	<view v-if="visible && current" class="vp" :style="{ '--accent': current.theme || '#7c5cff' }">
		<!-- 氛围背景 -->
		<view class="vp__bg">
			<image class="vp__bg-img" :src="current.cover" mode="aspectFill" />
			<view class="vp__bg-mask"></view>
			<view class="vp__glow vp__glow--a"></view>
			<view class="vp__glow vp__glow--b"></view>
		</view>

		<!-- 顶栏 -->
		<view class="vp__top">
			<view class="vp__close" hover-class="vp__hover" @tap="onClose">
				<text class="vp__close-icon">⌄</text>
			</view>
			<view class="vp__now">
				<text class="vp__now-label">NOW PLAYING</text>
				<text class="vp__now-sub">二次元唱片墙 · 网易云外链音源</text>
			</view>
			<view class="vp__detail" hover-class="vp__hover" @tap="onDetail">乐评 ⓘ</view>
		</view>

		<!-- 唱机舞台 -->
		<view class="vp__stage">
			<view class="vp__halo"></view>
			<!-- 黑胶唱片 -->
			<view class="vp__disc" :class="{ 'vp__disc--playing': playing }">
				<view class="vp__groove vp__groove--1"></view>
				<view class="vp__groove vp__groove--2"></view>
				<view class="vp__groove vp__groove--3"></view>
				<view class="vp__label">
					<image class="vp__cover" :src="current.cover" mode="aspectFill" />
					<view class="vp__spindle"></view>
				</view>
				<view class="vp__shine"></view>
			</view>
			<!-- 唱臂 -->
			<view class="vp__arm" :class="{ 'vp__arm--down': playing }">
				<view class="vp__arm-base"></view>
				<view class="vp__arm-rod"></view>
				<view class="vp__arm-head"></view>
			</view>
			<!-- 均衡器 -->
			<view class="vp__eq" :class="{ 'vp__eq--paused': !playing }">
				<view class="vp__eq-bar" v-for="n in 7" :key="n" :style="{ animationDelay: (n * 0.11) + 's', animationDuration: (0.62 + (n % 3) * 0.18) + 's' }"></view>
			</view>
		</view>

		<!-- 歌曲信息 -->
		<view class="vp__info">
			<text class="vp__title ellipsis">{{ current.title }}</text>
			<text class="vp__artist ellipsis">{{ current.artist }}</text>
			<view class="vp__badges">
				<text class="vp__badge" :style="{ borderColor: (current.theme || '#7c5cff') }">{{ current.category }}</text>
				<text v-if="current.album" class="vp__badge">《{{ current.album }}》</text>
				<text v-if="current.year" class="vp__badge">{{ current.year }}</text>
			</view>
		</view>

		<!-- 歌词 -->
		<view class="vp__lyrics">
			<view v-if="errorMsg" class="vp__error">
				<text class="vp__error-icon">⚠️</text>
				<text class="vp__error-text">{{ errorMsg }}</text>
				<view class="vp__retry" hover-class="vp__hover" @tap="reload">重试 / 重新加载</view>
			</view>
			<view v-else-if="!lyricLines.length" class="vp__lyric-empty">🎼 纯音乐 / 暂无歌词，请静静聆听</view>
			<view v-else class="vp__lyric-window">
				<view class="vp__lyric-track" :style="{ transform: 'translateY(' + lyricOffset + 'rpx)' }">
					<view v-for="(l, i) in lyricLines" :key="i" class="vp__lyric-line" :class="{ 'vp__lyric-line--active': i === activeLine, 'vp__lyric-line--near': Math.abs(i - activeLine) === 1 }">
						{{ l.text }}
					</view>
				</view>
			</view>
		</view>

		<!-- 进度 -->
		<view class="vp__progress">
			<text class="vp__time">{{ formatDuration(curSec * 1000) }}</text>
			<slider class="vp__slider" :value="curSec" :max="durationSec || 1" activeColor="#ff5c8a" backgroundColor="rgba(255,255,255,0.16)" block-size="14" block-color="#ffffff" @change="onSeek" />
			<text class="vp__time">{{ formatDuration((durationSec || 0) * 1000) }}</text>
		</view>

		<!-- 控制 -->
		<view class="vp__controls">
			<view class="vp__ctrl vp__ctrl--side" hover-class="vp__hover" @tap="prev"><text>⏮</text></view>
			<view class="vp__ctrl vp__ctrl--main" hover-class="vp__hover" @tap="togglePlay">
				<text v-if="loading" class="vp__ctrl-icon">◌</text>
				<text v-else class="vp__ctrl-icon">{{ playing ? '⏸' : '▶' }}</text>
			</view>
			<view class="vp__ctrl vp__ctrl--side" hover-class="vp__hover" @tap="next"><text>⏭</text></view>
		</view>
		<view class="vp__queue">
			<text class="vp__queue-text">唱片墙 · 第 {{ index + 1 }} / {{ playlist.length }} 张</text>
			<text class="vp__queue-src">音源：music.163.com 外链 · id {{ current.neteaseId || '—' }}</text>
		</view>
	</view>
</template>

<script setup>
/**
 * VinylPlayer 唱片墙沉浸式播放器（一镜到底的黑胶舞台）
 * 动效：黑胶旋转 · 唱臂起落 · 7 段均衡器律动 · LRC 歌词逐行居中滚动 · 唱片封面色氛围光
 * 音源：网易云音乐官方外链 https://music.163.com/song/media/outer/url?id=<neteaseId>.mp3
 */
import { ref, computed, watch, onUnmounted, getCurrentInstance } from 'vue'
import { neteaseAudioUrl } from '@/common/constants.js'
import { formatDuration } from '@/common/format.js'

const props = defineProps({
	visible: { type: Boolean, default: false },
	playlist: { type: Array, default: () => [] },
	index: { type: Number, default: 0 }
})
const emit = defineEmits(['close', 'change', 'detail'])

const instance = getCurrentInstance()
let audio = null
const playing = ref(false)
const loading = ref(false)
const curSec = ref(0)
const durationSec = ref(0)
const errorMsg = ref('')

const current = computed(() => props.playlist[props.index] || null)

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
	// 同一时间点去重
	return out.filter((x, i) => i === 0 || x.t !== out[i - 1].t)
}

const lyricLines = computed(() => {
	// 开头的「作词/作曲」元信息保留，方便展示
	return parseLrc(current.value && current.value.lyrics)
})

const activeLine = computed(() => {
	const arr = lyricLines.value
	if (!arr.length) return -1
	let lo = 0, hi = arr.length - 1, ans = 0
	while (lo <= hi) {
		const mid = (lo + hi) >> 1
		if (arr[mid].t <= curSec.value + 0.15) { ans = mid; lo = mid + 1 } else hi = mid - 1
	}
	return ans
})

/** 歌词轨道位移：让当前行落在 5 行窗口正中间（每行 64rpx，窗口 320rpx） */
const lyricOffset = computed(() => {
	const idx = Math.max(0, activeLine.value)
	return 160 - idx * 64 - 32
})

function ensureAudio() {
	if (audio) return
	audio = uni.createInnerAudioContext()
	audio.obeyMuteSwitch = false
	audio.onPlay(() => { playing.value = true; loading.value = false })
	audio.onPause(() => { playing.value = false })
	audio.onStop(() => { playing.value = false })
	audio.onWaiting(() => { loading.value = true })
	audio.onCanplay(() => { loading.value = false })
	audio.onTimeUpdate(() => {
		if (!audio) return
		curSec.value = audio.currentTime || 0
		if (audio.duration && isFinite(audio.duration) && audio.duration > 0) durationSec.value = audio.duration
	})
	audio.onEnded(() => { next() })
	audio.onError((err) => {
		console.warn('[VinylPlayer] audio error', err)
		loading.value = false
		playing.value = false
		errorMsg.value = '外链音源加载失败（可能为 VIP / 版权受限曲目），换一首试试'
	})
}

function loadTrack(autoplay = true) {
	const item = current.value
	if (!item) return
	errorMsg.value = ''
	curSec.value = 0
	durationSec.value = (Number(item.duration) || 0) / 1000
	if (!item.neteaseId) {
		playing.value = false
		errorMsg.value = '这首唱片没有绑定网易云歌曲 ID，无法播放外链音源'
		return
	}
	ensureAudio()
	loading.value = true
	try {
		audio.stop()
	} catch (e) {}
	audio.src = neteaseAudioUrl(item.neteaseId)
	if (autoplay) audio.play()
}

function reload() {
	loadTrack(true)
}

function togglePlay() {
	if (errorMsg.value) { reload(); return }
	if (!current.value || !current.value.neteaseId) { reload(); return }
	ensureAudio()
	if (playing.value) audio.pause()
	else {
		if (!audio.src) loadTrack(true)
		else audio.play()
	}
}

function next() {
	if (!props.playlist.length) return
	emit('change', (props.index + 1) % props.playlist.length)
}

function prev() {
	if (!props.playlist.length) return
	emit('change', (props.index - 1 + props.playlist.length) % props.playlist.length)
}

function onSeek(e) {
	const val = Number(e && e.detail && e.detail.value)
	if (!isFinite(val)) return
	curSec.value = val
	if (audio) audio.seek(val)
}

function onClose() {
	if (audio) {
		try { audio.pause() } catch (e) {}
	}
	playing.value = false
	emit('close')
}

function onDetail() {
	if (current.value) emit('detail', current.value)
}

watch(
	() => props.visible,
	(v) => {
		if (v && current.value) loadTrack(true)
		else if (!v && audio) {
			try { audio.pause() } catch (e) {}
			playing.value = false
		}
	}
)

watch(
	() => props.index,
	() => {
		if (props.visible) loadTrack(true)
	}
)

onUnmounted(() => {
	if (audio) {
		try { audio.stop(); audio.destroy() } catch (e) {}
		audio = null
	}
})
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
	padding: 28rpx 40rpx calc(28rpx + env(safe-area-inset-bottom));
	background-color: #070816;
	overflow: hidden;
	color: #f2f3ff;
	--accent: #7c5cff;
}

/* 背景 */
.vp__bg {
	position: absolute;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	z-index: 0;
}

.vp__bg-img {
	width: 100%;
	height: 100%;
	transform: scale(1.25);
	filter: blur(46px) saturate(1.4);
	opacity: 0.42;
}

.vp__bg-mask {
	position: absolute;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	background: radial-gradient(circle at 50% 30%, rgba(10, 12, 30, 0.25), rgba(6, 7, 18, 0.94) 74%);
}

.vp__glow {
	position: absolute;
	border-radius: 50%;
	filter: blur(70px);
	opacity: 0.4;
}

.vp__glow--a {
	width: 420rpx;
	height: 420rpx;
	left: -120rpx;
	top: 12%;
	background: var(--accent);
	animation: vp-float 7s ease-in-out infinite;
}

.vp__glow--b {
	width: 360rpx;
	height: 360rpx;
	right: -100rpx;
	bottom: 16%;
	background: #22d3ee;
	animation: vp-float 9s ease-in-out infinite reverse;
}

@keyframes vp-float {
	0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
	50% { transform: translate3d(30rpx, -40rpx, 0) scale(1.12); }
}

/* 顶栏 */
.vp__top {
	position: relative;
	z-index: 2;
	width: 100%;
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding-top: 12rpx;
}

.vp__close {
	width: 76rpx;
	height: 76rpx;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.08);
	border: 1rpx solid rgba(255, 255, 255, 0.12);
	display: flex;
	align-items: center;
	justify-content: center;
}

.vp__close-icon {
	font-size: 40rpx;
	line-height: 1;
	color: #ffffff;
}

.vp__now {
	display: flex;
	flex-direction: column;
	align-items: center;
}

.vp__now-label {
	font-size: 22rpx;
	letter-spacing: 4rpx;
	color: #ffc857;
	font-weight: 700;
}

.vp__now-sub {
	font-size: 19rpx;
	color: #8b90b3;
	margin-top: 2rpx;
}

.vp__detail {
	padding: 12rpx 22rpx;
	border-radius: 999rpx;
	font-size: 22rpx;
	color: #e6e3ff;
	background: rgba(255, 255, 255, 0.08);
	border: 1rpx solid rgba(255, 255, 255, 0.12);
}

.vp__hover {
	opacity: 0.82;
	transform: scale(0.96);
}

/* 唱机舞台 */
.vp__stage {
	position: relative;
	z-index: 2;
	width: 560rpx;
	height: 560rpx;
	margin-top: 18rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}

.vp__halo {
	position: absolute;
	width: 520rpx;
	height: 520rpx;
	border-radius: 50%;
	background: radial-gradient(circle, rgba(124, 92, 255, 0.30) 0%, rgba(34, 211, 238, 0.12) 46%, rgba(0, 0, 0, 0) 70%);
	animation: vp-breathe 3.6s ease-in-out infinite;
}

@keyframes vp-breathe {
	0%, 100% { transform: scale(1); opacity: 0.8; }
	50% { transform: scale(1.08); opacity: 1; }
}

.vp__disc {
	position: relative;
	width: 440rpx;
	height: 440rpx;
	border-radius: 50%;
	background: repeating-radial-gradient(circle at 50% 50%, #12131c 0rpx, #12131c 5rpx, #1c1e2c 6rpx, #101119 11rpx);
	box-shadow: 0 24rpx 80rpx rgba(0, 0, 0, 0.7), 0 0 0 8rpx rgba(255, 255, 255, 0.04), inset 0 0 40rpx rgba(0, 0, 0, 0.8);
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
	border: 1rpx solid rgba(255, 255, 255, 0.055);
}

.vp__groove--1 { left: 28rpx; top: 28rpx; right: 28rpx; bottom: 28rpx; }
.vp__groove--2 { left: 64rpx; top: 64rpx; right: 64rpx; bottom: 64rpx; border-color: rgba(255, 255, 255, 0.09); }
.vp__groove--3 { left: 100rpx; top: 100rpx; right: 100rpx; bottom: 100rpx; }

.vp__label {
	position: absolute;
	left: 50%;
	top: 50%;
	width: 240rpx;
	height: 240rpx;
	margin-left: -120rpx;
	margin-top: -120rpx;
	border-radius: 50%;
	overflow: hidden;
	border: 6rpx solid rgba(255, 255, 255, 0.14);
	box-shadow: 0 0 30rpx rgba(0, 0, 0, 0.6);
	background: #1a1c30;
}

.vp__cover {
	width: 100%;
	height: 100%;
}

.vp__spindle {
	position: absolute;
	left: 50%;
	top: 50%;
	width: 24rpx;
	height: 24rpx;
	margin-left: -12rpx;
	margin-top: -12rpx;
	border-radius: 50%;
	background: #0b0c16;
	border: 4rpx solid rgba(255, 255, 255, 0.5);
}

.vp__shine {
	position: absolute;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	border-radius: 50%;
	background: conic-gradient(from 20deg, rgba(255, 255, 255, 0) 0deg, rgba(255, 255, 255, 0.16) 26deg, rgba(255, 255, 255, 0) 62deg, rgba(255, 255, 255, 0) 180deg, rgba(255, 255, 255, 0.10) 208deg, rgba(255, 255, 255, 0) 244deg);
	pointer-events: none;
}

/* 唱臂：以右上角底座为轴心，播放时由 -24° 旋落到 +4° */
.vp__arm {
	position: absolute;
	right: 16rpx;
	top: 12rpx;
	width: 140rpx;
	height: 440rpx;
	transform-origin: 70rpx 44rpx;
	transform: rotate(-24deg);
	transition: transform 0.7s cubic-bezier(0.34, 1.3, 0.5, 1);
	pointer-events: none;
	z-index: 4;
}

.vp__arm--down {
	transform: rotate(4deg);
}

.vp__arm-base {
	position: absolute;
	left: 30rpx;
	top: 4rpx;
	width: 80rpx;
	height: 80rpx;
	border-radius: 50%;
	background: radial-gradient(circle at 35% 30%, #f5f6ff, #9aa0bb 55%, #3b3f63 100%);
	box-shadow: 0 8rpx 22rpx rgba(0, 0, 0, 0.6), 0 0 0 4rpx rgba(255, 255, 255, 0.08);
}

.vp__arm-base::after {
	content: '';
	position: absolute;
	left: 50%;
	top: 50%;
	width: 22rpx;
	height: 22rpx;
	margin-left: -11rpx;
	margin-top: -11rpx;
	border-radius: 50%;
	background-color: #2a2d4a;
}

.vp__arm-rod {
	position: absolute;
	left: 63rpx;
	top: 40rpx;
	width: 14rpx;
	height: 292rpx;
	border-radius: 8rpx;
	background: linear-gradient(90deg, #8f95b5, #ffffff 42%, #7a80a3);
	transform-origin: 50% 0;
	transform: rotate(24deg);
	box-shadow: 0 6rpx 16rpx rgba(0, 0, 0, 0.55);
}

.vp__arm-head {
	position: absolute;
	left: -68rpx;
	top: 270rpx;
	width: 40rpx;
	height: 72rpx;
	border-radius: 12rpx;
	background: linear-gradient(160deg, #ff5c8a, #7c5cff);
	transform: rotate(24deg);
	box-shadow: 0 8rpx 18rpx rgba(0, 0, 0, 0.55), 0 0 18rpx rgba(255, 92, 138, 0.45);
}

/* 均衡器 */
.vp__eq {
	position: absolute;
	left: 50%;
	bottom: -10rpx;
	margin-left: -90rpx;
	width: 180rpx;
	height: 64rpx;
	display: flex;
	align-items: flex-end;
	justify-content: space-between;
	z-index: 3;
}

.vp__eq-bar {
	width: 14rpx;
	height: 64rpx;
	border-radius: 8rpx;
	background: linear-gradient(180deg, #22d3ee, #7c5cff 55%, #ff5c8a);
	transform-origin: 50% 100%;
	animation: vp-eq 0.8s ease-in-out infinite alternate;
}

.vp__eq--paused .vp__eq-bar {
	animation-play-state: paused;
	transform: scaleY(0.28);
}

@keyframes vp-eq {
	0% { transform: scaleY(0.22); }
	50% { transform: scaleY(0.95); }
	100% { transform: scaleY(0.4); }
}

/* 歌曲信息 */
.vp__info {
	position: relative;
	z-index: 2;
	margin-top: 12rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	width: 100%;
}

.vp__title {
	max-width: 100%;
	font-size: 40rpx;
	font-weight: 800;
	color: #ffffff;
	letter-spacing: 1rpx;
	text-align: center;
}

.vp__artist {
	margin-top: 8rpx;
	max-width: 100%;
	font-size: 26rpx;
	color: #b9bede;
	text-align: center;
}

.vp__badges {
	margin-top: 14rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-wrap: wrap;
	gap: 10rpx;
}

.vp__badge {
	padding: 4rpx 18rpx;
	border-radius: 999rpx;
	font-size: 20rpx;
	color: #d9dcf5;
	background: rgba(255, 255, 255, 0.06);
	border: 1rpx solid rgba(255, 255, 255, 0.12);
}

/* 歌词 */
.vp__lyrics {
	position: relative;
	z-index: 2;
	margin-top: 18rpx;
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
	color: rgba(200, 204, 235, 0.42);
	transition: color 0.35s ease, font-size 0.35s ease, transform 0.35s ease;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	padding: 0 12rpx;
}

.vp__lyric-line--near {
	color: rgba(215, 219, 248, 0.72);
}

.vp__lyric-line--active {
	color: #ffffff;
	font-size: 31rpx;
	font-weight: 700;
	text-shadow: 0 0 22rpx rgba(255, 92, 138, 0.55), 0 0 42rpx rgba(124, 92, 255, 0.45);
	transform: scale(1.04);
}

.vp__lyric-empty {
	height: 100%;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 26rpx;
	color: #8b90b3;
}

.vp__error {
	height: 100%;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 14rpx;
}

.vp__error-icon {
	font-size: 46rpx;
}

.vp__error-text {
	font-size: 24rpx;
	color: #ff8fa8;
	text-align: center;
	padding: 0 30rpx;
}

.vp__retry {
	margin-top: 6rpx;
	padding: 10rpx 32rpx;
	border-radius: 999rpx;
	font-size: 24rpx;
	color: #ffffff;
	background: linear-gradient(120deg, #7c5cff, #ff5c8a);
}

/* 进度条 */
.vp__progress {
	position: relative;
	z-index: 2;
	margin-top: 14rpx;
	width: 100%;
	display: flex;
	align-items: center;
	gap: 14rpx;
}

.vp__time {
	font-size: 22rpx;
	color: #9aa0bb;
	width: 76rpx;
	text-align: center;
	font-variant-numeric: tabular-nums;
}

.vp__slider {
	flex: 1;
	margin: 0 6rpx;
}

/* 控制 */
.vp__controls {
	position: relative;
	z-index: 2;
	margin-top: 12rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 70rpx;
}

.vp__ctrl {
	display: flex;
	align-items: center;
	justify-content: center;
	color: #ffffff;
}

.vp__ctrl--side {
	width: 92rpx;
	height: 92rpx;
	border-radius: 50%;
	font-size: 36rpx;
	background: rgba(255, 255, 255, 0.07);
	border: 1rpx solid rgba(255, 255, 255, 0.12);
}

.vp__ctrl--main {
	width: 136rpx;
	height: 136rpx;
	border-radius: 50%;
	background: linear-gradient(135deg, #7c5cff 0%, #ff5c8a 60%, #ffc857 100%);
	box-shadow: 0 16rpx 44rpx rgba(255, 92, 138, 0.42), 0 0 0 10rpx rgba(124, 92, 255, 0.14);
}

.vp__ctrl-icon {
	font-size: 46rpx;
	line-height: 1;
	color: #ffffff;
}

.vp__queue {
	position: relative;
	z-index: 2;
	margin-top: 16rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 4rpx;
}

.vp__queue-text {
	font-size: 21rpx;
	color: #7d82a0;
}

.vp__queue-src {
	font-size: 19rpx;
	color: #4f5477;
}
</style>