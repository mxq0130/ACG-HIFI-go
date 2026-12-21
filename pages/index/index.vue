<template>
	<view class="ol">
		<!-- ===== 固定背景：极光 + 网格 + 星屑，随滚动色相偏移 ===== -->
		<view class="ol__bg" :style="{ filter: 'hue-rotate(' + hueDeg + 'deg)' }">
			<view class="ol__aurora ol__aurora--a"></view>
			<view class="ol__aurora ol__aurora--b"></view>
			<view class="ol__aurora ol__aurora--c"></view>
			<view class="ol__grid"></view>
			<view class="ol__stars">
				<view v-for="s in stars" :key="s.id" class="ol__star" :style="s.style"></view>
			</view>
		</view>

		<!-- ===== 贯穿全卷的黑胶唱片（一镜到底的「镜头主体」） ===== -->
		<view class="ol__orb" :style="orbStyle">
			<view class="ol__disc">
				<view class="ol__disc-ring ol__disc-ring--1"></view>
				<view class="ol__disc-ring ol__disc-ring--2"></view>
				<view class="ol__disc-label">
					<image v-if="heroCover" class="ol__disc-cover" :src="heroCover" mode="aspectFill" />
					<text v-else class="ol__disc-logo">GO</text>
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
				<text>用毁HiFi 的真实频响曲线，读懂每一副耳机；</text>
				<text>用一张会转的黑胶，安放每一首 ACG。</text>
			</view>
			<view class="hero-stats">
				<view class="hero-stat">
					<text class="hero-stat__num">{{ shown.gears }}</text>
					<text class="hero-stat__label">件实测装备</text>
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
				<view class="hero-scroll__mouse"><view class="hero-scroll__wheel"></view></view>
			</view>
		</view>

		<!-- ================= SECTION 01 · 烧友装备库 ================= -->
		<view id="sec1" class="ol-sec ol-sec--gear" :class="{ 'is-on': active >= 1 }">
			<view class="sec-head">
				<text class="sec-head__no">01</text>
				<view class="sec-head__main">
					<text class="sec-head__kicker">GEAR ARCHIVE</text>
					<text class="sec-head__title">烧友<text class="grad-text">装备库</text></text>
				</view>
			</view>
			<view class="sec-desc">全部装备来自 <text class="text-cyan">毁HiFi（huihifi.com）</text> 实测档案：真机频响曲线、单元配置、参考价格一一入库；剔除主流降噪无线耳机，无线只留「水月雨 知更鸟」这类纯 HiFi 作品，以有线耳机与前端播放器为主角。</view>
			<view class="gear-kpis">
				<view class="kpi"><text class="kpi__num">{{ shown.gears }}</text><text class="kpi__label">件实测装备</text></view>
				<view class="kpi"><text class="kpi__num">6</text><text class="kpi__label">大 HiFi 品类</text></view>
				<view class="kpi"><text class="kpi__num">31</text><text class="kpi__label">点实测频响</text></view>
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
					<text class="sec-head__title">二次元<text class="grad-text grad-text--pink">唱片墙</text></text>
				</view>
			</view>
			<view class="sec-desc">整面墙取自网易云音乐歌单「流行  ACG  OST」：485 首里逐首探测音源，<text class="text-gold">187 首可播</text>的歌曲配上 LRC 歌词与专辑封面一起上墙。轻点任意一张黑胶，唱片旋转、唱臂落下、歌词逐行亮起——这是一面能听、能唱、能沉迷的墙。</view>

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
				<view class="album-feat"><text class="album-feat__icon">💿</text><text class="album-feat__t">黑胶旋转 + 唱臂起落</text></view>
				<view class="album-feat"><text class="album-feat__icon">🎤</text><text class="album-feat__t">LRC 歌词逐行滚动</text></view>
				<view class="album-feat"><text class="album-feat__icon">🎚️</text><text class="album-feat__t">均衡器随节拍律动</text></view>
			</view>
			<view class="sec-cta sec-cta--pink" hover-class="sec-cta--hover" @tap="goTabWithHint('/pages/album/list')">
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
					<text class="sec-head__title">从<text class="grad-text">频响曲线</text>到听感</text>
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
				<text class="eq-demo__cap">EQ · 由 31 点实测频响推算五维听感评分（高频 / 中频 / 低频 / 声场 / 佩戴）</text>
			</view>
		</view>

		<!-- ================= SECTION 04 · 探索入口 ================= -->
		<view id="sec4" class="ol-sec ol-sec--go" :class="{ 'is-on': active >= 4 }">
			<view class="sec-head">
				<text class="sec-head__no">04</text>
				<view class="sec-head__main">
					<text class="sec-head__kicker">EXPLORE · 搜索 / 发布 / 收藏 / 评论</text>
					<text class="sec-head__title">开始你的<text class="grad-text">烧友之旅</text></text>
				</view>
			</view>
			<view class="fake-search" hover-class="fake-search--hover" @tap="goSearch">
				<text class="fake-search__icon">🔍</text>
				<text class="fake-search__placeholder">搜装备 / 品牌 / 唱片 / 歌手 / 标签…</text>
				<text class="fake-search__go">搜索</text>
			</view>
			<view class="entries">
				<view class="entry entry--gear" hover-class="entry--hover" @tap="goTabWithHint('/pages/gear/list')">
					<view class="entry__icon">🎧</view>
					<view class="entry__title">装备图鉴</view>
					<view class="entry__desc">头戴大耳 · 入耳式 · 真无线HiFi · 小尾巴 · 便携播放器 · 桌面音源</view>
					<view class="entry__arrow">去逛逛 →</view>
				</view>
				<view class="entry entry--album" hover-class="entry--hover" @tap="goTabWithHint('/pages/album/list')">
					<view class="entry__icon">💿</view>
					<view class="entry__title">唱片墙</view>
					<view class="entry__desc">游戏原声 · 动画OP/ED · VOCALOID · 东方同人 · 日系流行</view>
					<view class="entry__arrow">去听歌 →</view>
				</view>
			</view>
			<view class="quick-actions">
				<view class="quick" hover-class="entry--hover" @tap="goPublish('gear')"><text class="quick__icon">📤</text><text>发布装备</text></view>
				<view class="quick" hover-class="entry--hover" @tap="goPublish('album')"><text class="quick__icon">🎼</text><text>发布唱片</text></view>
				<view class="quick" hover-class="entry--hover" @tap="goTabWithHint('/pages/mine/mine')"><text class="quick__icon">🗂️</text><text>我的柜子</text></view>
			</view>

			<view class="home-foot">
				<text class="home-foot__brand">ACG·HIFI·GO</text>
				<text class="home-foot__line">墨熙情</text>
				<text class="home-foot__line">开源协议：MITNC-1.0（反 Anthropic 协议） · 装备数据：毁HiFi huihifi.com</text>
				<text class="home-foot__line">唱片数据：网易云音乐歌单「流行  ACG  OST」id 18674305415</text>
			</view>
		</view>
	</view>
