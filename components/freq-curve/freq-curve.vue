<template>
	<view class="freq">
		<view class="freq__canvas-wrap" :style="{ height: heightRpx + 'rpx' }">
			<canvas :canvas-id="cid" :id="cid" class="freq__canvas" :style="{ height: heightRpx + 'rpx' }"></canvas>
		</view>
		<view class="freq__axis">
			<text v-for="t in ticks" :key="t" class="freq__tick">{{ t }}</text>
		</view>
	</view>
</template>

<script setup>
/**
 * FreqCurve 实测频响曲线（canvas 绘制）
 * 数据：毁HiFi（huihifi.com）RAW_FR 频响数据，31 个对数等距频点，相对 1kHz 归一（单位 dB）
 * 横轴 20Hz~20kHz 对数刻度，纵轴 -15dB ~ +15dB
 */
import { getCurrentInstance, onMounted, watch, nextTick } from 'vue'
import { FR_FREQS } from '@/common/constants.js'

const props = defineProps({
	fr: { type: Array, default: () => [] },
	heightRpx: { type: Number, default: 380 },
	canvasId: { type: String, default: '' }
})

const instance = getCurrentInstance()
const cid = props.canvasId || 'freq-curve-' + Math.random().toString(36).slice(2, 8)
const ticks = ['20', '100', '1k', '10k', '20k']

function draw() {
	if (!props.fr || props.fr.length < 8) return
	let sysWidth = 375
	try {
		const info = uni.getSystemInfoSync()
		sysWidth = info.windowWidth || 375
	} catch (e) {}
	const w = Math.max(200, sysWidth - uni.upx2px(96))
	const h = uni.upx2px(props.heightRpx)
	const padL = 34, padR = 14, padT = 16, padB = 22
	const plotW = w - padL - padR
	const plotH = h - padT - padB
	const yMin = -15, yMax = 15
	const xOf = (f) => padL + ((Math.log10(f) - Math.log10(20)) / (Math.log10(20000) - Math.log10(20))) * plotW
	const yOf = (db) => padT + (1 - (Math.max(yMin, Math.min(yMax, db)) - yMin) / (yMax - yMin)) * plotH
	const ctx = uni.createCanvasContext(cid, instance.proxy)

	// 背景
	ctx.setFillStyle('rgba(10,12,26,0.72)')
	ctx.fillRect(0, 0, w, h)

	// 横向网格：-12 / -6 / 0 / +6 / +12 dB
	const hLines = [-12, -6, 0, 6, 12]
	hLines.forEach((db) => {
		const y = yOf(db)
		ctx.beginPath()
		ctx.moveTo(padL, y)
		ctx.lineTo(padL + plotW, y)
		ctx.setStrokeStyle(db === 0 ? 'rgba(255,200,87,0.55)' : 'rgba(255,255,255,0.08)')
		ctx.setLineWidth(db === 0 ? 1.2 : 1)
		ctx.stroke()
		ctx.setFontSize(10)
		ctx.setFillStyle(db === 0 ? '#ffc857' : '#6f7599')
		ctx.setTextAlign('right')
		ctx.setTextBaseline('middle')
		ctx.fillText((db > 0 ? '+' : '') + db, padL - 6, y)
	})

	// 纵向网格：20 / 50 / 100 / 200 / 500 / 1k / 2k / 5k / 10k / 20k
	const vLines = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000]
	vLines.forEach((f) => {
		const x = xOf(f)
		ctx.beginPath()
		ctx.moveTo(x, padT)
		ctx.lineTo(x, padT + plotH)
		ctx.setStrokeStyle(f === 1000 ? 'rgba(255,200,87,0.28)' : 'rgba(255,255,255,0.06)')
		ctx.setLineWidth(1)
		ctx.stroke()
	})

	// 构建曲线点
	const pts = FR_FREQS.map((f, i) => ({ x: xOf(f), y: yOf(Number(props.fr[i]) || 0) })).filter((p) => isFinite(p.x) && isFinite(p.y))

	// 曲线下方渐变填充（用分条带模拟透明度渐变）
	ctx.beginPath()
	ctx.moveTo(pts[0].x, padT + plotH)
	pts.forEach((p) => ctx.lineTo(p.x, p.y))
	ctx.lineTo(pts[pts.length - 1].x, padT + plotH)
	ctx.closePath()
	ctx.setFillStyle('rgba(34,211,238,0.10)')
	ctx.fill()

	// 发光描边（先粗后细模拟辉光）
	ctx.beginPath()
	pts.forEach((p, i) => { if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y) })
	ctx.setStrokeStyle('rgba(34,211,238,0.28)')
	ctx.setLineWidth(5)
	ctx.setLineJoin('round')
	ctx.stroke()
	ctx.beginPath()
	pts.forEach((p, i) => { if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y) })
	ctx.setStrokeStyle('#22d3ee')
	ctx.setLineWidth(2)
	ctx.stroke()

	// 特征频点高亮：20 / 1k / 20k 与峰值点
	const peakIdx = props.fr.reduce((best, v, i) => (Number(v) > Number(props.fr[best]) ? i : best), 0)
	const hot = [0, 17, props.fr.length - 1, peakIdx]
	hot.forEach((i) => {
		const p = pts[i]
		if (!p) return
		ctx.beginPath()
		ctx.arc(p.x, p.y, 3.2, 0, 2 * Math.PI)
		ctx.setFillStyle(i === peakIdx ? '#ff5c8a' : '#ffc857')
		ctx.fill()
	})

	ctx.draw()
}

function redraw() {
	nextTick(() => {
		setTimeout(() => {
			try { draw() } catch (e) { console.warn('[FreqCurve] draw failed', e) }
		}, 60)
	})
}

onMounted(redraw)
watch(() => props.fr, redraw, { deep: true })
</script>

<style scoped>
.freq {
	width: 100%;
}

.freq__canvas-wrap {
	width: 100%;
	border-radius: 20rpx;
	overflow: hidden;
	border: 1rpx solid rgba(34, 211, 238, 0.18);
	background: rgba(10, 12, 26, 0.6);
}

.freq__canvas {
	width: 100%;
	display: block;
}

.freq__axis {
	display: flex;
	justify-content: space-between;
	padding: 8rpx 20rpx 0 68rpx;
	font-size: 20rpx;
	color: #6f7599;
}
</style>