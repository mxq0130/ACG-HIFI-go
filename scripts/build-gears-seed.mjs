/**
 * 生成「烧友装备库」种子数据（人工整理 28 件 HiFi / 数码装备）
 * 运行： node scripts/build-gears-seed.mjs
 * 输出： uniCloud-alipay/cloudfunctions/api/seed-gears.json
 *
 * 参考价与参数为公开资料的近似值，仅用于课程作品演示。
 */
import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const OUT_FILE = path.join(ROOT, 'uniCloud-alipay', 'cloudfunctions', 'api', 'seed-gears.json')

/** s: [高频, 中频, 低频, 声场, 佩戴] */
const gears = [
	// ========== 头戴大耳 ==========
	{ name: '森海塞尔 HD600', brand: '森海塞尔', category: '头戴大耳', price: 1999, impedance: 300, sensitivity: 97, s: [8.8, 9.5, 7.8, 8.8, 8.8], tags: ['开放式', '经典', '古典'], review: '中频人声与古典小编制的老牌标杆，声底宽松耐听，高频略带一抹柔光。300Ω 需要一台像样的耳放才能喂饱，推开了就是“退烧声”。' },
	{ name: '森海塞尔 HD800S', brand: '森海塞尔', category: '头戴大耳', price: 7999, impedance: 300, sensitivity: 102, s: [9.8, 9.0, 8.5, 9.9, 9.0], tags: ['旗舰', '巨声场', '古典'], review: '开放式动圈里的声场天花板，交响乐团的层次与厅堂感一骑绝尘。对前端与录音极为挑剔，喂好它需要一套不便宜的周边。' },
	{ name: '森海塞尔 HD660S2', brand: '森海塞尔', category: '头戴大耳', price: 2999, impedance: 300, sensitivity: 104, s: [8.6, 8.8, 8.8, 8.5, 8.8], tags: ['开放式', '流行', '均衡'], review: '在 HD600 的中频底子上补足了下盘，低频更有弹性，流行与摇滚都能胜任。是森海 6 系里最“省心”的一次升级。' },
	{ name: '拜雅 DT 900 PRO X', brand: '拜雅', category: '头戴大耳', price: 2299, impedance: 48, sensitivity: 100, s: [8.6, 8.4, 8.0, 8.6, 8.4], tags: ['开放式', '监听', '易推'], review: '48Ω 低阻设计，手机加条小尾巴就能出好声；高频细节丰富、乐器分离干净，是入门发烧和桌面监听的两栖选择。' },
	{ name: '拜雅 DT 770 PRO', brand: '拜雅', category: '头戴大耳', price: 1099, impedance: 250, sensitivity: 96, s: [8.2, 7.8, 8.6, 7.6, 8.6], tags: ['封闭式', '监听', '隔音'], review: '录音棚常青树，封闭式隔音扎实，低频量感足、高频带拜雅标志性的锐利。长时间佩戴天鹅绒耳罩相当舒服，适合宿舍与夜间听歌。' },
	{ name: 'AKG K701', brand: 'AKG', category: '头戴大耳', price: 1299, impedance: 62, sensitivity: 105, s: [8.8, 8.6, 7.2, 9.0, 8.2], tags: ['开放式', '女声', '宽广'], review: '女声与弦乐的“白月光”，中高频通透飘逸、声场开阔，低频偏克制。推不好容易发干，建议搭配声音厚实一点的前端。' },
	{ name: '索尼 MDR-Z1R', brand: '索尼', category: '头戴大耳', price: 12999, impedance: 64, sensitivity: 100, s: [8.6, 8.8, 9.2, 9.0, 9.2], tags: ['封闭旗舰', '流行', '舒适'], review: '封闭式里少见的开阔与松弛，低频下潜深而不糊，佩戴堪称一绝。听流行、爵士和电影原声都很有质感。' },
	{ name: '森海塞尔 HD 25', brand: '森海塞尔', category: '头戴大耳', price: 1299, impedance: 70, sensitivity: 120, s: [7.8, 8.2, 8.2, 7.0, 7.6], tags: ['便携', 'DJ', '易推'], review: 'DJ 与户外录音的经典工具，压耳式轻巧便携、灵敏度高，手机直推就有力度十足的声音，低频冲击感是它的招牌。' },
	{ name: '飞利浦 SHP9500', brand: '飞利浦', category: '头戴大耳', price: 399, impedance: 32, sensitivity: 101, s: [7.8, 8.0, 7.4, 8.2, 8.6], tags: ['入门', '开放式', '高性价比'], review: '三百价位体验开放式声场的入门神机，声音均衡通透、佩戴轻若无物。塑料感与做工是它的代价，但作为第一副大耳很难挑刺。' },
	{ name: '铁三角 ATH-R70x', brand: '铁三角', category: '头戴大耳', price: 2699, impedance: 470, sensitivity: 99, s: [8.4, 9.0, 7.8, 8.8, 9.2], tags: ['开放式', '自然', '轻量'], review: '470Ω 高阻却只有 210g 的开放式监听，声音自然中正、人声位置恰到好处。需要耳放驱动，戴一整天也几乎无感。' },
	{ name: '劲浪 Focal Clear MG', brand: '劲浪', category: '头戴大耳', price: 8999, impedance: 55, sensitivity: 104, s: [9.0, 9.2, 8.6, 8.8, 8.4], tags: ['开放式', '动圈旗舰', '动态'], review: '法国旗舰的动圈答卷，动态凌厉、瞬态干净，人声与器乐都带着一种明快的质感。55Ω 相对好推，但前端越好它越能发挥。' },

	// ========== 入耳耳塞 ==========
	{ name: '森海塞尔 IE 900', brand: '森海塞尔', category: '入耳耳塞', price: 10999, impedance: 16, sensitivity: 110, s: [9.4, 8.8, 8.8, 9.4, 8.6], tags: ['旗舰', '动圈', '器乐'], review: '单动圈做到极致的代表，高频延伸顺滑、声场在耳塞里数一数二，器乐定位清晰。对线材与前端敏感，是一副能听很久的退烧塞。' },
	{ name: '森海塞尔 IE 600', brand: '森海塞尔', category: '入耳耳塞', price: 5499, impedance: 18, sensitivity: 112, s: [9.0, 8.6, 8.8, 9.0, 8.6], tags: ['动圈', '均衡', '杂食'], review: 'IE 900 技术的下放之作，声音均衡通吃、低频扎实高频通透，“杂食”却不平淡，是五千档最稳的动圈之一。' },
	{ name: '索尼 IER-Z1R', brand: '索尼', category: '入耳耳塞', price: 12999, impedance: 40, sensitivity: 108, s: [9.2, 8.8, 9.6, 9.2, 7.8], tags: ['圈铁旗舰', '低频猛', '器乐'], review: '一圈两铁的旗舰配置，低频量感与下潜堪称耳塞里的天花板，镀锆金属腔体解析力惊人。腔体偏大偏重，佩戴需要适应。' },
	{ name: '达音科 Titan S', brand: '达音科', category: '入耳耳塞', price: 499, impedance: 32, sensitivity: 108, s: [8.0, 8.4, 8.0, 8.0, 8.6], tags: ['入门', '动圈', '杂食'], review: '四百价位做工与声音双在线的入烧塞，调音均衡略偏中高频，人声清亮，手机直推也能听得舒服。' },
	{ name: '水月雨 Aria 2', brand: '水月雨', category: '入耳耳塞', price: 599, impedance: 32, sensitivity: 110, s: [8.2, 8.6, 8.0, 8.2, 8.4], tags: ['入门', '女声', 'ACG'], review: '二次元烧友的入门常客，调音偏清甜、ACG 人声与小编制都讨喜，金属腔体手感扎实，是一条不会出错的“第一条好塞”。' },
	{ name: '水月雨 Blessing 3', brand: '水月雨', category: '入耳耳塞', price: 1999, impedance: 27, sensitivity: 106, s: [8.8, 8.8, 8.2, 8.6, 8.6], tags: ['混合单元', 'ACG', '均衡'], review: '两圈四铁的混合架构，高频顺滑不刺、人声位置自然，ACG 与流行表现非常对味，是两千价位口碑极稳的型号。' },
	{ name: '兴戈 EA1000', brand: '兴戈', category: '入耳耳塞', price: 1599, impedance: 16, sensitivity: 110, s: [9.0, 8.6, 8.4, 8.8, 8.6], tags: ['动圈', '高频亮', '器乐'], review: '单动圈加被动单元的设计，高频亮度与空气感突出，器乐与女声华丽通透。喜欢温润厚声的烧友可能会觉得它偏亮。' },
	{ name: '飞傲 FH3', brand: '飞傲', category: '入耳耳塞', price: 799, impedance: 16, sensitivity: 110, s: [8.4, 8.0, 8.6, 8.4, 8.4], tags: ['圈铁', '易推', '流行'], review: '一圈两铁的小钢炮，低频饱满有弹性、整体偏流行调音，16Ω 阻抗对手机和小尾巴都很友好。' },
	{ name: '森海塞尔 IE 200', brand: '森海塞尔', category: '入耳耳塞', price: 999, impedance: 16, sensitivity: 110, s: [8.2, 8.4, 8.6, 8.4, 8.8], tags: ['动圈', '均衡', '舒适'], review: '千元档的“听感派”，腔体小巧佩戴极佳，声音均衡耐听、低频干净，适合长时间通勤刷歌。' },

	// ========== 小尾巴 ==========
	{ name: '飞傲 KA3', brand: '飞傲', category: '小尾巴', price: 449, impedance: null, sensitivity: null, s: [8.4, 8.2, 8.2, 8.2, 8.8], tags: ['便携解码', '4.4平衡', '入门'], review: '四百价位带 4.4mm 平衡口的便携解码，推力在同级里相当能打，接手机听流媒体或给低阻动圈补推力都很合适。' },
	{ name: '山灵 UA3', brand: '山灵', category: '小尾巴', price: 649, impedance: null, sensitivity: null, s: [8.4, 8.6, 8.4, 8.4, 8.6], tags: ['便携解码', '人声', '4.4平衡'], review: '山灵当家小尾巴，调音偏暖润、人声有味道，推力和控制力均衡，3.5 与 4.4 双口出门只带一条就够。' },
	{ name: '乐彼 W2-131', brand: '乐彼', category: '小尾巴', price: 2099, impedance: null, sensitivity: null, s: [8.8, 8.8, 8.6, 8.8, 8.4], tags: ['旗舰小尾巴', '高解析', '4.4平衡'], review: '两千档旗舰小尾巴的代表，解析力与声场在便携解码里属上游，低频控制干净利落，能把中高端耳塞的潜力再挖一层。' },
	{ name: '艾巴索 DC04 Pro', brand: '艾巴索', category: '小尾巴', price: 599, impedance: null, sensitivity: null, s: [8.6, 8.4, 8.4, 8.4, 8.6], tags: ['便携解码', '双DAC', '性价比'], review: '双 DAC 架构加 4.4mm 平衡口，六百价位给到相当扎实的解析与推力，声音中性少染色，接什么都好听。' },

	// ========== 播放器 ==========
	{ name: '索尼 NW-ZX707', brand: '索尼', category: '播放器', price: 5999, impedance: null, sensitivity: null, s: [8.8, 8.8, 8.8, 8.8, 8.8], tags: ['安卓', '流媒体', '4.4平衡'], review: '安卓系统的中高端随身播放器，可直接装流媒体 App，声音宽松细腻、续航扎实，3.5 与 4.4 双口兼顾耳塞与大耳。' },
	{ name: '飞傲 M11S', brand: '飞傲', category: '播放器', price: 2999, impedance: null, sensitivity: null, s: [8.4, 8.4, 8.4, 8.4, 8.2], tags: ['安卓', '便携', '高性价比'], review: '三千价位的安卓播放器守门员，开放系统可装常用音乐 App，推力与解码规格越级，是告别手机加小尾巴的好选择。' },

	// ========== 音箱 ==========
	{ name: '漫步者 S1000MKII', brand: '漫步者', category: '音箱', price: 899, impedance: null, sensitivity: null, s: [8.0, 8.4, 8.6, 8.4, 8.0], tags: ['2.0有源', '桌面', '入门'], review: '千元内最稳的桌面 2.0 有源音箱，蓝牙与多路输入齐全，低频量感充沛，听流行、ACG 和看番都很带感。' },
	{ name: '惠威 M200MKIII+', brand: '惠威', category: '音箱', price: 2299, impedance: null, sensitivity: null, s: [8.4, 8.6, 8.8, 8.6, 8.4], tags: ['2.0有源', '桌面', '人声'], review: '经典 M200 系列的升级之作，中频人声温润厚实、低频更有分量，木质箱体也对桌面观感友好，是书桌音响的进阶之选。' }
]

function round1(n) {
	return Math.round(n * 10) / 10
}

const out = gears.map((g, i) => {
	const scores = { high: g.s[0], mid: g.s[1], low: g.s[2], soundstage: g.s[3], comfort: g.s[4] }
	const overall = round1((scores.high + scores.mid + scores.low + scores.soundstage + scores.comfort) / 5)
	const likes = 42 + ((i * 47 + 23) % 180)
	return {
		name: g.name,
		brand: g.brand,
		category: g.category,
		price: g.price,
		impedance: g.impedance,
		sensitivity: g.sensitivity,
		scores,
		overall,
		tags: g.tags,
		review: g.review,
		cover: '',
		likes,
		favorites: Math.round(likes / 4),
		commentCount: 0,
		owner: 'official',
		ownerName: '官方图鉴'
	}
})

await writeFile(OUT_FILE, JSON.stringify(out, null, 2), 'utf8')
console.log(`写入 ${out.length} 条装备数据 -> ${OUT_FILE}`)
console.log(out.map((g, i) => `${String(i + 1).padStart(2, '0')} ${g.name} | ${g.category} | ${g.overall}`).join('\n'))