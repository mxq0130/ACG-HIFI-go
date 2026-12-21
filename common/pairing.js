/**
 * 听感搭配引擎 · 纯函数模块（无 uni / DOM 依赖，可在 Node 中直接单测）
 *
 * 目标：把「装备库」与「唱片墙」真正连成一套系统。
 *  - albumProfile(album)         唱片 → 五维听感偏好（高频 / 中频 / 低频 / 声场 / 佩戴）× 维度权重 → 声学画像
 *  - gearSignature(gear)         装备 → 五维听感能力（基于五维评分 + 标签 + 品类修正）
 *  - matchAlbumGear(album, gear) 唱片 × 装备 → 适配分 0-99 + 匹配理由
 *  - topGearForAlbum(...)        这张唱片适合哪些耳机（只推荐耳机类，不含前端播放器）
 *  - topAlbumsForGear(...)       这副装备适合听哪些唱片
 *  - dailyPairing(...)           按日期确定性的「今日搭配」
 */

export const DIMS = ['high', 'mid', 'low', 'soundstage', 'comfort']

export const DIM_LABELS = {
	high: '高频',
	mid: '中频',
	low: '低频',
	soundstage: '声场',
	comfort: '佩戴'
}

export const DIM_MATCH_LABELS = {
	high: '高频通透',
	mid: '中频人声',
	low: '低频氛围',
	soundstage: '声场开阔',
	comfort: '久听舒适'
}

export const HEADPHONE_CATEGORIES = ['头戴大耳', '入耳式耳机', '真无线HiFi']

/** 唱片分类 → 听感偏好基线（0-10）与匹配权重 */
const ALBUM_BASE = {
	'日系流行': {
		label: '人声流行',
		summary: '旋律与歌词优先：中频人声要贴耳，高频顺滑耐听，适合长时间循环。',
		target: { high: 8.0, mid: 9.0, low: 6.8, soundstage: 7.2, comfort: 8.6 },
		weights: { high: 1.0, mid: 1.5, low: 0.7, soundstage: 0.8, comfort: 1.0 }
	},
	'动画OP/ED': {
		label: '燃系动漫',
		summary: '节奏与情绪起伏大：需要明亮的高频、扎实的人声和撑得开的声场。',
		target: { high: 8.6, mid: 8.8, low: 7.2, soundstage: 7.8, comfort: 8.2 },
		weights: { high: 1.2, mid: 1.4, low: 0.8, soundstage: 0.9, comfort: 0.9 }
	},
	'游戏原声': {
		label: '原声大编制',
		summary: '配乐层次与空间感优先：声场、分离度与低频氛围是加分项。',
		target: { high: 8.6, mid: 8.0, low: 8.2, soundstage: 9.2, comfort: 7.8 },
		weights: { high: 1.1, mid: 0.8, low: 1.0, soundstage: 1.6, comfort: 0.7 }
	},
	'VOCALOID': {
		label: '电子歌姬',
		summary: '电子编曲与虚拟歌姬高频泛音丰富：要通透高频、清晰中频和利落低频。',
		target: { high: 8.9, mid: 8.7, low: 6.4, soundstage: 7.4, comfort: 7.6 },
		weights: { high: 1.4, mid: 1.3, low: 0.6, soundstage: 0.8, comfort: 0.7 }
	},
	'东方同人': {
		label: '器乐同人',
		summary: '器乐编制与旋律密度高：声场、分离度和中高频亮度最影响听感。',
		target: { high: 8.4, mid: 8.5, low: 6.8, soundstage: 8.3, comfort: 7.8 },
		weights: { high: 1.1, mid: 1.1, low: 0.6, soundstage: 1.3, comfort: 0.8 }
	},
	'同人独立': {
		label: '独立治愈',
		summary: '小编制与独立人声为主：中频自然、音色柔和耐听、佩戴舒适更长久。',
		target: { high: 7.6, mid: 8.8, low: 6.4, soundstage: 7.4, comfort: 8.8 },
		weights: { high: 0.8, mid: 1.4, low: 0.6, soundstage: 0.7, comfort: 1.2 }
	}
}

const DEFAULT_ALBUM = {
	label: '杂食聆听',
	summary: '没有明显偏科：三频均衡、声场自然、久听舒适最稳妥。',
	target: { high: 8.0, mid: 8.0, low: 7.5, soundstage: 7.8, comfort: 8.2 },
	weights: { high: 1, mid: 1, low: 1, soundstage: 1, comfort: 1 }
}

function clamp(v, lo, hi) {
	return Math.max(lo, Math.min(hi, v))
}

function round1(n) {
	return Math.round(Number(n) * 10) / 10
}

function normScores(scores) {
	const s = scores || {}
	const out = {}
	DIMS.forEach((k) => {
		const n = Number(s[k])
		out[k] = Number.isFinite(n) ? clamp(n, 0, 10) : 5
	})
	return out
}