</template>

<script setup>
/**
 * 首页 · 一镜到底（One-Take Scroll）
 * 单页长卷，5 个镜头段落：Hero → 烧友装备库 → 二次元唱片墙 → 听感流程 → 探索入口
 * 镜头语言：
 *   1) 固定极光背景随滚动进度做色相偏移（hue-rotate），营造「一镜到底」的色彩流动
 *   2) 一枚黑胶唱片贯穿全卷：随滚动进度旋转、位移、缩放，实现镜头跟随感
 *   3) 右侧进度轨显示当前镜头段落，可点击跳转（uni.pageScrollTo）
 *   4) 每个段落进入视口时触发上浮 + 渐显 + 子元素依次入场（CSS animation-delay）
 * 数据：overview / 热门装备 / 热门唱片，优先走 uniCloud 云函数 api，自动兜底本地数据
 */
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { onShow, onReady, onPageScroll } from '@dcloudio/uni-app'
import { callApi } from '@/common/api.js'
import { GEAR_CATEGORIES } from '@/common/constants.js'
import { formatPrice } from '@/common/format.js'

const sections = [
	{ no: '00', name: 'Hero' },
	{ no: '01', name: '装备库' },
	{ no: '02', name: '唱片墙' },
	{ no: '03', name: '听感流程' },
	{ no: '04', name: '探索' }
]

