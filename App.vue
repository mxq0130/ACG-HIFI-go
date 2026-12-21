<script setup>
import { onLaunch } from '@dcloudio/uni-app'
import { ensureOwnerKey } from '@/common/store.js'
// #ifdef H5
import { preloadH5Pages } from '@/common/preload-pages.js'
// #endif

onLaunch(() => {
	// 首次启动时生成本地匿名身份标识（用于「我的柜子」与发布归属，无需登录）
	ensureOwnerKey()
	// #ifdef H5
	// 启动后预热其余页面模块，避免开发环境首次切页按需编译失败落到异步错误页
	preloadH5Pages()
	// #endif
})
</script>

<style>
/* ============================================================
 * ACG·HIFI·GO Design System — 纸感编辑排版风（象牙纸 · 燕麦面 · 墨黑 · 发丝线）
 * 象牙纸底 #faf9f5 · 燕麦卡片 #f5f4ed · 强燕麦 #e8e6dc · 墨黑 #141413
 * 发丝线 #dedcd1 分隔，无阴影、无品牌彩色；衬线体陈述句 + 无衬线界面 +
 * 等宽大写索引小标签；深色 #141413 页脚带。
 * ============================================================ */
page {
	background-color: #faf9f5;
	color: #141413;
	font-size: 28rpx;
	line-height: 1.5;
	font-family: 'Inter', ui-sans-serif, system-ui, -apple-system, 'PingFang SC', 'HarmonyOS Sans SC', 'Microsoft YaHei', sans-serif;
	-webkit-font-smoothing: antialiased;
}

view, text, input, textarea, button, scroll-view, image {
	box-sizing: border-box;
}

/* 衬线体：陈述句 / 长文阅读 / 引用 */
.serif {
	font-family: 'Source Serif 4', Georgia, 'Noto Serif SC', 'Songti SC', 'STSong', serif;
}

/* 等宽大写索引标签 */
.mono {
	font-family: 'JetBrains Mono', ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace;
	text-transform: uppercase;
	letter-spacing: 2rpx;
}

.page {
	min-height: 100vh;
	padding: 28rpx 40rpx 96rpx;
	background-color: #faf9f5;
	box-sizing: border-box;
}

.page--tab {
	padding-bottom: 72rpx;
}

/* 卡片：燕麦色填充，无阴影、无重边框 */
.card {
	background-color: #f5f4ed;
	border-radius: 24rpx;
	border: 1rpx solid #e8e6dc;
}

.text-sub {
	color: #5e5d59;
}

.text-muted {
	color: #87867f;
}

.text-gold,
.text-accent {
	color: #141413;
	font-weight: 600;
}

.grad-text {
	color: #141413;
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

/* 标签芯片：28px 药丸，燕麦底 + 发丝线 */
.chip {
	display: inline-flex;
	align-items: center;
	padding: 10rpx 24rpx;
	border-radius: 999rpx;
	background-color: #f5f4ed;
	color: #30302e;
	font-size: 24rpx;
	border: 1rpx solid #e8e6dc;
	white-space: nowrap;
	line-height: 1.4;
	font-weight: 400;
}

.chip--active {
	background-color: #e8e6dc;
	border-color: #dedcd1;
	color: #30302e;
	font-weight: 600;
}

.chip--sm {
	padding: 4rpx 16rpx;
	font-size: 20rpx;
}

/* 按钮：36px 高、10px 圆角、纯平色块 */
.btn {
	display: flex;
	align-items: center;
	justify-content: center;
	height: 80rpx;
	border-radius: 20rpx;
	font-size: 28rpx;
	font-weight: 400;
	line-height: 1;
}

.btn--primary {
	background-color: #141413;
	color: #faf9f5;
	border: 1rpx solid #141413;
}

.btn--ghost {
	background-color: transparent;
	color: #141413;
	border: 1rpx solid #c2c0b6;
}

.btn--cream {
	background-color: #e8e6dc;
	color: #30302e;
	border: 1rpx solid #dedcd1;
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
	margin: 48rpx 0 20rpx;
}

.section-head__title {
	font-size: 36rpx;
	font-weight: 700;
	letter-spacing: -0.4rpx;
	color: #141413;
}

.section-head__more {
	font-size: 24rpx;
	color: #5e5d59;
}

/* 悬浮发布按钮：墨黑方块（10px 圆角） */
.fab {
	position: fixed;
	right: 36rpx;
	bottom: 148rpx;
	width: 100rpx;
	height: 100rpx;
	border-radius: 20rpx;
	background-color: #141413;
	display: flex;
	align-items: center;
	justify-content: center;
	z-index: 50;
}

.fab__plus {
	color: #faf9f5;
	font-size: 52rpx;
	font-weight: 400;
	line-height: 1;
	margin-top: -4rpx;
}

/* #ifdef H5 */
/* 底部弹层（品牌筛选 / 排序 / 昵称编辑）必须盖过原生 tabBar（uni-tabbar z-index: 998） */
.uni-popup {
	z-index: 9999 !important;
}
/* #endif */
</style>