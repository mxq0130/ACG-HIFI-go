<template>
	<view class="page report">
		<!-- 页首 -->
		<view class="report__hero">
			<view class="report__hero-top">
				<text class="mono report__kicker">LISTENING REPORT · 听歌报告</text>
				<view class="report__back" hover-class="btn-hover" @tap="goBack">返回</view>
			</view>
			<text class="serif report__title">你听过的，都留在这里。</text>
			<text class="report__sub">每一次点播都会记入本机收听档案：播放次数、累计时长、曲风分布、最常听的歌手与近 30 天的听歌节律。</text>
		</view>

		<!-- 空状态 -->
		<view v-if="!report.totalPlays" class="report__empty card">
			<text class="mono report__empty-k">NO LISTENING DATA YET</text>
			<text class="serif report__empty-title">还没有收听记录</text>
			<text class="report__empty-desc">去唱片墙点开任意一张唱片，听上几首再回来，这里会自动生成属于你的听歌档案。</text>
			<view class="btn btn--primary report__empty-btn" hover-class="btn-hover" @tap="goWall">去唱片墙听歌</view>
		</view>

		<template v-else>
			<!-- 总览 -->
			<view class="report__stats">
				<view class="report__stat card">
					<text class="report__stat-n">{{ report.totalPlays }}</text>
					<text class="mono report__stat-l">播放次数</text>
				</view>
				<view class="report__stat card">
					<text class="report__stat-n report__stat-n--sm">{{ formatListenTime(report.totalSeconds) }}</text>
					<text class="mono report__stat-l">累计时长</text>
				</view>
				<view class="report__stat card">
					<text class="report__stat-n">{{ report.uniqueTracks }}</text>
					<text class="mono report__stat-l">曲目数</text>
				</view>
				<view class="report__stat card">
					<text class="report__stat-n">{{ report.activeDays }}</text>
					<text class="mono report__stat-l">活跃天数</text>
				</view>
			</view>

			<view class="report__today">
				<text class="mono report__today-k">TODAY</text>
				<text class="report__today-v">今天已听 {{ report.todayPlays }} 首</text>
				<text v-if="report.topPeriod" class="report__today-v">最常收听 · {{ report.topPeriod.label }}</text>
			</view>

			<!-- 分类分布 -->
			<view class="section-head">
				<text class="section-head__title">曲风偏好</text>
				<text class="section-head__more">{{ report.categories.length }} 种分类</text>
			</view>
			<view class="report__donut-card card">
				<view class="report__donut" :style="donutStyle">
					<view class="report__donut-hole">
						<text class="report__donut-n">{{ report.totalPlays }}</text>
						<text class="mono report__donut-l">PLAYS</text>
					</view>
				</view>
				<view class="report__donut-legend">
					<view v-for="(c, i) in report.categories" :key="c.name" class="report__leg-row">
						<view class="report__leg-dot" :style="{ backgroundColor: DONUT_COLORS[i % DONUT_COLORS.length] }"></view>
						<text class="report__leg-name ellipsis">{{ c.name }}</text>
						<text class="mono report__leg-val">{{ c.count }} 首 · {{ c.pct }}%</text>
					</view>
				</view>
			</view>

			<!-- Top 歌手 -->
			<view v-if="report.artists.length" class="section-head">
				<text class="section-head__title">最常听的歌手</text>
				<text class="section-head__more">TOP {{ report.artists.length }}</text>
			</view>
			<view v-if="report.artists.length" class="report__artists card">
				<view v-for="(a, i) in report.artists" :key="a.name" class="report__artist">
					<text class="mono report__artist-rank">{{ String(i + 1).padStart(2, '0') }}</text>
					<view class="report__artist-main">
						<view class="report__artist-line">
							<text class="report__artist-name ellipsis">{{ a.name }}</text>
							<text class="mono report__artist-count">{{ a.count }} 首</text>
						</view>
						<view class="report__artist-track"><view class="report__artist-fill" :style="{ width: a.pct + '%' }"></view></view>
					</view>
				</view>
			</view>

			<!-- 近 30 天热力 -->
			<view class="section-head">
				<text class="section-head__title">近 30 天</text>
				<text class="section-head__more">最深色 = 当天听得最多</text>
			</view>
			<view class="report__heat-card card">
				<view class="report__heat-grid">
					<view
						v-for="d in report.heatmap"
						:key="d.date"
						class="report__heat-cell"
						:class="'report__heat-cell--l' + d.level"
						@tap="onHeatTap(d)"
					></view>
				</view>
				<view class="report__heat-foot">
					<text class="mono report__heat-date">{{ report.heatmap[0].label }}</text>
					<view class="report__heat-scale">
						<text class="mono">少</text>
						<view v-for="n in 5" :key="n" class="report__heat-dot" :class="'report__heat-cell--l' + (n - 1)"></view>
						<text class="mono">多</text>
					</view>
					<text class="mono report__heat-date">{{ report.heatmap[report.heatmap.length - 1].label }}</text>
				</view>
			</view>

			<!-- 时段分布 -->
			<view class="section-head">
				<text class="section-head__title">收听时段</text>
				<text class="section-head__more">按点播时间统计</text>
			</view>
			<view class="report__periods card">
				<view v-for="p in report.periods" :key="p.key" class="report__period">
					<text class="mono report__period-label">{{ p.label }}</text>
					<view class="report__period-track">
						<view class="report__period-fill" :class="{ 'report__period-fill--top': report.topPeriod && p.key === report.topPeriod.key }" :style="{ width: Math.max(p.pct, p.count ? 4 : 0) + '%' }"></view>
					</view>
					<text class="mono report__period-val">{{ p.count }} · {{ p.pct }}%</text>
				</view>
			</view>

			<!-- 最近在听 -->
			<view class="section-head">
				<text class="section-head__title">最近在听</text>
				<text class="section-head__more">{{ report.recent.length }} 条</text>
			</view>
			<view class="report__recent card">
				<view v-for="(r, i) in report.recent" :key="r.at + '-' + i" class="report__recent-row">
					<image v-if="r.cover" class="report__recent-cover" :src="r.cover" mode="aspectFill" lazy-load />
					<view v-else class="report__recent-cover report__recent-cover--ph"><text class="mono">GO</text></view>
					<view class="report__recent-main">
						<text class="report__recent-title ellipsis">{{ r.title }}</text>
						<text class="report__recent-meta ellipsis">{{ r.artist }} · {{ fmtWhen(r.at) }} · {{ listenSec(r.seconds) }}</text>
					</view>
					<view class="report__recent-play" hover-class="btn-hover" @tap="replay(r)"><text>再听</text></view>
				</view>
			</view>

			<view class="report__actions">
				<view class="btn btn--ghost report__action" hover-class="btn-hover" @tap="goWall">去唱片墙</view>
				<view class="btn btn--ghost report__action report__action--danger" hover-class="btn-hover" @tap="onClear">清空记录</view>
			</view>
			<text class="report__footnote">收听数据仅保存在当前设备的本地存储中，不会上传到任何服务器；卸载或清除缓存后会重置。</text>
		</template>

		<mini-player page="report" />
	</view>
