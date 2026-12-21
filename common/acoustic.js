/**
 * 声学实验室 · 纯函数算法模块（无任何 uni / DOM 依赖，可在 Node 中直接做单元测试）
 *
 * 能力：
 *  1. applyPeq(fr, gains)        10 段参数均衡器（PEQ）对 31 点频响做钟形（高斯近似）叠加
 *  2. frSimilarity(a, b)         两条频响曲线加权 RMSE → 0~100 相似度
 *  3. topSimilar(target, gears)  在整个装备库中寻找「同频」装备（排除自身）
 *  4. computeProfile(answers)    本命耳机测试：选项权重累加 → 偏好画像 + 声音人格
 *  5. matchGears(profile, gears) 按画像匹配 Top N 装备（五维听感 + 预算修正）
 */
import { FR_FREQS } from './constants.js'

/** 10 段 PEQ 的频段中心（Hz），覆盖 31–16000Hz */
export const PEQ_BANDS = [
	{ freq: 31.5, label: '31' },
	{ freq: 63, label: '63' },
	{ freq: 125, label: '125' },
	{ freq: 250, label: '250' },
	{ freq: 500, label: '500' },
	{ freq: 1000, label: '1k' },
	{ freq: 2000, label: '2k' },
	{ freq: 4000, label: '4k' },
	{ freq: 8000, label: '8k' },
	{ freq: 16000, label: '16k' }
]

