<template>
	<view class="item-card" hover-class="item-card--hover" @tap="onTap">
		<!-- 封面 -->
		<view class="item-card__cover" :class="'tone-' + tone">
			<image v-if="item.cover" class="item-card__img" :src="item.cover" mode="aspectFill" />
			<view v-else class="item-card__fallback">
				<text class="item-card__fallback-icon">{{ type === 'gear' ? '🎧' : '💿' }}</text>
				<text class="item-card__fallback-text">{{ fallbackText }}</text>
			</view>
			<text class="item-card__badge">{{ item.category || (type === 'gear' ? '装备' : '唱片') }}</text>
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
				<text class="chip chip--sm item-card__tag" v-for="t in tags" :key="t">#{{ t }}</text>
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
 * ItemCard 通用条目卡片
 * 复用场景：首页热门榜 / 装备列表 / 唱片列表 / 搜索结果 / 我的柜子
 */
import { computed } from 'vue'
import { formatPrice, colorIndex } from '@/common/format.js'

const props = defineProps({
	item: { type: Object, default: () => ({}) },
	type: { type: String, default: 'gear' }
})

const emit = defineEmits(['tap'])

const tone = computed(() => colorIndex(props.item.brand || props.item.artist || props.item.title || props.item.name))

const title = computed(() => (props.type === 'gear' ? props.item.name : props.item.title) || '未命名')

const sub = computed(() => {
	if (props.type === 'gear') {
		return [props.item.brand, props.item.owner === 'official' ? '官方图鉴' : ''] .filter(Boolean).join(' · ')
	}
	return [props.item.artist, props.item.source].filter(Boolean).join(' · ')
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
	return props.item.year ? props.item.year + '年' : '—'
})

const sideSub = computed(() => {
	if (props.type === 'gear') return (props.item.specLabel || props.item.brand || '').slice(0, 5)
	return props.item.artist || ''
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
	background-color: #171a2e;
	border-radius: 24rpx;
	border: 1rpx solid rgba(255, 255, 255, 0.06);
	margin-bottom: 20rpx;
	transition: transform 0.15s ease, background-color 0.15s ease;
}

.item-card--hover {
	background-color: #1d2140;
	transform: scale(0.99);
}

.item-card__cover {
	position: relative;
	width: 150rpx;
	height: 150rpx;
	border-radius: 18rpx;
	overflow: hidden;
	flex-shrink: 0;
	margin-right: 20rpx;
}

.item-card__img {
	width: 100%;
	height: 100%;
}

.tone-0 { background: linear-gradient(135deg, #4338ca, #7c3aed); }
.tone-1 { background: linear-gradient(135deg, #0e7490, #2563eb); }
.tone-2 { background: linear-gradient(135deg, #be185d, #f97316); }
.tone-3 { background: linear-gradient(135deg, #4d7c0f, #0d9488); }
.tone-4 { background: linear-gradient(135deg, #7c2d12, #b91c1c); }
.tone-5 { background: linear-gradient(135deg, #334155, #0f766e); }

.item-card__fallback {
	width: 100%;
	height: 100%;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
}

.item-card__fallback-icon {
	font-size: 44rpx;
	line-height: 1;
}

.item-card__fallback-text {
	margin-top: 6rpx;
	font-size: 20rpx;
	color: rgba(255, 255, 255, 0.86);
	font-weight: 600;
	letter-spacing: 1rpx;
}

.item-card__badge {
	position: absolute;
	left: 0;
	bottom: 0;
	padding: 2rpx 12rpx;
	font-size: 18rpx;
	color: #ffffff;
	background-color: rgba(13, 15, 28, 0.72);
	border-top-right-radius: 12rpx;
}

.item-card__body {
	flex: 1;
	min-width: 0;
}

.item-card__title {
	font-size: 30rpx;
	font-weight: 700;
	color: #f2f3ff;
}

.item-card__sub {
	margin-top: 6rpx;
	font-size: 23rpx;
	color: #9aa0bb;
}

.item-card__meta {
	display: flex;
	align-items: center;
	margin-top: 12rpx;
}

.item-card__score {
	margin-left: 10rpx;
	font-size: 24rpx;
	font-weight: 700;
	color: #ffc857;
}

.item-card__dot {
	margin: 0 10rpx;
	color: #626889;
}

.item-card__likes {
	font-size: 22rpx;
	color: #ff8fb0;
}

.item-card__tags {
	margin-top: 12rpx;
	display: flex;
	flex-wrap: wrap;
	gap: 8rpx;
	overflow: hidden;
	max-height: 40rpx;
}

.item-card__tag {
	color: #9aa0bb;
	background-color: rgba(255, 255, 255, 0.05);
	border-color: rgba(255, 255, 255, 0.06);
}

.item-card__side {
	width: 138rpx;
	flex-shrink: 0;
	margin-left: 12rpx;
	display: flex;
	flex-direction: column;
	align-items: flex-end;
}

.item-card__side-main {
	font-size: 28rpx;
	font-weight: 700;
	color: #9b7cff;
}

.item-card__side-sub {
	margin-top: 8rpx;
	max-width: 138rpx;
	font-size: 20rpx;
	color: #626889;
}
</style>