const flows = [
	{ t: '毁HiFi 实测频响入库', d: '每件装备带 31 个对数频点（20Hz~20kHz）的相对声压曲线，由毁HiFi 专业测试设备实测。' },
	{ t: '频响 → 五维听感评分', d: '按低频量感 / 中频平直度 / 高频延伸 / 结构 / 佩戴等分段统计，推算 0-10 分的五维雷达。' },
	{ t: '唱片墙 · 点开即播', d: '网易云外链音源实时跳转 CDN，黑胶旋转、均衡器律动、LRC 歌词逐行居中点亮。' },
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
		// 离线/异常时也给出可展示的体量数字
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

const hueDeg = computed(() => Math.round(progress.value * 140))

const orbStyle = computed(() => {
	const p = progress.value
	const x = Math.sin(p * Math.PI * 2.2) * 120 - 24
	const y = 120 + Math.sin(p * Math.PI * 1.6) * 160
	const rot = p * 900
	const scale = 0.86 + Math.sin(p * Math.PI) * 0.34
	return {
		transform: `translate3d(${x.toFixed(1)}rpx, ${y.toFixed(1)}rpx, 0) rotate(${rot.toFixed(1)}deg) scale(${scale.toFixed(3)})`,
		opacity: (0.5 + p * 0.35).toFixed(2)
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

// 背景星屑（固定伪随机，避免每次渲染跳动）
const stars = (() => {
	const arr = []
	let seed = 20261222
	const rnd = () => {
		seed = (seed * 9301 + 49297) % 233280
		return seed / 233280
	}
	for (let i = 0; i < 26; i++) {
		const size = 2 + Math.floor(rnd() * 4)
		arr.push({
			id: i,
			style: {
				left: (rnd() * 100).toFixed(1) + '%',
				top: (rnd() * 100).toFixed(1) + '%',
				width: size + 'rpx',
				height: size + 'rpx',
				animationDelay: (rnd() * 4).toFixed(1) + 's',
				animationDuration: (2.4 + rnd() * 3).toFixed(1) + 's'
			}
		})
	}
	return arr
})()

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
/* ================= 根容器与固定背景 ================= */
.ol {
	position: relative;
	background-color: #060713;
	overflow: hidden;
}

.ol__bg {
	position: fixed;
	left: 0;
	top: 0;
	right: 0;
	bottom: 0;
	z-index: 0;
	pointer-events: none;
	background: radial-gradient(120% 80% at 50% 0%, #1a1446 0%, #0a0b20 48%, #05060f 100%);
	transition: filter 0.25s linear;
}

.ol__aurora {
	position: absolute;
	border-radius: 50%;
	filter: blur(80rpx);
	opacity: 0.55;
	animation: ol-float 12s ease-in-out infinite;
}

.ol__aurora--a {
	width: 560rpx;
	height: 560rpx;
	left: -160rpx;
	top: -120rpx;
	background: radial-gradient(circle, rgba(124, 92, 255, 0.85), rgba(124, 92, 255, 0) 68%);
}

.ol__aurora--b {
	width: 520rpx;
	height: 520rpx;
	right: -180rpx;
	top: 26%;
	background: radial-gradient(circle, rgba(255, 92, 138, 0.7), rgba(255, 92, 138, 0) 68%);
	animation-delay: -4s;
}

.ol__aurora--c {
	width: 600rpx;
	height: 600rpx;
	left: 8%;
	bottom: -220rpx;
	background: radial-gradient(circle, rgba(34, 211, 238, 0.55), rgba(34, 211, 238, 0) 68%);
	animation-delay: -8s;
}

@keyframes ol-float {
	0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
	33% { transform: translate3d(40rpx, -30rpx, 0) scale(1.1); }
	66% { transform: translate3d(-30rpx, 30rpx, 0) scale(0.95); }
}

.ol__grid {
	position: absolute;
	left: -20%;
	right: -20%;
	top: -10%;
	bottom: -10%;
	background-image: linear-gradient(rgba(155, 124, 255, 0.08) 1rpx, transparent 1rpx), linear-gradient(90deg, rgba(155, 124, 255, 0.08) 1rpx, transparent 1rpx);
	background-size: 80rpx 80rpx;
	transform: perspective(600px) rotateX(58deg) translateY(12%);
	transform-origin: 50% 100%;
	opacity: 0.7;
	mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, #000 45%, rgba(0, 0, 0, 0) 92%);
	-webkit-mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, #000 45%, rgba(0, 0, 0, 0) 92%);
}

.ol__star {
	position: absolute;
	border-radius: 50%;
	background-color: #ffffff;
	opacity: 0.7;
	animation: ol-twinkle 3s ease-in-out infinite;
}

@keyframes ol-twinkle {
	0%, 100% { opacity: 0.25; transform: scale(0.8); }
	50% { opacity: 0.95; transform: scale(1.25); }
}

/* ================= 贯穿全卷的唱片 ================= */
.ol__orb {
	position: fixed;
	right: -90rpx;
	top: 0;
	z-index: 1;
	width: 440rpx;
	height: 440rpx;
	pointer-events: none;
	will-change: transform;
}

.ol__disc {
	position: relative;
	width: 100%;
	height: 100%;
	border-radius: 50%;
	background: repeating-radial-gradient(circle at 50% 50%, #0e0f18 0rpx, #0e0f18 5rpx, #1a1c2c 6rpx, #0d0e17 11rpx);
	box-shadow: 0 0 90rpx rgba(124, 92, 255, 0.38), inset 0 0 50rpx rgba(0, 0, 0, 0.85);
	overflow: hidden;
}

.ol__disc-ring {
	position: absolute;
	border-radius: 50%;
	border: 1rpx solid rgba(255, 255, 255, 0.08);
}

.ol__disc-ring--1 { left: 30rpx; top: 30rpx; right: 30rpx; bottom: 30rpx; }
.ol__disc-ring--2 { left: 76rpx; top: 76rpx; right: 76rpx; bottom: 76rpx; border-color: rgba(34, 211, 238, 0.22); }

.ol__disc-label {
	position: absolute;
	left: 50%;
	top: 50%;
	width: 210rpx;
	height: 210rpx;
	margin-left: -105rpx;
	margin-top: -105rpx;
	border-radius: 50%;
	overflow: hidden;
	display: flex;
	align-items: center;
	justify-content: center;
	background: linear-gradient(135deg, #7c5cff, #ff5c8a 60%, #ffc857);
	border: 6rpx solid rgba(255, 255, 255, 0.18);
}

.ol__disc-cover {
	width: 100%;
	height: 100%;
	opacity: 0.92;
}

.ol__disc-logo {
	font-size: 58rpx;
	font-weight: 900;
	color: #ffffff;
	letter-spacing: 2rpx;
}

/* ================= 右侧进度轨 ================= */
.ol__rail {
	position: fixed;
	right: 14rpx;
	top: 50%;
	transform: translateY(-50%);
	z-index: 20;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 18rpx;
}

.ol__rail-track {
	position: absolute;
	right: 17rpx;
	top: 14rpx;
	bottom: 14rpx;
	width: 4rpx;
	border-radius: 4rpx;
	background-color: rgba(255, 255, 255, 0.08);
	overflow: hidden;
}

.ol__rail-fill {
	width: 100%;
	background: linear-gradient(180deg, #7c5cff, #ff5c8a, #ffc857);
	border-radius: 4rpx;
	transition: height 0.12s linear;
}

.ol__dot {
	position: relative;
	width: 38rpx;
	height: 38rpx;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	background-color: #10122a;
	border: 2rpx solid rgba(255, 255, 255, 0.16);
	transition: all 0.3s ease;
}

.ol__dot-text {
	font-size: 15rpx;
	color: #7d82a0;
	font-weight: 700;
}

.ol__dot--on {
	background: linear-gradient(135deg, #7c5cff, #ff5c8a);
	border-color: #ffffff;
	transform: scale(1.18);
	box-shadow: 0 0 18rpx rgba(255, 92, 138, 0.6);
}

.ol__dot--on .ol__dot-text {
	color: #ffffff;
}

/* ================= 段落通用 ================= */
.ol-sec {
	position: relative;
	z-index: 2;
	min-height: 100vh;
	padding: 100rpx 56rpx 100rpx 36rpx;
	display: flex;
	flex-direction: column;
	justify-content: center;
	opacity: 0.25;
	transform: translateY(40rpx);
	transition: opacity 0.7s ease, transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
}

.ol-sec.is-on {
	opacity: 1;
	transform: translateY(0);
}

.sec-head {
	display: flex;
	align-items: flex-end;
	gap: 18rpx;
}

.sec-head__no {
	font-size: 84rpx;
	font-weight: 900;
	line-height: 1;
	background: linear-gradient(180deg, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.06));
	-webkit-background-clip: text;
	background-clip: text;
	color: transparent;
	letter-spacing: -2rpx;
}

.sec-head__main {
	display: flex;
	flex-direction: column;
	padding-bottom: 6rpx;
}

.sec-head__kicker {
	font-size: 20rpx;
	letter-spacing: 4rpx;
	color: #9b7cff;
	font-weight: 700;
}

.sec-head__title {
	margin-top: 6rpx;
	font-size: 54rpx;
	font-weight: 900;
	color: #ffffff;
	line-height: 1.16;
	letter-spacing: 1rpx;
}

.sec-desc {
	margin-top: 28rpx;
	font-size: 25rpx;
	line-height: 1.8;
	color: #a9aecb;
}

.text-cyan { color: #22d3ee; font-weight: 700; }
.text-gold { color: #ffc857; font-weight: 700; }

.grad-text {
	background: linear-gradient(100deg, #9b7cff 0%, #22d3ee 55%, #9b7cff 100%);
	-webkit-background-clip: text;
	background-clip: text;
	color: transparent;
}

.grad-text--pink {
	background: linear-gradient(100deg, #ff5c8a 0%, #ffc857 60%, #ff5c8a 100%);
	-webkit-background-clip: text;
	background-clip: text;
	color: transparent;
}

/* ================= SECTION 00 · HERO ================= */
.ol-sec--hero {
	padding-top: 130rpx;
}

.hero-tag {
	display: inline-flex;
	align-items: center;
	gap: 12rpx;
	align-self: flex-start;
	padding: 8rpx 22rpx;
	border-radius: 999rpx;
	font-size: 20rpx;
	letter-spacing: 2rpx;
	color: #d9ccff;
	background-color: rgba(124, 92, 255, 0.16);
	border: 1rpx solid rgba(155, 124, 255, 0.4);
}

.hero-tag__dot {
	width: 12rpx;
	height: 12rpx;
	border-radius: 50%;
	background-color: #34d399;
	box-shadow: 0 0 12rpx #34d399;
	animation: ol-blink 1.6s ease-in-out infinite;
}

@keyframes ol-blink {
	0%, 100% { opacity: 1; }
	50% { opacity: 0.3; }
}

.hero-title {
	margin-top: 34rpx;
}

.hero-title__line {
	display: flex;
	align-items: baseline;
	font-weight: 900;
	line-height: 1.04;
	letter-spacing: 2rpx;
}

.hero-title__line--1 {
	font-size: 108rpx;
	color: #ffffff;
	text-shadow: 0 0 60rpx rgba(124, 92, 255, 0.55);
}

.hero-title__sep {
	color: #ff5c8a;
	margin: 0 6rpx;
}

.hero-title__line--2 {
	margin-top: 10rpx;
	flex-wrap: wrap;
	align-items: center;
}

.hero-title__go {
	font-size: 78rpx;
	color: #ffc857;
	text-shadow: 0 0 40rpx rgba(255, 200, 87, 0.5);
}

.hero-title__slash {
	margin: 0 14rpx;
	font-size: 46rpx;
	color: rgba(255, 255, 255, 0.3);
	font-weight: 300;
}

.hero-title__cn {
	font-size: 30rpx;
	font-weight: 700;
	color: #c9cdee;
	letter-spacing: 1rpx;
}

.hero-desc {
	margin-top: 34rpx;
	display: flex;
	flex-direction: column;
	gap: 6rpx;
	font-size: 26rpx;
	line-height: 1.7;
	color: #a9aecb;
}

.hero-stats {
	margin-top: 44rpx;
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 26rpx 10rpx;
	border-radius: 28rpx;
	background: rgba(15, 17, 40, 0.62);
	border: 1rpx solid rgba(255, 255, 255, 0.08);
	box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.35);
}

.hero-stat {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
}

.hero-stat__num {
	font-size: 46rpx;
	font-weight: 900;
	color: #ffffff;
	line-height: 1.15;
	font-variant-numeric: tabular-nums;
}

.hero-stat__label {
	margin-top: 4rpx;
	font-size: 20rpx;
	color: #8b90b3;
}

.hero-stat__line {
	width: 1rpx;
	height: 52rpx;
	background-color: rgba(255, 255, 255, 0.1);
}

.hero-scroll {
	margin-top: 54rpx;
	align-self: center;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 12rpx;
}

.hero-scroll--hover {
	opacity: 0.7;
}

.hero-scroll__text {
	font-size: 21rpx;
	letter-spacing: 2rpx;
	color: #8b90b3;
}

.hero-scroll__mouse {
	width: 34rpx;
	height: 56rpx;
	border-radius: 20rpx;
	border: 2rpx solid rgba(255, 255, 255, 0.35);
	display: flex;
	justify-content: center;
	padding-top: 8rpx;
}

.hero-scroll__wheel {
	width: 4rpx;
	height: 12rpx;
	border-radius: 4rpx;
	background-color: #ff5c8a;
	animation: ol-wheel 1.5s ease-in-out infinite;
}

@keyframes ol-wheel {
	0% { transform: translateY(0); opacity: 1; }
	70% { transform: translateY(16rpx); opacity: 0.1; }
	100% { transform: translateY(0); opacity: 0.1; }
}

/* ================= SECTION 01 · 装备库 ================= */
.gear-kpis {
	margin-top: 28rpx;
	display: flex;
	gap: 14rpx;
}

.kpi {
	flex: 1;
	padding: 20rpx 6rpx;
	border-radius: 22rpx;
	background: rgba(15, 17, 40, 0.6);
	border: 1rpx solid rgba(34, 211, 238, 0.16);
	display: flex;
	flex-direction: column;
	align-items: center;
}

.kpi__num {
	font-size: 40rpx;
	font-weight: 900;
	color: #22d3ee;
	line-height: 1.15;
}

.kpi__label {
	margin-top: 4rpx;
	font-size: 19rpx;
	color: #8b90b3;
}

.gear-cats {
	margin-top: 22rpx;
	display: flex;
	flex-wrap: wrap;
	gap: 12rpx;
}

.gear-cat {
	display: inline-flex;
	align-items: center;
	gap: 8rpx;
	padding: 10rpx 22rpx;
	border-radius: 999rpx;
	font-size: 23rpx;
	color: #dfe2ff;
	background: rgba(124, 92, 255, 0.14);
	border: 1rpx solid rgba(155, 124, 255, 0.3);
	animation: ol-rise 0.6s both;
}

@keyframes ol-rise {
	from { opacity: 0; transform: translateY(18rpx) scale(0.96); }
	to { opacity: 1; transform: translateY(0) scale(1); }
}

.gear-show {
	margin-top: 30rpx;
	display: flex;
	gap: 16rpx;
}

.gear-show__card {
	flex: 1;
	min-width: 0;
	padding: 14rpx;
	border-radius: 24rpx;
	background: rgba(15, 17, 40, 0.72);
	border: 1rpx solid rgba(255, 255, 255, 0.08);
	display: flex;
	flex-direction: column;
}

.gear-show__card--hover {
	transform: translateY(-4rpx) scale(0.985);
	opacity: 0.92;
}

.gear-show__img-wrap {
	position: relative;
	width: 100%;
	height: 176rpx;
	border-radius: 18rpx;
	overflow: hidden;
	background: linear-gradient(135deg, #1d2050, #2c1746);
}

.gear-show__img {
	width: 100%;
	height: 100%;
}

.gear-show__cat {
	position: absolute;
	left: 0;
	bottom: 0;
	padding: 2rpx 12rpx;
	font-size: 17rpx;
	color: #ffffff;
	background-color: rgba(8, 9, 22, 0.72);
	border-top-right-radius: 12rpx;
}

.gear-show__name {
	margin-top: 12rpx;
	font-size: 23rpx;
	font-weight: 700;
	color: #f2f3ff;
}

.gear-show__sub {
	margin-top: 4rpx;
	font-size: 19rpx;
	color: #8b90b3;
}

.sec-cta {
	margin-top: 32rpx;
	align-self: flex-start;
	display: inline-flex;
	align-items: center;
	gap: 14rpx;
	padding: 22rpx 44rpx;
	border-radius: 999rpx;
	font-size: 28rpx;
	font-weight: 800;
	color: #ffffff;
	background: linear-gradient(120deg, #7c5cff, #22d3ee);
	box-shadow: 0 16rpx 44rpx rgba(34, 211, 238, 0.28);
	transition: transform 0.2s ease;
}

.sec-cta--pink {
	background: linear-gradient(120deg, #ff5c8a, #ffc857);
	box-shadow: 0 16rpx 44rpx rgba(255, 92, 138, 0.32);
}

.sec-cta--hover {
	transform: scale(0.97);
	opacity: 0.92;
}

.sec-cta__arrow {
	font-size: 32rpx;
	transition: transform 0.25s ease;
}

.sec-cta:hover .sec-cta__arrow {
	transform: translateX(8rpx);
}

/* ================= SECTION 02 · 唱片墙 ================= */
.marquee {
	margin: 30rpx -56rpx 0 -36rpx;
	overflow: hidden;
	display: flex;
	flex-direction: column;
	gap: 18rpx;
	padding: 6rpx 0;
	mask-image: linear-gradient(90deg, rgba(0, 0, 0, 0) 0%, #000 12%, #000 88%, rgba(0, 0, 0, 0) 100%);
	-webkit-mask-image: linear-gradient(90deg, rgba(0, 0, 0, 0) 0%, #000 12%, #000 88%, rgba(0, 0, 0, 0) 100%);
}

.marquee__row {
	display: flex;
	width: max-content;
	gap: 18rpx;
	animation: ol-marquee 26s linear infinite;
	will-change: transform;
}

.marquee__row--b {
	animation: ol-marquee-rev 30s linear infinite;
}

@keyframes ol-marquee {
	from { transform: translateX(0); }
	to { transform: translateX(-50%); }
}

@keyframes ol-marquee-rev {
	from { transform: translateX(-50%); }
	to { transform: translateX(0); }
}

.marquee__vinyl {
	flex-shrink: 0;
	width: 170rpx;
	height: 170rpx;
	border-radius: 50%;
	padding: 14rpx;
	background: repeating-radial-gradient(circle at 50% 50%, #101119 0rpx, #101119 4rpx, #1c1e2e 5rpx, #0d0e18 8rpx);
	box-shadow: 0 12rpx 30rpx rgba(0, 0, 0, 0.55), 0 0 0 2rpx rgba(255, 255, 255, 0.06);
	animation: ol-spin 9s linear infinite;
}

.marquee__disc {
	width: 100%;
	height: 100%;
	border-radius: 50%;
	overflow: hidden;
	border: 5rpx solid rgba(255, 255, 255, 0.14);
}

.marquee__cover {
	width: 100%;
	height: 100%;
}

@keyframes ol-spin {
	from { transform: rotate(0deg); }
	to { transform: rotate(360deg); }
}

.album-feats {
	margin-top: 30rpx;
	display: flex;
	flex-wrap: wrap;
	gap: 12rpx;
}

.album-feat {
	display: inline-flex;
	align-items: center;
	gap: 10rpx;
	padding: 14rpx 24rpx;
	border-radius: 20rpx;
	background: rgba(255, 92, 138, 0.10);
	border: 1rpx solid rgba(255, 92, 138, 0.24);
	font-size: 23rpx;
	color: #ffd0dd;
}

.album-feat__icon {
	font-size: 26rpx;
}

/* ================= SECTION 03 · 听感流程 ================= */
.flow {
	margin-top: 34rpx;
	display: flex;
	flex-direction: column;
	gap: 22rpx;
}

.flow__item {
	position: relative;
	display: flex;
	gap: 20rpx;
	padding: 24rpx 24rpx;
	border-radius: 26rpx;
	background: rgba(15, 17, 40, 0.66);
	border: 1rpx solid rgba(255, 255, 255, 0.08);
}

.flow__no {
	flex-shrink: 0;
	width: 76rpx;
	height: 76rpx;
	border-radius: 22rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 28rpx;
	font-weight: 900;
	color: #ffffff;
	background: linear-gradient(135deg, #7c5cff, #22d3ee);
	box-shadow: 0 10rpx 26rpx rgba(124, 92, 255, 0.35);
}

.flow__body {
	display: flex;
	flex-direction: column;
	gap: 6rpx;
	min-width: 0;
}

.flow__title {
	font-size: 28rpx;
	font-weight: 800;
	color: #ffffff;
}

.flow__desc {
	font-size: 22rpx;
	line-height: 1.65;
	color: #9aa0bb;
}

.eq-demo {
	margin-top: 30rpx;
	padding: 26rpx 24rpx 20rpx;
	border-radius: 26rpx;
	background: rgba(8, 10, 26, 0.72);
	border: 1rpx solid rgba(34, 211, 238, 0.16);
}

.eq-demo__bars {
	height: 84rpx;
	display: flex;
	align-items: flex-end;
	justify-content: space-between;
	gap: 8rpx;
}

.eq-demo__bar {
	flex: 1;
	border-radius: 8rpx;
	background: linear-gradient(180deg, #ff5c8a 0%, #7c5cff 55%, #22d3ee 100%);
	transform-origin: 50% 100%;
	animation: eq-bounce 1.1s ease-in-out infinite alternate;
	opacity: 0.9;
}

@keyframes eq-bounce {
	0% { transform: scaleY(0.35); }
	100% { transform: scaleY(1); }
}

.eq-demo__cap {
	display: block;
	margin-top: 16rpx;
	font-size: 21rpx;
	color: #8b90b3;
	text-align: center;
}

/* ================= SECTION 04 · 探索 ================= */
.fake-search {
	margin-top: 30rpx;
	display: flex;
	align-items: center;
	height: 96rpx;
	padding: 0 12rpx 0 28rpx;
	background-color: rgba(15, 17, 40, 0.8);
	border-radius: 26rpx;
	border: 1rpx solid rgba(155, 124, 255, 0.28);
}

.fake-search--hover {
	background-color: rgba(30, 33, 70, 0.9);
}

.fake-search__icon {
	font-size: 28rpx;
	margin-right: 14rpx;
}

.fake-search__placeholder {
	flex: 1;
	font-size: 25rpx;
	color: #7d82a0;
}

.fake-search__go {
	padding: 14rpx 30rpx;
	border-radius: 20rpx;
	font-size: 24rpx;
	font-weight: 700;
	color: #ffffff;
	background: linear-gradient(120deg, #7c5cff, #ff5c8a);
}

.entries {
	margin-top: 24rpx;
	display: flex;
	gap: 18rpx;
}

.entry {
	flex: 1;
	min-width: 0;
	padding: 26rpx 24rpx 22rpx;
	border-radius: 28rpx;
	position: relative;
	overflow: hidden;
	border: 1rpx solid rgba(255, 255, 255, 0.07);
	transition: transform 0.2s ease;
}

.entry--gear {
	background: linear-gradient(150deg, rgba(27, 42, 85, 0.92) 0%, rgba(15, 17, 40, 0.92) 70%);
}

.entry--album {
	background: linear-gradient(150deg, rgba(58, 27, 70, 0.92) 0%, rgba(15, 17, 40, 0.92) 70%);
}

.entry--hover {
	transform: scale(0.98);
	opacity: 0.92;
}

.entry__icon {
	font-size: 46rpx;
	line-height: 1;
}

.entry__title {
	margin-top: 16rpx;
	font-size: 32rpx;
	font-weight: 800;
	color: #ffffff;
}

.entry__desc {
	margin-top: 8rpx;
	font-size: 20rpx;
	line-height: 1.55;
	color: #9aa0bb;
}

.entry__arrow {
	margin-top: 18rpx;
	font-size: 23rpx;
	color: #c9b8ff;
}

.quick-actions {
	margin-top: 20rpx;
	display: flex;
	gap: 14rpx;
}

.quick {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 8rpx;
	padding: 20rpx 6rpx;
	border-radius: 22rpx;
	background: rgba(15, 17, 40, 0.66);
	border: 1rpx solid rgba(255, 255, 255, 0.08);
	font-size: 22rpx;
	color: #c9cdee;
}

.quick__icon {
	font-size: 32rpx;
}

.home-foot {
	margin-top: 44rpx;
	padding-bottom: 20rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 8rpx;
	text-align: center;
}

.home-foot__brand {
	font-size: 30rpx;
	font-weight: 900;
	letter-spacing: 4rpx;
	background: linear-gradient(100deg, #9b7cff, #ff5c8a, #ffc857);
	-webkit-background-clip: text;
	background-clip: text;
	color: transparent;
}

.home-foot__line {
	font-size: 19rpx;
	color: #575c80;
	line-height: 1.6;
}
</style>