</template>

<script setup>
/**
 * 听歌报告（v2.0）
 * 数据来自 common/player.js 的本地收听历史，统计逻辑位于 common/listen-report.js（纯函数，有单测）。
 */
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { playerState, setActivePage, clearHistory, playTrack, playQueueAt } from '@/common/player.js'
import { buildReport, formatListenTime } from '@/common/listen-report.js'

const DONUT_COLORS = ['#141413', '#5e5d59', '#87867f', '#8a7968', '#b0aea5', '#c2c0b6', '#dedcd1']

const nowTs = ref(Date.now())
const report = computed(() => buildReport(playerState.history, nowTs.value, 30))

onShow(() => {
	setActivePage('report')
	nowTs.value = Date.now()
})

function goBack() {
	const pages = getCurrentPages()
	if (pages && pages.length > 1) uni.navigateBack()
	else uni.switchTab({ url: '/pages/mine/mine' })
}

function goWall() {
	uni.switchTab({ url: '/pages/album/list' })
}

const donutStyle = computed(() => {
	const cats = report.value.categories
	const total = cats.reduce((a, c) => a + c.count, 0)
	if (!total) return { background: '#e8e6dc' }
	let acc = 0
	const stops = cats.map((c, i) => {
		const start = (acc / total) * 360
		acc += c.count
		const end = (acc / total) * 360
		return `${DONUT_COLORS[i % DONUT_COLORS.length]} ${start}deg ${end}deg`
	})
	return { background: `conic-gradient(${stops.join(', ')})` }
})