function tagText(item) {
	if (!item) return ''
	const tags = Array.isArray(item.tags) ? item.tags.join(' ') : ''
	// 注意：不把 source（歌单名）纳入关键词判断，否则所有取自上架歌单的唱片都会被误判为 OST
	return [item.title, item.artist, item.album, item.category, tags]
		.filter(Boolean)
		.join(' ')
		.toLowerCase()
}

function hasAny(text, words) {
	return words.some((w) => text.indexOf(w) > -1)
}

/** 是否为耳机类装备（唱片推荐只推荐耳机，不推荐小尾巴 / 播放器 / 台机） */
export function isHeadphone(gear) {
	return !!(gear && HEADPHONE_CATEGORIES.indexOf(gear.category) > -1)
}

/**
 * 唱片 → 声学画像
 * 返回 { category, label, summary, target:{...}, weights:{...} }
 */
export function albumProfile(album) {
	const a = album || {}
	const base = ALBUM_BASE[a.category] || DEFAULT_ALBUM
	const target = Object.assign({}, base.target)
	const text = tagText(a)

	// 关键词微调：同一分类里的曲目也各有侧重
	if (hasAny(text, ['女声', '歌姬', '虚拟歌姬', '人声', '歌词向', '流行', 'vocal'])) {
		target.mid += 0.3
		target.high += 0.15
	}
	if (hasAny(text, ['电子', '电音', '舞曲', '摇滚', '燃', '战斗', 'edm', 'electronic'])) {
		target.high += 0.3
		target.low += 0.35
	}
	if (hasAny(text, ['原声', 'ost', '游戏原声', '交响', '管弦', '大编制', '史诗'])) {
		target.soundstage += 0.45
		target.low += 0.15
	}
	if (hasAny(text, ['治愈', '安静', '钢琴', '纯音乐', '轻音乐', 'ambient', 'lofi'])) {
		target.comfort += 0.35
		target.low -= 0.25
		target.high -= 0.15
	}
	if (hasAny(text, ['器乐', '同人', '东方', 'instrumental', 'acoustic'])) {
		target.soundstage += 0.25
		target.mid += 0.15
	}

	DIMS.forEach((k) => { target[k] = round1(clamp(target[k], 0, 10)) })

	return {
		category: a.category || '未分类',
		label: base.label,
		summary: base.summary,
		target,
		weights: Object.assign({}, base.weights)
	}
}

/**
 * 装备 → 五维听感能力
 * 在五维评分基础上，结合标签、单元与品类做小幅修正，让推荐更符合发烧友直觉。
 */
export function gearSignature(gear) {
	const g = gear || {}
	const s = normScores(g.scores)
	const tags = Array.isArray(g.tags) ? g.tags.join(' ') : ''
	const text = (tags + ' ' + (g.category || '')).toLowerCase()

	if (text.indexOf('人声向') > -1) s.mid += 0.5
	if (text.indexOf('大编制') > -1) { s.soundstage += 0.7; s.high += 0.15 }
	if (text.indexOf('开放式') > -1) s.soundstage += 0.4
	if (text.indexOf('平板') > -1) { s.high += 0.3; s.low += 0.1 }
	if (text.indexOf('动圈') > -1) { s.low += 0.15; s.comfort += 0.1 }
	if (text.indexOf('多调音') > -1) { s.high += 0.15; s.mid += 0.1 }
	if (text.indexOf('r2r') > -1) s.mid += 0.15

	const cat = g.category || ''
	if (cat === '头戴大耳') { s.soundstage += 0.35; s.comfort += 0.15 }
	else if (cat === '入耳式耳机') s.low += 0.1
	else if (cat === '真无线HiFi') { s.comfort += 0.35; s.soundstage -= 0.15 }
	else if (cat === '小尾巴') { s.high += 0.3; s.soundstage += 0.25 }
	else if (cat === '便携播放器') { s.high += 0.25; s.soundstage += 0.25 }
	else if (cat === '桌面音源') { s.high += 0.25; s.mid += 0.2; s.soundstage += 0.35 }

	DIMS.forEach((k) => { s[k] = round1(clamp(s[k], 0, 10)) })
	return s
}

/**
 * 唱片 × 装备 适配度
 * 分数构成：五维加权贴合度（0-100 基线，映射到 55-96）+ 标签 / 场景契合加成（最多约 6 分）→ 55-99
 * 返回 { score, label, bestDim, bestDimLabel, reasons }
 */
