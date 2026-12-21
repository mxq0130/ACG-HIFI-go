/**
 * 云函数统一调用封装
 * 云函数名：api（路由式），返回结构：{ code: 0, data } 或 { code: -1, msg }
 *
 * 离线兜底：当 uniCloud 未初始化 / 网络异常 / 云函数尚未部署时，
 * 自动切换到 common/local-fallback.js（内置种子数据）完成同样的业务语义，
 * 保证无网络或未配服务空间时也能完整演示；云端恢复后仍优先走 uniCloud。
 */
import { localCallFunction } from './local-fallback.js'

let localMode = false
let fallbackNotified = false

export function isLocalMode() {
	return localMode
}

export function callApi(action, payload = {}, timeoutMs = 6000) {
	return new Promise((resolve, reject) => {
		// 一旦降级为本地离线数据，后续请求直接走本地，不再每次都等待云函数超时
		if (localMode) {
			localCallFunction(action, payload).then((result) => {
				if (result && result.code === 0) resolve(result.data)
				else reject(new Error((result && result.msg) || '操作失败'))
			}).catch(reject)
			return
		}
		let settled = false
		let timer = null
		const useLocal = (reason) => {
			if (settled) return
			settled = true
			if (timer) clearTimeout(timer)
			if (!localMode) {
				localMode = true
				console.warn('[api] uniCloud 不可用，切换本地离线演示数据：', reason || '')
			}
			if (!fallbackNotified) {
				fallbackNotified = true
				try {
					uni.showToast({ title: '离线演示模式', icon: 'none', duration: 1500 })
				} catch (e) {}
			}
			localCallFunction(action, payload).then((result) => {
				if (result && result.code === 0) resolve(result.data)
				else reject(new Error((result && result.msg) || '操作失败'))
			}).catch(reject)
		}
		if (typeof uniCloud === 'undefined' || !uniCloud || typeof uniCloud.callFunction !== 'function') {
			useLocal('uniCloud undefined')
			return
		}
		// 超时保护：H5 下未关联服务空间时 callFunction 可能既不 success 也不 fail，超时后自动降级本地数据
		timer = setTimeout(() => useLocal('callFunction timeout'), timeoutMs)
		try {
			uniCloud.callFunction({
				name: 'api',
				data: { action, ...payload },
				success: (res) => {
					if (settled) return
					const result = res && res.result
					if (result && result.code === 0) {
						settled = true
						if (timer) clearTimeout(timer)
						resolve(result.data)
					} else if (result && result.code === -1) {
						// 云函数正常返回的业务错误（校验失败/无权限等），原样抛给页面
						settled = true
						if (timer) clearTimeout(timer)
						reject(new Error(result.msg || '服务开小差了，请稍后再试'))
					} else {
						useLocal('empty cloud result')
					}
				},
				fail: (err) => {
					useLocal((err && (err.errMsg || err.message)) || 'callFunction fail')
				}
			})
		} catch (e) {
			useLocal(e && e.message)
		}
	})
}

/**
 * 声学实验室数据：优先云端 acoustic 档案；
 * 若云端函数尚未更新该 action（或处于离线状态），直接用内置种子数据兜底，保证实验功能永远可用。
 */
export async function fetchAcousticGears() {
	try {
		const data = await callApi('acoustic', {}, 6000)
		if (data && Array.isArray(data.list) && data.list.length) return data.list
	} catch (e) {}
	try {
		const res = await localCallFunction('acoustic', {})
		if (res && res.code === 0 && res.data && Array.isArray(res.data.list)) return res.data.list
	} catch (e) {}
	return []
}

/** 简单错误提示 */
export function toastError(err, fallback = '操作失败') {
	const msg = (err && err.message) || fallback
	uni.showToast({ title: String(msg).slice(0, 30), icon: 'none', duration: 2200 })
}

export function toastSuccess(title) {
	uni.showToast({ title, icon: 'success', duration: 1500 })
}