/** 均衡器预设：gains 与 PEQ_BANDS 一一对应（单位 dB） */
export const PEQ_PRESETS = [
	{ key: 'flat', label: '平直监听', gains: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
	{ key: 'v', label: 'V 型流行', gains: [2.5, 3, 2.5, 1, 0, -1, -0.5, 1, 2.5, 3] },
	{ key: 'acg', label: '女毒 ACG', gains: [-2, -2, -1.5, -0.5, 0.5, 1.5, 2.5, 2.5, 1.5, 1] },
	{ key: 'bass', label: '低频下潜', gains: [4, 4, 3.5, 2.5, 1, 0, 0, 0, 0, 0] },
	{ key: 'clear', label: '清亮通透', gains: [-1, -1, -0.5, 0, 0, 0.5, 1, 2, 2.5, 2.5] }
]

/** 钟形滤波器带宽：以 2 为底的对数频率高斯 σ（约 1 个八度） */
const PEQ_SIGMA = 0.5
const MIN_FREQ = 20
const MAX_FREQ = 20000
const MIN_DB = -24
const MAX_DB = 24

function clamp(v, lo, hi) {
	return Math.max(lo, Math.min(hi, v))
}

/** 判断是否为合法的 31 点频响曲线 */
export function isValidFr(fr) {
	return Array.isArray(fr) && fr.length === FR_FREQS.length && fr.every((v) => Number.isFinite(Number(v)))
}

/**
 * 把 10 段 PEQ 增益叠加到原始频响曲线上。
 * 每个频段在频响频点上按高斯钟形衰减，多个频段线性叠加；结果保留 1 位小数。
 */
export function applyPeq(fr, gains) {
	if (!isValidFr(fr)) return []
	const g = Array.isArray(gains) ? gains : []
	return FR_FREQS.map((f, i) => {
		let delta = 0
		for (let b = 0; b < PEQ_BANDS.length; b++) {
			const gain = Number(g[b]) || 0
			if (!gain) continue
			const x = Math.log2(f / PEQ_BANDS[b].freq) / PEQ_SIGMA
			delta += gain * Math.exp(-0.5 * x * x)
		}
		return Math.round(clamp(Number(fr[i]) + delta, MIN_DB, MAX_DB) * 10) / 10
	})
}

/** 频段权重：低频与高频对听感差异更敏感，略微加权 */
function pointWeight(f) {
	if (f <= 250) return 1.15
	if (f >= 2000) return 1.15
	return 1
}

/**
 * 两条频响曲线的相似度（0~100）。
 * 做法：逐频点加权均方根误差 RMSE（dB），再经指数映射为百分比——完全一致为 100。
 */
export function frSimilarity(a, b) {
	if (!isValidFr(a) || !isValidFr(b)) return 0
	let sq = 0
	let wsum = 0
	for (let i = 0; i < FR_FREQS.length; i++) {
		const d = Number(a[i]) - Number(b[i])
		const w = pointWeight(FR_FREQS[i])
		sq += w * d * d
		wsum += w
	}
	const rmse = Math.sqrt(sq / wsum)
	return Math.round(clamp(100 * Math.exp(-rmse / 9), 0, 100))
}

/**
 * 在整个装备库中找与 target 曲线最接近的装备（按频响相似度倒序）。
 * @param {object} target 目标装备（需含 _id 与 fr）
 * @param {Array} list 候选装备列表
 * @param {number} n 返回条数
 */
export function topSimilar(target, list, n = 5) {
	if (!target || !isValidFr(target.fr) || !Array.isArray(list)) return []
	const out = []
	for (const item of list) {
		if (!item || item._id === target._id) continue
		if (!isValidFr(item.fr)) continue
		out.push({ item, sim: frSimilarity(target.fr, item.fr) })
	}
	out.sort((x, y) => y.sim - x.sim || (Number(y.item.overall) || 0) - (Number(x.item.overall) || 0))
	return out.slice(0, n)
}

/** 本命耳机测试题库：每个选项携带对五维偏好的权重增量，Q5 额外带预算上限 */
export const PERSONA_QUESTIONS = [
	{
		key: 'genre',
		title: '最常听的 ACG 内容类型？',
		hint: 'EARS / 听感偏好',
		options: [
			{ label: '燃系游戏原声 / OST', weights: { low: 1.5, high: 1.5, soundstage: 1.2 } },
			{ label: '女声 / 日系流行 / 动画 OP', weights: { mid: 2, high: 1, comfort: 0.5 } },
			{ label: '器乐 / 东方同人 / 纯音乐', weights: { high: 1.8, soundstage: 2, low: 0.3 } }
		]
	},
	{
		key: 'bass',
		title: '对于低频，你更在意什么？',
		hint: 'LOW END',
		options: [
			{ label: '下潜深、量感足，鼓点要打胸口', weights: { low: 2.2 } },
			{ label: '干净利落不轰头，质感优先', weights: { mid: 0.6, high: 1.1 } },
			{ label: '有无都行，别抢人声就好', weights: { comfort: 1, soundstage: 0.5 } }
		]
	},
	{
		key: 'treble',
		title: '你对高频（亮度 / 齿音）的容忍度？',
		hint: 'TREBLE',
		options: [
			{ label: '越亮越通透，解析拉满', weights: { high: 2.2 } },
			{ label: '要甜、要有空气感，但别刺', weights: { mid: 1.2, high: 1 } },
			{ label: '怕刺怕齿音，偏暖厚耐听', weights: { low: 1.2, comfort: 1.2 } }
		]
	},
	{
		key: 'wearing',
		title: '最常使用的形态？',
		hint: 'FORM',
		options: [
			{ label: '头戴大耳，坐定慢听', weights: { soundstage: 2, comfort: 0.8 } },
			{ label: '有线入耳，便携与隔音兼顾', weights: { mid: 0.8, low: 0.8 } },
			{ label: '真无线 / 小尾巴，怎么方便怎么来', weights: { comfort: 1.8 } }
		]
	},
	{
		key: 'budget',
		title: '这次想烧到哪个价位？',
		hint: 'BUDGET',
		options: [
			{ label: '¥500 以内，先入门', weights: {}, budget: 500 },
			{ label: '¥500–3000，甜点区间', weights: {}, budget: 3000 },
			{ label: '3000 以上，一步到位', weights: {}, budget: 0 }
		]
	},
	{
		key: 'scene',
		title: '最典型的听歌场景？',
		hint: 'SCENE',
		options: [
			{ label: '深夜一个人细品', weights: { soundstage: 1.5, mid: 1 } },
			{ label: '通勤 / 学习路上', weights: { comfort: 2, low: 0.6 } },
			{ label: '打游戏、看番、刷视频多修', weights: { low: 1, high: 0.8, soundstage: 1.2 } }
		]
	}
]

/** 权重键（与 gear.scores 的 5 个 key 一致） */
const WEIGHT_KEYS = ['low', 'mid', 'high', 'soundstage', 'comfort']

/**
 * 统计问卷答案：answers[i] 为题目 i 的选项下标（-1 表示未选，按 0 处理）。
 * 返回 { weights, budget, total }
 */
export function computeProfile(answers) {
	const weights = { low: 0.4, mid: 0.4, high: 0.4, soundstage: 0.4, comfort: 0.4 }
	let budget = 0
	let total = 0
	PERSONA_QUESTIONS.forEach((q, i) => {
		const idx = Number.isInteger(answers && answers[i]) ? answers[i] : 0
		const opt = q.options[idx] || q.options[0]
		if (opt.budget) budget = opt.budget
		const w = opt.weights || {}
		WEIGHT_KEYS.forEach((k) => { weights[k] += Number(w[k]) || 0 })
		total += 1
	})
	return { weights, budget, total }
}

/** 根据画像选出「声音人格」标签 */
export function pickPersona(weights) {
	const w = weights || {}
	const entries = WEIGHT_KEYS.map((k) => [k, Number(w[k]) || 0]).sort((a, b) => b[1] - a[1])
	const first = entries[0][0]
	const second = entries[1][0]
	if (first === 'low') {
		return { key: 'bass-head', title: '低频控 · 暖声漫步者', tagline: '鼓点一响，世界安静。', desc: '你在意下潜与包围感，偏爱暖厚、有肉感的调音；一副低频扎实的耳机最能让你安心。' }
	}
	if (first === 'comfort') {
		return { key: 'comfort-first', title: '舒适党 · 久听不累派', tagline: '戴得住，才听得久。', desc: '你重视佩戴与耐听度，拒绝为了参数牺牲耳朵；轻量、贴合、久听不刺的装备才是本命。' }
	}
	if (first === 'soundstage' || (first === 'high' && second === 'soundstage')) {
		return { key: 'soundstage', title: '声场派 · 空间建筑师', tagline: '让声音长出一间房。', desc: '你喜欢开阔的声场与准确的结像，器乐、OST 与 Live 在你耳边最容易起鸡皮疙瘩。' }
	}
	if (first === 'high') {
		return { key: 'bright', title: '解析派 · 高频狩猎者', tagline: '每一个细节都别想跑。', desc: '你对亮度与延伸有执念，喜欢清透、分离度高的调音，越通透越过瘾。' }
	}
	if (first === 'mid') {
		return { key: 'vocal', title: '女毒猎人 · 中频偏执者', tagline: '人声一出来，其他都让路。', desc: '你在意人声的位置、厚度与甜味，ACG 女声与日系流行是你的主场。' }
	}
	return { key: 'balanced', title: '均衡派 · 六边形烧友', tagline: '不偏科，就是最好的答案。', desc: '你希望各项都不掉队，均衡耐听、风格百搭的装备最合你胃口。' }
}

/**
 * 按偏好画像给装备打匹配分（0~99）：
 *  1) 偏好权重与装备五维（gear.scores，0~10）做加权平均得到基础分；
 *  2) 超出预算的装备按超出比例扣分（最多扣 14 分）。
 */
export function matchScore(profile, gear) {
	if (!gear || !gear.scores) return 0
	const w = (profile && profile.weights) || {}
	let wsum = 0
	let acc = 0
	WEIGHT_KEYS.forEach((k) => {
		const weight = Number(w[k]) || 0
		const val = Number(gear.scores[k]) || 0
		wsum += weight
		acc += weight * val
	})
	if (!wsum) return 0
	let score = (acc / wsum) * 10
	const budget = profile && profile.budget
	const price = Number(gear.price) || 0
	if (budget > 0 && price > budget) {
		score -= Math.min(14, ((price - budget) / budget) * 10)
	}
	return Math.round(clamp(score, 0, 99))
}

/**
 * 匹配 Top N 本命装备。
 * @returns {Array<{item, score}>}
 */
export function matchGears(profile, gears, n = 3) {
	if (!Array.isArray(gears)) return []
	return gears
		.filter((g) => g && g.scores && isValidFr(g.fr))
		.map((item) => ({ item, score: matchScore(profile, item) }))
		.sort((a, b) => b.score - a.score || (Number(b.item.overall) || 0) - (Number(a.item.overall) || 0))
		.slice(0, n)
}

/**
 * 把一组频响曲线按区间统计成三段能量（低 / 中 / 高），用于结果页文字摘要。
 * 返回 { low, mid, high }，为各频段相对 1kHz 的平均 dB（保留 1 位小数）。
 */
export function bandEnergy(fr) {
	if (!isValidFr(fr)) return { low: 0, mid: 0, high: 0 }
	const bucket = { low: [], mid: [], high: [] }
	FR_FREQS.forEach((f, i) => {
		const v = Number(fr[i])
		if (f < 250) bucket.low.push(v)
		else if (f <= 2000) bucket.mid.push(v)
		else bucket.high.push(v)
	})
	const avg = (arr) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0
	return {
		low: Math.round(avg(bucket.low) * 10) / 10,
		mid: Math.round(avg(bucket.mid) * 10) / 10,
		high: Math.round(avg(bucket.high) * 10) / 10
	}
}

/** 给 10 段 PEQ 增益做合法性清洗（限制在 ±12dB、步进 0.5） */
export function sanitizeGains(gains) {
	return PEQ_BANDS.map((_, i) => {
		const v = Number(gains && gains[i]) || 0
		return clamp(Math.round(v * 2) / 2, -12, 12)
	})
}

/** 两条频响逐频点求差：a - b（用于对比页「相对基准差值」视图） */
export function diffFr(a, b) {
	if (!isValidFr(a) || !isValidFr(b)) return []
	return FR_FREQS.map((_, i) => Math.round((Number(a[i]) - Number(b[i])) * 10) / 10)
}

/** 用对数频率插值把 [频率, dB] 锚点展开成 31 点参考曲线 */
function curveFromAnchors(anchors) {
	const pts = anchors.map(([f, db]) => ({ f: Math.log10(f), db: Number(db) }))
	return FR_FREQS.map((f) => {
		const x = Math.log10(f)
		if (x <= pts[0].f) return Math.round((pts[0].db + (x - pts[0].f) * 3) * 10) / 10
		for (let i = 1; i < pts.length; i++) {
			if (x <= pts[i].f) {
				const a = pts[i - 1]
				const b = pts[i]
				const t = (x - a.f) / Math.max(1e-6, b.f - a.f)
				return Math.round((a.db + (b.db - a.db) * t) * 10) / 10
			}
		}
		const last = pts[pts.length - 1]
		return Math.round((last.db - (x - last.f) * 8) * 10) / 10
	})
}

/**
 * 内置参考目标曲线（均为本项目按常见听感取向手工设定的锚点，并非任何第三方测量数据）
 *  - balanced 均衡参考：微低频增益 + 平直中频 + 轻微高频衰减
 *  - vocal    人声参考：中频与 2-3kHz 存在感更强，高频顺滑
 *  - acg      ACG 清亮：低频弹性 + 中高频亮度 + 空气感
 */
export const TARGET_CURVES = [
	{
		key: 'balanced',
		label: '均衡参考',
		desc: '低频微提、中频平直、极高频自然衰减，适合作为杂食基准。',
		fr: curveFromAnchors([[20, 3], [60, 3], [120, 2], [250, 0.5], [500, 0], [1000, 0], [2000, 1.5], [4000, 1], [8000, 0.5], [12000, -1], [16000, -3], [20000, -5]])
	},
	{
		key: 'vocal',
		label: '人声参考',
		desc: '中频与 2-3kHz 更突出，人声口型清晰，高频顺滑不刺。',
		fr: curveFromAnchors([[20, 1.5], [60, 1.5], [120, 1], [250, 0.5], [500, 0.5], [1000, 0], [2000, 2], [3000, 2.5], [4000, 1.5], [8000, 1], [12000, 1.5], [16000, -1], [20000, -3]])
	},
	{
		key: 'acg',
		label: 'ACG 清亮',
		desc: '低频有弹性、3kHz 与 8-12kHz 更亮，适合电子与女声 ACG。',
		fr: curveFromAnchors([[20, 2.5], [60, 2.5], [120, 2], [250, 1], [500, 0.5], [1000, 0], [2000, 1.5], [3000, 2.5], [4000, 2], [6000, 0.5], [8000, 2.5], [12000, 2.5], [16000, 0], [20000, -2]])
	}
]

export function getTargetCurve(key) {
	return TARGET_CURVES.find((t) => t.key === key) || TARGET_CURVES[0]
}

/**
 * 自动 PEQ 建议：把频响曲线朝目标曲线拟合，返回 10 段建议增益（步进 0.5dB，限幅 ±12dB）。
 * 做法：对每个 PEQ 频段，以其中心频率为圆心按对数频率高斯权重，统计目标差值 (target - fr) 的加权平均。
 */
export function suggestPeq(fr, targetFr) {
	if (!isValidFr(fr) || !isValidFr(targetFr)) return new Array(PEQ_BANDS.length).fill(0)
	const gains = PEQ_BANDS.map((band) => {
		let num = 0
		let den = 0
		FR_FREQS.forEach((f, i) => {
			const x = Math.log2(f / band.freq) / 0.75
			const w = Math.exp(-0.5 * x * x)
			const delta = clamp(Number(targetFr[i]) - Number(fr[i]), -15, 15)
			num += delta * w
			den += w
		})
		return den ? num / den : 0
	})
	return sanitizeGains(gains)
}