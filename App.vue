<script setup>
import { onLaunch } from '@dcloudio/uni-app'
import { ensureOwnerKey } from '@/common/store.js'

onLaunch(() => {
	// 首次启动时生成本地匿名身份标识（用于「我的柜子」与发布归属，无需登录）
	ensureOwnerKey()
})
</script>

<style>
page {
	background-color: #0d0f1c;
	color: #f2f3ff;
	font-size: 28rpx;
	line-height: 1.5;
	font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'HarmonyOS Sans SC', 'Microsoft YaHei', sans-serif;
}

view, text, input, textarea, button, scroll-view, image {
	box-sizing: border-box;
}

.page {
	min-height: 100vh;
	padding: 24rpx 28rpx 80rpx;
	box-sizing: border-box;
}

.page--tab {
	padding-bottom: 48rpx;
}

/* 卡片 */
.card {
	background-color: #171a2e;
	border-radius: 24rpx;
	border: 1rpx solid rgba(255, 255, 255, 0.06);
}

.card--glow {
	position: relative;
	overflow: hidden;
}

/* 文字 */
.grad-text {
	background: linear-gradient(120deg, #8b6cff 0%, #ff5c8a 60%, #ffc857 100%);
	-webkit-background-clip: text;
	background-clip: text;
	color: transparent;
}

.text-sub {
	color: #9aa0bb;
}

.text-muted {
	color: #626889;
}

.text-gold {
	color: #ffc857;
}

.text-accent {
	color: #9b7cff;
}

.ellipsis {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.ellipsis-2 {
	overflow: hidden;
	text-overflow: ellipsis;
	display: -webkit-box;
	-webkit-line-clamp: 2;
	-webkit-box-orient: vertical;
}

/* 标签芯片 */
.chip {
	display: inline-flex;
	align-items: center;
	padding: 10rpx 26rpx;
	border-radius: 999rpx;
	background-color: #171a2e;
	color: #9aa0bb;
	font-size: 24rpx;
	border: 1rpx solid rgba(255, 255, 255, 0.08);
	white-space: nowrap;
	line-height: 1.4;
}

.chip--active {
	background: linear-gradient(120deg, rgba(124, 92, 255, 0.28), rgba(255, 92, 138, 0.24));
	border-color: rgba(155, 124, 255, 0.7);
	color: #ffffff;
	font-weight: 600;
}

.chip--sm {
	padding: 4rpx 14rpx;
	font-size: 20rpx;
}

/* 按钮 */
.btn {
	display: flex;
	align-items: center;
	justify-content: center;
	height: 88rpx;
	border-radius: 24rpx;
	font-size: 30rpx;
	font-weight: 600;
	line-height: 1;
}

.btn--primary {
	background: linear-gradient(120deg, #7c5cff, #ff5c8a);
	color: #ffffff;
	box-shadow: 0 12rpx 32rpx rgba(124, 92, 255, 0.32);
}

.btn--ghost {
	background-color: rgba(255, 255, 255, 0.06);
	color: #d9dcf5;
	border: 1rpx solid rgba(255, 255, 255, 0.1);
}

.btn--danger {
	background-color: rgba(255, 92, 108, 0.14);
	color: #ff7a88;
	border: 1rpx solid rgba(255, 92, 108, 0.4);
}

.btn--disabled {
	opacity: 0.5;
}

.btn-hover {
	opacity: 0.82;
	transform: scale(0.99);
}

/* 区块标题 */
.section-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin: 40rpx 4rpx 20rpx;
}

.section-head__title {
	font-size: 34rpx;
	font-weight: 700;
	color: #f2f3ff;
}

.section-head__more {
	font-size: 24rpx;
	color: #9aa0bb;
}

/* 悬浮发布按钮 */
.fab {
	position: fixed;
	right: 36rpx;
	bottom: 72rpx;
	width: 112rpx;
	height: 112rpx;
	border-radius: 50%;
	background: linear-gradient(135deg, #7c5cff, #ff5c8a);
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: 0 16rpx 40rpx rgba(124, 92, 255, 0.45);
	z-index: 50;
}

.fab__plus {
	color: #ffffff;
	font-size: 64rpx;
	font-weight: 300;
	line-height: 1;
	margin-top: -6rpx;
}
</style>