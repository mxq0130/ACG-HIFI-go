/**
 * 种子数据完整性测试
 * 确保 181 件装备 / 187 张唱片的关键字段、频响、评分、封面文件与唯一性没有漂移。
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'))
const gears = readJson('uniCloud-alipay/cloudfunctions/api/seed-gears.json')
const albums = readJson('uniCloud-alipay/cloudfunctions/api/seed-albums.json')

const GEAR_CATS = ['头戴大耳', '入耳式耳机', '真无线HiFi', '小尾巴', '便携播放器', '桌面音源']
const ALBUM_CATS = ['游戏原声', '动画OP/ED', 'VOCALOID', '东方同人', '日系流行', '同人独立']
const SCORE_KEYS = ['high', 'mid', 'low', 'soundstage', 'comfort']

test('种子规模：181 件装备、187 张唱片', () => {
	assert.equal(gears.length, 181)
	assert.equal(albums.length, 187)
})

test('装备：分类合法、31 点频响合法、五维评分齐全、唯一标识不重复', () => {
	const uuids = new Set()
	const brands = new Set()
	let priced = 0
	for (const g of gears) {
		assert.ok(g.name && g.brand, '装备缺名称或品牌')
		assert.ok(GEAR_CATS.includes(g.category), `未知装备分类：${g.category}`)
		assert.ok(Number.isFinite(Number(g.price)) && Number(g.price) >= 0 && Number(g.price) <= 1000000, `价格异常：${g.name}`)
		if (Number(g.price) > 0) priced++
		assert.ok(Array.isArray(g.fr) && g.fr.length === 31, `频响不是 31 点：${g.name}`)
		assert.ok(g.fr.every((v) => Number.isFinite(Number(v)) && Math.abs(Number(v)) <= 80), `频响数值异常：${g.name}`)
		for (const k of SCORE_KEYS) {
			const v = Number(g.scores && g.scores[k])
			assert.ok(Number.isFinite(v) && v >= 0 && v <= 10, `评分异常：${g.name}.${k}`)
		}
		assert.ok(Number(g.overall) >= 0 && Number(g.overall) <= 10, `综合分异常：${g.name}`)
		assert.ok(Array.isArray(g.tags) && g.tags.length <= 8, `标签异常：${g.name}`)
		assert.ok(String(g.review || '').length >= 10, `点评过短：${g.name}`)
		if (g.sourceUuid) {
			assert.ok(!uuids.has(g.sourceUuid), `sourceUuid 重复：${g.sourceUuid}`)
			uuids.add(g.sourceUuid)
		}
		brands.add(g.brand)
	}
	assert.ok(brands.size >= 40, `品牌数量过少：${brands.size}`)
	assert.ok(priced >= 175, `有参考价格的装备过少：${priced}`)
})

test('唱片：分类合法、网易云 ID 唯一、封面与歌词完整', () => {
	const ids = new Set()
	let withLyrics = 0
	for (const a of albums) {
		assert.ok(a.title && a.artist, '唱片缺标题或歌手')
		assert.ok(ALBUM_CATS.includes(a.category), `未知唱片分类：${a.category}`)
		assert.ok(Number.isInteger(Number(a.neteaseId)) && Number(a.neteaseId) > 0, `neteaseId 异常：${a.title}`)
		assert.ok(!ids.has(Number(a.neteaseId)), `neteaseId 重复：${a.neteaseId}`)
		ids.add(Number(a.neteaseId))
		assert.ok(Number(a.rating) >= 0 && Number(a.rating) <= 10, `评分异常：${a.title}`)
		assert.ok(Array.isArray(a.tags) && a.tags.length >= 1, `标签异常：${a.title}`)
		if (a.lyrics) withLyrics++
	}
	assert.ok(withLyrics >= 180, `带歌词唱片过少：${withLyrics}`)
})

test('本地封面资源：装备 / 唱片封面路径均指向存在的文件', () => {
	const missing = []
	for (const g of gears) {
		if (g.cover && g.cover.startsWith('/static/')) {
			const file = path.join(root, g.cover.replace(/^\//, ''))
			if (!fs.existsSync(file)) missing.push(g.cover)
		}
	}
	for (const a of albums) {
		if (a.cover && a.cover.startsWith('/static/')) {
			const file = path.join(root, a.cover.replace(/^\//, ''))
			if (!fs.existsSync(file)) missing.push(a.cover)
		}
	}
	assert.deepEqual(missing.slice(0, 5), [], `存在缺失的本地封面：${missing.length} 个`)
})

test('开源协议与包元信息一致', () => {
	const license = fs.readFileSync(path.join(root, 'LICENSE'), 'utf8')
	assert.ok(license.includes('MITNC-1.0'))
	assert.ok(license.includes('Copyright (c) 2026 墨熙情'))
	const pkg = readJson('package.json')
	assert.equal(pkg.license, 'SEE LICENSE IN LICENSE')
	assert.equal(pkg.author, '墨熙情')
})