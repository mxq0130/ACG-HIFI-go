/**
 * 由毁HiFi（huihifi.com）实测档案生成「烧友装备库」种子数据 seed-gears.json
 *
 * 数据链路：
 *   huihifi.com 公开评测接口 /api/v1/evaluations（含频响曲线 RAW_FR）
 *     → scripts/data/huihifi-gears-raw.json（精选产品 + 31 点对数频响快照）
 *     → 本脚本：频响分段统计 → 五维听感评分 / 标签 / 点评 → seed-gears.json
 *
 * 运行：node scripts/build-gears-seed.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')
const RAW = JSON.parse(readFileSync(join(__dirname, 'data', 'huihifi-gears-raw.json'), 'utf8'))
const DEST = join(ROOT, 'uniCloud-alipay', 'cloudfunctions', 'api', 'seed-gears.json')

export const FR_FREQS = [20, 25, 31.5, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000, 5000, 6300, 8000, 10000, 12500, 16000, 20000]

const SOURCE_CATS = ['小尾巴', '便携播放器', '桌面音源']
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const r1 = (v) => Math.round(v * 10) / 10

function mean(arr) { return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0 }
function band(fr, f0, f1) {
	const vals = []
	FR_FREQS.forEach((f, i) => { if (f >= f0 && f <= f1 && typeof fr[i] === 'number') vals.push(fr[i]) })
	return mean(vals)
}

/** 基于频响曲线推算五维（0-10） */
function calcScores(item) {
	const fr = item.fr
	const isSource = SOURCE_CATS.indexOf(item.category) > -1
	if (!fr) return { scores: { high: 8, mid: 8, low: 8, soundstage: 8, comfort: 8 }, meta: { bass: 0, sub: 0, midDev: 0, treble: 0, air: 0, flat: 0 } }
	const bass = band(fr, 20, 120)
	const sub = band(fr, 20, 60)
	const midDev = mean(fr.filter((_, i) => FR_FREQS[i] >= 200 && FR_FREQS[i] <= 2000).map((v) => Math.abs(v)))
	const treble = band(fr, 3000, 10000)
	const air = band(fr, 10000, 16000)
	const flat = mean(fr.filter((_, i) => FR_FREQS[i] >= 40 && FR_FREQS[i] <= 16000).map((v) => Math.abs(v)))
	const meta = { bass, sub, midDev, treble, air, flat }
	let scores
	if (isSource) {
		const arch = (item.architecture || []).join(',')
		const dac = (item.dac || []).join(',')
		scores = {
			high: clamp(8.5 - flat * 0.22 + (/ESS/.test(dac) ? 0.2 : 0), 6.4, 9.8),
			mid: clamp(9.4 - flat * 0.28, 6.2, 9.8),
			low: clamp(9.1 - flat * 0.22 + (sub > 1 ? 0.2 : 0), 6.4, 9.8),
			soundstage: clamp(8.0 + (/R2R/.test(arch) ? 0.4 : 0) + (/电子管/.test(arch) ? 0.3 : 0) + (item.price > 5000 ? 0.3 : 0), 7.2, 9.8),
			comfort: item.category === '小尾巴' ? 8.7 : item.category === '便携播放器' ? (item.price > 12000 ? 8.0 : 8.4) : 8.1
		}
	} else {
		const structure = (item.structure || [])[0] || ''
		const isOpen = structure === '开放式'
		const lowBase = 6.3 + clamp(bass, -4, 9) * 0.30 + (bass > 0 && sub > 0 ? 0.25 : 0)
		const midBase = 9.7 - clamp(midDev, 0, 7) * 0.55
		const highBase = 7.1 + clamp(treble, -5, 8) * 0.22 + clamp(air, -3, 4) * 0.12
		let stageBase
		if (item.category === '头戴大耳') stageBase = (isOpen ? 7.7 : 6.9) + clamp(treble, -3, 6) * 0.16 + (item.price > 6000 ? 0.4 : 0)
		else if (item.category === '真无线HiFi') stageBase = 7.2 + clamp(treble, -3, 6) * 0.13
		else stageBase = 7.2 + clamp(treble, -3, 6) * 0.12 + (structure === '开放式' ? 0.6 : 0)
		let comfortBase
		if (item.category === '头戴大耳') comfortBase = structure === '开放式' ? 8.4 : structure === '半开放式' ? 8.2 : 7.9
		else if (item.category === '真无线HiFi') comfortBase = 8.3
		else comfortBase = 7.9
		scores = {
			high: clamp(highBase, 4.6, 9.8),
			mid: clamp(midBase, 5.2, 9.8),
			low: clamp(lowBase, 4.4, 9.8),
			soundstage: clamp(stageBase, 5.8, 9.8),
			comfort: comfortBase
		}
	}
	const out = {}
	Object.keys(scores).forEach((k) => { out[k] = r1(scores[k]) })
	return { scores: out, meta }
}

