/**
 * 云函数统一调用封装
 * 云函数名：api（路由式），返回结构：{ code: 0, data } 或 { code: -1, msg }
 */
export function callApi(action, payload = {}) {
	return new Promise((resolve, reject) => {
		if (typeof uniCloud === 'undefined') {
			reject(new Error('uniCloud 未初始化，请在 HBuilderX 中关联云服务空间'))
			return
		}
		uniCloud.callFunction({
			name: 'api',
			data: { action, ...payload },
			success: (res) => {
				const result = res && res.result
				if (result && result.code === 0) {
					resolve(result.data)
				} else {
					reject(new Error((result && result.msg) || '服务开小差了，请稍后再试'))
				}
			},
			fail: (err) => {
				const msg = (err && (err.errMsg || err.message)) || '网络异常'
				reject(new Error(msg))
			}
		})
	})
}

/** 简单错误提示 */
export function toastError(err, fallback = '操作失败') {
	const msg = (err && err.message) || fallback
	uni.showToast({ title: String(msg).slice(0, 30), icon: 'none', duration: 2200 })
}

export function toastSuccess(title) {
	uni.showToast({ title, icon: 'success', duration: 1500 })
}