<template>
	<view class="fc">
		<view class="fc__canvas-wrap" :style="{ height: heightRpx + 'rpx' }">
			<canvas
				:id="cid"
				:canvas-id="cid"
				class="fc__canvas"
				:style="{ height: heightRpx + 'rpx' }"
				@touchstart="onTouch"
				@touchmove="onTouch"
			></canvas>
		</view>
		<view class="fc__axis">
			<text v-for="t in ticks" :key="t" class="fc__tick">{{ t }}</text>
		</view>
		<view class="fc__readout">
			<template v-if="cursor">
				<text class="fc__readout-freq">{{ cursor.label }}</text>
				<text v-for="v in cursor.values" :key="v.label" class="fc__readout-val" :style="{ color: v.color }">
					{{ v.label }} {{ v.db > 0 ? '+' : '' }}{{ v.db.toFixed(1) }} dB
				</text>
			</template>
			<text v-else class="fc__readout-hint">轻触 / 滑动曲线查看各频点读数</text>
		</view>
	</view>
</template>

<script setup>
/**
 * FreqCompare 多曲线频响对比画布
 * curves: [{ label, fr:[31], color, dashed }]
 * 支持 1~3 条曲线叠加，触摸 / 滑动显示频点游标读数。
 */
import { getCurrentInstance, onMounted, watch, nextTick, ref } from 'vue'
import { FR_FREQS } from '@/common/constants.js'

const props = defineProps({
	curves: { type: Array, default: () => [] },
	heightRpx: { type: Number, default: 420 },
	minDb: { type: Number, default: -18 },
	maxDb: { type: Number, default: 18 }
})

const instance = getCurrentInstance()
const cid = 'freq-compare-' + Math.random().toString(36).slice(2, 8)
const ticks = ['20', '100', '300', '1k', '3k', '10k', '20k']
const cursor = ref(null)
let cursorIdx = -1
let rect = null
let cw = 0
let ch = 0

const PAD = { l: 36, r: 12, t: 14, b: 18 }

function measure() {
	return new Promise((resolve) => {
		try {
			const q = uni.createSelectorQuery().in(instance.proxy)
			q.select('#' + cid).boundingClientRect((r) => {
				if (r && r.width) {
					rect = r
					cw = r.width
					ch = r.height || uni.upx2px(props.heightRpx)
				}
				resolve()
			}).exec()
		} catch (e) {
			resolve()
		}
	})
}

function formatFreq(f) {
	if (f >= 1000) return (f / 1000).toFixed(f % 1000 === 0 ? 0 : 1) + ' kHz'
	return Math.round(f) + ' Hz'
}

function draw() {
	const curves = (props.curves || []).filter((c) => Array.isArray(c.fr) && c.fr.length === FR_FREQS.length)
	if (!cw || !curves.length) return
	const w = cw
	const h = ch
	const plotW = w - PAD.l - PAD.r
	const plotH = h - PAD.t - PAD.b
	const yMin = props.minDb
	const yMax = props.maxDb
	const xOf = (f) => PAD.l + ((Math.log10(f) - Math.log10(20)) / (Math.log10(20000) - Math.log10(20))) * plotW
	const yOf = (db) => PAD.t + (1 - (Math.max(yMin, Math.min(yMax, db)) - yMin) / (yMax - yMin)) * plotH
	const ctx = uni.createCanvasContext(cid, instance.proxy)

	// 背景
	ctx.setFillStyle('#f5f4ed')
	ctx.fillRect(0, 0, w, h)

	// 横向网格
	const hLines = []
	for (let db = Math.ceil(yMin / 6) * 6; db <= yMax; db += 6) hLines.push(db)
	hLines.forEach((db) => {
		const y = yOf(db)
		ctx.beginPath()
		ctx.moveTo(PAD.l, y)
		ctx.lineTo(PAD.l + plotW, y)
		ctx.setStrokeStyle(db === 0 ? 'rgba(20,20,19,0.42)' : 'rgba(20,20,19,0.09)')
		ctx.setLineWidth(db === 0 ? 1.2 : 1)
		ctx.stroke()
		ctx.setFontSize(10)
		ctx.setFillStyle(db === 0 ? '#141413' : 'rgba(20,20,19,0.45)')
		ctx.setTextAlign('right')
		ctx.setTextBaseline('middle')
		ctx.fillText((db > 0 ? '+' : '') + db, PAD.l - 6, y)
	})

	// 纵向网格
	const vLines = [20, 50, 100, 300, 1000, 3000, 10000, 20000]
	vLines.forEach((f) => {
		const x = xOf(f)
		ctx.beginPath()
		ctx.moveTo(x, PAD.t)
		ctx.lineTo(x, PAD.t + plotH)
		ctx.setStrokeStyle(f === 1000 ? 'rgba(20,20,19,0.22)' : 'rgba(20,20,19,0.07)')
		ctx.setLineWidth(1)
		ctx.stroke()
	})

	// 曲线
	curves.forEach((curve) => {
		const color = curve.color || '#141413'
		const pts = FR_FREQS.map((f, i) => ({ x: xOf(f), y: yOf(Number(curve.fr[i]) || 0) }))
		// 单曲线或主曲线下方淡填充
		if (!curve.dashed) {
			ctx.beginPath()
			ctx.moveTo(pts[0].x, PAD.t + plotH)
			pts.forEach((p) => ctx.lineTo(p.x, p.y))
			ctx.lineTo(pts[pts.length - 1].x, PAD.t + plotH)
			ctx.closePath()
			ctx.setFillStyle('rgba(20,20,19,0.045)')
			ctx.fill()
		}
		ctx.beginPath()
		pts.forEach((p, i) => { if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y) })
		try {
			ctx.setLineDash(curve.dashed ? [6, 5] : [])
		} catch (e) {}
		ctx.setStrokeStyle(color)
		ctx.setLineWidth(curve.dashed ? 1.6 : 2.2)
		ctx.setLineJoin('round')
		ctx.setLineCap('round')
		ctx.stroke()
		try { ctx.setLineDash([]) } catch (e) {}
		// 关键频点圆点
		;[0, 17, FR_FREQS.length - 1].forEach((i) => {
			const p = pts[i]
			ctx.beginPath()
			ctx.arc(p.x, p.y, 2.6, 0, 2 * Math.PI)
			ctx.setFillStyle(color)
			ctx.fill()
		})
	})

	// 游标
	if (cursorIdx >= 0 && cursorIdx < FR_FREQS.length) {
		const x = xOf(FR_FREQS[cursorIdx])
		ctx.beginPath()
		ctx.moveTo(x, PAD.t)
		ctx.lineTo(x, PAD.t + plotH)
		ctx.setStrokeStyle('rgba(20,20,19,0.55)')
		ctx.setLineWidth(1)
		ctx.stroke()
		curves.forEach((curve) => {
			const y = yOf(Number(curve.fr[cursorIdx]) || 0)
			ctx.beginPath()
			ctx.arc(x, y, 4, 0, 2 * Math.PI)
			ctx.setFillStyle('#faf9f5')
			ctx.fill()
			ctx.setStrokeStyle(curve.color || '#141413')
			ctx.setLineWidth(2)
			ctx.stroke()
		})
	}

	ctx.draw()
}

