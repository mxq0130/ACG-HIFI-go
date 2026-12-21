/**
 * 离线演示兜底（Local Fallback）
 * 当 uniCloud 未初始化 / 网络异常 / 云函数尚未部署时，自动使用内置种子数据在本地完成同样的 API 语义，
 * 保证 H5 与真机离线演示依旧可用；一旦云函数可用，所有请求仍优先走 uniCloud。
 * 支持：list / overview / detail / add / update / remove / like / toggleFavorite / favState /
 *       commentList / commentAdd / commentRemove / myPublish / myFavorites
 */
import gearSeed from '@/uniCloud-alipay/cloudfunctions/api/seed-gears.json'
import albumSeed from '@/uniCloud-alipay/cloudfunctions/api/seed-albums.json'
import { GEAR_CATEGORIES, ALBUM_CATEGORIES, SCORE_DIMS } from '@/common/constants.js'

const db = { gears: [], albums: [], comments: [], favorites: [] }
let seq = 1
const now = Date.now()

function normalize(raw, type, prefix) {
	return raw.map((row, idx) => Object.assign({}, row, {
		_id: `${prefix}_${idx + 1}`,
		createdAt: row.createdAt || now - idx * 3 * 3600 * 1000,
		updatedAt: row.updatedAt || now - idx * 3 * 3600 * 1000,
		likes: Number(row.likes) || 0,
		favorites: Number(row.favorites) || 0,
		commentCount: Number(row.commentCount) || 0,
		owner: row.owner || 'official',
		ownerName: row.ownerName || '官方图鉴'
	}))
}
db.gears = normalize(gearSeed, 'gear', 'localg')
db.albums = normalize(albumSeed, 'album', 'locala')

const colOf = (type) => (type === 'gear' ? 'gears' : 'albums')
const round1 = (n) => Math.round(Number(n) * 10) / 10
const clone = (o) => JSON.parse(JSON.stringify(o))

function matchKeyword(item, type, kw) {
	const k = String(kw || '').trim().toLowerCase()
	if (!k) return true
	const fields = type === 'gear' ? ['name', 'brand', 'tags'] : ['title', 'artist', 'album', 'source', 'tags']
	return fields.some((f) => String(item[f] || '').toLowerCase().indexOf(k) > -1)
}

function sortList(list, type, sort) {
	const arr = list.slice()
	const by = (fn) => arr.sort(fn)
	if (sort === 'hot') return by((a, b) => (b.likes - a.likes) || (b.createdAt - a.createdAt))
	if (sort === 'rating') return by((a, b) => ((type === 'gear' ? b.overall : b.rating) - (type === 'gear' ? a.overall : a.rating)) || (b.likes - a.likes))
	if (sort === 'price_asc') return by((a, b) => a.price - b.price)
	if (sort === 'price_desc') return by((a, b) => b.price - a.price)
	if (sort === 'year_desc') return by((a, b) => b.year - a.year)
	return by((a, b) => b.createdAt - a.createdAt)
}

function liteRow(item, type) {
	// 列表只返回展示所需字段，剔除歌词 / 频响数组 / 长点评等大字段，避免列表传输与渲染卡顿
	if (type === 'album') {
		const { lyrics, review, ...rest } = item
		return rest
	}
	const { fr, specs, review, ...rest } = item
	return rest
}

