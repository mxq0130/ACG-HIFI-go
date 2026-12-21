/**
 * 业务常量：分类、筛选区间、排序方式、评分维度
 */
export const GEAR_CATEGORIES = ['头戴大耳', '入耳耳塞', '小尾巴', '播放器', '音箱']

export const ALBUM_CATEGORIES = ['OST', 'OP/ED', '角色歌', '同人', '游戏原声']

export const SCORE_DIMS = [
	{ key: 'high', label: '高频' },
	{ key: 'mid', label: '中频' },
	{ key: 'low', label: '低频' },
	{ key: 'soundstage', label: '声场' },
	{ key: 'comfort', label: '佩戴' }
]

export const PRICE_RANGES = [
	{ label: '全部价位', min: null, max: null },
	{ label: '¥500 以下', min: 0, max: 500 },
	{ label: '¥500-2000', min: 500, max: 2000 },
	{ label: '¥2000-5000', min: 2000, max: 5000 },
	{ label: '¥5000 以上', min: 5000, max: null }
]

export const YEAR_RANGES = [
	{ label: '全部年份', min: null, max: null },
	{ label: '2020 年代', min: 2020, max: 2030 },
	{ label: '2010 年代', min: 2010, max: 2019 },
	{ label: '2000 年代', min: 2000, max: 2009 },
	{ label: '2000 以前', min: 1900, max: 1999 }
]

export const GEAR_SORTS = [
	{ key: 'latest', label: '最新收录' },
	{ key: 'hot', label: '人气最高' },
	{ key: 'rating', label: '评分最高' },
	{ key: 'price_asc', label: '价格从低到高' },
	{ key: 'price_desc', label: '价格从高到低' }
]

export const ALBUM_SORTS = [
	{ key: 'latest', label: '最新收录' },
	{ key: 'hot', label: '人气最高' },
	{ key: 'rating', label: '评分最高' },
	{ key: 'year_desc', label: '发行年份从新到旧' }
]

export const PAGE_SIZE = 8

export function sortLabel(sorts, key) {
	const hit = sorts.find((s) => s.key === key)
	return hit ? hit.label : sorts[0].label
}