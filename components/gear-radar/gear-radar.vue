<template>
	<view class="radar">
		<view class="radar__canvas-wrap" :style="{ width: sizeRpx + 'rpx', height: sizeRpx + 'rpx' }">
			<canvas :canvas-id="canvasId" :id="canvasId" class="radar__canvas" :style="{ width: sizeRpx + 'rpx', height: sizeRpx + 'rpx' }"></canvas>
		</view>
	</view>
</template>

<script setup>
/**
 * GearRadar 五维听感雷达图（canvas 绘制）
 * 无需外部图表库，H5 / App-vue 均可运行
 */
import { getCurrentInstance, onMounted, watch, nextTick, computed } from 'vue'
import { SCORE_DIMS } from '@/common/constants.js'

const props = defineProps({
	scores: { type: Object, default: () => ({}) },
	dims: { type: Array, default: () => SCORE_DIMS },
	canvasId: { type: String, default: 'gear-radar' },
	sizeRpx: { type: Number, default: 520 }
})

const instance = getCurrentInstance()
const sizePx = computed(() => uni.upx2px(props.sizeRpx))

function draw() {
	const size = sizePx.value
	const cx = size / 2
	const cy = size / 2
	const radius = size * 0.30
	const n = props.dims.length
	const ctx = uni.createCanvasContext(props.canvasId, instance.proxy)

	const pointAt = (index, ratio) => {
		const angle = -Math.PI / 2 + (index * 2 * Math.PI) / n
		return {
			x: cx + Math.cos(angle) * radius * ratio,
			y: cy + Math.sin(angle) * radius * ratio
		}
	}

	// 1. 网格底环
	const levels = [0.25, 0.5, 0.75, 1]
	levels.forEach((lv) => {
		ctx.beginPath()
		for (let i = 0; i < n; i++) {
			const p = pointAt(i, lv)
			if (i === 0) ctx.moveTo(p.x, p.y)
			else ctx.lineTo(p.x, p.y)
		}
		ctx.closePath()
		ctx.setStrokeStyle(lv === 1 ? 'rgba(20,20,19,0.32)' : 'rgba(20,20,19,0.10)')
		ctx.setLineWidth(1)
		ctx.stroke()
	})

	// 2. 轴线
	for (let i = 0; i < n; i++) {
		const p = pointAt(i, 1)
		ctx.beginPath()
		ctx.moveTo(cx, cy)
		ctx.lineTo(p.x, p.y)
		ctx.setStrokeStyle('rgba(20,20,19,0.10)')
		ctx.setLineWidth(1)
		ctx.stroke()
	}

	// 3. 数据多边形
	ctx.beginPath()
	for (let i = 0; i < n; i++) {
		const dim = props.dims[i]
		const raw = Number(props.scores && props.scores[dim.key])
		const ratio = Math.max(0, Math.min(10, isFinite(raw) ? raw : 0)) / 10
		const p = pointAt(i, ratio)
		if (i === 0) ctx.moveTo(p.x, p.y)
		else ctx.lineTo(p.x, p.y)
	}
	ctx.closePath()
	ctx.setFillStyle('rgba(20,20,19,0.12)')
	ctx.fill()
	ctx.setStrokeStyle('#141413')
	ctx.setLineWidth(2)
	ctx.stroke()

	// 4. 数据点
	for (let i = 0; i < n; i++) {
		const dim = props.dims[i]
		const raw = Number(props.scores && props.scores[dim.key])
		const ratio = Math.max(0, Math.min(10, isFinite(raw) ? raw : 0)) / 10
		const p = pointAt(i, ratio)
		ctx.beginPath()
		ctx.arc(p.x, p.y, 4, 0, 2 * Math.PI)
		ctx.setFillStyle('#141413')
		ctx.fill()
	}

	// 5. 维度文字
	ctx.setFontSize(Math.max(11, uni.upx2px(22)))
	ctx.setTextAlign('center')
	ctx.setTextBaseline('middle')
	for (let i = 0; i < n; i++) {
		const dim = props.dims[i]
		const p = pointAt(i, 1.32)
		const raw = Number(props.scores && props.scores[dim.key])
		ctx.setFillStyle('rgba(20,20,19,0.58)')
		ctx.fillText(dim.label, p.x, p.y - uni.upx2px(10))
		ctx.setFillStyle('#141413')
		ctx.fillText(isFinite(raw) ? raw.toFixed(1) : '—', p.x, p.y + uni.upx2px(18))
	}

	ctx.draw()
}

function redraw() {
	nextTick(() => {
		setTimeout(() => {
			try {
				draw()
			} catch (e) {
				console.warn('[GearRadar] draw failed', e)
			}
		}, 60)
	})
}

onMounted(redraw)

watch(
	() => props.scores,
	() => redraw(),
	{ deep: true }
)

watch(
	() => props.dims,
	() => redraw(),
	{ deep: true }
)
</script>

<style scoped>
.radar {
	display: flex;
	justify-content: center;
	align-items: center;
}

.radar__canvas-wrap {
	display: flex;
	align-items: center;
	justify-content: center;
}

.radar__canvas {
	display: block;
}
</style>