'use strict';

/**
 * ACG·HIFI·GO 统一业务云函数（路由式）
 * 所有 uniCloud 数据库 CRUD 均在云函数内通过 uniCloud.database() 完成：
 *   - 新增：collection.add()
 *   - 查询：collection.where().orderBy().skip().limit().get() / doc().get() / count()
 *   - 修改：doc().update() + db.command.inc 原子自增
 *   - 删除：doc().remove() / where().remove()
 *
 * 返回统一结构：{ code: 0, data } 或 { code: -1, msg }
 */

const COLLECTION = { gear: 'gears', album: 'albums' };

const CATEGORIES = {
	gear: ['头戴大耳', '入耳式耳机', '真无线HiFi', '小尾巴', '便携播放器', '桌面音源'],
	album: ['游戏原声', '动画OP/ED', 'VOCALOID', '东方同人', '日系流行', '同人独立']
};

const SCORE_KEYS = ['high', 'mid', 'low', 'soundstage', 'comfort'];

const ALLOWED_FIELDS = {
	gear: ['name', 'brand', 'category', 'price', 'unitConfig', 'wearing', 'scores', 'overall', 'tags', 'review', 'cover'],
	album: ['neteaseId', 'title', 'artist', 'album', 'source', 'category', 'year', 'duration', 'rating', 'tags', 'review', 'lyrics', 'cover', 'theme']
};

let seedGears = [];
let seedAlbums = [];
try { seedGears = require('./seed-gears.json'); } catch (e) { seedGears = []; }
try { seedAlbums = require('./seed-albums.json'); } catch (e) { seedAlbums = []; }

/* ------------------------------ 工具函数 ------------------------------ */

function cleanStr(v, maxLen = 200) {
	if (v === undefined || v === null) return '';
	return String(v).trim().slice(0, maxLen);
}

function toNum(v, fallback = 0) {
	const n = Number(v);
	return isFinite(n) ? n : fallback;
}

function round1(n) {
	return Math.round(Number(n) * 10) / 10;
}

function isValidType(type) {
	return type === 'gear' || type === 'album';
}

