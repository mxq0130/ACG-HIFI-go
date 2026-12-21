/**
 * 听歌报告 · 纯函数统计模块（无 uni / DOM 依赖）
 * 输入：playerState.history 格式的数组 [{ trackId, title, artist, album, category, cover, at, seconds }]
 * 输出：总览、分类分布、Top 歌手、近 30 天热力、时段分布、最近在听。
 */
export const PERIODS = [
	{ key: 'dawn', label: '凌晨 00–06', from: 0, to: 6 },
	{ key: 'morning', label: '上午 06–12', from: 6, to: 12 },
	{ key: 'afternoon', label: '下午 12–18', from: 12, to: 18 },
	{ key: 'night', label: '夜晚 18–24', from: 18, to: 24 }
]

const DAY_MS = 24 * 3600 * 1000

function pad2(n) { return n < 10 ? '0' + n : '' + n }

/** 取某时间戳所在自然日的零点（本地时区） */
export function startOfDay(ts) {
	const d = new Date(ts)
	return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
}

/**
 * 构建听歌报告
 * @param {Array} history 播放历史
 * @param {number} now 当前时间戳（便于测试注入）
 * @param {number} days 热力图天数，默认 30
 */
export function buildReport(history, now = Date.now(), days = 30) {
	const list = (Array.isArray(history) ? history : [])
		.filter((x) => x && typeof x === 'object')
		.map((x) => ({
			trackId: x.trackId || '',
			title: x.title || '未知曲目',
			artist: x.artist || '未知艺术家',
			album: x.album || '',
			category: x.category || '未分类',
			cover: x.cover || '',
			at: Number(x.at) || 0,
			seconds: Math.max(0, Number(x.seconds) || 0)
		}))

	const totalPlays = list.length
	const totalSeconds = list.reduce((a, b) => a + b.seconds, 0)
	const trackSet = new Set()
	const artistSet = new Set()
	const catMap = new Map()
	const artistMap = new Map()
	const hourBuckets = PERIODS.map((p) => ({ ...p, count: 0 }))
	const dayMap = new Map()

	list.forEach((e) => {
		trackSet.add(e.trackId || e.title + '|' + e.artist)
		artistSet.add(e.artist)
		catMap.set(e.category, (catMap.get(e.category) || 0) + 1)
		artistMap.set(e.artist, (artistMap.get(e.artist) || 0) + 1)
		const hour = new Date(e.at).getHours()
		const bucket = hourBuckets.find((b) => hour >= b.from && hour < b.to)
		if (bucket) bucket.count += 1
		const day = startOfDay(e.at)
		dayMap.set(day, (dayMap.get(day) || 0) + 1)
	})

	const categories = Array.from(catMap.entries())
		.map(([name, count]) => ({ name, count, pct: totalPlays ? Math.round((count / totalPlays) * 100) : 0 }))
		.sort((a, b) => b.count - a.count)

	const artists = Array.from(artistMap.entries())
		.map(([name, count]) => ({ name, count, pct: totalPlays ? Math.round((count / totalPlays) * 100) : 0 }))
		.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
		.slice(0, 6)

	const maxDayCount = Math.max(1, ...Array.from(dayMap.values()))
	const today = startOfDay(now)
	const heatmap = []
	for (let i = days - 1; i >= 0; i--) {
		const day = today - i * DAY_MS
		const d = new Date(day)
		const count = dayMap.get(day) || 0
		heatmap.push({
			day,
			label: `${d.getMonth() + 1}/${d.getDate()}`,
			date: `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`,
			count,
			level: count === 0 ? 0 : Math.min(4, Math.max(1, Math.ceil((count / maxDayCount) * 4)))
		})
	}

	const todayPlays = dayMap.get(today) || 0
	const activeDays = dayMap.size
	const topPeriod = hourBuckets.slice().sort((a, b) => b.count - a.count)[0]
	const periods = hourBuckets.map((p) => ({
		...p,
		pct: totalPlays ? Math.round((p.count / totalPlays) * 100) : 0
	}))

	// 最近在听：按时间倒序，最多 8 条
	const recent = list.slice().sort((a, b) => b.at - a.at).slice(0, 8)

	return {
		totalPlays,
		totalSeconds,
		totalMinutes: Math.round(totalSeconds / 60),
		uniqueTracks: trackSet.size,
		uniqueArtists: artistSet.size,
		categories,
		artists,
		heatmap,
		periods,
		topPeriod: totalPlays ? topPeriod : null,
		todayPlays,
		activeDays,
		recent
	}
}

/** 把秒数格式化为「X 小时 Y 分钟」/「Y 分钟」 */
export function formatListenTime(seconds) {
	const s = Math.max(0, Math.round(Number(seconds) || 0))
	const h = Math.floor(s / 3600)
	const m = Math.floor((s % 3600) / 60)
	if (h > 0) return `${h} 小时 ${m} 分钟`
	if (m > 0) return `${m} 分钟`
	return `${s} 秒`
}