export function matchAlbumGear(album, gear) {
	const prof = albumProfile(album)
	const sig = gearSignature(gear)
	const fit = {}
	let weightedDiff = 0
	let weightSum = 0

	DIMS.forEach((k) => {
		const diff = Math.abs(prof.target[k] - sig[k])
		fit[k] = 10 - diff
		weightedDiff += diff * prof.weights[k]
		weightSum += prof.weights[k]
	})

	const baseScore = clamp(99 - (weightedDiff / Math.max(0.0001, weightSum)) * 15, 48, 96)

	const aText = tagText(album)
	const gTags = (Array.isArray(gear.tags) ? gear.tags.join(' ') : '') + ' ' + (gear.category || '')
	const reasons = []
	let bonus = 0

	if (hasAny(aText, ['歌词向', '女声', '歌姬', '虚拟歌姬', '人声', '流行']) && gTags.indexOf('人声向') > -1) {
		bonus += 2
		reasons.push('人声向调音 × 歌词人声')
	}
	if (hasAny(aText, ['游戏原声', 'ost', '大编制', '交响', '管弦', '原声']) && gTags.indexOf('大编制') > -1) {
		bonus += 2
		reasons.push('大编制友好 × 原声配乐')
	}
	if ((prof.category === '游戏原声' || prof.category === '东方同人') && gTags.indexOf('开放式') > -1) {
		bonus += 1
		reasons.push('开放式结构 × 开阔场面')
	}
	if ((prof.category === 'VOCALOID' || prof.category === '东方同人') && sig.high >= 8.5 && sig.mid >= 8.3) {
		bonus += 1
		reasons.push('中高频密度 × 电子 / 器乐编曲')
	}
	if (prof.target.comfort >= 8.4 && sig.comfort >= 8.4) {
		bonus += 1.5
		reasons.push('佩戴舒适 × 长循环聆听')
	}

	// 最佳匹配维度：贴合度 × 权重最高者
	let bestDim = 'mid'
	let bestVal = -Infinity
	DIMS.forEach((k) => {
		const v = fit[k] * prof.weights[k]
		if (v > bestVal) { bestVal = v; bestDim = k }
	})

	const score = clamp(Math.round(baseScore + bonus), 48, 99)
	const bestLabel = DIM_MATCH_LABELS[bestDim]
	return {
		score,
		label: prof.label,
		bestDim,
		bestDimLabel: bestLabel,
		reasons: [bestLabel + ' · ' + DIM_LABELS[bestDim] + '贴合'].concat(reasons).slice(0, 3)
	}
}

function overallOf(gear) {
	if (gear && gear.overall !== undefined && gear.overall !== null && isFinite(Number(gear.overall))) return Number(gear.overall)
	const s = normScores(gear && gear.scores)
	return DIMS.reduce((acc, k) => acc + s[k], 0) / DIMS.length
}

function stableId(obj) {
	return String((obj && (obj._id || obj.neteaseId || obj.name || obj.title)) || '')
}

/** 这张唱片适合哪几副耳机（默认只推荐耳机类，排除前端设备） */
export function topGearForAlbum(album, gears, limit = 3, options = {}) {
	const headphonesOnly = options.headphonesOnly !== false
	const pool = (Array.isArray(gears) ? gears : []).filter((g) => g && (headphonesOnly ? isHeadphone(g) : true))
	return pool
		.map((gear) => Object.assign({ item: gear }, matchAlbumGear(album, gear)))
		.sort((a, b) => (b.score - a.score) || (overallOf(b.item) - overallOf(a.item)) || stableId(a.item).localeCompare(stableId(b.item)))
		.slice(0, Math.max(0, limit))
}

/** 这副装备适合听哪些唱片 */
export function topAlbumsForGear(gear, albums, limit = 3) {
	return (Array.isArray(albums) ? albums : [])
		.filter(Boolean)
		.map((album) => Object.assign({ item: album }, matchAlbumGear(album, gear)))
		.sort((a, b) => (b.score - a.score) || ((Number(b.item.rating) || 0) - (Number(a.item.rating) || 0)) || stableId(a.item).localeCompare(stableId(b.item)))
		.slice(0, Math.max(0, limit))
}

/** 稳定字符串哈希（用于按日期选唱片） */
export function hashString(str) {
	let h = 2166136261
	const s = String(str || '')
	for (let i = 0; i < s.length; i++) {
		h ^= s.charCodeAt(i)
		h = Math.imul(h, 16777619)
	}
	return h >>> 0
}

/**
 * 今日搭配：同一日期 + 同一份唱片列表 → 永远得到同一张唱片与同一组推荐耳机
 * 返回 { date, album, gears:[{item,score,...}], score, reasons }；数据为空时返回 null
 */
export function dailyPairing(albums, gears, dateKey) {
	const list = (Array.isArray(albums) ? albums : []).filter(Boolean)
	if (!list.length) return null
	const date = String(dateKey || '')
	// 按 id/title 排序后再取模，避免接口返回顺序变化导致同一天搭配跳变
	const sorted = list.slice().sort((a, b) => String(a._id || a.neteaseId || a.title || '').localeCompare(String(b._id || b.neteaseId || b.title || '')))
	const album = sorted[hashString(date) % sorted.length]
	const ranked = topGearForAlbum(album, gears, 3)
	return {
		date,
		album,
		gears: ranked,
		score: ranked.length ? ranked[0].score : 0,
		reasons: ranked.length ? ranked[0].reasons : []
	}
}