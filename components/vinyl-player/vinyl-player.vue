<template>
	<view v-if="show && track" class="vp">
		<!-- 暖色多层渐变氛围（Lovable 式轻柔色彩晕染） -->
		<view class="vp__wash"></view>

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
					<view v-for="(l, i) in lyricLines" :key="i" class="vp__lyric-line" :class="{ 'vp__lyric-line--active': i === activeLine }">
						{{ l.text }}
					</view>
				</view>
			</view>
		</view>

		<!-- 进度 -->
		<view class="vp__progress">
			<text class="vp__time">{{ formatDuration(playerState.curSec * 1000) }}</text>
			<slider class="vp__slider" :value="playerState.curSec" :max="playerState.durationSec || 1" activeColor="#1c1c1c" backgroundColor="#e5e2da" block-size="14" block-color="#1c1c1c" @change="onSeek" />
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
			<text>第 {{ playerState.index + 1 }} / {{ playerState.playlist.length }} 首 · 切换页面音乐不中断</text>
		</view>
	</view>
</template>

<script setup>
/**
 * VinylPlayer 全屏黑胶播放器（暖纸极简风）
 * 直接读写 common/player.js 全局 Store：切换页面 / 跳转详情时音频继续播放
 */
import { ref, computed, watch } from 'vue'
import { playerState, currentTrack, togglePlay, next, prev, seek, retry, closeFull } from '@/common/player.js'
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
	if (t && t._id) uni.navigateTo({ url: `/pages/detail/detail?type=album&id=${t._id}` })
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
	background-color: #f7f4ed;
	overflow: hidden;
	color: #1c1c1c;
}

/* 柔和暖色渐变晕染 */
.vp__wash {
	position: absolute;
	left: 0;
	top: -20%;
	right: 0;
	height: 75%;
	pointer-events: none;
	background:
		radial-gradient(60% 55% at 18% 18%, rgba(255, 176, 140, 0.42) 0%, rgba(255, 176, 140, 0) 70%),
		radial-gradient(55% 50% at 82% 12%, rgba(255, 214, 140, 0.40) 0%, rgba(255, 214, 140, 0) 70%),
		radial-gradient(60% 55% at 50% 40%, rgba(168, 196, 255, 0.32) 0%, rgba(168, 196, 255, 0) 72%);
	filter: blur(10px);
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
	width: 76rpx;
	height: 76rpx;
	border-radius: 50%;
	background-color: #f7f4ed;
	border: 1rpx solid #e5e2da;
	box-shadow: inset 0 1rpx 0 0 rgba(255, 255, 255, 0.6), 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
	display: flex;
	align-items: center;
	justify-content: center;
}

.vp__pill-icon {
	font-size: 38rpx;
	line-height: 1;
	color: #1c1c1c;
}

.vp__now {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 8rpx;
}

.vp__now-label {
	font-size: 21rpx;
	letter-spacing: 4rpx;
	color: #5f5f5d;
	font-weight: 600;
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
	border-radius: 4rpx;
	background-color: #1c1c1c;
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
	padding: 14rpx 26rpx;
	border-radius: 999rpx;
	font-size: 23rpx;
	color: #1c1c1c;
	border: 1rpx solid rgba(28, 28, 28, 0.4);
	background-color: transparent;
}

.vp__ghost--sm {
	padding: 12rpx 30rpx;
	font-size: 24rpx;
}

