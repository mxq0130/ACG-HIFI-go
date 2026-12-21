<template>
	<view class="item-card" hover-class="item-card--hover" @tap="onTap">
		<!-- 封面 -->
		<view class="item-card__cover">
			<image v-if="item.cover" class="item-card__img" :src="item.cover" mode="aspectFill" />
			<view v-else class="item-card__fallback">
				<text class="item-card__fallback-icon">{{ type === 'gear' ? '🎧' : '💿' }}</text>
				<text class="item-card__fallback-text">{{ fallbackText }}</text>
			</view>
		</view>

		<!-- 主体 -->
		<view class="item-card__body">
			<view class="item-card__title ellipsis">{{ title }}</view>
			<view class="item-card__sub ellipsis">{{ sub }}</view>
			<view class="item-card__meta">
				<rate-stars :value="stars" :size="22" />
				<text class="item-card__score">{{ scoreText }}</text>
				<text class="item-card__dot">·</text>
				<text class="item-card__likes">♥ {{ item.likes || 0 }}</text>
			</view>
			<view class="item-card__tags" v-if="tags.length">
				<text class="item-card__tag" v-for="t in tags" :key="t"># {{ t }}</text>
			</view>
		</view>

		<!-- 右侧 -->
		<view class="item-card__side">
			<text class="item-card__side-main">{{ sideMain }}</text>
			<text class="item-card__side-sub ellipsis">{{ sideSub }}</text>
		</view>
	</view>
</template>

<script setup>
/**
 * ItemCard 通用条目卡片（暖纸风格：奶油底 + 细边框 + 12px 圆角）
 * 复用场景：装备列表 / 搜索结果 / 我的柜子
 */
import { computed } from 'vue'
import { formatPrice } from '@/common/format.js'

const props = defineProps({
	item: { type: Object, default: () => ({}) },
	type: { type: String, default: 'gear' }
})

const emit = defineEmits(['tap'])

const title = computed(() => (props.type === 'gear' ? props.item.name : props.item.title) || '未命名')

const sub = computed(() => {
	if (props.type === 'gear') return [props.item.brand, props.item.category].filter(Boolean).join(' · ')
	return [props.item.artist, props.item.album].filter(Boolean).join(' · ')
})

const stars = computed(() => {
	if (props.type === 'gear') return (Number(props.item.overall) || 0) / 2
	return (Number(props.item.rating) || 0) / 2
})

const scoreText = computed(() => {
	const raw = props.type === 'gear' ? props.item.overall : props.item.rating
	return raw === undefined || raw === null ? '—' : Number(raw).toFixed(1)
})

const tags = computed(() => (Array.isArray(props.item.tags) ? props.item.tags.slice(0, 2) : []))

const fallbackText = computed(() => {
	if (props.type === 'gear') return (props.item.brand || props.item.name || 'GEAR').slice(0, 3)
	return (props.item.title || props.item.artist || 'ACG').slice(0, 3)
})

const sideMain = computed(() => {
	if (props.type === 'gear') return formatPrice(props.item.price)
	return props.item.year ? props.item.year + ' 年' : '—'
})

const sideSub = computed(() => {
	if (props.type === 'gear') {
		const w = props.item.wearing || ''
		return w && w !== props.item.category ? w : ''
	}
	return props.item.category || ''
})

function onTap() {
	emit('tap', props.item)
}
</script>

<style scoped>
.item-card {
	display: flex;
	align-items: center;
	padding: 20rpx;
	background-color: #f7f4ed;
	border-radius: 24rpx;
	border: 1rpx solid #eceae4;
	margin-bottom: 20rpx;
	transition: border-color 0.15s ease, opacity 0.15s ease;
}

.item-card--hover {
	border-color: rgba(28, 28, 28, 0.3);
	opacity: 0.86;
}

.item-card__cover {
	position: relative;
	width: 152rpx;
	height: 152rpx;
	border-radius: 16rpx;
	overflow: hidden;
	flex-shrink: 0;
	margin-right: 22rpx;
	border: 1rpx solid #eceae4;
	background-color: #eceae4;
}

.item-card__img {
	width: 100%;
	height: 100%;
}

.item-card__fallback {
	width: 100%;
	height: 100%;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	background-color: #eceae4;
}

.item-card__fallback-icon {
	font-size: 44rpx;
	line-height: 1;
}

.item-card__fallback-text {
	margin-top: 6rpx;
	font-size: 20rpx;
	color: rgba(28, 28, 28, 0.6);
	font-weight: 600;
	letter-spacing: 1rpx;
}

.item-card__body {
	flex: 1;
	min-width: 0;
}

.item-card__title {
	font-size: 30rpx;
	font-weight: 600;
	color: #1c1c1c;
	line-height: 1.3;
}

.item-card__sub {
	margin-top: 6rpx;
	font-size: 23rpx;
	color: #5f5f5d;
}

.item-card__meta {
	display: flex;
	align-items: center;
	margin-top: 12rpx;
}

.item-card__score {
	margin-left: 10rpx;
	font-size: 23rpx;
	font-weight: 600;
	color: #1c1c1c;
}

.item-card__dot {
	margin: 0 10rpx;
	color: rgba(28, 28, 28, 0.3);
}

.item-card__likes {
	font-size: 22rpx;
	color: #5f5f5d;
}

.item-card__tags {
	margin-top: 12rpx;
	display: flex;
	gap: 10rpx;
	overflow: hidden;
	max-height: 38rpx;
}

.item-card__tag {
	font-size: 20rpx;
	color: #5f5f5d;
	padding: 2rpx 14rpx;
	border-radius: 999rpx;
	border: 1rpx solid #eceae4;
	white-space: nowrap;
}

.item-card__side {
	width: 132rpx;
	flex-shrink: 0;
	margin-left: 12rpx;
	display: flex;
	flex-direction: column;
	align-items: flex-end;
}

.item-card__side-main {
	font-size: 27rpx;
	font-weight: 600;
	color: #1c1c1c;
	text-align: right;
}

.item-card__side-sub {
	margin-top: 8rpx;
	max-width: 132rpx;
	font-size: 20rpx;
	color: rgba(28, 28, 28, 0.45);
	text-align: right;
}
</style>