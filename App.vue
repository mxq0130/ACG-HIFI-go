<script setup>
import { onLaunch } from '@dcloudio/uni-app'
import { ensureOwnerKey } from '@/common/store.js'

onLaunch(() => {
	// 首次启动时生成本地匿名身份标识（用于「我的柜子」与发布归属，无需登录）
	ensureOwnerKey()
})
</script>

<style>
/* ============================================================
 * ACG·HIFI·GO Design System — Warm Paper (Lovable-inspired)
 * Cream #f7f4ed · Charcoal #1c1c1c · Border #eceae4
 * 灰阶全部由 #1c1c1c 透明度推导；权重只用 400 / 600；
 * 卡片用 1px 暖边框而非重阴影；深色按钮用内阴影制造触感。
 * ============================================================ */
page {
	background-color: #f7f4ed;
	color: #1c1c1c;
	font-size: 28rpx;
	line-height: 1.5;
	font-family: 'Camera Plain Variable', ui-sans-serif, system-ui, -apple-system, 'PingFang SC', 'HarmonyOS Sans SC', 'Microsoft YaHei', sans-serif;
	-webkit-font-smoothing: antialiased;
}

view, text, input, textarea, button, scroll-view, image {
	box-sizing: border-box;
}

.page {
	min-height: 100vh;
	padding: 28rpx 32rpx 96rpx;
	background-color: #f7f4ed;
	box-sizing: border-box;
}

.page--tab {
	padding-bottom: 72rpx;
}

/* 卡片：与页面同底，仅用暖色细边框界定 */
.card {
	background-color: #f7f4ed;
	border-radius: 24rpx;
	border: 1rpx solid #eceae4;
}

.text-sub {
	color: #5f5f5d;
}

.text-muted {
	color: rgba(28, 28, 28, 0.4);
}

.text-gold {
	color: #1c1c1c;
	font-weight: 600;
}

.text-accent {
	color: #1c1c1c;
	font-weight: 600;
}

.grad-text {
	color: #1c1c1c;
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

/* 标签芯片：暖色描边药丸 */
.chip {
	display: inline-flex;
	align-items: center;
	padding: 10rpx 26rpx;
	border-radius: 999rpx;
	background-color: #f7f4ed;
	color: rgba(28, 28, 28, 0.82);
	font-size: 24rpx;
	border: 1rpx solid #eceae4;
	white-space: nowrap;
	line-height: 1.4;
	font-weight: 400;
}

.chip--active {
	background-color: #1c1c1c;
	border-color: #1c1c1c;
	color: #fcfbf8;
	font-weight: 600;
}

.chip--sm {
	padding: 4rpx 16rpx;
	font-size: 20rpx;
}

/* 按钮：深色实心按钮带标志性内阴影 */
.btn {
	display: flex;
	align-items: center;
	justify-content: center;
	height: 88rpx;
	border-radius: 16rpx;
	font-size: 30rpx;
	font-weight: 600;
	line-height: 1;
}

.btn--primary {
	background-color: #1c1c1c;
	color: #fcfbf8;
	box-shadow: inset 0 1rpx 0 0 rgba(255, 255, 255, 0.2), inset 0 0 0 1rpx rgba(0, 0, 0, 0.2), 0 2rpx 4rpx 0 rgba(0, 0, 0, 0.05);
}

.btn--ghost {
	background-color: transparent;
	color: #1c1c1c;
	border: 1rpx solid rgba(28, 28, 28, 0.4);
}

.btn--cream {
	background-color: #eceae4;
	color: #1c1c1c;
}

.btn--danger {
	background-color: transparent;
	color: #b42318;
	border: 1rpx solid rgba(180, 35, 24, 0.35);
}

.btn--disabled {
	opacity: 0.5;
}

.btn-hover {
	opacity: 0.8;
}

/* 区块标题 */
.section-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin: 48rpx 4rpx 20rpx;
}

.section-head__title {
	font-size: 36rpx;
	font-weight: 600;
	letter-spacing: -1rpx;
	color: #1c1c1c;
}

.section-head__more {
	font-size: 24rpx;
	color: #5f5f5d;
}

/* 悬浮发布按钮：深色圆形 + 内阴影 */
.fab {
	position: fixed;
	right: 36rpx;
	bottom: 148rpx;
	width: 108rpx;
	height: 108rpx;
	border-radius: 50%;
	background-color: #1c1c1c;
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: inset 0 1rpx 0 0 rgba(255, 255, 255, 0.2), inset 0 0 0 1rpx rgba(0, 0, 0, 0.2), 0 8rpx 24rpx rgba(0, 0, 0, 0.12);
	z-index: 50;
}

.fab__plus {
	color: #fcfbf8;
	font-size: 60rpx;
	font-weight: 400;
	line-height: 1;
	margin-top: -6rpx;
}
</style>