function escapeReg(str) {
	return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function cleanCover(v) {
	const s = cleanStr(v, 300);
	if (!s) return '';
	if (s.indexOf('cloud://') === 0 || s.indexOf('http://') === 0 || s.indexOf('https://') === 0 || s.indexOf('/static/') === 0) {
		return s;
	}
	return '';
}

function cleanTags(tags) {
	if (!Array.isArray(tags)) return [];
	const out = [];
	tags.forEach((t) => {
		const s = cleanStr(t, 12).replace(/^#/, '');
		if (s && out.indexOf(s) === -1 && out.length < 5) out.push(s);
	});
	return out;
}

/** 服务端字段校验与清洗，返回可写入的干净对象 */
function validatePayload(type, data) {
	if (!isValidType(type)) throw new Error('参数错误：未知的内容类型');
	const d = data || {};
	const out = {};

	if (type === 'gear') {
		out.name = cleanStr(d.name, 40);
		out.brand = cleanStr(d.brand, 24);
		if (!out.name) throw new Error('请填写装备名称');
		if (!out.brand) throw new Error('请填写品牌');
		out.category = cleanStr(d.category, 12);
		if (CATEGORIES.gear.indexOf(out.category) === -1) throw new Error('请选择正确的装备分类');
		out.price = round1(toNum(d.price, NaN));
		if (!(out.price > 0) || out.price > 1000000) throw new Error('价格需为大于 0 的数字');
		out.unitConfig = cleanStr(d.unitConfig, 40);
		out.wearing = cleanStr(d.wearing, 20);
		const scores = d.scores || {};
		out.scores = {};
		let sum = 0;
		SCORE_KEYS.forEach((k) => {
			const val = round1(toNum(scores[k], 0));
			out.scores[k] = Math.max(0, Math.min(10, val));
			sum += out.scores[k];
		});
		out.overall = round1(sum / SCORE_KEYS.length);
		out.tags = cleanTags(d.tags);
		out.review = cleanStr(d.review, 500);
		if (out.review.length < 5) throw new Error('听感点评至少写 5 个字');
		out.cover = cleanCover(d.cover);
		return out;
	}

	// album
	out.title = cleanStr(d.title, 60);
	out.artist = cleanStr(d.artist, 60);
	out.album = cleanStr(d.album, 60);
	out.source = cleanStr(d.source, 60);
	if (!out.title) throw new Error('请填写唱片 / 专辑名称');
	if (!out.artist) throw new Error('请填写艺术家 / 社团');
	if (!out.source) throw new Error('请填写出处（番剧 / 游戏 / 歌单）');
	out.category = cleanStr(d.category, 12);
	if (CATEGORIES.album.indexOf(out.category) === -1) throw new Error('请选择正确的唱片分类');
	const year = parseInt(d.year, 10) || 0;
	if (!(year === 0 || (year >= 1950 && year <= new Date().getFullYear() + 1))) throw new Error('发行年份不合法');
	out.year = year;
	out.rating = round1(toNum(d.rating, 0));
	if (out.rating < 0 || out.rating > 10) throw new Error('评分需在 0-10 之间');
	out.tags = cleanTags(d.tags);
	out.review = cleanStr(d.review, 500);
	if (out.review.length < 5) throw new Error('乐评至少写 10 个字');
	out.cover = cleanCover(d.cover);
	// 可选：网易云外链播放信息（用户发布时不强制）
	out.neteaseId = Math.max(0, parseInt(d.neteaseId, 10) || 0);
	out.duration = Math.max(0, parseInt(d.duration, 10) || 0);
	out.lyrics = cleanStr(d.lyrics, 6000);
	out.theme = /^#[0-9a-fA-F]{3,8}$/.test(String(d.theme || '')) ? String(d.theme) : '#7c5cff';
	return out;
}

function applySort(query, type, sort) {
	switch (sort) {
		case 'hot':
			return query.orderBy('likes', 'desc').orderBy('createdAt', 'desc');
		case 'rating':
			return query.orderBy(type === 'gear' ? 'overall' : 'rating', 'desc').orderBy('likes', 'desc');
		case 'price_asc':
			return query.orderBy('price', 'asc');
		case 'price_desc':
			return query.orderBy('price', 'desc');
		case 'year_desc':
			return query.orderBy('year', 'desc');
		default:
			return query.orderBy('createdAt', 'desc');
	}
}

/* ------------------------------ 业务处理 ------------------------------ */

exports.main = async (event = {}) => {
	const db = uniCloud.database();
	const _ = db.command;
	const action = event.action;

	try {
		/* -------- 列表：关键词搜索 + 条件筛选 + 排序 + 分页 -------- */
		if (action === 'list') {
			const type = event.type;
			if (!isValidType(type)) throw new Error('参数错误：未知的内容类型');
			const colName = COLLECTION[type];
			const page = Math.max(1, parseInt(event.page, 10) || 1);
			const pageSize = Math.min(500, Math.max(1, parseInt(event.pageSize, 10) || 8));

			const base = {};
			const category = cleanStr(event.category, 20);
			if (category) base.category = category;

			if (type === 'gear') {
				const brand = cleanStr(event.brand, 30);
				if (brand) base.brand = brand;
				const hasMin = event.priceMin !== null && event.priceMin !== undefined && event.priceMin !== '';
				const hasMax = event.priceMax !== null && event.priceMax !== undefined && event.priceMax !== '';
				if (hasMin && hasMax) base.price = _.gte(Number(event.priceMin)).and(_.lte(Number(event.priceMax)));
				else if (hasMin) base.price = _.gte(Number(event.priceMin));
				else if (hasMax) base.price = _.lte(Number(event.priceMax));
			} else {
				const hasFrom = event.yearFrom !== null && event.yearFrom !== undefined && event.yearFrom !== '';
				const hasTo = event.yearTo !== null && event.yearTo !== undefined && event.yearTo !== '';
				if (hasFrom && hasTo) base.year = _.gte(Number(event.yearFrom)).and(_.lte(Number(event.yearTo)));
				else if (hasFrom) base.year = _.gte(Number(event.yearFrom));
				else if (hasTo) base.year = _.lte(Number(event.yearTo));
			}

			let cond = base;
			const keyword = cleanStr(event.keyword, 30);
			if (keyword) {
				const reg = db.RegExp({ regexp: escapeReg(keyword), options: 'i' });
				const fields = type === 'gear' ? ['name', 'brand', 'tags'] : ['title', 'artist', 'album', 'source', 'tags'];
				cond = _.or(fields.map((f) => Object.assign({}, base, { [f]: reg })));
			}

			const collection = db.collection(colName);
			const countRes = await collection.where(cond).count();
			const total = countRes.total || 0;

			const listRes = await applySort(collection.where(cond), type, event.sort)
				.skip((page - 1) * pageSize)
				.limit(pageSize)
				.get();

			// 列表只返回展示所需字段，剔除歌词 / 频响数组 / 长点评，显著减小响应体、加快唱片墙首屏
			const liteRows = (listRes.data || []).map((row) => {
				const copy = Object.assign({}, row)
				delete copy.lyrics
				delete copy.fr
				delete copy.specs
				delete copy.review
				return copy
			});

			return {
				code: 0,
				data: {
					list: liteRows,
					total,
					page,
					pageSize,
					hasMore: page * pageSize < total
				}
			};
		}

		/* -------- 声学实验室：带完整频响曲线的装备精简档案 -------- */
		if (action === 'acoustic') {
			const res = await db.collection('gears').limit(500).get();
			const list = (res.data || [])
				.filter((g) => Array.isArray(g.fr) && g.fr.length === 31)
				.map((g) => ({
					_id: g._id, name: g.name, brand: g.brand, category: g.category, price: g.price,
					overall: g.overall, cover: g.cover, scores: g.scores, fr: g.fr, tags: g.tags || []
				}));
			return { code: 0, data: { list, total: list.length } };
		}

		/* -------- 首页概览 -------- */
		if (action === 'overview') {
			const [gRes, aRes] = await Promise.all([
				db.collection('gears').count(),
				db.collection('albums').count()
			]);
			let likes = 0;
			try {
				const $ = db.command.aggregate;
				const [gSum, aSum] = await Promise.all([
					db.collection('gears').aggregate().group({ _id: null, total: $.sum('$likes') }).end(),
					db.collection('albums').aggregate().group({ _id: null, total: $.sum('$likes') }).end()
				]);
				likes += ((gSum.data && gSum.data[0] && gSum.data[0].total) || 0);
				likes += ((aSum.data && aSum.data[0] && aSum.data[0].total) || 0);
			} catch (e) {}
			return { code: 0, data: { gears: gRes.total || 0, albums: aRes.total || 0, likes } };
		}

		/* -------- 详情 -------- */
		if (action === 'detail') {
			const type = event.type;
			if (!isValidType(type)) throw new Error('参数错误：未知的内容类型');
			const id = cleanStr(event.id, 64);
			if (!id) throw new Error('缺少内容 ID');
			const res = await db.collection(COLLECTION[type]).doc(id).get();
			const item = (res.data && res.data[0]) || null;
			if (!item) throw new Error('内容不存在或已被删除');
			return { code: 0, data: item };
		}

		/* -------- 新增 -------- */
		if (action === 'add') {
			const type = event.type;
			if (!isValidType(type)) throw new Error('参数错误：未知的内容类型');
			const ownerKey = cleanStr(event.ownerKey, 40);
			if (!ownerKey) throw new Error('缺少本地身份标识');
			const clean = validatePayload(type, event.data);
			const now = Date.now();
			const doc = Object.assign({}, clean, {
				likes: 0,
				favorites: 0,
				commentCount: 0,
				owner: ownerKey,
				ownerName: cleanStr(event.ownerName, 20) || '匿名烧友',
				createdAt: now,
				updatedAt: now
			});
			const res = await db.collection(COLLECTION[type]).add(doc);
			return { code: 0, data: { id: res.id } };
		}

		/* -------- 修改（仅限本人发布） -------- */
		if (action === 'update') {
			const type = event.type;
			if (!isValidType(type)) throw new Error('参数错误：未知的内容类型');
			const id = cleanStr(event.id, 64);
			if (!id) throw new Error('缺少内容 ID');
			const ownerKey = cleanStr(event.ownerKey, 40);
			const col = db.collection(COLLECTION[type]);
			const oldRes = await col.doc(id).get();
			const oldDoc = oldRes.data && oldRes.data[0];
			if (!oldDoc) throw new Error('内容不存在或已被删除');
			if (!ownerKey || oldDoc.owner !== ownerKey) throw new Error('只能编辑自己发布的内容');
			const clean = validatePayload(type, event.data);
			const res = await col.doc(id).update(Object.assign({}, clean, { updatedAt: Date.now() }));
			return { code: 0, data: { updated: res.updated || 0 } };
		}

		/* -------- 删除（仅限本人发布，联动清理评论与收藏） -------- */
		if (action === 'remove') {
			const type = event.type;
			if (!isValidType(type)) throw new Error('参数错误：未知的内容类型');
			const id = cleanStr(event.id, 64);
			if (!id) throw new Error('缺少内容 ID');
			const ownerKey = cleanStr(event.ownerKey, 40);
			const col = db.collection(COLLECTION[type]);
			const oldRes = await col.doc(id).get();
			const oldDoc = oldRes.data && oldRes.data[0];
			if (!oldDoc) throw new Error('内容不存在或已被删除');
			if (!ownerKey || oldDoc.owner !== ownerKey) throw new Error('只能删除自己发布的内容');
			await col.doc(id).remove();
			await db.collection('comments').where({ targetId: id }).remove();
			await db.collection('favorites').where({ targetId: id }).remove();
			return { code: 0, data: { removed: 1 } };
		}

		/* -------- 点赞（原子自增） -------- */
		if (action === 'like') {
			const type = event.type;
			if (!isValidType(type)) throw new Error('参数错误：未知的内容类型');
			const id = cleanStr(event.id, 64);
			if (!id) throw new Error('缺少内容 ID');
			const delta = event.delta === -1 ? -1 : 1;
			const col = db.collection(COLLECTION[type]);
			const pre = await col.doc(id).get();
			const oldDoc = pre.data && pre.data[0];
			if (!oldDoc) throw new Error('内容不存在或已被删除');
			if (delta < 0 && (Number(oldDoc.likes) || 0) <= 0) {
				return { code: 0, data: { likes: 0 } };
			}
			await col.doc(id).update({ likes: _.inc(delta) });
			const after = await col.doc(id).get();
			const doc = after.data && after.data[0];
			return { code: 0, data: { likes: Math.max(0, (doc && doc.likes) || 0) } };
		}

		/* -------- 收藏 / 心愿单（切换） -------- */
		if (action === 'toggleFavorite') {
			const targetType = event.targetType;
			if (!isValidType(targetType)) throw new Error('参数错误：未知的内容类型');
			const targetId = cleanStr(event.targetId, 64);
			if (!targetId) throw new Error('缺少内容 ID');
			const ownerKey = cleanStr(event.ownerKey, 40);
			if (!ownerKey) throw new Error('缺少本地身份标识');
			const itemCol = db.collection(COLLECTION[targetType]);
			const targetRes = await itemCol.doc(targetId).get();
			const targetDoc = targetRes.data && targetRes.data[0];
			if (!targetDoc) throw new Error('内容不存在或已被删除');
			const favCol = db.collection('favorites');
			const existRes = await favCol.where({ targetId, ownerKey }).limit(1).get();
			if (existRes.data && existRes.data.length) {
				await favCol.doc(existRes.data[0]._id).remove();
				if ((Number(targetDoc.favorites) || 0) > 0) {
					await itemCol.doc(targetId).update({ favorites: _.inc(-1) });
				}
				return { code: 0, data: { favorited: false } };
			}
			await favCol.add({ targetId, targetType, ownerKey, createdAt: Date.now() });
			await itemCol.doc(targetId).update({ favorites: _.inc(1) });
			return { code: 0, data: { favorited: true } };
		}

		if (action === 'favState') {
			const targetId = cleanStr(event.targetId, 64);
			const ownerKey = cleanStr(event.ownerKey, 40);
			if (!ownerKey) return { code: 0, data: { favorited: false } };
			const res = await db.collection('favorites').where({ targetId, ownerKey }).count();
			return { code: 0, data: { favorited: (res.total || 0) > 0 } };
		}

		/* -------- 评论 -------- */
		if (action === 'commentList') {
			const targetId = cleanStr(event.targetId, 64);
			const res = await db.collection('comments').where({ targetId }).orderBy('createdAt', 'desc').limit(100).get();
			return { code: 0, data: { list: res.data || [] } };
		}

		if (action === 'commentAdd') {
			const targetId = cleanStr(event.targetId, 64);
			if (!targetId) throw new Error('缺少内容 ID');
			const targetType = event.targetType;
			if (!isValidType(targetType)) throw new Error('参数错误：未知的内容类型');
			const ownerKey = cleanStr(event.ownerKey, 40);
			if (!ownerKey) throw new Error('缺少本地身份标识');
			const rawContent = String(event.content === undefined || event.content === null ? '' : event.content).trim();
			if (!rawContent) throw new Error('评论内容不能为空');
			if (rawContent.length > 200) throw new Error('评论最多 200 字');
			const content = cleanStr(rawContent, 200);
			const targetRes = await db.collection(COLLECTION[targetType]).doc(targetId).get();
			if (!targetRes.data || !targetRes.data.length) throw new Error('内容不存在或已被删除');
			const doc = {
				targetId,
				targetType,
				ownerKey,
				nickname: cleanStr(event.nickname, 20) || '匿名烧友',
				content,
				createdAt: Date.now()
			};
			const res = await db.collection('comments').add(doc);
			await db.collection(COLLECTION[targetType]).doc(targetId).update({ commentCount: _.inc(1) });
			return { code: 0, data: Object.assign({ _id: res.id }, doc) };
		}

		if (action === 'commentRemove') {
			const id = cleanStr(event.id, 64);
			const ownerKey = cleanStr(event.ownerKey, 40);
			const res = await db.collection('comments').doc(id).get();
			const comment = res.data && res.data[0];
			if (!comment) throw new Error('评论不存在或已被删除');
			if (!ownerKey || comment.ownerKey !== ownerKey) throw new Error('只能删除自己的评论');
			await db.collection('comments').doc(id).remove();
			await db.collection(COLLECTION[comment.targetType]).doc(comment.targetId).update({ commentCount: _.inc(-1) }).catch(() => {});
			return { code: 0, data: { removed: 1 } };
		}

		/* -------- 我的柜子 -------- */
		if (action === 'myPublish') {
			const ownerKey = cleanStr(event.ownerKey, 40);
			if (!ownerKey) return { code: 0, data: { list: [] } };
			const [gRes, aRes] = await Promise.all([
				db.collection('gears').where({ owner: ownerKey }).orderBy('createdAt', 'desc').limit(100).get(),
				db.collection('albums').where({ owner: ownerKey }).orderBy('createdAt', 'desc').limit(100).get()
			]);
			const list = [];
			(gRes.data || []).forEach((it) => list.push({ type: 'gear', item: it }));
			(aRes.data || []).forEach((it) => list.push({ type: 'album', item: it }));
			list.sort((x, y) => (y.item.createdAt || 0) - (x.item.createdAt || 0));
			return { code: 0, data: { list } };
		}

		if (action === 'myFavorites') {
			const ownerKey = cleanStr(event.ownerKey, 40);
			if (!ownerKey) return { code: 0, data: { list: [] } };
			const favRes = await db.collection('favorites').where({ ownerKey }).orderBy('createdAt', 'desc').limit(100).get();
			const favs = favRes.data || [];
			const gearIds = favs.filter((f) => f.targetType === 'gear').map((f) => f.targetId);
			const albumIds = favs.filter((f) => f.targetType === 'album').map((f) => f.targetId);
			const map = {};
			if (gearIds.length) {
				const r = await db.collection('gears').where({ _id: _.in(gearIds) }).get();
				(r.data || []).forEach((it) => { map[it._id] = it; });
			}
			if (albumIds.length) {
				const r = await db.collection('albums').where({ _id: _.in(albumIds) }).get();
				(r.data || []).forEach((it) => { map[it._id] = it; });
			}
			const list = [];
			favs.forEach((f) => {
				const item = map[f.targetId];
				if (item) list.push({ type: f.targetType, item, favoritedAt: f.createdAt });
			});
			return { code: 0, data: { list } };
		}

		/* -------- 初始化种子数据（可重复调用：已有数据则跳过；force 需管理员密钥） -------- */
		if (action === 'seed') {
			const force = !!event.force;
			if (force) {
				// 安全加固：force 会清空并重写集合，必须先在 uniCloud 控制台为云函数配置环境变量 SEED_ADMIN_KEY，
				// 再由管理员在客户端控制台传入相同的 adminKey；未配置时一律拒绝，避免被任意调用清库。
				const expected = String(process.env.SEED_ADMIN_KEY || '');
				const provided = cleanStr(event.adminKey, 128);
				if (!expected || !provided || provided !== expected) {
					throw new Error('强制初始化已禁用：请先配置云函数环境变量 SEED_ADMIN_KEY 并传入正确的 adminKey');
				}
			}
			const result = {};
			const targets = [
				{ type: 'gear', name: 'gears', rows: seedGears },
				{ type: 'album', name: 'albums', rows: seedAlbums }
			];
			const now = Date.now();
			for (let i = 0; i < targets.length; i++) {
				const t = targets[i];
				if (!Array.isArray(t.rows) || !t.rows.length) { result[t.type] = 0; continue; }
				const exist = await db.collection(t.name).count();
				if ((exist.total || 0) > 0 && !force) { result[t.type] = 0; continue; }
				// force 模式：先清空旧数据再批量写入（支持分批，避免超过单次写入体积限制）
				if (force && (exist.total || 0) > 0) {
					await db.collection(t.name).where({ _id: _.exists(true) }).remove();
				}
				const docs = t.rows.map((row, idx) => {
					const item = Object.assign({}, row);
					// 让种子数据的时间线错开，列表中「最新收录」排序更自然
					const baseTime = now - idx * 3 * 3600 * 1000;
					item.createdAt = item.createdAt || baseTime;
					item.updatedAt = item.updatedAt || item.createdAt;
					return item;
				});
				// 云函数端 add 支持传入数组批量写入；每批 50 条，稳妥兼容各云服务商
				let added = 0;
				for (let i = 0; i < docs.length; i += 50) {
					await db.collection(t.name).add(docs.slice(i, i + 50));
					added += Math.min(50, docs.length - i);
				}
				result[t.type] = added;
			}
			return { code: 0, data: result };
		}

		throw new Error('未知的操作：' + action);
	} catch (err) {
		console.error('[api] action=' + action + ' error:', err);
		return { code: -1, msg: (err && (err.message || err.errMsg)) || '服务异常，请稍后再试' };
	}
};