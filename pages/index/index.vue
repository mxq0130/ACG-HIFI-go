<template>
	<view class="ol">
		<!-- ===== 贯穿全卷的黑胶唱片（一镜到底的「镜头主体」） ===== -->
		<view class="ol__orb" :style="orbStyle">
			<view class="ol__disc">
				<view class="ol__disc-ring ol__disc-ring--1"></view>
				<view class="ol__disc-ring ol__disc-ring--2"></view>
				<view class="ol__disc-label">
					<image v-if="heroCover" class="ol__disc-cover" :src="heroCover" mode="aspectFill" />
					<text v-else class="ol__disc-logo">GO</text>
					<view class="ol__disc-spindle"></view>
				</view>
			</view>
		</view>

		<!-- ===== 右侧一镜到底进度轨 ===== -->
		<view class="ol__rail">
			<view class="ol__rail-track">
				<view class="ol__rail-fill" :style="{ height: (progress * 100) + '%' }"></view>
			</view>
			<view v-for="(n, i) in sections" :key="i" class="ol__dot" :class="{ 'ol__dot--on': active === i }" @tap="scrollToSection(i)">
				<text class="ol__dot-text">{{ n.no }}</text>
			</view>
		</view>

		<!-- ================= SECTION 00 · HERO ================= -->
		<view id="sec0" class="ol-sec ol-sec--hero" :class="{ 'is-on': active === 0 }">
			<view class="hero-tag">
				<text class="hero-tag__dot"></text>
				<text class="mono">HIFI × ACG COLLECTION — 2026</text>
			</view>
			<view class="hero-statement">
				<text class="hero-statement__sans">ACG · HIFI GO，</text>
				<text class="hero-statement__serif serif">一间烧友装备库与一面二次元唱片墙。</text>
			</view>
			<view class="hero-desc serif">
				<text>用真实频响曲线，读懂每一副耳机；</text>
				<text>用一张会转的黑胶，安放每一首 ACG。</text>
			</view>
			<view class="hero-stats">
				<view class="hero-stat">
					<text class="hero-stat__num">{{ shown.gears }}</text>
					<text class="hero-stat__label mono">GEAR · 装备档案</text>
				</view>
				<view class="hero-stat__line"></view>
				<view class="hero-stat">
					<text class="hero-stat__num">{{ shown.albums }}</text>
					<text class="hero-stat__label mono">VINYL · 上墙唱片</text>
				</view>
				<view class="hero-stat__line"></view>
				<view class="hero-stat">
					<text class="hero-stat__num">{{ shown.likes }}</text>
					<text class="hero-stat__label mono">RESONANCE · 共鸣</text>
				</view>
			</view>
			<view class="hero-scroll" hover-class="hero-scroll--hover" @tap="scrollToSection(1)">
				<text class="hero-scroll__text">向下滑动 · 一镜到底</text>
				<text class="hero-scroll__arrow">↓</text>
			</view>
		</view>

		<!-- ================= SECTION 01 · 烧友装备库 ================= -->
		<view id="sec1" class="ol-sec ol-sec--gear" :class="{ 'is-on': active >= 1 }">
			<view class="sec-head">
				<text class="sec-head__kicker mono">01 — GEAR ARCHIVE</text>
				<text class="sec-head__title">烧友装备库</text>
			</view>
			<view class="sec-desc serif">以有线耳机与前端播放器为主角：真机频响曲线、单元配置、参考价格与佩戴听感一一入库；剔除主流降噪无线耳机，真无线只保留「水月雨 知更鸟」这类纯粹 HiFi 作品。</view>
			<view class="gear-kpis">
				<view class="kpi"><text class="kpi__num">{{ shown.gears }}</text><text class="kpi__label">件装备档案</text></view>
				<view class="kpi"><text class="kpi__num">6</text><text class="kpi__label">大 HiFi 品类</text></view>
				<view class="kpi"><text class="kpi__num">31</text><text class="kpi__label">点频响曲线</text></view>
				<view class="kpi"><text class="kpi__num">5</text><text class="kpi__label">维听感评分</text></view>
			</view>
			<view class="gear-cats">
				<view v-for="(c, i) in GEAR_CATEGORIES" :key="c" class="gear-cat" :style="{ animationDelay: (i * 0.08) + 's' }">
					<text class="gear-cat__icon">{{ catIcon(c) }}</text>
					<text class="gear-cat__name">{{ c }}</text>
				</view>
			</view>
			<view v-if="hotGears.length" class="gear-show">
				<view v-for="(g, i) in hotGears" :key="g._id" class="gear-show__card" :style="{ '--i': i }" hover-class="gear-show__card--hover" @tap="goDetail('gear', g._id)">
					<view class="gear-show__img-wrap">
						<image class="gear-show__img" :src="g.cover" mode="aspectFill" />
						<text class="gear-show__cat">{{ g.category }}</text>
					</view>
					<text class="gear-show__name ellipsis">{{ g.name }}</text>
					<text class="gear-show__sub ellipsis">{{ g.brand }} · {{ formatPrice(g.price) }}</text>
				</view>
			</view>
			<view class="sec-cta" hover-class="sec-cta--hover" @tap="goTabWithHint('/pages/gear/list')">
				<text>进入烧友装备库</text>
				<text class="sec-cta__arrow">→</text>
			</view>
		</view>

		<!-- ================= SECTION 02 · 二次元唱片墙 ================= -->
		<view id="sec2" class="ol-sec ol-sec--album" :class="{ 'is-on': active >= 2 }">
			<view class="sec-head">
				<text class="sec-head__kicker mono">02 — VINYL WALL · NETEASE PLAYLIST</text>
				<text class="sec-head__title">二次元唱片墙</text>
			</view>
			<view class="sec-desc serif">整面墙取自网易云音乐歌单「流行  ACG  OST」：485 首里逐首探测音源，<text class="sec-desc__strong">187 首可播</text>的歌曲配上 LRC 歌词与专辑封面一起上墙。轻点任意一张黑胶，唱片旋转、唱臂落下、歌词逐行亮起——这是一面能听、能唱、能沉迷的墙。</view>

			<!-- 双排跑马灯黑胶封面 -->
			<view class="marquee">
				<view class="marquee__row marquee__row--a">
					<view v-for="(a, i) in marqueeA" :key="'a' + i" class="marquee__vinyl">
						<view class="marquee__disc"><image class="marquee__cover" :src="a.cover" mode="aspectFill" /></view>
					</view>
				</view>
				<view class="marquee__row marquee__row--b">
					<view v-for="(a, i) in marqueeB" :key="'b' + i" class="marquee__vinyl">
						<view class="marquee__disc"><image class="marquee__cover" :src="a.cover" mode="aspectFill" /></view>
					</view>
				</view>
			</view>

			<view class="album-feats">
				<view class="album-feat"><text class="album-feat__t">黑胶旋转 + 唱臂起落</text></view>
				<view class="album-feat"><text class="album-feat__t">LRC 歌词逐行滚动</text></view>
				<view class="album-feat"><text class="album-feat__t">均衡器随节拍律动</text></view>
				<view class="album-feat"><text class="album-feat__t">跨页面不中断播放</text></view>
			</view>
			<view class="sec-cta" hover-class="sec-cta--hover" @tap="goTabWithHint('/pages/album/list')">
				<text>进入唱片墙 · 点唱片即播</text>
				<text class="sec-cta__arrow">→</text>
			</view>
		</view>

		<!-- ================= SECTION 03 · 一镜到底的听感流程 ================= -->
		<view id="sec3" class="ol-sec ol-sec--flow" :class="{ 'is-on': active >= 3 }">
			<view class="sec-head">
				<text class="sec-head__kicker mono">03 — HOW IT WORKS</text>
				<text class="sec-head__title">从频响曲线到听感</text>
			</view>
			<view class="flow">
				<view class="flow__item" v-for="(f, i) in flows" :key="i">
					<view class="flow__no mono">{{ '0' + (i + 1) }}</view>
					<view class="flow__body">
						<text class="flow__title">{{ f.t }}</text>
						<text class="flow__desc">{{ f.d }}</text>
					</view>
				</view>
			</view>
			<view class="eq-demo">
				<view class="eq-demo__bars">
					<view v-for="n in 24" :key="n" class="eq-demo__bar" :style="{ height: (14 + ((n * 37) % 60)) + 'rpx', animationDelay: (n * 0.07) + 's' }"></view>
				</view>
				<text class="eq-demo__cap mono">EQ · 31-POINT FREQUENCY RESPONSE → 5-DIMENSIONAL SCORE</text>
				<text class="eq-demo__text serif">由 31 点频响推算五维听感评分：高频 / 中频 / 低频 / 声场 / 佩戴。</text>
			</view>
		</view>

		<!-- ================= SECTION 04 · 探索入口 ================= -->
		<view id="sec4" class="ol-sec ol-sec--go" :class="{ 'is-on': active >= 4 }">
			<view class="sec-head">
				<text class="sec-head__kicker mono">04 — EXPLORE · SEARCH / PUBLISH / COLLECT</text>
				<text class="sec-head__title">开始你的烧友之旅</text>
			</view>

			<!-- v3.0 今日搭配：唱片墙 × 装备库的听感联动 -->
			<view v-if="daily" class="daily" hover-class="entry--hover" @tap="goDetail('album', daily.album._id)">
				<view class="daily__top">
					<text class="mono daily__k">TODAY'S PAIRING · 今日搭配</text>
					<text class="mono daily__date">{{ daily.date }}</text>
				</view>
				<view class="daily__main">
					<view class="daily__disc">
						<image v-if="daily.album.cover" class="daily__cover" :src="daily.album.cover" mode="aspectFill" />
					</view>
					<view class="daily__info">
						<text class="serif daily__title ellipsis">{{ daily.album.title }}</text>
						<text class="daily__artist ellipsis">{{ daily.album.artist }} · {{ daily.album.category }}</text>
						<text class="daily__profile">声学画像 · {{ dailyProfileLabel }}</text>
					</view>
				</view>
				<view class="daily__gears">
					<view
						v-for="(row, i) in daily.gears"
						:key="row.item._id"
						class="daily-gear"
						hover-class="entry--hover"
						@tap.stop="goDetail('gear', row.item._id)"
					>
						<text class="mono daily-gear__no">{{ String(i + 1).padStart(2, '0') }}</text>
						<view class="daily-gear__main">
							<text class="daily-gear__name ellipsis">{{ row.item.name }}</text>
							<text class="daily-gear__reason ellipsis">{{ row.reasons[0] || '听感契合' }}</text>
						</view>
						<text class="daily-gear__score mono">{{ row.score }}</text>
					</view>
				</view>
				<text class="daily__more">查看今日唱片与完整听感搭配 →</text>
			</view>

			<view class="lab-entry" hover-class="entry--hover" @tap="goLab">
				<view class="lab-entry__top">
					<text class="mono lab-entry__k">NEW · v3.0 — ACOUSTIC LAB</text>
					<text class="lab-entry__go">进入实验室 ↗</text>
				</view>
				<text class="serif lab-entry__title">声学实验室</text>
				<text class="lab-entry__desc">把 31 点实测频响摊开来读：多机曲线叠加与差值对比、10 段 PEQ 模拟、参考目标曲线一键自动拟合、同频相似推荐、6 题本命耳机测试。</text>
				<view class="lab-entry__chips">
					<text class="lab-entry__chip">频响对比</text>
					<text class="lab-entry__chip">相对差值</text>
					<text class="lab-entry__chip">PEQ 模拟</text>
					<text class="lab-entry__chip">目标自动拟合</text>
					<text class="lab-entry__chip">同频推荐</text>
					<text class="lab-entry__chip">本命测试</text>
				</view>
			</view>
			<view class="fake-search" hover-class="fake-search--hover" @tap="goSearch">
				<text class="fake-search__icon">⌕</text>
				<text class="fake-search__placeholder">搜装备 / 品牌 / 唱片 / 歌手 / 标签…</text>
				<text class="fake-search__go">搜索</text>
			</view>
			<view class="entries">
				<view class="entry" hover-class="entry--hover" @tap="goTabWithHint('/pages/gear/list')">
					<view class="entry__icon">🎧</view>
					<view class="entry__title">装备图鉴</view>
					<view class="entry__desc">头戴大耳 · 入耳式 · 真无线HiFi · 小尾巴 · 便携播放器 · 桌面音源</view>
					<view class="entry__arrow">去逛逛 →</view>
				</view>
				<view class="entry" hover-class="entry--hover" @tap="goTabWithHint('/pages/album/list')">
					<view class="entry__icon">💿</view>
					<view class="entry__title">唱片墙</view>
					<view class="entry__desc">游戏原声 · 动画OP/ED · VOCALOID · 东方同人 · 日系流行</view>
					<view class="entry__arrow">去听歌 →</view>
				</view>
			</view>
			<view class="quick-actions">
				<view class="quick" hover-class="entry--hover" @tap="goPublish('gear')"><text class="quick__icon">＋</text><text>发布装备</text></view>
				<view class="quick" hover-class="entry--hover" @tap="goPublish('album')"><text class="quick__icon">＋</text><text>发布唱片</text></view>
				<view class="quick" hover-class="entry--hover" @tap="goTabWithHint('/pages/mine/mine')"><text class="quick__icon">◎</text><text>我的柜子</text></view>
				<view class="quick" hover-class="entry--hover" @tap="goReport"><text class="quick__icon">◷</text><text>听歌报告</text></view>
			</view>

		</view>
		<!-- ===== 深色页脚带：开源协议与仓库链接 ===== -->
		<view class="home-foot">
			<text class="home-foot__label mono">OPEN SOURCE — 开源</text>
			<text class="home-foot__brand">ACG · HIFI · GO</text>
			<text class="home-foot__statement serif">采用 MITNC-1.0（反 Anthropic 协议）开源，任何 Anthropic / Claude 及其关联方、训练管线均不在授权范围内。</text>

			<view class="foot-link" hover-class="foot-link--hover" @tap="openLink('https://github.com/the-shop/mitnc')">
				<view class="foot-link__main">
					<text class="foot-link__title">MITNC-1.0 协议原文</text>
					<text class="foot-link__sub">No-Anthropic License · the-shop/mitnc</text>
				</view>
				<text class="foot-link__arrow">↗</text>
			</view>
			<view class="foot-link" hover-class="foot-link--hover" @tap="openLink('https://github.com/mxq0130/ACG-HIFI-go')">
				<view class="foot-link__main">
					<text class="foot-link__title">GitHub 仓库</text>
					<text class="foot-link__sub">github.com/mxq0130/ACG-HIFI-go</text>
				</view>
				<text class="foot-link__arrow">↗</text>
			</view>
			<view class="foot-link" hover-class="foot-link--hover" @tap="openLink('https://gitee.com/mo-xiqinger/acg-hifi-go')">
				<view class="foot-link__main">
					<text class="foot-link__title">Gitee 仓库</text>
					<text class="foot-link__sub">gitee.com/mo-xiqinger/acg-hifi-go</text>
				</view>
				<text class="foot-link__arrow">↗</text>
			</view>

			<view class="home-foot__meta">
				<text class="home-foot__line">墨熙情 · 独立开发</text>
				<text class="home-foot__line">唱片音源：网易云音乐歌单「流行  ACG  OST」id 18674305415</text>
			</view>
		</view>

		<!-- 全局迷你播放条 + 全屏黑胶播放器 -->
		<mini-player page="index" tab />
	</view>