function fmtWhen(ts) {
	const d = new Date(Number(ts) || 0)
	const now = new Date()
	const pad = (n) => (n < 10 ? '0' + n : '' + n)
	const hm = `${pad(d.getHours())}:${pad(d.getMinutes())}`
	const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
	if (sameDay(d, now)) return '今天 ' + hm
	const y = new Date(now.getTime() - 24 * 3600 * 1000)
	if (sameDay(d, y)) return '昨天 ' + hm
	return `${d.getMonth() + 1}/${d.getDate()} ${hm}`
}

function listenSec(sec) {
	const s = Math.round(Number(sec) || 0)
	if (s < 60) return s + ' 秒'
	return Math.floor(s / 60) + ' 分 ' + (s % 60) + ' 秒'
}

function onHeatTap(d) {
	uni.showToast({ title: `${d.date} · 收听 ${d.count} 首`, icon: 'none', duration: 1400 })
}

function replay(r) {
	if (!r || !r.neteaseId) {
		uni.showToast({ title: '这条记录缺少音源信息', icon: 'none' })
		return
	}
	const track = {
		_id: r.trackId,
		title: r.title,
		artist: r.artist,
		album: r.album,
		category: r.category,
		cover: r.cover,
		neteaseId: r.neteaseId,
		duration: r.duration
	}
	// 若当前已有队列，把这首歌插到当前曲目后面（或定位到已在队列中的同一首），不覆盖整条队列
	if (playerState.playlist.length) {
		const list = playerState.playlist.slice()
		const existing = list.findIndex((t) => t._id === r.trackId)
		if (existing > -1) {
			playQueueAt(existing)
		} else {
			const idx = playerState.index + 1
			list.splice(idx, 0, track)
			playerState.playlist = list
			playQueueAt(idx)
		}
	} else {
		playTrack(track)
	}
}

function onClear() {
	uni.showModal({
		title: '清空收听记录',
		content: '将清空本机保存的全部播放历史与时长统计，确定继续吗？',
		confirmColor: '#141413',
		success: (res) => {
			if (!res.confirm) return
			clearHistory()
			nowTs.value = Date.now()
			uni.showToast({ title: '已清空', icon: 'none' })
		}
	})
}
</script>

<style scoped>
.report { padding-bottom: 220rpx; }

