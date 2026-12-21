/**
 * 由网易云音乐歌单「流行  ACG  OST」（id: 18674305415）生成「二次元唱片墙」种子数据 seed-albums.json
 *
 * 数据链路：
 *   歌单 485 首 → 逐首探测音源可播性 → 187 首可播（其余 298 首为 VIP / 版权受限，运行时提示）
 *     → 抓取 LRC 歌词、专辑发行年份、专辑封面（/static/covers/albums/<neteaseId>.jpg）
 *     → scripts/data/netease-playlist-raw.json → 本脚本分类/乐评/评分 → seed-albums.json
 *
 * 播放说明：运行时音频地址统一为
 *   https://music.163.com/song/media/outer/url?id=<neteaseId>.mp3（网易云官方外链，302 跳转至 CDN）
 *
 * 运行：node scripts/build-albums-seed.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')
const RAW = JSON.parse(readFileSync(join(__dirname, 'data', 'netease-playlist-raw.json'), 'utf8'))
const DEST = join(ROOT, 'uniCloud-alipay', 'cloudfunctions', 'api', 'seed-albums.json')

export const ALBUM_CATEGORIES = ['游戏原声', '动画OP/ED', 'VOCALOID', '东方同人', '日系流行', '同人独立']
const COLORS = ['#ff4d8d', '#7c5cff', '#22d3ee', '#f59e0b', '#34d399', '#fb7185', '#a78bfa', '#38bdf8']

const GAME_IP = [
	[/崩坏|星穹|星轨|HOYO|米哈游|绝区零|Moon Halo|不眠之夜|不乱不破|痴人说梦|耀斑|野火|DAMIDAMI|Ex Nihilo|Tango/i, '崩坏：星穹铁道'],
	[/鸣潮/, '鸣潮'],
	[/塞壬|明日方舟|多索雷斯|火山旅梦/, '明日方舟'],
	[/Blue Archive|ブルーアーカイブ|アビドス|Unwelcome School|Aoharu|Usagi Flap/i, '蔚蓝档案'],
	[/戦双|战双帕弥什/, '战双帕弥什'],
	[/ペルソナ|Persona|女神异闻录|Beneath the Mask|Mass Destruction|Memories of You/i, '女神异闻录'],
	[/UNDERTALE|Undertale|His Theme|Toby Fox/i, 'UNDERTALE'],
	[/VALORANT/i, '无畏契约'],
	[/Outer Wilds/i, '星际拓荒'],
	[/プロメア/i, '普罗米亚'],
	[/千恋|サノバウィッチ|ハミダシクリエイティブ|サクラノ詩|CLANNAD|WHITE ALBUM|まどか☆マギカ|魔法少女まどか/i, 'Galgame / 视觉小说'],
	[/犬夜叉/i, '犬夜叉'],
	[/异环|異環/, '异环'],
	[/超かぐや姫/i, '超かぐや姫！'],
	[/ブルーアーカイブ The Animation/i, '蔚蓝档案 The Animation']
]
const ANIME_IP = [
	[/放課後ティータイム|K-ON/i, '轻音少女'],
	[/結束バンド|ぼっち・ざ・ろっく/i, '孤独摇滚！'],
	[/MyGO/i, 'BanG Dream! It\'s MyGO!!!!!'],
	[/藍井エイル|ソードアート・オンライン/i, '刀剑神域'],
	[/DIGIMON|Butter-Fly|和田光司/i, '数码宝贝'],
	[/妖狐×僕SS/i, '妖狐×仆SS'],
	[/シカ色デイズ/i, '鹿乃子乃子虎视眈眈'],
	[/まどか☆マギカ/i, '魔法少女小圆'],
	[/WHITE ALBUM2/i, '白色相簿2'],
	[/四月は君の嘘|My Soul, Your Beats/i, '四月是你的谎言'],
	[/NARUTO|ブルーバード/i, '火影忍者'],
	[/映画「犬夜叉|犬夜叉/i, '犬夜叉'],
	[/ReoNa|SAO/i, '刀剑神域'],
	[/藍井エイル/i, '刀剑神域'],
	[/ClariS/i, '魔法少女小圆 / 俺妹'],
	[/CHiCO with HoneyWorks|世界は恋に落ちている/i, '青春之旅'],
	[/Sincerely|TRUE/i, '紫罗兰永恒花园'],
	[/milet|Tell me|Prover/i, 'Fate/Grand Order'],
	[/Daisy|R・O・N/i, '夏洛特 Charlotta'],
	[/Let Me Be With You|ROUND TABLE/i, '人形电脑天使心'],
	[/レクイエム|黄昏乙女/i, '黄昏乙女×失忆'],
	[/INNOCENCE/i, '刀剑神域'],
	[/コネクト/i, '魔法少女小圆'],
	[/CLICK/i, '伪恋'],
	[/EGOIST/i, '罪恶王冠'],
	[/Lia|My Soul, Your Beats/i, 'Angel Beats!']
]

const VOCALOID_RE = /初音|ミク|重音|テト|GUMI|可不|VOCALOID|ボカロ|洛天依|鏡音|巡音|MORE MORE JUMP|花隈千冬|花鋏キョウ|IA\s*[\/）)]|Orangestar|DECO\*27|ピノキオピー|ゆうゆ|sasakure|supercell|ryo\b|MIMI|Shino|ilyeucli|d0tc0mmie|bk\s*\/|東京真中/i
const TOUHOU_RE = /東方|东方|FELT|GET IN THE RING|Foxtail-Grass|上海アリス|ZUN|豚乙女/i
const GAME_RE = /崩坏|星穹|HOYO|米哈游|绝区零|鸣潮|战双|塞壬|明日方舟|Blue Archive|ブルーアーカイブ|アビドス|碧蓝档案|Unwelcome School|Aoharu|ペルソナ|Persona|女神异闻录|UNDERTALE|Undertale|Toby Fox|VALORANT|Outer Wilds|プロメア|千恋|サノバウィッチ|ハミダシクリエイティブ|サクラノ詩|CLANNAD|WHITE ALBUM|犬夜叉|异环|異環|Moon Halo|星轨|Galgame/i
const ANIME_RE = /和田光司|Butter-Fly|DIGIMON|LiSA|藍井エイル|ClariS|fripSide|放課後ティータイム|MyGO|結束バンド|ヨルシカ|supercell|EGOIST|澤野弘之|梶浦由記|Kalafina|和田薫|いきものがかり|Lia\b|KOTOKO|米倉千尋|平野綾|種崎敦美|櫻川めぐ|はな\b|柊奈绪|TRUE\b|milet|CHiCO with HoneyWorks|HoneyWorks|AiScReam|超かぐや姫|世界は恋に落ちている|Daisy|Sincerely|CLICK|INNOCENCE|コネクト|Let Me Be With You|レクイエム|青春のアーカイブ|ブルーアーカイブ The Animation|My Soul, Your Beats|怪獣|さユり|Aimer|やなぎなぎ|南條愛乃|茅原実里|水瀬いのり|内田真礼|花澤香菜|早見沙織|Sphere|μ's|Aqours|Liella|虹ヶ咲|鈴木このみ|May'n|nano\.RIPE|ReoNa|ASCA/i
const JP_RE = /宇多田|中島美嘉|鎖那|ヨルシカ|サカナクション|yama|Reol|こっちのけんと|涼海ネモ|sloppy dim|kiwano|\*Luna|FROZEN QUALIA|八神純子|BoA|Chevy|TSUKINOSORA|m-flo|X21|Yael Naim|JORDANN|Deep Side|JMSN|2hollis|sleepyyer|Ashley Alisha|Vivienne|EmoCosine|Empty old City|Rin音|asmi|さんうさぎ|琳子|GET IN THE RING|志方あきこ|[ぁ-んァ-ヶ]{2,}/i

function classify(song) {
	const text = `${song.name} ${song.artist} ${song.album}`
	if (TOUHOU_RE.test(text)) return '东方同人'
	if (VOCALOID_RE.test(text)) return 'VOCALOID'
	if (GAME_RE.test(text)) return '游戏原声'
	if (ANIME_RE.test(text)) return '动画OP/ED'
	if (JP_RE.test(text)) return '日系流行'
	return '同人独立'
}

function ipTag(song, cat) {
	const text = `${song.name} ${song.artist} ${song.album}`
	if (cat === '游戏原声') { for (const [re, name] of GAME_IP) if (re.test(text)) return name }
	if (cat === '动画OP/ED') { for (const [re, name] of ANIME_IP) if (re.test(text)) return name }
	if (cat === '东方同人') return '东方Project'
	if (cat === 'VOCALOID') return '虚拟歌姬'
	return ''
}

function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) } return Math.abs(h) }

const REVIEW_LEAD = {
	游戏原声: ['游戏原声的镜头感一响就位', '把游戏里的名场面重新拉回眼前', 'OST 的叙事张力拉满'],
	'动画OP/ED': ['动画 OP/ED 的青春与热血全在里面', '前奏一响就是追番的那个夏天', '番剧滤镜拉满的一首'],
	VOCALOID: ['虚拟歌姬独有的电子生命力', '调教与编曲都相当有辨识度', 'VOCALOID 曲单里的常青款'],
	东方同人: ['东方同人编曲的灵气与幻想感', 'ZUN 味道与二次创作的火花', '同人社团的编曲功底在线'],
	日系流行: ['日系流行里相当耐听的一首', '歌词与旋律都很抓耳', 'J-Pop 质感在线'],
	同人独立: ['独立/同人音乐里的宝藏', '小众但质感不俗', '值得放进歌单循环']
}

const seeds = RAW.songs.map((s, idx) => {
	const cat = classify(s)
	const ip = ipTag(s, cat)
	const h = hash(String(s.id) + s.name)
	const rating = Math.round((7.8 + (h % 21) / 10) * 10) / 10   // 7.8 ~ 9.8
	const leads = REVIEW_LEAD[cat]
	const hasLyric = !!s.lyrics
	const review = `${leads[h % leads.length]}。${s.artist.split('/')[0].trim()} 的《${s.name}》收录于《${s.album || '单曲'}》${s.year ? '（' + s.year + '）' : ''}，${hasLyric ? 'LRC 歌词已同步入库，点开唱片即可跟唱。' : '纯音乐无人声，适合作为学习/写代码的 BGM。'}来自网易云音乐歌单「流行  ACG  OST」第 ${idx + 1} 张上墙唱片。`
	const tags = [cat === '游戏原声' ? '游戏OST' : cat === '动画OP/ED' ? '番剧' : cat]
	if (ip) tags.push(ip)
	tags.push(hasLyric ? '歌词向' : '纯音乐')
	tags.push(s.artist.split('/')[0].trim().slice(0, 10))
	return {
		neteaseId: s.id,
		title: String(s.name).slice(0, 60),
		artist: String(s.artist).slice(0, 60),
		album: String(s.album || '').slice(0, 60),
		source: RAW.playlist.name,
		category: cat,
		year: s.year || 0,
		duration: s.duration || 0,
		rating,
		tags: tags.slice(0, 5),
		review: review.slice(0, 500),
		lyrics: s.lyrics || '',
		cover: s.cover,
		theme: COLORS[h % COLORS.length],
		likes: 80 + (h % 2000),
		favorites: 15 + (h % 360),
		commentCount: 0,
		owner: 'official',
		ownerName: '官方图鉴'
	}
})

writeFileSync(DEST, JSON.stringify(seeds, null, 1))
const dist = {}
seeds.forEach((s) => { dist[s.category] = (dist[s.category] || 0) + 1 })
console.log('seed-albums.json written:', seeds.length, dist)
console.log('with lyrics', seeds.filter((s) => s.lyrics).length, 'size KB', Math.round(JSON.stringify(seeds).length / 1024))
console.log(seeds.map((s) => `${s.category}|${s.title}|${s.artist.split('/')[0]}`).slice(0, 40).join('\n'))