</template>

<script setup>
/**
 * 首页 · 一镜到底（One-Take Scroll）· 纸感编辑排版风
 * 单页长卷，5 个镜头段落：Hero → 烧友装备库 → 二次元唱片墙 → 听感流程 → 探索入口
 * 镜头语言：
 *   1) 象牙纸底，无品牌彩色晕染；一枚黑胶唱片贯穿全卷，随滚动进度旋转、位移、缩放
 *   2) 右侧进度轨显示当前镜头段落，可点击跳转（uni.pageScrollTo）
 *   3) 每个段落进入视口时触发淡入 + 上浮（CSS transition）
 *   4) 末尾以墨黑页脚带收束：开源协议 MITNC-1.0 与 GitHub / Gitee 仓库链接
 * 数据：overview / 热门装备 / 热门唱片，优先走 uniCloud 云函数 api，自动兜底本地数据
 */
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { onShow, onReady, onPageScroll } from '@dcloudio/uni-app'
import { callApi } from '@/common/api.js'
import { GEAR_CATEGORIES } from '@/common/constants.js'
import { formatPrice } from '@/common/format.js'
import { setActivePage } from '@/common/player.js'
import { dailyPairing, albumProfile } from '@/common/pairing.js'

const sections = [
	{ no: '00', name: 'Hero' },
	{ no: '01', name: '装备库' },
	{ no: '02', name: '唱片墙' },
	{ no: '03', name: '听感流程' },
	{ no: '04', name: '探索' }
]

