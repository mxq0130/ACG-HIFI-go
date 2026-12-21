<template>
	<view class="empty">
		<view class="empty__icon-wrap">
			<text class="empty__icon">{{ icon }}</text>
		</view>
		<view class="empty__title">{{ title }}</view>
		<view class="empty__desc" v-if="desc">{{ desc }}</view>
		<view v-if="actionText" class="empty__btn btn btn--ghost" hover-class="btn-hover" @tap="onAction">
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
	padding: 96rpx 40rpx 80rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	text-align: center;
}

.empty__icon-wrap {
	width: 140rpx;
	height: 140rpx;
	border-radius: 50%;
	background: radial-gradient(circle at 30% 30%, rgba(124, 92, 255, 0.28), rgba(255, 92, 138, 0.08));
	display: flex;
	align-items: center;
	justify-content: center;
	margin-bottom: 28rpx;
}

.empty__icon {
	font-size: 64rpx;
	line-height: 1;
}

.empty__title {
	font-size: 30rpx;
	font-weight: 600;
	color: #f2f3ff;
}

.empty__desc {
	margin-top: 12rpx;
	font-size: 24rpx;
	color: #9aa0bb;
	line-height: 1.6;
}

.empty__btn {
	margin-top: 36rpx;
	height: 76rpx;
	padding: 0 44rpx;
	font-size: 26rpx;
	border-radius: 999rpx;
}
</style>