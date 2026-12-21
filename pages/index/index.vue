<template>
	<view class="ol">
		<!-- ===== 固定背景：暖纸底 + 随滚动柔和流动的暖色晕染 ===== -->
		<view class="ol__bg">
			<view class="ol__wash ol__wash--a" :style="washStyle.a"></view>
			<view class="ol__wash ol__wash--b" :style="washStyle.b"></view>
			<view class="ol__wash ol__wash--c" :style="washStyle.c"></view>
		</view>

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
				<text>HIFI × ACG COLLECTION · 2026</text>
			</view>
			<view class="hero-title">
				<view class="hero-title__line hero-title__line--1">ACG<span class="hero-title__sep">·</span>HIFI</view>
				<view class="hero-title__line hero-title__line--2"><text class="hero-title__go">GO</text><text class="hero-title__slash">/</text><text class="hero-title__cn">烧友装备库 × 二次元唱片墙</text></view>
			</view>
			<view class="hero-desc">
				<text>用真实频响曲线，读懂每一副耳机；</text>
				<text>用一张会转的黑胶，安放每一首 ACG。</text>
			</view>
			<view class="hero-stats">
				<view class="hero-stat">
					<text class="hero-stat__num">{{ shown.gears }}</text>
					<text class="hero-stat__label">件装备档案</text>
				</view>
				<view class="hero-stat__line"></view>
				<view class="hero-stat">
					<text class="hero-stat__num">{{ shown.albums }}</text>
					<text class="hero-stat__label">张上墙唱片</text>
				</view>
				<view class="hero-stat__line"></view>
				<view class="hero-stat">
					<text class="hero-stat__num">{{ shown.likes }}</text>
					<text class="hero-stat__label">次烧友共鸣</text>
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
				<text class="sec-head__no">01</text>
				<view class="sec-head__main">
					<text class="sec-head__kicker">GEAR ARCHIVE</text>
					<text class="sec-head__title">烧友装备库</text>
				</view>
			</view>
			<view class="sec-desc">以有线耳机与前端播放器为主角：真机频响曲线、单元配置、参考价格与佩戴听感一一入库；剔除主流降噪无线耳机，真无线只保留「水月雨 知更鸟」这类纯粹 HiFi 作品。</view>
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
				<text class="sec-head__no">02</text>
				<view class="sec-head__main">
					<text class="sec-head__kicker">VINYL WALL · 网易云热歌上墙</text>
					<text class="sec-head__title">二次元唱片墙</text>
				</view>
			</view>
			<view class="sec-desc">整面墙取自网易云音乐歌单「流行  ACG  OST」：485 首里逐首探测音源，<text class="sec-desc__strong">187 首可播</text>的歌曲配上 LRC 歌词与专辑封面一起上墙。轻点任意一张黑胶，唱片旋转、唱臂落下、歌词逐行亮起——这是一面能听、能唱、能沉迷的墙。</view>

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
				<text class="sec-head__no">03</text>
				<view class="sec-head__main">
					<text class="sec-head__kicker">HOW IT WORKS</text>
					<text class="sec-head__title">从频响曲线到听感</text>
				</view>
			</view>
			<view class="flow">
				<view class="flow__item" v-for="(f, i) in flows" :key="i">
					<view class="flow__no">{{ '0' + (i + 1) }}</view>
					<view class="flow__body">
						<text class="flow__title">{{ f.t }}</text>
						<text class="flow__desc">{{ f.d }}</text>
					</view>
					<view v-if="i < flows.length - 1" class="flow__line"></view>
				</view>
			</view>
			<view class="eq-demo">
				<view class="eq-demo__bars">
					<view v-for="n in 24" :key="n" class="eq-demo__bar" :style="{ height: (14 + ((n * 37) % 60)) + 'rpx', animationDelay: (n * 0.07) + 's' }"></view>
				</view>
				<text class="eq-demo__cap">EQ · 由 31 点频响推算五维听感评分（高频 / 中频 / 低频 / 声场 / 佩戴）</text>
			</view>
		</view>

		<!-- ================= SECTION 04 · 探索入口 ================= -->
		<view id="sec4" class="ol-sec ol-sec--go" :class="{ 'is-on': active >= 4 }">
			<view class="sec-head">
				<text class="sec-head__no">04</text>
				<view class="sec-head__main">
					<text class="sec-head__kicker">EXPLORE · 搜索 / 发布 / 收藏 / 评论</text>
					<text class="sec-head__title">开始你的烧友之旅</text>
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
			</view>

			<view class="home-foot">
				<text class="home-foot__brand">ACG · HIFI · GO</text>
				<text class="home-foot__line">墨熙情</text>
				<text class="home-foot__line">开源协议：MITNC-1.0（反 Anthropic 协议）</text>
				<text class="home-foot__line">唱片音源：网易云音乐歌单「流行  ACG  OST」id 18674305415</text>
			</view>
		</view>

		<!-- 全局迷你播放条 + 全屏黑胶播放器 -->
		<mini-player page="index" tab />
	</view>
