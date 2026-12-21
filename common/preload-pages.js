/**
 * H5 页面预热
 *
 * uni-app H5 的路由页面默认是异步组件（defineAsyncComponent + 动态 import）。
 * 开发环境（HBuilderX 运行到浏览器）下，第一次切到某个 Tab 时才触发 Vite 按需编译；
 * 如果此时服务端仍在编译、依赖预构建或连接抖动，动态 import 会被拒绝，
 * 页面就会落到 uni-app 内置的「连接服务器超时，点击屏幕重试」错误态。
 *
 * 这里在应用启动后按空闲顺序提前把其余页面模块 import 一次：
 *  - 编译与依赖预构建提前完成，点击 Tab 时路由 loader 直接命中模块缓存，秒开；
 *  - 单个页面预热失败不影响启动，也不会阻断其它页面；
 *  - 仅在 H5 端生效，其它端条件编译剔除。
 */

const PAGE_LOADERS = [
	() => import('@/pages/gear/list.vue'),
	() => import('@/pages/album/list.vue'),
	() => import('@/pages/mine/mine.vue'),
	() => import('@/pages/detail/detail.vue'),
	() => import('@/pages/lab/lab.vue'),
	() => import('@/pages/report/report.vue'),
	() => import('@/pages/publish/publish.vue'),
	() => import('@/pages/search/search.vue')
]

let started = false

export function preloadH5Pages(delay = 260) {
	// #ifdef H5
	if (started || typeof window === 'undefined') return
	started = true
	// 等首屏渲染完成后再预热，避免占用首页首屏时间
	const begin = () => {
		let index = 0
		const next = () => {
			if (index >= PAGE_LOADERS.length) return
			const loader = PAGE_LOADERS[index++]
			Promise.resolve()
				.then(loader)
				.catch((err) => {
					console.warn('[preload] 页面预热失败，稍后由路由加载重试：', err && err.message)
				})
				.finally(() => {
					// 页面之间错峰 60ms，避免开发服务器瞬时并发编译压力
					setTimeout(next, 60)
				})
		}
		next()
	}
	if (document.readyState === 'complete') setTimeout(begin, delay)
	else window.addEventListener('load', () => setTimeout(begin, delay), { once: true })
	// #endif
}