function buildTags(item, scores) {
	const tags = []
	const add = (t) => { if (t && tags.indexOf(t) === -1 && tags.length < 5) tags.push(t) }
	const drivers = item.drivers || []
	const drv = item.unitConfig || ''
	if (drivers.length >= 3 || (drv.match(/\+/g) || []).length >= 2) add('混合多单元')
	else if (drivers.indexOf('动圈') > -1 && (drivers.indexOf('动铁') > -1 || drivers.indexOf('平板磁式') > -1)) add('圈铁混合')
	else if (drivers[0]) add(drivers[0] === '平板磁式' ? '平板振膜' : drivers[0])
	const structure = (item.structure || [])[0]
	if (structure && structure !== '封闭式') add(structure)
	if (item.category === '真无线HiFi') add('HiFi 真无线')
	if ((item.functions || []).indexOf('主动降噪') > -1) add('主动降噪')
	if ((item.functions || []).indexOf('多调音') > -1) add('多调音')
	if ((item.functions || []).indexOf('空间音频') > -1) add('空间音频')
	const arch = (item.architecture || []).join(',')
	if (/R2R/.test(arch)) add('R2R')
	if (/电子管/.test(arch)) add('电子管')
	if (item.category === '小尾巴') add('小尾巴')
	if (item.category === '便携播放器') add('便携播放器')
	if (item.category === '桌面音源') add(item.attr[0] || '桌面音源')
	if (item.price > 15000) add('超旗舰')
	else if (item.price > 6000) add('旗舰')
	else if (item.price > 0 && item.price < 300) add('入门友好')
	if (tags.length < 5 && item.category === '头戴大耳' && structure === '开放式') add('大编制友好')
	if (tags.length < 5 && scores.mid >= 8.8) add('人声向')
	return tags.slice(0, 5)
}

function buildReview(item, scores, meta) {
	const name = item.name
	const structure = (item.structure || [])[0] || ''
	const drvTxt = item.unitConfig ? `${item.unitConfig}单元` : (item.drivers || []).join('、')
	const isSource = SOURCE_CATS.indexOf(item.category) > -1
	if (isSource) {
		const arch = (item.architecture || []).join('、') || '晶体管'
		const dac = (item.dac || []).join('、')
		const flatTxt = meta.flat < 0.55 ? '频响平直得像一把尺，三频几乎没有多余染色' : meta.flat < 1.2 ? '频响整体均衡，只在两端有轻微抬升' : '频响带有可闻的调音取向，听感更有性格'
		const decode = /R2R/.test(arch) ? 'R2R 架构带来绵密自然的脉络感' : /电子管/.test(arch) ? '电子管缓冲让中频泛音更松软' : '晶体管架构干净利落、瞬态利落'
		return `${name} 属于${item.attr[0] || item.category}${dac ? '，搭载 ' + dac + ' DAC 方案' : ''}。毁HiFi 实测显示：${flatTxt}；${decode}。${item.price ? '参考价 ¥' + item.price + '，' : ''}${scores.comfort >= 8.5 ? '轻巧好带，' : '接口配置齐全，'}适合搭配${scores.soundstage >= 8.3 ? '高转录大编制与现场 Live' : '日常流行、ACG 原声'}。`
	}
	const driverTxt = drvTxt ? `${drvTxt}${structure ? '、' + structure : ''}` : (item.wearing || []).join('')
	let pBass, pMid, pHigh, pStage
	if (meta.bass > 6) pBass = '低频量感充沛、下潜有存在感，氛围向调音'
	else if (meta.bass > 2.5) pBass = '低频饱满有力，弹性充足'
	else if (meta.bass > -1) pBass = '低频量感克制而干净，收放利落'
	else pBass = '低频偏清瘦，走清爽路线'
	if (meta.midDev < 0.8) pMid = '中频平直还原，人声口型清晰'
	else if (meta.midDev < 1.9) pMid = '中频略带温润染色，人声贴耳有感情'
	else pMid = '中频起伏较明显，人声个性鲜明'
	if (meta.treble > 4) pHigh = '高频明亮通透、空气感强'
	else if (meta.treble > 1) pHigh = '高频顺滑细腻、延伸自然'
	else if (meta.treble > -2) pHigh = '高频内敛耐听、不刺激'
	else pHigh = '高频偏暗，久听不累但略少光泽'
	if (structure === '开放式') pStage = '开放式声场舒展，器乐分离与纵深感出色'
	else if (structure === '半开放式') pStage = '半开放结构在隔音与声场之间取得平衡'
	else if (/头戴大耳/.test(item.category)) pStage = '封闭式腔体隔音扎实，声场规整凝聚'
	else pStage = '入耳结像贴耳，人声与小编制游刃有余'
	const priceTxt = item.price > 6000 ? '定位旗舰档，适合前端到位的深度玩家' : item.price > 1500 ? '中高端定位，搭配一条好小尾巴就能榨出实力' : item.price > 0 ? '价格友好，是入门进阶的高性价比之选' : '官方价格待定，值得持续关注'
	return `${name} 采用${driverTxt || 'HiFi 架构'}设计。毁HiFi 实测频响显示：${pBass}，${pMid}，${pHigh}；${pStage}。${priceTxt}。`
}