</template>

<script setup>
/**
 * 首页 · 一镜到底（One-Take Scroll）· Lovable 暖纸极简风
 * 单页长卷，5 个镜头段落：Hero → 烧友装备库 → 二次元唱片墙 → 听感流程 → 探索入口
 * 镜头语言：
 *   1) 固定暖色晕染背景随滚动进度柔和漂移（位移 + 透明度变化）
 *   2) 一枚黑胶唱片贯穿全卷：随滚动进度旋转、位移、缩放，实现镜头跟随感
 *   3) 右侧进度轨显示当前镜头段落，可点击跳转（uni.pageScrollTo）
 *   4) 每个段落进入视口时触发上浮 + 渐显（CSS animation-delay）
 * 数据：overview / 热门装备 / 热门唱片，优先走 uniCloud 云函数 api，自动兜底本地数据
 */
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { onShow, onReady, onPageScroll } from '@dcloudio/uni-app'
import { callApi } from '@/common/api.js'
import { GEAR_CATEGORIES } from '@/common/constants.js'
import { formatPrice } from '@/common/format.js'
import { setActivePage } from '@/common/player.js'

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
const loading = ref(true)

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
		const [ov, gg, aa] = await Promise.all([
			callApi('overview'),
			callApi('list', { type: 'gear', sort: 'hot', page: 1, pageSize: 3 }),
			callApi('list', { type: 'album', sort: 'hot', page: 1, pageSize: 12 })
		])
		overview.value = ov || overview.value
		hotGears.value = (gg && gg.list) || []
		hotAlbums.value = (aa && aa.list) || []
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

// 暖色晕染随滚动漂移：不使用霓虹色相偏移，改用柔和位移 + 透明度变化
const washStyle = computed(() => {
	const p = progress.value
	return {
		a: {
			transform: `translate3d(${(p * 160).toFixed(1)}rpx, ${(p * 320).toFixed(1)}rpx, 0) scale(${(1 + p * 0.25).toFixed(3)})`,
			opacity: (0.75 + Math.sin(p * Math.PI) * 0.25).toFixed(2)
		},
		b: {
			transform: `translate3d(${(-p * 120).toFixed(1)}rpx, ${(p * 180).toFixed(1)}rpx, 0) scale(${(1.1 - p * 0.2).toFixed(3)})`,
			opacity: (0.7 + Math.cos(p * Math.PI * 0.8) * 0.2).toFixed(2)
		},
		c: {
			transform: `translate3d(${(Math.sin(p * Math.PI * 1.4) * 120).toFixed(1)}rpx, ${(-p * 260).toFixed(1)}rpx, 0) scale(${(0.95 + p * 0.3).toFixed(3)})`,
			opacity: (0.6 + p * 0.3).toFixed(2)
		}
	}
})