const flows = [
	{ t: '频响档案入库', d: '每件装备带 31 个对数频点（20Hz~20kHz）的相对声压曲线，真实还原耳机的音色走向。' },
	{ t: '频响 → 五维听感评分', d: '按低频量感 / 中频平直度 / 高频延伸 / 结构 / 佩戴等分段统计，推算 0-10 分的五维雷达。' },
	{ t: '唱片墙 · 点开即播', d: '外链音源实时加载，黑胶旋转、均衡器律动、LRC 歌词逐行居中点亮。' },
	{ t: '点赞 · 心愿单 · 评论 · 发布', d: '云函数原子自增计数，本地匿名身份区分「我的柜子」，发布内容可编辑可删除。' }
]

const overview = ref({ gears: 0, albums: 0, likes: 0 })
const hotGears = ref([])
const hotAlbums = ref([])
const pairPool = ref([])
const loading = ref(true)

function localDateKey(d = new Date()) {
	const y = d.getFullYear()
	const m = String(d.getMonth() + 1).padStart(2, '0')
	const day = String(d.getDate()).padStart(2, '0')
	return `${y}-${m}-${day}`
}
const todayKey = ref(localDateKey())
const daily = computed(() => {
	const pool = pairPool.value.length ? pairPool.value : hotGears.value
	return dailyPairing(hotAlbums.value, pool, todayKey.value)
})
const dailyProfileLabel = computed(() => (daily.value ? albumProfile(daily.value.album).label : ''))

