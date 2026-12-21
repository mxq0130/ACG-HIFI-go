/**
 * 格式化工具
 */
export function formatPrice(n) {
	const num = Number(n)
	if (!isFinite(num) || num <= 0) return '价格待定'
	return '¥' + num.toLocaleString('zh-CN')
}

/** 毫秒 → m:ss */
export function formatDuration(ms) {
	const total = Math.max(0, Math.floor((Number(ms) || 0) / 1000))
	const m = Math.floor(total / 60)
	const s = total % 60
	return m + ':' + (s < 10 ? '0' + s : s)
}

export function formatCount(n) {
	const num = Number(n) || 0
	if (num >= 10000) return (num / 10000).toFixed(1) + 'w'
	return String(num)
}

export function pad2(n) {
	return n < 10 ? '0' + n : String(n)
}

/** 相对时间：刚刚 / x 分钟前 / x 小时前 / x 天前 / YYYY-MM-DD */
export function timeAgo(ts) {
	if (!ts) return ''
	const now = Date.now()
	const diff = now - Number(ts)
	if (diff < 0) return '刚刚'
	const min = Math.floor(diff / 60000)
	if (min < 1) return '刚刚'
	if (min < 60) return min + ' 分钟前'
	const hour = Math.floor(min / 60)
	if (hour < 24) return hour + ' 小时前'
	const day = Math.floor(hour / 24)
	if (day < 30) return day + ' 天前'
	const d = new Date(Number(ts))
	return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

export function dateText(ts) {
	if (!ts) return ''
	const d = new Date(Number(ts))
	return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

export function firstChar(str) {
	const s = String(str || '').trim()
	return s ? s.slice(0, 1) : '?'
}

/** 根据字符串生成稳定的渐变色下标 0-5 */
export function colorIndex(str, total = 6) {
	const s = String(str || '')
	let h = 0
	for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0
	return h % total
}