const orbStyle = computed(() => {
	const p = progress.value
	const x = Math.sin(p * Math.PI * 2.2) * 90 - 10
	const y = 60 + Math.sin(p * Math.PI * 1.6) * 170
	const rot = p * 900
	const scale = 0.84 + Math.sin(p * Math.PI) * 0.3
	return {
		transform: `translate3d(${x.toFixed(1)}rpx, ${y.toFixed(1)}rpx, 0) rotate(${rot.toFixed(1)}deg) scale(${scale.toFixed(3)})`,
		opacity: (0.18 + p * 0.1).toFixed(2)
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
</script>

<style scoped>
/* ================= 根容器与固定暖色背景 ================= */
.ol {
	position: relative;
	background-color: #f7f4ed;
	overflow: hidden;
	min-height: 100vh;
}

.ol__bg {
	position: fixed;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	z-index: 0;
	pointer-events: none;
	background-color: #f7f4ed;
	overflow: hidden;
}

.ol__wash {
	position: absolute;
	border-radius: 50%;
	filter: blur(50rpx);
	will-change: transform, opacity;
}

.ol__wash--a {
	width: 720rpx;
	height: 720rpx;
	left: -200rpx;
	top: -200rpx;
	background: radial-gradient(circle, rgba(255, 176, 140, 0.55), rgba(255, 176, 140, 0) 68%);
}

.ol__wash--b {
	width: 680rpx;
	height: 680rpx;
	right: -220rpx;
	top: 22%;
	background: radial-gradient(circle, rgba(255, 214, 140, 0.5), rgba(255, 214, 140, 0) 68%);
}

.ol__wash--c {
	width: 760rpx;
	height: 760rpx;
	left: 4%;
	bottom: -280rpx;
	background: radial-gradient(circle, rgba(168, 196, 255, 0.45), rgba(168, 196, 255, 0) 68%);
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
	background: repeating-radial-gradient(circle at 50% 50%, #161616 0rpx, #161616 4rpx, #262626 5rpx, #131313 10rpx);
	box-shadow: 0 20rpx 50rpx rgba(28, 28, 28, 0.2), 0 0 0 2rpx rgba(28, 28, 28, 0.06);
}

.ol__disc-ring {
	position: absolute;
	border-radius: 50%;
	border: 1rpx solid rgba(255, 255, 255, 0.07);
}

.ol__disc-ring--1 { left: 26rpx; top: 26rpx; right: 26rpx; bottom: 26rpx; }
.ol__disc-ring--2 { left: 58rpx; top: 58rpx; right: 58rpx; bottom: 58rpx; border-color: rgba(255, 255, 255, 0.1); }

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
	border: 6rpx solid #eceae4;
	background: linear-gradient(135deg, #f6c4a8, #f2ddb0 55%, #b9cdf2);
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
	font-weight: 600;
	color: #1c1c1c;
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
	background-color: #1c1c1c;
	border: 4rpx solid #f7f4ed;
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
	background-color: rgba(28, 28, 28, 0.1);
	border-radius: 2rpx;
	overflow: hidden;
}

.ol__rail-fill {
	width: 100%;
	background-color: #1c1c1c;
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
	background-color: rgba(247, 244, 237, 0.85);
	border: 1rpx solid transparent;
	transition: all 0.25s ease;
}

.ol__dot-text {
	font-size: 17rpx;
	color: rgba(28, 28, 28, 0.4);
	font-weight: 600;
	letter-spacing: 0.5rpx;
}

.ol__dot--on {
	background-color: #1c1c1c;
	box-shadow: inset 0 1rpx 0 0 rgba(255, 255, 255, 0.2), 0 2rpx 6rpx rgba(0, 0, 0, 0.12);
}

.ol__dot--on .ol__dot-text {
	color: #fcfbf8;
}

/* ================= 通用段落 ================= */
.ol-sec {
	position: relative;
	z-index: 2;
	scroll-margin-top: 110rpx;
	padding: 0 40rpx;
	opacity: 0.25;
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
	padding: 12rpx 26rpx;
	border-radius: 999rpx;
	border: 1rpx solid #e5e2da;
	background-color: rgba(252, 251, 248, 0.7);
	font-size: 21rpx;
	letter-spacing: 2rpx;
	color: #5f5f5d;
	font-weight: 600;
}

.hero-tag__dot {
	width: 12rpx;
	height: 12rpx;
	border-radius: 50%;
	background-color: #1c1c1c;
}

.hero-title {
	margin-top: 44rpx;
}

.hero-title__line {
	display: flex;
	align-items: baseline;
	white-space: nowrap;
}

.hero-title__line--1 {
	font-size: 124rpx;
	font-weight: 600;
	letter-spacing: -5rpx;
	line-height: 1.02;
	color: #1c1c1c;
}

.hero-title__sep {
	margin: 0 6rpx;
	color: rgba(28, 28, 28, 0.3);
	font-weight: 400;
}

.hero-title__line--2 {
	margin-top: 20rpx;
	flex-wrap: nowrap;
	overflow: hidden;
}

.hero-title__go {
	font-size: 64rpx;
	font-weight: 600;
	letter-spacing: -2rpx;
	color: #1c1c1c;
	line-height: 1.1;
}

.hero-title__slash {
	margin: 0 14rpx;
	font-size: 48rpx;
	font-weight: 400;
	color: rgba(28, 28, 28, 0.3);
}

.hero-title__cn {
	font-size: 30rpx;
	font-weight: 600;
	letter-spacing: -0.5rpx;
	color: #5f5f5d;
	flex-shrink: 0;
}

.hero-desc {
	margin-top: 40rpx;
	display: flex;
	flex-direction: column;
	gap: 8rpx;
	font-size: 28rpx;
	line-height: 1.7;
	color: #5f5f5d;
}

.hero-stats {
	margin-top: 56rpx;
	display: flex;
	align-items: center;
	padding: 32rpx 0;
	border-top: 1rpx solid #e5e2da;
	border-bottom: 1rpx solid #e5e2da;
}

.hero-stat {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: flex-start;
}

.hero-stat__num {
	font-size: 56rpx;
	font-weight: 600;
	letter-spacing: -1.8rpx;
	line-height: 1.1;
	color: #1c1c1c;
	font-variant-numeric: tabular-nums;
}

.hero-stat__label {
	margin-top: 10rpx;
	font-size: 22rpx;
	color: #5f5f5d;
}

.hero-stat__line {
	width: 1rpx;
	height: 72rpx;
	background-color: #e5e2da;
	margin: 0 20rpx;
}

.hero-scroll {
	margin-top: 64rpx;
	align-self: flex-start;
	display: inline-flex;
	align-items: center;
	gap: 14rpx;
	padding: 18rpx 32rpx;
	border-radius: 999rpx;
	border: 1rpx solid rgba(28, 28, 28, 0.4);
	background-color: transparent;
}

.hero-scroll--hover {
	opacity: 0.7;
}

.hero-scroll__text {
	font-size: 24rpx;
	color: #1c1c1c;
	font-weight: 600;
}

.hero-scroll__arrow {
	font-size: 26rpx;
	color: #1c1c1c;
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
	padding-top: 90rpx;
	padding-bottom: 60rpx;
}

.sec-head {
	display: flex;
	align-items: flex-start;
	gap: 22rpx;
}

.sec-head__no {
	margin-top: 8rpx;
	font-size: 22rpx;
	font-weight: 600;
	letter-spacing: 2rpx;
	color: #1c1c1c;
	padding: 4rpx 14rpx;
	border-radius: 999rpx;
	border: 1rpx solid #e5e2da;
	background-color: rgba(252, 251, 248, 0.7);
	font-variant-numeric: tabular-nums;
}

.sec-head__main {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
}

.sec-head__kicker {
	font-size: 21rpx;
	font-weight: 600;
	letter-spacing: 3rpx;
	color: #5f5f5d;
}

.sec-head__title {
	margin-top: 10rpx;
	font-size: 60rpx;
	font-weight: 600;
	letter-spacing: -1.8rpx;
	line-height: 1.1;
	color: #1c1c1c;
}

.sec-desc {
	margin-top: 26rpx;
	font-size: 27rpx;
	line-height: 1.75;
	color: #5f5f5d;
}

.sec-desc__strong {
	color: #1c1c1c;
	font-weight: 600;
}

/* ================= 装备库 ================= */
.gear-kpis {
	margin-top: 36rpx;
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: 18rpx;
}

.kpi {
	display: flex;
	flex-direction: column;
	padding: 28rpx 26rpx;
	border-radius: 24rpx;
	background-color: rgba(252, 251, 248, 0.72);
	border: 1rpx solid #eceae4;
}

.kpi__num {
	font-size: 50rpx;
	font-weight: 600;
	letter-spacing: -1.4rpx;
	line-height: 1.1;
	color: #1c1c1c;
	font-variant-numeric: tabular-nums;
}

.kpi__label {
	margin-top: 10rpx;
	font-size: 22rpx;
	color: #5f5f5d;
}

.gear-cats {
	margin-top: 22rpx;
	display: grid;
	grid-template-columns: repeat(3, 1fr);
	gap: 14rpx;
}

.gear-cat {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 10rpx;
	padding: 24rpx 8rpx;
	border-radius: 24rpx;
	background-color: #fcfbf8;
	border: 1rpx solid #eceae4;
	animation: cat-in 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
}

@keyframes cat-in {
	from { opacity: 0; transform: translateY(18rpx); }
	to { opacity: 1; transform: translateY(0); }
}

.gear-cat__icon {
	font-size: 40rpx;
	line-height: 1;
}

.gear-cat__name {
	font-size: 22rpx;
	color: #1c1c1c;
	font-weight: 600;
	white-space: nowrap;
}

.gear-show {
	margin-top: 26rpx;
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
	opacity: 0.8;
}

.gear-show__img-wrap {
	position: relative;
	width: 100%;
	padding-top: 100%;
	border-radius: 20rpx;
	overflow: hidden;
	border: 1rpx solid #eceae4;
	background-color: #eceae4;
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
	left: 10rpx;
	bottom: 10rpx;
	padding: 2rpx 12rpx;
	border-radius: 999rpx;
	background-color: rgba(252, 251, 248, 0.92);
	font-size: 17rpx;
	color: #1c1c1c;
	font-weight: 600;
	white-space: nowrap;
}

.gear-show__name {
	margin-top: 14rpx;
	font-size: 24rpx;
	font-weight: 600;
	color: #1c1c1c;
	letter-spacing: -0.3rpx;
}

.gear-show__sub {
	margin-top: 4rpx;
	font-size: 20rpx;
	color: #5f5f5d;
}

/* 主 CTA 按钮（Lovable 深色内阴影按钮） */
.sec-cta {
	margin-top: 32rpx;
	height: 92rpx;
	padding: 0 36rpx;
	border-radius: 16rpx;
	background-color: #1c1c1c;
	color: #fcfbf8;
	display: flex;
	align-items: center;
	justify-content: space-between;
	font-size: 28rpx;
	font-weight: 600;
	letter-spacing: -0.3rpx;
	box-shadow: inset 0 1rpx 0 0 rgba(255, 255, 255, 0.2), inset 0 0 0 1rpx rgba(0, 0, 0, 0.2), 0 2rpx 4rpx 0 rgba(0, 0, 0, 0.05);
	box-sizing: border-box;
}

.sec-cta--hover {
	opacity: 0.85;
}

.sec-cta__arrow {
	font-size: 30rpx;
	color: #fcfbf8;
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
	background: repeating-radial-gradient(circle at 50% 50%, #161616 0rpx, #161616 4rpx, #262626 5rpx, #131313 9rpx);
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: 0 12rpx 28rpx rgba(28, 28, 28, 0.16);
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
	border: 5rpx solid #eceae4;
	background: linear-gradient(135deg, #f6c4a8, #f2ddb0 55%, #b9cdf2);
}

.marquee__cover {
	width: 100%;
	height: 100%;
}

.album-feats {
	margin-top: 30rpx;
	display: flex;
	flex-wrap: wrap;
	gap: 14rpx;
}

.album-feat {
	padding: 12rpx 24rpx;
	border-radius: 999rpx;
	border: 1rpx solid #e5e2da;
	background-color: rgba(252, 251, 248, 0.72);
}

.album-feat__t {
	font-size: 22rpx;
	color: #1c1c1c;
	font-weight: 600;
	white-space: nowrap;
}

/* ================= 听感流程 ================= */
.flow {
	margin-top: 38rpx;
}

.flow__item {
	position: relative;
	display: flex;
	align-items: flex-start;
	gap: 24rpx;
	padding-bottom: 44rpx;
}

.flow__no {
	width: 68rpx;
	height: 68rpx;
	border-radius: 50%;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: center;
	background-color: #fcfbf8;
	border: 1rpx solid #1c1c1c;
	font-size: 23rpx;
	font-weight: 600;
	color: #1c1c1c;
	font-variant-numeric: tabular-nums;
}

.flow__body {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	padding-top: 4rpx;
}

.flow__title {
	font-size: 32rpx;
	font-weight: 600;
	letter-spacing: -0.6rpx;
	color: #1c1c1c;
	line-height: 1.3;
}

.flow__desc {
	margin-top: 10rpx;
	font-size: 25rpx;
	line-height: 1.7;
	color: #5f5f5d;
}

.flow__line {
	position: absolute;
	left: 33rpx;
	top: 76rpx;
	bottom: 8rpx;
	width: 1rpx;
	background-color: #e5e2da;
}

.eq-demo {
	margin-top: 8rpx;
	padding: 30rpx 28rpx 26rpx;
	border-radius: 24rpx;
	background-color: #fcfbf8;
	border: 1rpx solid #eceae4;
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
	border-radius: 6rpx 6rpx 2rpx 2rpx;
	background-color: #1c1c1c;
	opacity: 0.85;
	transform-origin: 50% 100%;
	animation: eq-bounce 1.1s ease-in-out infinite alternate;
}

@keyframes eq-bounce {
	0% { transform: scaleY(0.4); opacity: 0.55; }
	100% { transform: scaleY(1); opacity: 0.92; }
}

.eq-demo__cap {
	display: block;
	margin-top: 22rpx;
	font-size: 21rpx;
	line-height: 1.6;
	color: #5f5f5d;
}

/* ================= 探索 ================= */
.fake-search {
	margin-top: 36rpx;
	display: flex;
	align-items: center;
	gap: 14rpx;
	height: 96rpx;
	padding: 0 16rpx 0 30rpx;
	border-radius: 999rpx;
	background-color: #fcfbf8;
	border: 1rpx solid #e5e2da;
	box-shadow: inset 0 2rpx 6rpx rgba(28, 28, 28, 0.04);
	box-sizing: border-box;
}

.fake-search--hover {
	opacity: 0.85;
}

.fake-search__icon {
	font-size: 34rpx;
	color: #1c1c1c;
	line-height: 1;
}

.fake-search__placeholder {
	flex: 1;
	min-width: 0;
	font-size: 25rpx;
	color: #5f5f5d;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.fake-search__go {
	flex-shrink: 0;
	padding: 14rpx 30rpx;
	border-radius: 999rpx;
	background-color: #1c1c1c;
	color: #fcfbf8;
	font-size: 24rpx;
	font-weight: 600;
	box-shadow: inset 0 1rpx 0 0 rgba(255, 255, 255, 0.2), 0 2rpx 4rpx rgba(0, 0, 0, 0.08);
}

.entries {
	margin-top: 24rpx;
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: 18rpx;
}

.entry {
	display: flex;
	flex-direction: column;
	padding: 28rpx 24rpx;
	border-radius: 28rpx;
	background-color: #fcfbf8;
	border: 1rpx solid #eceae4;
	transition: border-color 0.2s ease, opacity 0.2s ease;
}

.entry--hover {
	border-color: rgba(28, 28, 28, 0.35);
	opacity: 0.86;
}

.entry__icon {
	width: 76rpx;
	height: 76rpx;
	border-radius: 50%;
	background-color: #eceae4;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 38rpx;
	line-height: 1;
	margin-bottom: 22rpx;
}

.entry__title {
	font-size: 34rpx;
	font-weight: 600;
	letter-spacing: -0.8rpx;
	color: #1c1c1c;
}

.entry__desc {
	margin-top: 10rpx;
	font-size: 22rpx;
	line-height: 1.6;
	color: #5f5f5d;
	flex: 1;
}

.entry__arrow {
	margin-top: 22rpx;
	font-size: 24rpx;
	font-weight: 600;
	color: #1c1c1c;
}

.quick-actions {
	margin-top: 22rpx;
	display: grid;
	grid-template-columns: repeat(3, 1fr);
	gap: 14rpx;
}

.quick {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 8rpx;
	height: 84rpx;
	border-radius: 999rpx;
	border: 1rpx solid rgba(28, 28, 28, 0.35);
	background-color: transparent;
	font-size: 23rpx;
	font-weight: 600;
	color: #1c1c1c;
	white-space: nowrap;
}

.quick__icon {
	font-size: 24rpx;
	line-height: 1;
	color: #1c1c1c;
}

/* ================= 页脚 ================= */
.home-foot {
	margin-top: 70rpx;
	padding: 40rpx 0 320rpx;
	border-top: 1rpx solid #e5e2da;
	display: flex;
	flex-direction: column;
	gap: 10rpx;
}

.home-foot__brand {
	font-size: 24rpx;
	font-weight: 600;
	letter-spacing: 4rpx;
	color: #1c1c1c;
	margin-bottom: 8rpx;
}

.home-foot__line {
	font-size: 21rpx;
	line-height: 1.7;
	color: #5f5f5d;
}
</style>