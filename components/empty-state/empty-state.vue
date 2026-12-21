<template>
	<view class="empty">
		<view class="empty__icon-wrap">
			<text class="empty__icon">{{ icon }}</text>
		</view>
		<view class="empty__title">{{ title }}</view>
		<view class="empty__desc serif" v-if="desc">{{ desc }}</view>
		<view v-if="actionText" class="empty__btn" hover-class="btn-hover" @tap="onAction">
			{{ actionText }}
		</view>
	</view>
</template>

<script setup>
/**
 * EmptyState 空状态占位（列表页 / 评论区 / 我的柜子多处复用）
 */
const props = defineProps({
	icon: { type: String, default: '🛰️' },
	title: { type: String, default: '这里空空如也' },
	desc: { type: String, default: '' },
	actionText: { type: String, default: '' }
})

const emit = defineEmits(['action'])

function onAction() {
	emit('action')
}
</script>

<style scoped>
.empty {
	padding: 100rpx 40rpx 80rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	text-align: center;
}

.empty__icon-wrap {
	width: 120rpx;
	height: 120rpx;
	border-radius: 8rpx;
	background-color: #f5f4ed;
	border: 1rpx solid #e8e6dc;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-bottom: 28rpx;
}

.empty__icon {
	font-size: 56rpx;
	line-height: 1;
}

.empty__title {
	font-size: 32rpx;
	font-weight: 700;
	color: #141413;
}

.empty__desc {
	margin-top: 12rpx;
	font-size: 27rpx;
	color: #5e5d59;
	line-height: 1.6;
}

.empty__btn {
	margin-top: 36rpx;
	height: 72rpx;
	padding: 0 40rpx;
	font-size: 26rpx;
	color: #30302e;
	border-radius: 20rpx;
	background-color: #e8e6dc;
	border: 1rpx solid #dedcd1;
	display: flex;
	align-items: center;
	justify-content: center;
}
</style>