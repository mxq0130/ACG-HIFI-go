/**
 * 业务常量：装备分类 / 唱片分类 / 筛选区间 / 排序方式 / 评分维度 / 频响频点
 * 数据口径：装备来自毁HiFi（huihifi.com）实测档案；唱片来自网易云音乐歌单「流行  ACG  OST」。
 */
export const GEAR_CATEGORIES = ['头戴大耳', '入耳式耳机', '真无线HiFi', '小尾巴', '便携播放器', '桌面音源']

/** 前端音源分类（这些分类的维度沿用同一组 key，标签换为更贴合音源的语义） */
export const SOURCE_CATEGORIES = ['小尾巴', '便携播放器', '桌面音源']

export const ALBUM_CATEGORIES = ['游戏原声', '动画OP/ED', 'VOCALOID', '东方同人', '日系流行', '同人独立']

export const SCORE_DIMS = [
	{ key: 'high', label: '高频' },
	{ key: 'mid', label: '中频' },
	{ key: 'low', label: '低频' },
	{ key: 'soundstage', label: '声场' },
	{ key: 'comfort', label: '佩戴' }
]

/** 前端/音源类装备的维度别名（同样 5 个 key，语义更贴合播放器/小尾巴/桌面机） */
export const SOURCE_SCORE_DIMS = [
	{ key: 'high', label: '高频' },
	{ key: 'mid', label: '中频' },
	{ key: 'low', label: '低频' },
	{ key: 'soundstage', label: '分离' },
	{ key: 'comfort', label: '体验' }
]

/** 频响曲线横轴：20Hz ~ 20kHz 共 31 个对数等距频点，与 seed-gears 的 fr 数组一一对应 */
export const FR_FREQS = [20, 25, 31.5, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000, 5000, 6300, 8000, 10000, 12500, 16000, 20000]

export const PRICE_RANGES = [
	{ label: '全部价位', min: null, max: null },
	{ label: '¥500 以下', min: 0, max: 500 },
	{ label: '¥500-2000', min: 500, max: 2000 },
	{ label: '¥2000-5000', min: 2000, max: 5000 },
	{ label: '¥5000 以上', min: 5000, max: null }
]

export const YEAR_RANGES = [
	{ label: '全部年份', min: null, max: null },
	{ label: '2015-2019', min: 2015, max: 2019 },
	{ label: '2020-2022', min: 2020, max: 2022 },
	{ label: '2023-2024', min: 2023, max: 2024 },
	{ label: '2025-2026', min: 2025, max: 2026 }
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

/** 网易云音乐官方外链音源：302 跳转至 CDN 的 MP3，运行时实时拼装，不存死链 */
export function neteaseAudioUrl(neteaseId) {
	return `https://music.163.com/song/media/outer/url?id=${neteaseId}.mp3`
}

export function neteaseSongUrl(neteaseId) {
	return `https://music.163.com/song?id=${neteaseId}`
}

export function scoreDimsOf(category) {
	return SOURCE_CATEGORIES.indexOf(category) > -1 ? SOURCE_SCORE_DIMS : SCORE_DIMS
}

export function sortLabel(sorts, key) {
	const hit = sorts.find((s) => s.key === key)
	return hit ? hit.label : sorts[0].label
}
/** 装备品牌（按收录数量降序，供装备库品牌筛选使用） */
export const GEAR_BRANDS = [
	'水月雨 MoonDrop', '天使吉米 TANCHJIM', '森海塞尔 SENNHEISER', '达音科DUNU', '海菲曼 HIFIMAN', '飞傲 FiiO',
	'兴戈 SIGMOT', '索尼 SONY', '艾巴索 iBasso', '弗西 fosi', '拜雅 Beyerdynamic', '铁三角 audio-technica',
	'王者时代 Kinera', 'AKG', 'final', '铄耳 LETSHUOER', 'qdc', '山灵 SHANLING', '七赫兹 7Hz',
	'软耳声学 Softears', '海贝 Hiby', '歌德 GRADO', '创新科技 CREATIVE', '乐彼', '锦瑟香也', '劲浪 FOCAL',
	'舒尔 SHURE', '艾利和 Iriver', 'SIVGA', '拉菲尔 Raphaelite', '诺岱音响 Noble', 'MEZE AUDIO', '奥帝兹 Audeze',
	'Acoustune', 'Dan Clark Audio', '奥莱尔 AUNE', 'RME', '原道 NiceHCK', '漫步者 EDIFIER', '乂度 Xduoo',
	'奥世声 AUSTRIAN AUDIO', '拓品 TOPPING', '海德 HEDD', '声迪 SendyAudio', '凯音 Cayin', '旷世之声 Questyle',
	'七彩虹 COLORFLY', '音特美 Etymotic', 'TAGO STUDIO'
]