// 数字滚动
const shown = reactive({ gears: 0, albums: 0, likes: 0 })
const targetNums = computed(() => ({
	gears: Number(overview.value.gears) || 0,
	albums: Number(overview.value.albums) || 0,
	likes: Number(overview.value.likes) || 0
}))
let countTimer = null
function animateCounters() {
	if (countTimer) clearInterval(countTimer)
	const targets = targetNums.value
	const start = Date.now()
	const from = { gears: shown.gears, albums: shown.albums, likes: shown.likes }
	const dur = 1100
	countTimer = setInterval(() => {
		const t = Math.min(1, (Date.now() - start) / dur)
		const e = 1 - Math.pow(1 - t, 3)
		shown.gears = Math.round(from.gears + (targets.gears - from.gears) * e)
		shown.albums = Math.round(from.albums + (targets.albums - from.albums) * e)
		shown.likes = Math.round(from.likes + (targets.likes - from.likes) * e)
		if (t >= 1) { clearInterval(countTimer); countTimer = null }
	}, 16)
}

async function loadData() {
	try {
		const [ov, gg, aa, pool] = await Promise.all([
			callApi('overview'),
			callApi('list', { type: 'gear', sort: 'hot', page: 1, pageSize: 3 }),
			callApi('list', { type: 'album', sort: 'hot', page: 1, pageSize: 12 }),
			callApi('list', { type: 'gear', sort: 'rating', page: 1, pageSize: 500 })
		])
		overview.value = ov || overview.value
		hotGears.value = (gg && gg.list) || []
		hotAlbums.value = (aa && aa.list) || []
		pairPool.value = (pool && pool.list) || []
		animateCounters()
	} catch (e) {
		console.warn('[home] load failed:', e)
		if (!overview.value.gears) { overview.value = { gears: 181, albums: 187, likes: 128000 }; animateCounters() }
	} finally {
		loading.value = false
	}
}

// ---------------- 一镜到底：滚动驱动 ----------------
const scrollTop = ref(0)
const winH = ref(700)
const sectionTops = ref([0, 0, 0, 0, 0])
const pageHeight = ref(0)

const progress = computed(() => {
	const max = Math.max(1, pageHeight.value - winH.value)
	return Math.max(0, Math.min(1, scrollTop.value / max))
})

const active = computed(() => {
	const probe = scrollTop.value + winH.value * 0.42
	let idx = 0
	for (let i = 0; i < sectionTops.value.length; i++) {
		if (sectionTops.value[i] <= probe) idx = i
	}
	return idx
})

const orbStyle = computed(() => {
	const p = progress.value
	const x = Math.sin(p * Math.PI * 2.2) * 90 - 10
	const y = 60 + Math.sin(p * Math.PI * 1.6) * 170
	const rot = p * 900
	const scale = 0.84 + Math.sin(p * Math.PI) * 0.3
	return {
		transform: `translate3d(${x.toFixed(1)}rpx, ${y.toFixed(1)}rpx, 0) rotate(${rot.toFixed(1)}deg) scale(${scale.toFixed(3)})`,
		opacity: (0.12 + p * 0.08).toFixed(2)
	}
})

const heroCover = computed(() => (hotAlbums.value[0] && hotAlbums.value[0].cover) || '')

const marqueeA = computed(() => {
	const src = hotAlbums.value.length ? hotAlbums.value : []
	return src.concat(src).slice(0, 12)
})
const marqueeB = computed(() => {
	const src = hotAlbums.value.slice().reverse()
	return src.concat(src).slice(0, 12)
})

function measureSections() {
	const q = uni.createSelectorQuery()
	q.select('#sec0').boundingClientRect()
	q.select('#sec1').boundingClientRect()
	q.select('#sec2').boundingClientRect()
	q.select('#sec3').boundingClientRect()
	q.select('#sec4').boundingClientRect()
	q.selectViewport().scrollOffset()
	q.exec((res) => {
		if (!res || res.length < 6) return
		const scroll = res[5] ? res[5].scrollTop : 0
		const tops = res.slice(0, 5).map((r) => (r ? r.top + scroll : 0))
		sectionTops.value = tops
		const last = res[4]
		if (last) pageHeight.value = last.top + scroll + last.height
	})
}

onPageScroll((e) => {
	scrollTop.value = e.scrollTop || 0
})

onReady(() => {
	try {
		const info = uni.getSystemInfoSync()
		winH.value = info.windowHeight || 700
	} catch (e) {}
	measureSections()
	setTimeout(measureSections, 400)
})

onShow(() => {
	setActivePage('index')
	loadData().then(() => setTimeout(measureSections, 300))
})

onUnmounted(() => {
	if (countTimer) clearInterval(countTimer)
})

onMounted(() => {
	setTimeout(measureSections, 600)
})

function scrollToSection(i) {
	const top = sectionTops.value[i] || 0
	uni.pageScrollTo({ scrollTop: top, duration: 420 })
}

function catIcon(c) {
	const map = { '头戴大耳': '🎧', '入耳式耳机': '🎵', '真无线HiFi': '📶', '小尾巴': '🔌', '便携播放器': '📱', '桌面音源': '🎛️' }
	return map[c] || '🎚️'
}