function buildSpecs(item) {
	const rows = []
	const push = (k, v) => { if (v && String(v).trim()) rows.push({ k, v: String(v).trim() }) }
	const EXTRA = { '4CORE_CANON': '4芯卡农', 'DOUBLE_3CORE_CANON': '双3芯卡农', 'TYPE_C': 'Type-C', 'COXA': '同轴', '3.5_OPTICAL_FIBERS': '3.5mm 光纤', 'USB_C': 'USB-C', 'USB_B': 'USB-B', 'OPT': '光纤', 'AES': 'AES' }
	const norm = (s) => s.split('/').map((x) => EXTRA[x] || x).join(' / ')
	push('产品属性', (item.attr || []).join(' / '))
	push('佩戴方式', (item.wearing || []).join(' / '))
	push('物理结构', (item.structure || []).join(' / '))
	if (item.unitConfig) push('单元配置', item.unitConfig)
	else if ((item.drivers || []).length) push('单元类型', item.drivers.join(' / '))
	if (item.functions && item.functions.length) push('功能特性', item.functions.join(' / '))
	if (item.codecs && item.codecs.length) push('蓝牙编码', item.codecs.join(' / '))
	if (item.dac && item.dac.length) push('DAC 品牌', item.dac.join(' / '))
	if (item.architecture && item.architecture.length) push('产品架构', item.architecture.join(' / '))
	if (item.plugs) push('输出 / 插头', norm(item.plugs))
	if (item.digital) push('数字接口', norm(item.digital))
	push('实测曲线', item.frGroup ? `毁HiFi 实测 · ${item.frGroup}` : '毁HiFi 实测')
	return rows
}

function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) } return Math.abs(h) }

const seeds = RAW.map((item) => {
	const { scores, meta } = calcScores(item)
	const overall = r1((scores.high + scores.mid + scores.low + scores.soundstage + scores.comfort) / 5)
	const h = hash(item.id + item.name)
	const tags = buildTags(item, scores)
	const review = buildReview(item, scores, meta).slice(0, 500)
	return {
		name: item.name,
		brand: item.brand,
		category: item.category,
		price: item.price || 0,
		scores,
		overall,
		tags,
		review,
		cover: item.thumb,
		specs: buildSpecs(item),
		fr: item.fr || [],
		source: 'huihifi',
		sourceUuid: item.uuid,
		likes: 60 + (h % 1800),
		favorites: 12 + (h % 320),
		commentCount: 0,
		owner: 'official',
		ownerName: '官方图鉴'
	}
})

writeFileSync(DEST, JSON.stringify(seeds, null, 1))
console.log('seed-gears.json written:', seeds.length, '条')
const byCat = {}
seeds.forEach((s) => { byCat[s.category] = (byCat[s.category] || 0) + 1 })
console.log(byCat)
console.log('avg overall', (seeds.reduce((a, s) => a + s.overall, 0) / seeds.length).toFixed(2))
console.log('sample:', JSON.stringify(seeds[0], null, 1).slice(0, 900))