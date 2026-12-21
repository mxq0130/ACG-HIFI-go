<template>
	<view>
		<!-- 底部迷你播放条：全局唯一音频驱动，切换页面不中断 -->
		<view v-if="track && !fullOpen" class="mp" :class="{ 'mp--tab': tab, 'mp--floating': floating }" @tap="onOpen">
			<view class="mp__progress">
				<view class="mp__progress-fill" :style="{ width: progressPct + '%' }"></view>
			</view>
			<view class="mp__cover-wrap">
				<image v-if="track.cover" class="mp__cover" :src="track.cover" mode="aspectFill" />
				<view v-else class="mp__cover mp__cover--fallback">
					<text class="mp__cover-text">GO</text>
				</view>
			</view>
			<view class="mp__info">
				<text class="mp__title ellipsis">{{ track.title }}</text>
				<text class="mp__sub ellipsis">{{ playerState.playing ? '正在播放' : (playerState.errorMsg ? '加载失败 · 点击查看' : '已暂停') }} · {{ track.artist }}</text>
			</view>
			<view class="mp__btn" hover-class="mp__hover" @tap.stop="togglePlay">
				<text v-if="playerState.loading" class="mp__icon">◌</text>
				<text v-else class="mp__icon">{{ playerState.playing ? '⏸' : '▶' }}</text>
			</view>
			<view class="mp__btn mp__btn--side" hover-class="mp__hover" @tap.stop="next">
				<text class="mp__icon mp__icon--side">⏭</text>
			</view>
		</view>

		<!-- 全屏黑胶播放器（仅当前页面激活时展示） -->
		<vinyl-player :page="page" />
	</view>
</template>

<script setup>
/**
 * MiniPlayer 全局迷你播放条 + 全屏黑胶播放器挂载点
 * - 音频实例位于 common/player.js（模块级单例），页面切换、组件销毁都不会中断播放
 * - 每个页面只需放置 <mini-player page="xxx" />，并在 onShow 调用 setActivePage('xxx')
 */
import { computed } from 'vue'
import { playerState, currentTrack, togglePlay, next, openFull } from '@/common/player.js'
import VinylPlayer from '@/components/vinyl-player/vinyl-player.vue'

const props = defineProps({
	page: { type: String, required: true },
	tab: { type: Boolean, default: false },
	floating: { type: Boolean, default: false }
})

const track = currentTrack
const fullOpen = computed(() => playerState.visible && playerState.activePage === props.page)
const progressPct = computed(() => {
	const d = playerState.durationSec || 0
	if (!d) return 0
	return Math.max(0, Math.min(100, (playerState.curSec / d) * 100))
})

function onOpen() {
	openFull()
}
</script>

<style scoped>
/* 迷你播放条：象牙纸底 + 发丝线，无阴影，扁平贴底 */
.mp {
	position: fixed;
	left: 24rpx;
	right: 24rpx;
	bottom: calc(24rpx + env(safe-area-inset-bottom));
	z-index: 900;
	display: flex;
	align-items: center;
	padding: 14rpx 16rpx;
	background-color: #faf9f5;
	border: 1rpx solid #dedcd1;
	border-radius: 16rpx;
	overflow: hidden;
	box-sizing: border-box;
}

/* Tab 页面：抬高到原生 tabBar 上方 */
.mp--tab {
	bottom: calc(128rpx + env(safe-area-inset-bottom));
}

.mp--floating {
	left: 32rpx;
	right: 32rpx;
}

.mp__progress {
	position: absolute;
	left: 0;
	top: 0;
	right: 0;
	height: 4rpx;
	background-color: #e8e6dc;
}

.mp__progress-fill {
	height: 100%;
	background-color: #141413;
	transition: width 0.25s linear;
}

.mp__cover-wrap {
	width: 80rpx;
	height: 80rpx;
	flex-shrink: 0;
	margin-right: 18rpx;
}

.mp__cover {
	width: 80rpx;
	height: 80rpx;
	border-radius: 8rpx;
	border: 1rpx solid #dedcd1;
	display: block;
}

.mp__cover--fallback {
	display: flex;
	align-items: center;
	justify-content: center;
	background-color: #e8e6dc;
}

.mp__cover-text {
	font-size: 22rpx;
	font-weight: 700;
	color: #141413;
}

.mp__info {
	flex: 1;
	min-width: 0;
	margin-right: 12rpx;
	display: flex;
	flex-direction: column;
}

.mp__title {
	font-size: 27rpx;
	font-weight: 600;
	color: #141413;
	line-height: 1.3;
}

.mp__sub {
	margin-top: 4rpx;
	font-size: 21rpx;
	color: #5e5d59;
	line-height: 1.3;
}

.mp__btn {
	width: 64rpx;
	height: 64rpx;
	border-radius: 16rpx;
	background-color: #141413;
	color: #faf9f5;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}

.mp__btn--side {
	margin-left: 10rpx;
	background-color: #e8e6dc;
	color: #30302e;
	border: 1rpx solid #dedcd1;
}

.mp__icon {
	font-size: 26rpx;
	line-height: 1;
	color: #faf9f5;
}

.mp__icon--side {
	color: #30302e;
	font-size: 24rpx;
}

.mp__hover {
	opacity: 0.75;
}
</style>