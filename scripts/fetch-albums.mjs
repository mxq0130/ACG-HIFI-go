/**
 * 抓取 iTunes Search / Lookup 公开接口的专辑元数据与封面，生成「唱片墙」种子数据
 * 运行： node scripts/fetch-albums.mjs
 * 输出： uniCloud-alipay/cloudfunctions/api/seed-albums.json
 *       static/covers/cover-xx.jpg
 *
 * 说明：数据仅用于课程作品演示；条目（出处/分类/短评/评分/标签）为人工整理，
 * 专辑名、艺术家、发行年份与封面来自 Apple iTunes Search API。
 */
import { writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const COVER_DIR = path.join(ROOT, 'static', 'covers')
const OUT_FILE = path.join(ROOT, 'uniCloud-alipay', 'cloudfunctions', 'api', 'seed-albums.json')

const targets = [
	{ id: 1657318546, source: '孤独摇滚！', category: 'OP/ED', rating: 9.7, tags: ['摇滚', '乐队', '青春'], review: '剧中乐队「結束バンド」的首张专辑，从《青春コンプレックス》到《星座になれたら》，把社恐少女的成长唱成了一张燃系摇滚答卷。' },
	{ id: 1747836763, source: '孤独摇滚！', category: 'OST', rating: 8.6, tags: ['动画原声', '日常', '下北泽'], review: '菊谷知树的配乐把下北泽的日常感拿捏得恰到好处，吉他与键盘的小品间奏轻快又有生活气，适合循环整个下午。' },
	{ id: 1473068394, source: '天气之子', category: 'OST', rating: 9.1, tags: ['RADWIMPS', '新海诚', '夏日'], review: '雨幕里的东京与少年少女的奔跑，被 RADWIMPS 写成了一封湿漉漉的情书，《グランドエスケープ》是全场高光。' },
	{ id: 1651183497, source: '铃芽之旅', category: 'OST', rating: 8.7, tags: ['RADWIMPS', '新海诚', '公路'], review: '公路片式的旅程配上轻快而明亮的编曲，十明献声的《すずめ》空灵得让人起鸡皮疙瘩。' },
	{ id: 1826491845, source: '紫罗兰永恒花园', category: 'OST', rating: 9.2, tags: ['Evan Call', '治愈', '管弦'], review: 'Evan Call 的管弦乐温暖而克制，小提琴一出来就是薇尔莉特提笔写信的画面，「爱」这个主题被写得极其干净。' },
	{ id: 263727634, source: '福音战士新剧场版：序', category: 'OST', rating: 9.3, tags: ['鹭巢诗郎', '交响', '经典'], review: '鹭巢诗郎把古典乐、军乐与电子声响熔成一炉，新剧场版序章的配乐在保留 TV 版灵魂的同时更显恢弘。' },
	{ id: 661050312, source: '进击的巨人', category: 'OST', rating: 9.4, tags: ['泽野弘之', '史诗', '燃'], review: '泽野弘之的「燃」在此登峰造极，德语合唱与恢弘弦乐把「献出心脏」的悲壮感直接钉进听众的 DNA。' },
	{ id: 1568441901, source: '鬼灭之刃', category: 'OST', rating: 8.8, tags: ['梶浦由记', '椎名豪', '和风'], review: '梶浦由记与椎名豪联手，和风乐器配空灵女声，刀光剑影之间居然带着一种神性的悲悯。', artistOverride: '梶浦由記 / 椎名豪' },
	{ id: 1560102192, source: '咒术回战', category: 'OST', rating: 8.5, tags: ['堤博明', '热血', '电子'], review: '堤博明、照井顺政与桶狭间ありさ的配乐在潮酷与诡异之间横跳，高强度鼓点一响，咒术高专的战斗画面自动在脑内播放。' },
	{ id: 1738867909, source: '葬送的芙莉莲', category: 'OST', rating: 9.3, tags: ['Evan Call', '治愈', '奇幻'], review: 'Evan Call 用宏大的管弦与轻柔的民谣，为芙莉莲的漫长旅途铺出一条温暖又带点怅惘的路。' },
	{ id: 1563447948, source: '魔法少女小圆', category: 'OST', rating: 9.4, tags: ['梶浦由记', '致郁', '神圣'], review: '梶浦由记的圣咏与哥特风配乐，把「希望与绝望的等价交换」写成了听觉层面的过山车。', artistOverride: '梶浦由記 / ClariS / Kalafina' },
	{ id: 1538564750, source: '原神', category: '游戏原声', rating: 9.2, tags: ['HOYO-MiX', '璃月', '国风'], review: 'HOYO-MiX 用笛箫、古筝与交响编制画出璃月的山水长卷，跑图时经常舍不得切歌。' },
	{ id: 1698188146, source: '崩坏：星穹铁道', category: '游戏原声', rating: 8.9, tags: ['HOYO-MiX', '太空', '交响'], review: '太空歌剧式的宏大编曲，每一颗星球的主题都带着各自的文化底色，听着就像重新登上了星穹列车。' },
	{ id: 1521974954, source: '明日方舟', category: '游戏原声', rating: 8.7, tags: ['塞壬唱片', '电子', '工业'], review: '冷冽的电子音色与工业感节奏，精准还原了泰拉大陆的压抑与坚韧，活动主题曲首首能打。' },
	{ id: 1212176108, source: '尼尔：机械纪元', category: '游戏原声', rating: 9.6, tags: ['冈部启一', '空灵', '末世'], review: '造语吟唱加上空灵女声，冈部启一给废土上的机械生命体写下了最温柔的安魂曲。', artistOverride: '岡部啓一 / MONACA' },
	{ id: 6813342945, source: 'Undertale', category: '游戏原声', rating: 9.5, tags: ['Toby Fox', '独立游戏', '8-bit'], review: 'Toby Fox 一个人写完了整部游戏的配乐，从《Megalovania》到《His Theme》，8-bit 音色也能讲出最柔软的故事。', artistOverride: 'Toby Fox' },
	{ id: 1226946448, source: '女神异闻录5', category: '游戏原声', rating: 9.5, tags: ['目黑将司', '爵士', '酸爵士'], review: '目黑将司的 Acid Jazz 让偷心怪盗团的每一次回合都像在开一场深夜爵士派对。' },
	{ id: 322934943, source: '轻音少女', category: '角色歌', rating: 9.0, tags: ['轻音', '日常', '青春'], review: '放学后茶会的首张迷你专辑，五个少女的笨拙与热忱全在轻飘飘的摇滚里，是无数人的二次元音乐启蒙。' },
	{ id: 1537405914, source: '化物语', category: 'OP/ED', rating: 9.0, tags: ['supercell', 'ryo', '2009'], review: 'ryo 领衔的 supercell 以一己之力定义了 2000 年代末的日本电音流行，nagi 的声线干净得像夏夜的星空。' },
	{ id: 1880590188, source: '凉宫春日的忧郁', category: '角色歌', rating: 8.8, tags: ['平野绫', '电波', '2006'], review: 'SOS 团舞的传说起点，平野绫等人元气满点的合唱一响，脑子里的舞步就停不下来。' },
	{ id: 1804664400, source: '某科学的超电磁炮', category: 'OP/ED', rating: 8.9, tags: ['fripSide', '燃', '电波'], review: 'fripSide 的高音与高速电子编曲一拍即合，那句“only my railgun”是整整一代人的中二开关。' },
	{ id: 1538286722, source: '鬼灭之刃', category: 'OP/ED', rating: 9.0, tags: ['LiSA', '热血', '摇滚'], review: 'LiSA 爆发力全开的代表作，副歌一起就是炭治郎拔刀的瞬间，燃到头皮发麻。' },
	{ id: 666788971, source: '进击的巨人', category: 'OP/ED', rating: 9.1, tags: ['Linked Horizon', '史诗', '德语'], review: 'Linked Horizon 用德语合唱与交响摇滚把「自由」的代价唱得震耳欲聋，当年几乎人人都会哼两句。' },
	{ id: 258926789, source: '新世纪福音战士', category: 'OP/ED', rating: 9.3, tags: ['高桥洋子', '经典', '90年代'], review: '高桥洋子唱响的动画神曲，节奏、编曲与哲学感全都超前，三十年来翻唱无数仍无人能出其右。', artistOverride: '高橋洋子' },
	{ id: 1519905248, source: '秒速5厘米', category: 'OST', rating: 9.0, tags: ['天门', '新海诚', '钢琴'], review: '天门的钢琴与弦乐像樱花落下的速度一样轻，把错过与距离写成了一部听得见的短片。' },
	{ id: 668520226, source: '千与千寻', category: 'OST', rating: 9.6, tags: ['久石让', '吉卜力', '经典'], review: '久石让的《One Summer’s Day》是宫崎骏世界里最清澈的一束光，汤屋的奇幻与成长的怅然都在里面。', artistOverride: '久石譲' },
	{ id: 1613862586, source: '蔚蓝档案', category: '游戏原声', rating: 8.8, tags: ['三浦纯也', '青春', '学院'], review: '轻快明亮的学院风编曲，把基沃托斯的日常与战斗串成了一场充满青春感的学园祭。' },
	{ id: 1679278166, source: '【我推的孩子】', category: 'OP/ED', rating: 9.0, tags: ['YOASOBI', '偶像', '流行'], review: 'YOASOBI 用偶像曲的糖衣包住一整个行业的残酷与谎言，越听越上头，也越听越心惊。' },
	{ id: 1891247380, source: 'Love Live!', category: 'OP/ED', rating: 8.6, tags: ["μ's", '校园', '偶像'], review: "μ's 的起点之作，九个女孩追梦的第一声应援，旋律简单却满溢着让人想一起喊「Lovelive」的勇气。" },
	{ id: 1781812863, source: '夏目友人帐', category: 'OST', rating: 9.3, tags: ['吉森信', '治愈', '妖怪'], review: '吉森信的配乐带着乡野的微风与妖怪们的温柔，听着就像坐在藤原家的廊下喝了一杯麦茶。' },
	{ id: 489780131, source: '星际牛仔', category: 'OST', rating: 9.6, tags: ['菅野洋子', '爵士', '经典'], review: '菅野洋子给太空牛仔们配了一张跨越爵士、蓝调与放克的传奇原声，二十年过去依然帅得一塌糊涂。' },
	{ id: 1581044573, source: '灌篮高手', category: 'OP/ED', rating: 9.2, tags: ['ZARD', '经典', '90年代'], review: 'ZARD 坂井泉水的《マイ フレンド》是湘北青春里最温柔的一抹底色，前奏一响就回到那个热血又遗憾的夏天。' },
	{ id: 505898719, source: '初音未来 / VOCALOID', category: '同人', rating: 8.8, tags: ['初音未来', 'livetune', 'VOCALOID'], review: 'livetune 用 DTM 把初音未来的电子声线打磨得明亮又亲切，是 V 家黄金年代绕不开的一张 EP。' },
	{ id: 1437764534, source: '东方Project', category: '同人', rating: 8.9, tags: ['ZUN', '上海爱丽丝幻乐团', '同人音乐'], review: 'ZUN 早期的同人音乐专辑，粗糙的合成器音色里藏着日后幻想乡所有旋律的种子，同人音乐的原点之一。', artistOverride: '上海アリス幻樂団' }
]

function sleep(ms) {
	return new Promise((r) => setTimeout(r, ms))
}

async function lookup(id) {
	const url = `https://itunes.apple.com/lookup?id=${id}&country=jp&entity=song&limit=200`
	const res = await fetch(url, { signal: AbortSignal.timeout(20000) })
	if (!res.ok) throw new Error(`lookup HTTP ${res.status}`)
	const json = await res.json()
	return json.results || []
}

async function download(url, dest) {
	const res = await fetch(url, { signal: AbortSignal.timeout(30000) })
	if (!res.ok) throw new Error(`cover HTTP ${res.status}`)
	const buf = Buffer.from(await res.arrayBuffer())
	await writeFile(dest, buf)
	return buf.length
}

async function main() {
	await mkdir(COVER_DIR, { recursive: true })
	const albums = []
	let index = 0
	for (const t of targets) {
		index++
		const seq = String(index).padStart(2, '0')
		try {
			const results = await lookup(t.id)
			const info = results.find((r) => r.wrapperType === 'collection') || results[0]
			if (!info) {
				console.log(`[MISS] ${seq} id=${t.id}`)
				continue
			}
			const tracks = results.filter((r) => r.wrapperType === 'track').length || info.trackCount || 0
			const year = parseInt(String(info.releaseDate || '').slice(0, 4), 10) || 2020
			const title = String(info.collectionName || '').replace(/\s*-\s*EP$/, '').trim()
			const artist = t.artistOverride || info.artistName || ''
			let cover = ''
			const art100 = info.artworkUrl100 || ''
			if (art100) {
				const hi = art100.replace(/100x100bb/, '600x600bb')
				const file = `cover-${seq}.jpg`
				try {
					const size = await download(hi, path.join(COVER_DIR, file))
					cover = `/static/covers/${file}`
					console.log(`[OK ] ${seq} ${title} | ${artist} | ${year} | ${(size / 1024).toFixed(0)}KB`)
				} catch (e) {
					cover = hi
					console.log(`[IMG] ${seq} ${title} 封面下载失败: ${e.message}`)
				}
			} else {
				console.log(`[OK ] ${seq} ${title} 无封面字段`)
			}
			const likes = 36 + ((index * 53 + 19) % 170)
			albums.push({
				title: title.slice(0, 60),
				artist: String(artist).slice(0, 40),
				source: t.source,
				category: t.category,
				year,
				rating: t.rating,
				tags: t.tags,
				review: t.review,
				cover,
				likes,
				favorites: Math.round(likes / 5),
				commentCount: 0,
				owner: 'official',
				ownerName: '官方图鉴'
			})
			await sleep(150)
		} catch (e) {
			console.log(`[ERR] ${seq} id=${t.id}: ${e.message}`)
		}
	}
	await writeFile(OUT_FILE, JSON.stringify(albums, null, 2), 'utf8')
	console.log(`\n写入 ${albums.length} 条唱片数据 -> ${OUT_FILE}`)
}

main().catch((e) => {
	console.error(e)
	process.exit(1)
})