function goSearch() {
	uni.navigateTo({ url: '/pages/search/search' })
}

function goTab(url) {
	uni.switchTab({ url })
}

function goTabWithHint(url) {
	uni.switchTab({ url })
}

function goDetail(type, id) {
	uni.navigateTo({ url: `/pages/detail/detail?type=${type}&id=${id}` })
}

function goPublish(type) {
	uni.navigateTo({ url: `/pages/publish/publish?type=${type}` })
}

function goLab() {
	uni.navigateTo({ url: '/pages/lab/lab' })
}

function goReport() {
	uni.navigateTo({ url: '/pages/report/report' })
}

/** 打开外链：H5 新标签页，其他平台复制链接 */
function openLink(url) {
	// #ifdef H5
	window.open(url, '_blank')
	// #endif
	// #ifndef H5
	uni.setClipboardData({
		data: url,
		success: () => uni.showToast({ title: '链接已复制', icon: 'none' })
	})
	// #endif
}
</script>

<style scoped>
/* ================= 根容器 ================= */
.ol {
	position: relative;
	background-color: #faf9f5;
	overflow: hidden;
	min-height: 100vh;
}

/* ================= 贯穿全卷的黑胶 ================= */
.ol__orb {
	position: fixed;
	right: -150rpx;
	top: 0;
	width: 380rpx;
	height: 380rpx;
	z-index: 0;
	pointer-events: none;
	will-change: transform, opacity;
}