function localCall(action, p = {}) {
	const type = p.type === 'album' ? 'album' : 'gear'
	const col = colOf(type)
	if (action === 'list') {
		let list = db[col].filter((it) => {
			if (!matchKeyword(it, type, p.keyword)) return false
			if (p.category && it.category !== p.category) return false
				if (type === 'gear' && p.brand && it.brand !== p.brand) return false
			if (type === 'gear') {
				if (p.priceMin !== null && p.priceMin !== undefined && p.priceMin !== '' && it.price < Number(p.priceMin)) return false
				if (p.priceMax !== null && p.priceMax !== undefined && p.priceMax !== '' && it.price > Number(p.priceMax)) return false
			} else {
				if (p.yearFrom !== null && p.yearFrom !== undefined && p.yearFrom !== '' && it.year < Number(p.yearFrom)) return false
				if (p.yearTo !== null && p.yearTo !== undefined && p.yearTo !== '' && it.year > Number(p.yearTo)) return false
			}
			return true
		})
		list = sortList(list, type, p.sort)
		const page = Math.max(1, parseInt(p.page, 10) || 1)
		const pageSize = Math.min(500, Math.max(1, parseInt(p.pageSize, 10) || 8))
		const rows = list.slice((page - 1) * pageSize, page * pageSize)
		return { code: 0, data: { list: clone(rows.map((it) => liteRow(it, type))), total: list.length, page, pageSize, hasMore: page * pageSize < list.length } }
	}
	if (action === 'acoustic') {
		// 声学实验室专用：返回带完整频响曲线的装备精简档案（最多 500 件）
		const list = db.gears
			.filter((g) => Array.isArray(g.fr) && g.fr.length === 31)
			.slice(0, 500)
			.map((g) => ({
				_id: g._id, name: g.name, brand: g.brand, category: g.category, price: g.price,
				overall: g.overall, cover: g.cover, scores: g.scores, fr: g.fr, tags: g.tags || []
			}))
		return { code: 0, data: { list: clone(list), total: list.length } }
	}
	if (action === 'overview') {
		const likes = db.gears.concat(db.albums).reduce((a, b) => a + (Number(b.likes) || 0), 0)
		return { code: 0, data: { gears: db.gears.length, albums: db.albums.length, likes } }
	}
	if (action === 'detail') {
		const hit = db[col].find((x) => x._id === p.id)
		if (!hit) return { code: -1, msg: '内容不存在或已被删除' }
		return { code: 0, data: clone(hit) }
	}
	if (action === 'add') {
		const d = p.data || {}
		const raw = d.scores || {}
		const scores = {}
		let sum = 0
		SCORE_DIMS.forEach((dim) => {
			const v = Math.max(0, Math.min(10, round1(Number(raw[dim.key]) || 0)))
			scores[dim.key] = v
			sum += v
		})
		const doc = type === 'gear' ? {
			name: String(d.name || '').slice(0, 40), brand: String(d.brand || '').slice(0, 24), category: d.category, price: Number(d.price) || 0,
			unitConfig: String(d.unitConfig || '').slice(0, 40), wearing: String(d.wearing || '').slice(0, 20), specs: [], fr: [],
			scores, overall: round1(sum / SCORE_DIMS.length), tags: (d.tags || []).slice(0, 5), review: String(d.review || ''), cover: d.cover || ''
		} : {
			title: String(d.title || '').slice(0, 60), artist: String(d.artist || '').slice(0, 60), album: String(d.album || '').slice(0, 60), source: String(d.source || '').slice(0, 60),
			category: d.category, year: Number(d.year) || 0, duration: 0, rating: Number(d.rating) || 0, tags: (d.tags || []).slice(0, 5),
			review: String(d.review || ''), cover: d.cover || '', neteaseId: 0, lyrics: '', theme: '#7c5cff'
		}
		const docId = `local_${Date.now().toString(36)}_${seq++}`
		db[col].unshift(Object.assign(doc, { _id: docId, likes: 0, favorites: 0, commentCount: 0, owner: p.ownerKey || 'local', ownerName: p.ownerName || '匿名烧友', createdAt: Date.now(), updatedAt: Date.now() }))
		return { code: 0, data: { id: docId } }
	}
	if (action === 'update') {
		const hit = db[col].find((x) => x._id === p.id)
		if (!hit) return { code: -1, msg: '内容不存在或已被删除' }
		if (hit.owner !== p.ownerKey) return { code: -1, msg: '只能编辑自己发布的内容' }
		const d = p.data || {}
		if (type === 'gear') {
			Object.assign(hit, { name: d.name, brand: d.brand, category: d.category, price: Number(d.price) || 0, unitConfig: d.unitConfig || '', wearing: d.wearing || '', tags: d.tags || [], review: d.review, cover: d.cover || '', updatedAt: Date.now() })
			const scores = d.scores || {}
			let sum = 0
			SCORE_DIMS.forEach((dim) => { hit.scores[dim.key] = round1(Number(scores[dim.key]) || 0); sum += hit.scores[dim.key] })
			hit.overall = round1(sum / SCORE_DIMS.length)
		} else {
			Object.assign(hit, { title: d.title, artist: d.artist, source: d.source, category: d.category, year: Number(d.year) || 0, rating: Number(d.rating) || 0, tags: d.tags || [], review: d.review, cover: d.cover || '', updatedAt: Date.now() })
		}
		return { code: 0, data: { updated: 1 } }
	}
	if (action === 'remove') {
		const idx = db[col].findIndex((x) => x._id === p.id)
		if (idx === -1) return { code: -1, msg: '内容不存在或已被删除' }
		if (db[col][idx].owner !== p.ownerKey) return { code: -1, msg: '只能删除自己发布的内容' }
		db[col].splice(idx, 1)
		db.comments = db.comments.filter((c) => c.targetId !== p.id)
		db.favorites = db.favorites.filter((f) => f.targetId !== p.id)
		return { code: 0, data: { removed: 1 } }
	}
	if (action === 'like') {
		const hit = db[col].find((x) => x._id === p.id)
		if (!hit) return { code: -1, msg: '内容不存在或已被删除' }
		hit.likes = Math.max(0, (Number(hit.likes) || 0) + (p.delta === -1 ? -1 : 1))
		return { code: 0, data: { likes: hit.likes } }
	}
	if (action === 'toggleFavorite') {
		const tcol = colOf(p.targetType === 'album' ? 'album' : 'gear')
		const hit = db[tcol].find((x) => x._id === p.targetId)
		if (!hit) return { code: -1, msg: '内容不存在或已被删除' }
		const i = db.favorites.findIndex((f) => f.targetId === p.targetId && f.ownerKey === p.ownerKey)
		if (i > -1) { db.favorites.splice(i, 1); hit.favorites = Math.max(0, (Number(hit.favorites) || 0) - 1); return { code: 0, data: { favorited: false } } }
		db.favorites.push({ targetId: p.targetId, targetType: p.targetType, ownerKey: p.ownerKey, createdAt: Date.now() })
		hit.favorites = (Number(hit.favorites) || 0) + 1
		return { code: 0, data: { favorited: true } }
	}
	if (action === 'favState') {
		const on = db.favorites.some((f) => f.targetId === p.targetId && f.ownerKey === p.ownerKey)
		return { code: 0, data: { favorited: on } }
	}
	if (action === 'commentList') {
		const list = db.comments.filter((c) => c.targetId === p.targetId).sort((a, b) => b.createdAt - a.createdAt)
		return { code: 0, data: { list: clone(list) } }
	}
	if (action === 'commentAdd') {
		const tcol = colOf(p.targetType === 'album' ? 'album' : 'gear')
		const hit = db[tcol].find((x) => x._id === p.targetId)
		if (!hit) return { code: -1, msg: '内容不存在或已被删除' }
		const doc = { _id: 'localc_' + Date.now().toString(36) + seq++, targetId: p.targetId, targetType: p.targetType, ownerKey: p.ownerKey, nickname: p.nickname || '匿名烧友', content: String(p.content || '').slice(0, 200), createdAt: Date.now() }
		db.comments.push(doc)
		hit.commentCount = (Number(hit.commentCount) || 0) + 1
		return { code: 0, data: clone(doc) }
	}
	if (action === 'commentRemove') {
		const i = db.comments.findIndex((c) => c._id === p.id)
		if (i === -1) return { code: -1, msg: '评论不存在或已被删除' }
		if (db.comments[i].ownerKey !== p.ownerKey) return { code: -1, msg: '只能删除自己的评论' }
		const c = db.comments[i]
		db.comments.splice(i, 1)
		const hit = db[colOf(c.targetType)].find((x) => x._id === c.targetId)
		if (hit) hit.commentCount = Math.max(0, (Number(hit.commentCount) || 0) - 1)
		return { code: 0, data: { removed: 1 } }
	}
	if (action === 'myPublish') {
		const list = []
		db.gears.forEach((it) => { if (it.owner === p.ownerKey) list.push({ type: 'gear', item: clone(it) }) })
		db.albums.forEach((it) => { if (it.owner === p.ownerKey) list.push({ type: 'album', item: clone(it) }) })
		list.sort((a, b) => b.item.createdAt - a.item.createdAt)
		return { code: 0, data: { list } }
	}
	if (action === 'myFavorites') {
		const list = []
		db.favorites.filter((f) => f.ownerKey === p.ownerKey).sort((a, b) => b.createdAt - a.createdAt).forEach((f) => {
			const item = db[colOf(f.targetType)].find((x) => x._id === f.targetId)
			if (item) list.push({ type: f.targetType, item: clone(item), favoritedAt: f.createdAt })
		})
		return { code: 0, data: { list } }
	}
	if (action === 'seed') return { code: 0, data: { gear: db.gears.length, album: db.albums.length } }
	return { code: -1, msg: '本地离线模式暂不支持：' + action }
}

export function localCallFunction(action, payload) {
	return Promise.resolve(localCall(action, payload))
}

export const LOCAL_CATEGORIES = { gear: GEAR_CATEGORIES, album: ALBUM_CATEGORIES }