.report__hero { padding: 8rpx 0 24rpx; }
.report__hero-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 22rpx; }
.report__kicker { font-size: 20rpx; color: #5e5d59; }
.report__back { font-size: 24rpx; color: #30302e; padding: 8rpx 20rpx; border: 1rpx solid #c2c0b6; border-radius: 999rpx; background: #f5f4ed; }
.report__title { display: block; font-size: 52rpx; line-height: 1.25; font-weight: 600; letter-spacing: -0.5rpx; color: #141413; }
.report__sub { display: block; margin-top: 16rpx; font-size: 25rpx; line-height: 1.65; color: #5e5d59; }

.report__empty { margin-top: 24rpx; padding: 56rpx 34rpx; display: flex; flex-direction: column; align-items: center; text-align: center; }
.report__empty-k { font-size: 18rpx; color: #87867f; }
.report__empty-title { margin-top: 16rpx; font-size: 42rpx; font-weight: 600; color: #141413; }
.report__empty-desc { margin-top: 14rpx; font-size: 24rpx; line-height: 1.7; color: #5e5d59; }
.report__empty-btn { margin-top: 30rpx; width: 100%; }

.report__stats { display: grid; grid-template-columns: 1fr 1fr; gap: 14rpx; }
.report__stat { padding: 24rpx 22rpx; display: flex; flex-direction: column; gap: 8rpx; }
.report__stat-n { font-family: 'Source Serif 4', Georgia, serif; font-size: 50rpx; line-height: 1.1; font-weight: 600; color: #141413; }
.report__stat-n--sm { font-size: 32rpx; line-height: 1.7; }
.report__stat-l { font-size: 18rpx; color: #87867f; }

.report__today { display: flex; flex-wrap: wrap; align-items: center; gap: 10rpx 18rpx; margin-top: 16rpx; padding: 16rpx 22rpx; background: #f5f4ed; border: 1rpx solid #e8e6dc; border-radius: 16rpx; }
.report__today-k { font-size: 18rpx; color: #87867f; }
.report__today-v { font-size: 23rpx; color: #30302e; }

.report__donut-card { display: flex; align-items: center; gap: 26rpx; padding: 26rpx 22rpx; }
.report__donut { width: 190rpx; height: 190rpx; border-radius: 50%; flex-shrink: 0; display: flex; align-items: center; justify-content: center; }
.report__donut-hole { width: 116rpx; height: 116rpx; border-radius: 50%; background: #f5f4ed; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2rpx; }
.report__donut-n { font-family: 'Source Serif 4', Georgia, serif; font-size: 42rpx; line-height: 1; font-weight: 600; color: #141413; }
.report__donut-l { font-size: 15rpx; color: #87867f; }
.report__donut-legend { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 12rpx; }
.report__leg-row { display: flex; align-items: center; gap: 10rpx; }
.report__leg-dot { width: 12rpx; height: 12rpx; border-radius: 50%; flex-shrink: 0; }
.report__leg-name { flex: 1; min-width: 0; font-size: 23rpx; color: #30302e; }
.report__leg-val { font-size: 18rpx; color: #5e5d59; flex-shrink: 0; }

.report__artists { padding: 10rpx 22rpx; }
.report__artist { display: flex; align-items: center; gap: 14rpx; padding: 16rpx 0; border-bottom: 1rpx solid #e8e6dc; }
.report__artist:last-child { border-bottom: none; }
.report__artist-rank { font-size: 18rpx; color: #87867f; width: 32rpx; flex-shrink: 0; }
.report__artist-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8rpx; }
.report__artist-line { display: flex; align-items: center; justify-content: space-between; gap: 12rpx; }
.report__artist-name { font-size: 25rpx; color: #141413; }
.report__artist-count { font-size: 19rpx; color: #5e5d59; flex-shrink: 0; }
.report__artist-track { height: 6rpx; background: #e8e6dc; border-radius: 3rpx; overflow: hidden; }
.report__artist-fill { height: 100%; background: #141413; border-radius: 3rpx; }

.report__heat-card { padding: 24rpx 22rpx; }
.report__heat-grid { display: grid; grid-template-columns: repeat(15, 1fr); gap: 8rpx; }
.report__heat-cell { height: 28rpx; border-radius: 6rpx; }
.report__heat-cell--l0 { background: #ecebe4; }
.report__heat-cell--l1 { background: #c2c0b6; }
.report__heat-cell--l2 { background: #87867f; }
.report__heat-cell--l3 { background: #5e5d59; }
.report__heat-cell--l4 { background: #141413; }
.report__heat-foot { display: flex; align-items: center; justify-content: space-between; margin-top: 16rpx; }
.report__heat-date { font-size: 17rpx; color: #87867f; }
.report__heat-scale { display: flex; align-items: center; gap: 6rpx; font-size: 17rpx; color: #87867f; }
.report__heat-dot { width: 20rpx; height: 20rpx; border-radius: 4rpx; }

.report__periods { padding: 14rpx 22rpx; }
.report__period { display: flex; align-items: center; gap: 12rpx; padding: 12rpx 0; }
.report__period-label { width: 164rpx; font-size: 18rpx; color: #5e5d59; flex-shrink: 0; }
.report__period-track { flex: 1; height: 10rpx; background: #e8e6dc; border-radius: 5rpx; overflow: hidden; }
.report__period-fill { height: 100%; background: #87867f; border-radius: 5rpx; }
.report__period-fill--top { background: #141413; }
.report__period-val { width: 150rpx; text-align: right; font-size: 18rpx; color: #5e5d59; flex-shrink: 0; }

.report__recent { padding: 6rpx 20rpx; }
.report__recent-row { display: flex; align-items: center; gap: 14rpx; padding: 16rpx 0; border-bottom: 1rpx solid #e8e6dc; }
.report__recent-row:last-child { border-bottom: none; }
.report__recent-cover { width: 76rpx; height: 76rpx; border-radius: 8rpx; background: #e8e6dc; flex-shrink: 0; }
.report__recent-cover--ph { display: flex; align-items: center; justify-content: center; font-size: 18rpx; color: #87867f; }
.report__recent-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4rpx; }
.report__recent-title { font-size: 25rpx; color: #141413; font-weight: 500; }
.report__recent-meta { font-size: 20rpx; color: #5e5d59; }
.report__recent-play { padding: 10rpx 20rpx; border-radius: 999rpx; border: 1rpx solid #c2c0b6; font-size: 21rpx; color: #30302e; flex-shrink: 0; }

.report__actions { display: flex; gap: 14rpx; margin-top: 28rpx; }
.report__action { flex: 1; font-size: 25rpx; }
.report__action--danger { color: #b42318; border-color: rgba(180, 35, 24, 0.3); }
.report__footnote { display: block; margin-top: 18rpx; font-size: 20rpx; line-height: 1.6; color: #87867f; }
</style>