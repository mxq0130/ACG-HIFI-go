/**
 * 唱片聆听状态（本地轻量持久化）
 * 想听 / 在听 / 听过 —— 不依赖登录，存储于本机 storage，供唱片墙筛选与唱片详情切换。
 */
const KEY = 'acghifi_listen_status_v1'

export const LISTEN_STATUSES = [
	{ key: 'want', label: '想听', icon: '◌' },
	{ key: 'doing', label: '在听', icon: '◐' },
	{ key: 'done', label: '听过', icon: '●' }
]

export function statusLabel(key) {
	const hit = LISTEN_STATUSES.find((s) => s.key === key)
	return hit ? hit.label : ''
}

export function readStatusMap() {
	try {
		const raw = uni.getStorageSync(KEY)
		if (raw && typeof raw === 'object') return raw
		if (typeof raw === 'string' && raw) {
			const parsed = JSON.parse(raw)
			return parsed && typeof parsed === 'object' ? parsed : {}
		}
	} catch (e) {}
	return {}
}

function writeStatusMap(map) {
	try { uni.setStorageSync(KEY, map || {}) } catch (e) {}
}

export function getAlbumStatus(albumId) {
	if (!albumId) return ''
	const map = readStatusMap()
	return map[albumId] || ''
}

/** 设置或清除状态；key 传空字符串表示清除，返回最终状态 */
export function setAlbumStatus(albumId, key) {
	if (!albumId) return ''
	const map = readStatusMap()
	if (!key) delete map[albumId]
	else map[albumId] = key
	writeStatusMap(map)
	return key || ''
}