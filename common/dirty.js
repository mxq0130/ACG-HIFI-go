/**
 * 跨页面刷新标记：发布 / 编辑 / 删除后置位，
 * 列表页与「我的柜子」在 onShow 时消费该标记并重新拉取数据。
 */
let dirty = true

export function markDirty() {
	dirty = true
}

export function consumeDirty() {
	if (dirty) {
		dirty = false
		return true
	}
	return false
}

export function forceDirty() {
	dirty = true
}