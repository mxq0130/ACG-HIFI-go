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
.mp {
	position: fixed;
	left: 24rpx;
	right: 24rpx;
	bottom: calc(24rpx + env(safe-area-inset-bottom));
	z-index: 900;
	display: flex;
	align-items: center;
	padding: 16rpx 20rpx;
	background-color: rgba(252, 251, 248, 0.96);
	border: 1rpx solid #eceae4;
	border-radius: 28rpx;
	box-shadow: 0 12rpx 32rpx rgba(28, 28, 28, 0.12), 0 2rpx 6rpx rgba(28, 28, 28, 0.05);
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
	background-color: rgba(28, 28, 28, 0.06);
}

.mp__progress-fill {
	height: 100%;
	background-color: #1c1c1c;
	transition: width 0.25s linear;
}

.mp__cover-wrap {
	width: 84rpx;
	height: 84rpx;
	flex-shrink: 0;
	margin-right: 18rpx;
}

.mp__cover {
	width: 84rpx;
	height: 84rpx;
	border-radius: 14rpx;
	border: 1rpx solid #eceae4;
	display: block;
}

.mp__cover--fallback {
	display: flex;
	align-items: center;
	justify-content: center;
	background: linear-gradient(135deg, #f6c4a8, #f2ddb0 55%, #b9cdf2);
}

.mp__cover-text {
	font-size: 24rpx;
	font-weight: 600;
	color: #1c1c1c;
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
	color: #1c1c1c;
	letter-spacing: -0.3rpx;
	line-height: 1.3;
}

.mp__sub {
	margin-top: 6rpx;
	font-size: 21rpx;
	color: #5f5f5d;
	line-height: 1.3;
}

.mp__btn {
	width: 72rpx;
	height: 72rpx;
	border-radius: 50%;
	background-color: #1c1c1c;
	color: #fcfbf8;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
	box-shadow: inset 0 1rpx 0 0 rgba(255, 255, 255, 0.2), 0 2rpx 6rpx rgba(28, 28, 28, 0.16);
}

.mp__btn--side {
	margin-left: 12rpx;
	background-color: #f7f4ed;
	color: #1c1c1c;
	border: 1rpx solid rgba(28, 28, 28, 0.35);
	box-shadow: none;
}

.mp__icon {
	font-size: 28rpx;
	line-height: 1;
	color: #fcfbf8;
}

.mp__icon--side {
	color: #1c1c1c;
	font-size: 26rpx;
}

.mp__hover {
	opacity: 0.8;
}
</style>