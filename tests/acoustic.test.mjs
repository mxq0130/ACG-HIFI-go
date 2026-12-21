/**
 * 声学实验室算法单元测试
 * 运行：npm test（即 node --test tests/*.test.mjs）
 *
 * 说明：common/ 下的源码是给 Vite 打包的 ES Module，而工程 package.json 未开启 type:module；
 * 这里把 constants.js 与 acoustic.js 拼成内存 ESM 模块再动态 import，不改动生产配置。
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const strip = (src) => src.replace(/^import .*$/gm, '').replace(/^export /gm, '')
const code = [
	strip(fs.readFileSync(path.join(root, 'common', 'constants.js'), 'utf8')),
	strip(fs.readFileSync(path.join(root, 'common', 'acoustic.js'), 'utf8')),
	'export { FR_FREQS, PEQ_BANDS, PEQ_PRESETS, PERSONA_QUESTIONS, applyPeq, frSimilarity, topSimilar, computeProfile, pickPersona, matchScore, matchGears, bandEnergy, sanitizeGains, isValidFr, diffFr, TARGET_CURVES, getTargetCurve, suggestPeq }'
].join('\n')
const A = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'))

const flat = () => new Array(31).fill(0)
const FR_A = FR_31().map((_, i) => Math.round(Math.sin(i / 4) * 4 * 10) / 10)
const FR_B = FR_31().map((_, i) => Math.round((Math.sin(i / 4) * 4 + 0.4) * 10) / 10)
const FR_C = FR_31().map((_, i) => Math.round((-Math.sin(i / 4) * 3 + 5) * 10) / 10)
function FR_31() { return new Array(31).fill(0) }

test('PEQ 全 0 增益：曲线保持不变', () => {
	const out = A.applyPeq(FR_A, new Array(10).fill(0))
	assert.deepEqual(out, FR_A)
})

test('PEQ 1k +6dB：1kHz 频点抬升约 6dB，远端频点几乎不受影响', () => {
	const gains = new Array(10).fill(0)
	gains[5] = 6 // 1k
	const out = A.applyPeq(flat(), gains)
	const i1k = A.FR_FREQS.indexOf(1000)
	assert.ok(Math.abs(out[i1k] - 6) < 0.01, '1k 应抬升 6dB')
	assert.ok(out[A.FR_FREQS.indexOf(20)] < 0.05, '20Hz 基本不变')
	assert.ok(out[A.FR_FREQS.indexOf(20000)] < 0.05, '20kHz 基本不变')
	const at2k = out[A.FR_FREQS.indexOf(2000)]
	assert.ok(at2k > 0.4 && at2k < 2, '2k 距离 1k 一个八度，仍有钟形衰减后的抬升')
})

test('PEQ 预设合法：每个预设 10 段且全部落在 ±12dB 内', () => {
	for (const p of A.PEQ_PRESETS) {
		assert.equal(p.gains.length, 10)
		for (const g of p.gains) assert.ok(g >= -12 && g <= 12)
	}
})

test('相似度：相同曲线 100，且对称、对差异敏感', () => {
	assert.equal(A.frSimilarity(FR_A, FR_A), 100)
	const ab = A.frSimilarity(FR_A, FR_B)
	const ba = A.frSimilarity(FR_B, FR_A)
	assert.equal(ab, ba)
	assert.ok(ab > 80 && ab < 100, '轻微偏移应保持高相似')
	const ac = A.frSimilarity(FR_A, FR_C)
	assert.ok(ac < ab, '差异越大相似度越低')
	assert.equal(A.frSimilarity([], FR_A), 0)
})

test('topSimilar：排除自身、按相似度降序、最多 n 条', () => {
	const gears = [
		{ _id: 'a', fr: FR_A, overall: 8 },
		{ _id: 'b', fr: FR_B, overall: 8 },
		{ _id: 'c', fr: FR_C, overall: 9 },
		{ _id: 'd', fr: [], overall: 9 }
	]
	const top = A.topSimilar(gears[0], gears, 2)
	assert.equal(top.length, 2)
	assert.equal(top[0].item._id, 'b')
	assert.ok(!top.some((x) => x.item._id === 'a'))
	assert.ok(top[0].sim >= top[1].sim)
})

test('问卷画像：默认权重、预算读取与主导权重', () => {
	const answers = [0, 0, 2, 1, 0, 1] // 燃系 / 重低频 / 怕刺 / 入耳 / 500内 / 通勤
	const p = A.computeProfile(answers)
	assert.equal(p.total, 6)
	assert.equal(p.budget, 500)
	assert.ok(p.weights.low > 1)
	assert.equal(A.pickPersona(p.weights).key, 'bass-head')
	const answers2 = [1, 2, 2, 2, 2, 1] // 更偏舒适/耐听/通勤/无预算限制
	const p2 = A.computeProfile(answers2)
	assert.equal(p2.budget, 0)
	const persona = A.pickPersona(p2.weights)
	assert.ok(persona.title.includes('舒适') || persona.title.includes('均衡') || persona.title.includes('女毒'))
})

test('匹配分：预算内不扣分，超预算按比例扣分，装备匹配排序', () => {
	const profile = { weights: { low: 1, mid: 1, high: 1, soundstage: 1, comfort: 1 }, budget: 1000 }
	const cheap = { _id: 'x', price: 900, scores: { low: 8, mid: 8, high: 8, soundstage: 8, comfort: 8 }, fr: FR_A, overall: 8 }
	const pricey = { _id: 'y', price: 5000, scores: { low: 8, mid: 8, high: 8, soundstage: 8, comfort: 8 }, fr: FR_B, overall: 8 }
	assert.equal(A.matchScore(profile, cheap), 80)
	assert.ok(A.matchScore(profile, pricey) < 80)
	const top = A.matchGears(profile, [pricey, cheap], 1)
	assert.equal(top.length, 1)
	assert.equal(top[0].item._id, 'x')
})

test('bandEnergy：三段能量可计算且保留 1 位小数', () => {
	const e = A.bandEnergy(FR_A)
	assert.equal(typeof e.low, 'number')
	assert.ok(e.low >= -20 && e.low <= 20)
	assert.equal(Math.round(e.mid * 10) / 10, e.mid)
})

test('sanitizeGains：超界截断、按 0.5 步进取整', () => {
	assert.deepEqual(A.sanitizeGains([99, -99, 1.26, 1.24, 0, 0, 0, 0, 0, 0]).slice(0, 4), [12, -12, 1.5, 1])
})

test('diffFr：逐频点求差且保留 1 位小数', () => {
	const a = new Array(31).fill(0)
	const b = new Array(31).fill(0)
	a[0] = 2.1
	b[0] = 1.0
	a[1] = 1.3
	b[1] = 1.0
	const d = A.diffFr(a, b)
	assert.equal(d.length, 31)
	assert.deepEqual(d.slice(0, 3), [1.1, 0.3, 0])
	assert.equal(A.diffFr([], FR_A).length, 0)
	assert.equal(A.diffFr(FR_A, FR_B).length, 31)
})

test('内置参考目标曲线：3 条、每条 31 点且数值合法', () => {
	assert.equal(A.TARGET_CURVES.length, 3)
	for (const t of A.TARGET_CURVES) {
		assert.equal(t.fr.length, 31)
		assert.ok(t.fr.every((v) => Number.isFinite(v) && Math.abs(v) < 24))
		assert.ok(t.label && t.key)
	}
	assert.equal(A.getTargetCurve('vocal').key, 'vocal')
	assert.equal(A.getTargetCurve('not-exist').key, A.TARGET_CURVES[0].key)
})

test('suggestPeq：步进 0.5、限幅 ±12，拟合后与目标曲线更接近', () => {
	const target = A.getTargetCurve('acg').fr
	const neutral = new Array(31).fill(0)
	const gains = A.suggestPeq(neutral, target)
	assert.equal(gains.length, 10)
	assert.ok(gains.every((g) => Math.abs(g) <= 12 && Math.round(g * 2) === g * 2))
	const before = A.frSimilarity(neutral, target)
	const after = A.frSimilarity(A.applyPeq(neutral, gains), target)
	assert.ok(after > before, `自动拟合后相似度应提升：${before} -> ${after}`)
	assert.deepEqual(A.suggestPeq([], target), new Array(10).fill(0))
})