function redraw() {
	nextTick(() => {
		setTimeout(async () => {
			try {
				if (!cw) await measure()
				draw()
			} catch (e) { console.warn('[FreqCompare] draw failed', e) }
		}, 60)
	})
}

function onTouch(e) {
	const t = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0])
	if (!t) return
	const x = Number(t.clientX != null ? t.clientX : t.x)
	if (!isFinite(x)) return
	const move = (pageX) => {
		if (!rect) return
		const localX = pageX - rect.left
		const plotW = cw - PAD.l - PAD.r
		const ratio = Math.max(0, Math.min(1, (localX - PAD.l) / plotW))
		const base = (Math.log10(20) + ratio * (Math.log10(20000) - Math.log10(20)))
		let idx = 0
		let best = Infinity
		FR_FREQS.forEach((f, i) => {
			const d = Math.abs(Math.log10(f) - base)
			if (d < best) { best = d; idx = i }
		})
		const curves = (props.curves || []).filter((c) => Array.isArray(c.fr) && c.fr.length === FR_FREQS.length)
		cursorIdx = idx
		cursor.value = {
			label: formatFreq(FR_FREQS[idx]),
			values: curves.map((c) => ({ label: c.label, color: c.color || '#141413', db: Number(c.fr[idx]) || 0 }))
		}
		draw()
	}
	if (rect) {
		move(x)
	} else {
		measure().then(async () => {
			if (!cw) {
				try { cw = uni.getSystemInfoSync().windowWidth - 112; ch = uni.upx2px(props.heightRpx) } catch (err) {}
			}
			move(x)
		})
	}
}

onMounted(async () => {
	await measure()
	redraw()
})

watch(() => props.curves, () => {
	if (cursorIdx >= 0) {
		const curves = (props.curves || []).filter((c) => Array.isArray(c.fr) && c.fr.length === FR_FREQS.length)
		if (cursor.value) cursor.value = { label: cursor.value.label, values: curves.map((c) => ({ label: c.label, color: c.color || '#141413', db: Number(c.fr[cursorIdx]) || 0 })) }
	}
	redraw()
}, { deep: true })
</script>

<style scoped>
.fc { width: 100%; }

.fc__canvas-wrap {
	width: 100%;
	border-radius: 8rpx;
	overflow: hidden;
	border: 1rpx solid #dedcd1;
	background: #f5f4ed;
}

.fc__canvas {
	width: 100%;
	display: block;
}

.fc__axis {
	display: flex;
	justify-content: space-between;
	padding: 8rpx 8rpx 0 40rpx;
	font-family: 'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace;
	font-size: 18rpx;
	color: #87867f;
}

.fc__readout {
	min-height: 52rpx;
	margin-top: 10rpx;
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 8rpx 18rpx;
	font-family: 'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace;
	font-size: 20rpx;
}

.fc__readout-freq {
	color: #141413;
	font-weight: 600;
	padding: 2rpx 10rpx;
	background: #e8e6dc;
	border-radius: 6rpx;
}

.fc__readout-val { color: #30302e; }
.fc__readout-hint { color: #87867f; font-family: inherit; font-size: 21rpx; }
</style>