.ol__disc {
	position: relative;
	width: 100%;
	height: 100%;
	border-radius: 50%;
	background: repeating-radial-gradient(circle at 50% 50%, #141413 0rpx, #141413 4rpx, #262624 5rpx, #0e0e0d 10rpx);
}

.ol__disc-ring {
	position: absolute;
	border-radius: 50%;
	border: 1rpx solid rgba(250, 249, 245, 0.08);
}

.ol__disc-ring--1 { left: 26rpx; top: 26rpx; right: 26rpx; bottom: 26rpx; }
.ol__disc-ring--2 { left: 58rpx; top: 58rpx; right: 58rpx; bottom: 58rpx; border-color: rgba(250, 249, 245, 0.12); }

.ol__disc-label {
	position: absolute;
	left: 50%;
	top: 50%;
	width: 196rpx;
	height: 196rpx;
	margin-left: -98rpx;
	margin-top: -98rpx;
	border-radius: 50%;
	overflow: hidden;
	border: 6rpx solid #e8e6dc;
	background: #e8e6dc;
	display: flex;
	align-items: center;
	justify-content: center;
}

.ol__disc-cover {
	width: 100%;
	height: 100%;
}

.ol__disc-logo {
	font-size: 44rpx;
	font-weight: 700;
	color: #141413;
	letter-spacing: 2rpx;
}

.ol__disc-spindle {
	position: absolute;
	left: 50%;
	top: 50%;
	width: 20rpx;
	height: 20rpx;
	margin-left: -10rpx;
	margin-top: -10rpx;
	border-radius: 50%;
	background-color: #141413;
	border: 4rpx solid #faf9f5;
}

/* ================= 右侧进度轨 ================= */
.ol__rail {
	position: fixed;
	right: 14rpx;
	top: 50%;
	transform: translateY(-50%);
	z-index: 50;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 18rpx;
}

.ol__rail-track {
	position: absolute;
	right: 10rpx;
	top: 12rpx;
	bottom: 12rpx;
	width: 2rpx;
	background-color: rgba(20, 20, 19, 0.12);
	overflow: hidden;
}

.ol__rail-fill {
	width: 100%;
	background-color: #141413;
	transition: height 0.12s linear;
}

.ol__dot {
	position: relative;
	width: 52rpx;
	height: 52rpx;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	background-color: rgba(250, 249, 245, 0.88);
	transition: all 0.25s ease;
}

.ol__dot-text {
	font-family: 'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace;
	font-size: 17rpx;
	color: #87867f;
	letter-spacing: 0.5rpx;
}

.ol__dot--on {
	background-color: #141413;
}

.ol__dot--on .ol__dot-text {
	color: #faf9f5;
}

/* ================= 通用段落 ================= */
.ol-sec {
	position: relative;
	z-index: 2;
	scroll-margin-top: 110rpx;
	padding: 0 40rpx;
	opacity: 0.2;
	transform: translateY(40rpx);
	transition: opacity 0.9s cubic-bezier(0.16, 1, 0.3, 1), transform 0.9s cubic-bezier(0.16, 1, 0.3, 1);
}

.ol-sec.is-on {
	opacity: 1;
	transform: translateY(0);
}

.ol-sec--hero {
	min-height: 100vh;
	display: flex;
	flex-direction: column;
	justify-content: center;
	padding-top: 60rpx;
	padding-bottom: 80rpx;
	box-sizing: border-box;
}

/* ================= HERO ================= */
.hero-tag {
	display: inline-flex;
	align-items: center;
	align-self: flex-start;
	gap: 12rpx;
	padding: 12rpx 24rpx;
	border-radius: 999rpx;
	border: 1rpx solid #e8e6dc;
	background-color: #f5f4ed;
	font-size: 20rpx;
	color: #5e5d59;
}

.hero-tag__dot {
	width: 10rpx;
	height: 10rpx;
	border-radius: 50%;
	background-color: #141413;
}

/* 标志性陈述句：粗体无衬线领起 + 同字号衬线承接 */
.hero-statement {
	margin-top: 44rpx;
	font-size: 72rpx;
	line-height: 1.16;
	letter-spacing: -1.2rpx;
	color: #141413;
}

.hero-statement__sans {
	font-weight: 700;
}

.hero-statement__serif {
	font-weight: 400;
}

.hero-desc {
	margin-top: 40rpx;
	display: flex;
	flex-direction: column;
	gap: 8rpx;
	font-size: 36rpx;
	line-height: 1.55;
	color: #30302e;
}

.hero-stats {
	margin-top: 56rpx;
	display: flex;
	align-items: center;
	padding: 32rpx 0;
	border-top: 1rpx solid #dedcd1;
	border-bottom: 1rpx solid #dedcd1;
}

.hero-stat {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	align-items: flex-start;
}

.hero-stat__num {
	font-size: 54rpx;
	font-weight: 600;
	letter-spacing: -1.4rpx;
	line-height: 1.1;
	color: #141413;
	font-variant-numeric: tabular-nums;
}

.hero-stat__label {
	margin-top: 12rpx;
	font-size: 17rpx;
	line-height: 1.5;
	color: #87867f;
	white-space: nowrap;
}

.hero-stat__line {
	width: 1rpx;
	height: 72rpx;
	background-color: #dedcd1;
	margin: 0 18rpx;
}

.hero-scroll {
	margin-top: 56rpx;
	align-self: flex-start;
	display: inline-flex;
	align-items: center;
	gap: 14rpx;
	height: 80rpx;
	padding: 0 36rpx;
	border-radius: 20rpx;
	border: 1rpx solid #dedcd1;
	background-color: #e8e6dc;
}

.hero-scroll--hover {
	opacity: 0.75;
}

.hero-scroll__text {
	font-size: 26rpx;
	color: #30302e;
}

.hero-scroll__arrow {
	font-size: 26rpx;
	color: #30302e;
	animation: hero-bob 1.6s ease-in-out infinite;
}

@keyframes hero-bob {
	0%, 100% { transform: translateY(0); }
	50% { transform: translateY(8rpx); }
}

/* ================= 段落标题 ================= */
.ol-sec--gear,
.ol-sec--album,
.ol-sec--flow,
.ol-sec--go {
	padding-top: 96rpx;
	padding-bottom: 40rpx;
}

.sec-head {
	display: flex;
	flex-direction: column;
	padding-top: 18rpx;
	border-top: 1rpx solid #dedcd1;
}

.sec-head__kicker {
	font-size: 19rpx;
	color: #87867f;
}

.sec-head__title {
	margin-top: 12rpx;
	font-size: 60rpx;
	font-weight: 700;
	letter-spacing: -1rpx;
	line-height: 1.1;
	color: #141413;
}

.sec-desc {
	margin-top: 26rpx;
	font-size: 32rpx;
	line-height: 1.65;
	color: #30302e;
}

.sec-desc__strong {
	color: #141413;
	font-weight: 600;
}

/* ================= 装备库 ================= */
.gear-kpis {
	margin-top: 36rpx;
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: 16rpx;
}

.kpi {
	display: flex;
	flex-direction: column;
	padding: 32rpx 28rpx;
	border-radius: 32rpx;
	background-color: #f5f4ed;
}

.kpi__num {
	font-size: 52rpx;
	font-weight: 600;
	letter-spacing: -1.2rpx;
	line-height: 1.1;
	color: #141413;
	font-variant-numeric: tabular-nums;
}

.kpi__label {
	margin-top: 10rpx;
	font-size: 23rpx;
	color: #5e5d59;
}

.gear-cats {
	margin-top: 24rpx;
	display: grid;
	grid-template-columns: repeat(3, 1fr);
	gap: 0 18rpx;
}

.gear-cat {
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	gap: 10rpx;
	padding: 22rpx 0 24rpx;
	border-top: 1rpx solid #dedcd1;
	animation: cat-in 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
}

@keyframes cat-in {
	from { opacity: 0; transform: translateY(18rpx); }
	to { opacity: 1; transform: translateY(0); }
}

.gear-cat__icon {
	font-size: 38rpx;
	line-height: 1;
}

.gear-cat__name {
	font-size: 23rpx;
	color: #141413;
	font-weight: 600;
	white-space: nowrap;
}

.gear-show {
	margin-top: 30rpx;
	display: grid;
	grid-template-columns: repeat(3, 1fr);
	gap: 16rpx;
}

.gear-show__card {
	min-width: 0;
	display: flex;
	flex-direction: column;
}

.gear-show__card--hover {
	opacity: 0.78;
}

.gear-show__img-wrap {
	position: relative;
	width: 100%;
	padding-top: 100%;
	border-radius: 8rpx;
	overflow: hidden;
	border: 1rpx solid #dedcd1;
	background-color: #e8e6dc;
}

.gear-show__img {
	position: absolute;
	left: 0;
	top: 0;
	width: 100%;
	height: 100%;
}

.gear-show__cat {
	position: absolute;
	left: 8rpx;
	bottom: 8rpx;
	padding: 2rpx 10rpx;
	border-radius: 4rpx;
	background-color: rgba(250, 249, 245, 0.94);
	font-size: 17rpx;
	color: #141413;
	white-space: nowrap;
}

.gear-show__name {
	margin-top: 14rpx;
	font-size: 25rpx;
	font-weight: 600;
	color: #141413;
	line-height: 1.35;
}

.gear-show__sub {
	margin-top: 4rpx;
	font-size: 21rpx;
	color: #5e5d59;
}

/* 主 CTA：纯墨黑扁平按钮（10px 圆角，36px+ 高度） */
.sec-cta {
	margin-top: 32rpx;
	height: 84rpx;
	padding: 0 32rpx;
	border-radius: 20rpx;
	background-color: #141413;
	color: #faf9f5;
	display: flex;
	align-items: center;
	justify-content: space-between;
	font-size: 28rpx;
	font-weight: 400;
	box-sizing: border-box;
}

.sec-cta--hover {
	opacity: 0.82;
}

.sec-cta__arrow {
	font-size: 30rpx;
	color: #faf9f5;
}

/* ================= 唱片墙 ================= */
.marquee {
	margin-top: 38rpx;
	overflow: hidden;
	padding: 10rpx 0;
	mask-image: linear-gradient(90deg, rgba(0, 0, 0, 0) 0%, #000 10%, #000 90%, rgba(0, 0, 0, 0) 100%);
	-webkit-mask-image: linear-gradient(90deg, rgba(0, 0, 0, 0) 0%, #000 10%, #000 90%, rgba(0, 0, 0, 0) 100%);
}

.marquee__row {
	display: flex;
	width: max-content;
	gap: 26rpx;
	padding: 10rpx 0;
}

.marquee__row--a {
	animation: marquee-l 26s linear infinite;
}

.marquee__row--b {
	animation: marquee-r 30s linear infinite;
}

@keyframes marquee-l {
	from { transform: translateX(0); }
	to { transform: translateX(-50%); }
}

@keyframes marquee-r {
	from { transform: translateX(-50%); }
	to { transform: translateX(0); }
}

.marquee__vinyl {
	flex-shrink: 0;
	width: 204rpx;
	height: 204rpx;
	border-radius: 50%;
	background: repeating-radial-gradient(circle at 50% 50%, #141413 0rpx, #141413 4rpx, #262624 5rpx, #0e0e0d 9rpx);
	display: flex;
	align-items: center;
	justify-content: center;
	animation: spin-slow 20s linear infinite;
}

@keyframes spin-slow {
	from { transform: rotate(0deg); }
	to { transform: rotate(360deg); }
}

.marquee__disc {
	width: 116rpx;
	height: 116rpx;
	border-radius: 50%;
	overflow: hidden;
	border: 5rpx solid #e8e6dc;
	background: #e8e6dc;
}

.marquee__cover {
	width: 100%;
	height: 100%;
}

.album-feats {
	margin-top: 30rpx;
	display: flex;
	flex-wrap: wrap;
	gap: 12rpx;
}

.album-feat {
	padding: 10rpx 22rpx;
	border-radius: 999rpx;
	border: 1rpx solid #e8e6dc;
	background-color: #f5f4ed;
}

.album-feat__t {
	font-size: 22rpx;
	color: #30302e;
	white-space: nowrap;
}

/* ================= 听感流程 ================= */
.flow {
	margin-top: 36rpx;
}

.flow__item {
	display: flex;
	align-items: flex-start;
	gap: 24rpx;
	padding: 28rpx 0;
	border-top: 1rpx solid #dedcd1;
}

.flow__no {
	width: 52rpx;
	flex-shrink: 0;
	padding-top: 6rpx;
	font-size: 20rpx;
	color: #87867f;
}

.flow__body {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
}

.flow__title {
	font-size: 32rpx;
	font-weight: 700;
	letter-spacing: -0.4rpx;
	color: #141413;
	line-height: 1.3;
}

.flow__desc {
	margin-top: 10rpx;
	font-size: 26rpx;
	line-height: 1.7;
	color: #5e5d59;
}

.eq-demo {
	margin-top: 10rpx;
	padding: 32rpx;
	border-radius: 32rpx;
	background-color: #f5f4ed;
}

.eq-demo__bars {
	display: flex;
	align-items: flex-end;
	justify-content: space-between;
	gap: 6rpx;
	height: 84rpx;
}

.eq-demo__bar {
	flex: 1;
	border-radius: 2rpx 2rpx 0 0;
	background-color: #141413;
	opacity: 0.86;
	transform-origin: 50% 100%;
	animation: eq-bounce 1.1s ease-in-out infinite alternate;
}

@keyframes eq-bounce {
	0% { transform: scaleY(0.4); opacity: 0.5; }
	100% { transform: scaleY(1); opacity: 0.9; }
}

.eq-demo__cap {
	display: block;
	margin-top: 24rpx;
	font-size: 18rpx;
	line-height: 1.6;
	color: #87867f;
}

.eq-demo__text {
	display: block;
	margin-top: 8rpx;
	font-size: 26rpx;
	line-height: 1.6;
	color: #30302e;
}

/* ================= 探索 ================= */
.daily {
	margin-top: 28rpx;
	padding: 30rpx 28rpx 26rpx;
	border-radius: 32rpx;
	background-color: #141413;
	color: #faf9f5;
	box-sizing: border-box;
}

.daily__top {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12rpx;
	margin-bottom: 22rpx;
}

.daily__k {
	font-size: 18rpx;
	letter-spacing: 1.5rpx;
	color: #b0aea5;
}

.daily__date {
	font-size: 18rpx;
	color: #87867f;
}

.daily__main {
	display: flex;
	align-items: center;
	gap: 22rpx;
}

.daily__disc {
	width: 132rpx;
	height: 132rpx;
	padding: 10rpx;
	border-radius: 50%;
	background: repeating-radial-gradient(circle at 50% 50%, #161616 0rpx, #161616 3rpx, #2c2c2a 4rpx, #111 8rpx);
	box-sizing: border-box;
	flex-shrink: 0;
}

.daily__cover {
	width: 100%;
	height: 100%;
	border-radius: 50%;
	display: block;
}

.daily__info {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	gap: 6rpx;
}

.daily__title {
	font-size: 36rpx;
	line-height: 1.25;
	color: #faf9f5;
}

.daily__artist {
	font-size: 22rpx;
	color: #b0aea5;
}

.daily__profile {
	margin-top: 6rpx;
	align-self: flex-start;
	font-size: 19rpx;
	padding: 4rpx 14rpx;
	border-radius: 999rpx;
	border: 1rpx solid rgba(250, 249, 245, 0.28);
	color: #e8e6dc;
}

.daily__gears {
	margin-top: 24rpx;
	display: flex;
	flex-direction: column;
	gap: 10rpx;
}

.daily-gear {
	display: flex;
	align-items: center;
	gap: 16rpx;
	padding: 16rpx 18rpx;
	border-radius: 18rpx;
	background-color: rgba(250, 249, 245, 0.08);
	border: 1rpx solid rgba(250, 249, 245, 0.12);
}

.daily-gear__no {
	font-size: 18rpx;
	color: #87867f;
	flex-shrink: 0;
}

.daily-gear__main {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	gap: 3rpx;
}

.daily-gear__name {
	font-size: 24rpx;
	font-weight: 600;
	color: #faf9f5;
}

.daily-gear__reason {
	font-size: 19rpx;
	color: #b0aea5;
}

.daily-gear__score {
	flex-shrink: 0;
	font-size: 30rpx;
	font-weight: 600;
	color: #faf9f5;
	font-variant-numeric: tabular-nums;
}

.daily__more {
	display: block;
	margin-top: 20rpx;
	font-family: 'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace;
	font-size: 19rpx;
	color: #b0aea5;
	letter-spacing: 0.5rpx;
}

.lab-entry {
	display: flex;
	flex-direction: column;
	padding: 34rpx 30rpx 30rpx;
	border-radius: 32rpx;
	background-color: #141413;
	color: #faf9f5;
	margin-bottom: 18rpx;
	transition: opacity 0.2s ease;
}

.lab-entry__top {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 16rpx;
}

.lab-entry__k {
	font-size: 18rpx;
	color: #b0aea5;
}

.lab-entry__go {
	font-size: 22rpx;
	color: #faf9f5;
	flex-shrink: 0;
}

.lab-entry__title {
	margin-top: 22rpx;
	font-size: 52rpx;
	line-height: 1.2;
	font-weight: 600;
	color: #faf9f5;
}

.lab-entry__desc {
	margin-top: 14rpx;
	font-size: 24rpx;
	line-height: 1.65;
	color: #c2c0b6;
}

.lab-entry__chips {
	display: flex;
	flex-wrap: wrap;
	gap: 10rpx;
	margin-top: 24rpx;
}

.lab-entry__chip {
	padding: 6rpx 18rpx;
	border-radius: 999rpx;
	border: 1rpx solid #3d3d3a;
	font-size: 20rpx;
	color: #e8e6dc;
}

.fake-search {
	margin-top: 36rpx;
	display: flex;
	align-items: center;
	gap: 14rpx;
	height: 76rpx;
	padding: 0 12rpx 0 24rpx;
	border-radius: 16rpx;
	background-color: #f5f4ed;
	border: 1rpx solid #e8e6dc;
	box-sizing: border-box;
}

.fake-search--hover {
	opacity: 0.8;
}

.fake-search__icon {
	font-size: 30rpx;
	color: #5e5d59;
	line-height: 1;
}

.fake-search__placeholder {
	flex: 1;
	min-width: 0;
	font-size: 25rpx;
	color: #87867f;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.fake-search__go {
	flex-shrink: 0;
	height: 56rpx;
	padding: 0 28rpx;
	border-radius: 16rpx;
	background-color: #141413;
	color: #faf9f5;
	font-size: 24rpx;
	display: flex;
	align-items: center;
}

.entries {
	margin-top: 24rpx;
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: 16rpx;
}

.entry {
	display: flex;
	flex-direction: column;
	padding: 30rpx 26rpx;
	border-radius: 32rpx;
	background-color: #f5f4ed;
	transition: opacity 0.2s ease;
}

.entry--hover {
	opacity: 0.8;
}

.entry__icon {
	width: 72rpx;
	height: 72rpx;
	border-radius: 8rpx;
	background-color: #e8e6dc;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 36rpx;
	line-height: 1;
	margin-bottom: 22rpx;
}

.entry__title {
	font-size: 34rpx;
	font-weight: 700;
	letter-spacing: -0.4rpx;
	color: #141413;
}

.entry__desc {
	margin-top: 10rpx;
	font-size: 23rpx;
	line-height: 1.6;
	color: #5e5d59;
	flex: 1;
}

.entry__arrow {
	margin-top: 22rpx;
	font-size: 24rpx;
	font-weight: 600;
	color: #141413;
}

.quick-actions {
	margin-top: 16rpx;
	display: grid;
	grid-template-columns: repeat(4, 1fr);
	gap: 10rpx;
}

.quick {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 8rpx;
	height: 72rpx;
	border-radius: 18rpx;
	border: 1rpx solid #dedcd1;
	background-color: #e8e6dc;
	font-size: 23rpx;
	color: #30302e;
	white-space: nowrap;
}

.quick__icon {
	font-size: 24rpx;
	line-height: 1;
	color: #30302e;
}

/* ================= 深色页脚带（开源链接） ================= */
.home-foot {
	position: relative;
	z-index: 60;
	margin: 72rpx 0 0;
	padding: 56rpx 40rpx calc(120rpx + env(safe-area-inset-bottom));
	background-color: #141413;
	display: flex;
	flex-direction: column;
}

.home-foot__label {
	font-size: 18rpx;
	color: #b0aea5;
}

.home-foot__brand {
	margin-top: 14rpx;
	font-size: 44rpx;
	font-weight: 700;
	letter-spacing: 1rpx;
	color: #faf9f5;
}

.home-foot__statement {
	margin-top: 16rpx;
	font-size: 28rpx;
	line-height: 1.6;
	color: #b0aea5;
}

.foot-link {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 20rpx;
	padding: 26rpx 0;
	margin-top: 26rpx;
	border-top: 1rpx solid #3d3d3a;
}

.foot-link--hover {
	opacity: 0.72;
}

.foot-link__main {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
}

.foot-link__title {
	font-size: 30rpx;
	font-weight: 600;
	color: #faf9f5;
	line-height: 1.3;
}

.foot-link__sub {
	margin-top: 6rpx;
	font-size: 22rpx;
	color: #87867f;
	word-break: break-all;
}

.foot-link__arrow {
	font-size: 32rpx;
	color: #faf9f5;
	flex-shrink: 0;
}

.home-foot__meta {
	margin-top: 34rpx;
	padding-top: 26rpx;
	border-top: 1rpx solid #3d3d3a;
	display: flex;
	flex-direction: column;
	gap: 8rpx;
}

.home-foot__line {
	font-size: 21rpx;
	line-height: 1.7;
	color: #87867f;
}
</style>