.vp__hover {
	opacity: 0.8;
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

.vp__shadow {
	position: absolute;
	width: 420rpx;
	height: 80rpx;
	bottom: 34rpx;
	border-radius: 50%;
	background: radial-gradient(ellipse at center, rgba(28, 28, 28, 0.22) 0%, rgba(28, 28, 28, 0) 70%);
	filter: blur(6px);
}

.vp__disc {
	position: relative;
	width: 440rpx;
	height: 440rpx;
	border-radius: 50%;
	background: repeating-radial-gradient(circle at 50% 50%, #161616 0rpx, #161616 5rpx, #242424 6rpx, #131313 11rpx);
	box-shadow: 0 24rpx 60rpx rgba(28, 28, 28, 0.28), 0 0 0 2rpx rgba(28, 28, 28, 0.08);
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
	border: 1rpx solid rgba(255, 255, 255, 0.06);
}

.vp__groove--1 { left: 28rpx; top: 28rpx; right: 28rpx; bottom: 28rpx; }
.vp__groove--2 { left: 64rpx; top: 64rpx; right: 64rpx; bottom: 64rpx; border-color: rgba(255, 255, 255, 0.1); }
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
	border: 6rpx solid #eceae4;
	background: linear-gradient(135deg, #f6c4a8, #f2ddb0 55%, #b9cdf2);
	display: flex;
	align-items: center;
	justify-content: center;
}

.vp__cover {
	width: 100%;
	height: 100%;
}

.vp__label-fallback {
	font-size: 54rpx;
	font-weight: 600;
	letter-spacing: 2rpx;
	color: #1c1c1c;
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
	background-color: #1c1c1c;
	border: 4rpx solid #f7f4ed;
}

.vp__shine {
	position: absolute;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	border-radius: 50%;
	background: conic-gradient(from 20deg, rgba(255, 255, 255, 0) 0deg, rgba(255, 255, 255, 0.14) 26deg, rgba(255, 255, 255, 0) 62deg, rgba(255, 255, 255, 0) 180deg, rgba(255, 255, 255, 0.08) 208deg, rgba(255, 255, 255, 0) 244deg);
	pointer-events: none;
}

/* 唱臂：细长炭黑 + 圆形底座 */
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
	background-color: #f7f4ed;
	border: 1rpx solid rgba(28, 28, 28, 0.35);
	box-shadow: inset 0 1rpx 0 0 rgba(255, 255, 255, 0.7), 0 6rpx 16rpx rgba(28, 28, 28, 0.14);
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
	background-color: #1c1c1c;
}

.vp__arm-rod {
	position: absolute;
	left: 56rpx;
	top: 46rpx;
	width: 8rpx;
	height: 128rpx;
	border-radius: 8rpx;
	background-color: #1c1c1c;
}

.vp__arm-head {
	position: absolute;
	left: 43rpx;
	top: 164rpx;
	width: 34rpx;
	height: 56rpx;
	border-radius: 10rpx;
	background-color: #1c1c1c;
	border: 6rpx solid #f7f4ed;
	box-shadow: 0 6rpx 14rpx rgba(28, 28, 28, 0.2);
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
	font-size: 42rpx;
	font-weight: 600;
	letter-spacing: -1rpx;
	line-height: 1.2;
	color: #1c1c1c;
	text-align: center;
}

.vp__artist {
	margin-top: 10rpx;
	max-width: 100%;
	font-size: 26rpx;
	color: #5f5f5d;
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
	padding: 4rpx 18rpx;
	border-radius: 999rpx;
	font-size: 20rpx;
	color: #5f5f5d;
	border: 1rpx solid #e5e2da;
	background-color: rgba(247, 244, 237, 0.8);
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
	color: rgba(28, 28, 28, 0.3);
	transition: color 0.35s ease, font-size 0.35s ease;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	padding: 0 12rpx;
}

.vp__lyric-line--active {
	color: #1c1c1c;
	font-size: 32rpx;
	font-weight: 600;
	letter-spacing: -0.5rpx;
}

.vp__lyric-empty {
	height: 100%;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 26rpx;
	color: #5f5f5d;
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
	color: #5f5f5d;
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
	font-size: 22rpx;
	color: #5f5f5d;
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
	margin-top: 14rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 56rpx;
}

.vp__ctrl {
	display: flex;
	align-items: center;
	justify-content: center;
	color: #1c1c1c;
}

.vp__ctrl--side {
	width: 92rpx;
	height: 92rpx;
	border-radius: 50%;
	font-size: 34rpx;
	border: 1rpx solid rgba(28, 28, 28, 0.4);
	background-color: #f7f4ed;
}

.vp__ctrl--main {
	width: 128rpx;
	height: 128rpx;
	border-radius: 50%;
	background-color: #1c1c1c;
	color: #fcfbf8;
	box-shadow: inset 0 1rpx 0 0 rgba(255, 255, 255, 0.2), inset 0 0 0 1rpx rgba(0, 0, 0, 0.2), 0 10rpx 28rpx rgba(28, 28, 28, 0.22);
}

.vp__ctrl-icon {
	font-size: 44rpx;
	line-height: 1;
	color: #fcfbf8;
}

.vp__queue {
	position: relative;
	z-index: 2;
	margin-top: 18rpx;
	font-size: 21rpx;
	color: rgba(28, 28, 28, 0.42);
}
</style>