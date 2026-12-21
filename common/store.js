/**
 * 本地匿名身份工具
 * 不依赖登录体系：首次打开生成一个 ownerKey 存在本地 storage，
 * 用于区分「我发布的 / 我收藏的 / 我的评论」。
 */
const KEY_OWNER = 'acghifi_owner_key'
const KEY_NICK = 'acghifi_nickname'

export const DEFAULT_NICKNAME = '匿名烧友'

export function getOwnerKey() {
	let key = ''
	try {
		key = uni.getStorageSync(KEY_OWNER) || ''
	} catch (e) {
		key = ''
	}
	if (!key) {
		key = 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
		try {
			uni.setStorageSync(KEY_OWNER, key)
		} catch (e) {}
	}
	return key
}

export function ensureOwnerKey() {
	return getOwnerKey()
}

export function getNickname() {
	try {
		return uni.getStorageSync(KEY_NICK) || ''
	} catch (e) {
		return ''
	}
}

export function setNickname(name) {
	try {
		uni.setStorageSync(KEY_NICK, String(name || '').trim())
	} catch (e) {}
}

export function getDisplayName() {
	return getNickname() || DEFAULT_NICKNAME
}