/**
 * 听感搭配引擎单元测试
 * 运行：npm test（node --test）
 * 做法同 acoustic.test.mjs：把 common/pairing.js 去 import/export 后作为内存 ESM 加载。
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const strip = (src) => src.replace(/^import .*$/gm, '').replace(/^export /gm, '')
const code = [
	strip(fs.readFileSync(path.join(root, 'common', 'pairing.js'), 'utf8')),
	'export { DIMS, DIM_LABELS, DIM_MATCH_LABELS, HEADPHONE_CATEGORIES, isHeadphone, albumProfile, gearSignature, matchAlbumGear, topGearForAlbum, topAlbumsForGear, hashString, dailyPairing }'
].join('\n')
const P = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'))

const gears = JSON.parse(fs.readFileSync(path.join(root, 'uniCloud-alipay', 'cloudfunctions', 'api', 'seed-gears.json'), 'utf8'))
const albums = JSON.parse(fs.readFileSync(path.join(root, 'uniCloud-alipay', 'cloudfunctions', 'api', 'seed-albums.json'), 'utf8'))
gears.forEach((g, i) => { if (!g._id) g._id = 'g' + i })
albums.forEach((a, i) => { if (!a._id) a._id = 'a' + i })

const VOCAL = { _id: 'v', name: 'V', category: '入耳式耳机', overall: 8.5, tags: ['人声向'], scores: { high: 7.5, mid: 9.5, low: 6.5, soundstage: 7.5, comfort: 9 } }
const BASS = { _id: 'b', name: 'B', category: '入耳式耳机', overall: 8, tags: [], scores: { high: 6, mid: 6.5, low: 9.5, soundstage: 6.5, comfort: 7 } }
const STAGE = { _id: 's', name: 'S', category: '头戴大耳', overall: 8.5, tags: ['大编制友好', '开放式'], scores: { high: 9, mid: 8, low: 8, soundstage: 9.6, comfort: 8 } }

test('种子数据：唱片画像与装备签名全部合法（0-10）', () => {
	assert.equal(albums.length, 187)
	assert.equal(gears.length, 181)
	for (const a of albums) {
		const p = P.albumProfile(a)
		assert.ok(p.label && p.summary)
		for (const k of P.DIMS) {
			assert.ok(p.target[k] >= 0 && p.target[k] <= 10, `${a.title} target.${k}=${p.target[k]}`)
			assert.ok(p.weights[k] > 0)
		}
	}
	for (const g of gears) {
		const s = P.gearSignature(g)
		for (const k of P.DIMS) {
			assert.ok(s[k] >= 0 && s[k] <= 10, `${g.name} signature.${k}=${s[k]}`)
		}
	}
})

test('isHeadphone：只把 3 类耳机算作耳机，前端设备不算', () => {
	const hp = gears.filter(P.isHeadphone)
	assert.equal(hp.length, 137)
	assert.ok(hp.every((g) => ['头戴大耳', '入耳式耳机', '真无线HiFi'].includes(g.category)))
	assert.equal(P.isHeadphone({ category: '小尾巴' }), false)
	assert.equal(P.isHeadphone({ category: '便携播放器' }), false)
})

test('matchAlbumGear：分数在 48-99、可复现、带匹配理由', () => {
	const album = albums.find((a) => a.category === '日系流行')
	const gear = gears.find((g) => g.category === '入耳式耳机')
	const m1 = P.matchAlbumGear(album, gear)
	const m2 = P.matchAlbumGear(album, gear)
	assert.deepEqual(m1, m2)
	assert.ok(m1.score >= 48 && m1.score <= 99)
	assert.ok(m1.label && m1.reasons.length >= 1 && m1.reasons.length <= 3)
	assert.ok(P.DIMS.includes(m1.bestDim))
})

test('听感取向符合直觉：人声装备更适合日系流行，大编制装备更适合游戏原声', () => {
	const jpop = { title: 'Test', artist: 'A', category: '日系流行', tags: ['日系流行', '歌词向'] }
	const ost = { title: 'Boss', artist: 'HOYO-MiX', category: '游戏原声', tags: ['游戏OST', '大编制'] }
	const vocalJpop = P.matchAlbumGear(jpop, VOCAL).score
	const bassJpop = P.matchAlbumGear(jpop, BASS).score
	assert.ok(vocalJpop > bassJpop, `人声耳塞应更适配日系流行：${vocalJpop} vs ${bassJpop}`)
	const stageOst = P.matchAlbumGear(ost, STAGE).score
	const bassOst = P.matchAlbumGear(ost, BASS).score
	assert.ok(stageOst > bassOst, `大编制耳机应更适配游戏原声：${stageOst} vs ${bassOst}`)
})

test('topGearForAlbum：排除前端设备、数量正确、按分数降序', () => {
	const album = albums[0]
	const top = P.topGearForAlbum(album, gears, 5)
	assert.equal(top.length, 5)
	assert.ok(top.every((row) => P.isHeadphone(row.item)))
	assert.ok(top.every((row) => row.score >= 48 && row.score <= 99))
	for (let i = 1; i < top.length; i++) assert.ok(top[i - 1].score >= top[i].score)
	// 允许显式关闭过滤
	const all = P.topGearForAlbum(album, gears, 500, { headphonesOnly: false })
	assert.ok(all.some((row) => !P.isHeadphone(row.item)))
})

test('topAlbumsForGear：数量正确、按分数降序、结果都属于唱片库', () => {
	const top = P.topAlbumsForGear(STAGE, albums, 3)
	assert.equal(top.length, 3)
	for (let i = 1; i < top.length; i++) assert.ok(top[i - 1].score >= top[i].score)
	const ids = new Set(albums.map((a) => a._id))
	assert.ok(top.every((row) => ids.has(row.item._id)))
})

test('dailyPairing：同一天结果稳定，与输入顺序无关，空数据返回 null', () => {
	const a = P.dailyPairing(albums, gears, '2026-12-22')
	const b = P.dailyPairing(albums.slice().reverse(), gears.slice().reverse(), '2026-12-22')
	assert.equal(a.album._id, b.album._id)
	assert.deepEqual(a.gears.map((x) => x.item._id), b.gears.map((x) => x.item._id))
	assert.ok(a.gears.length >= 1 && a.gears.length <= 3)
	assert.ok(P.isHeadphone(a.gears[0].item))
	const c = P.dailyPairing(albums, gears, '2026-12-23')
	assert.ok(c.album._id)
	assert.equal(P.dailyPairing([], gears, '2026-12-22'), null)
})

test('hashString：稳定且非负', () => {
	assert.equal(P.hashString('2026-12-22'), P.hashString('2026-12-22'))
	assert.notEqual(P.hashString('2026-12-22'), P.hashString('2026-12-23'))
	assert.ok(P.hashString('abc') >= 0)
})