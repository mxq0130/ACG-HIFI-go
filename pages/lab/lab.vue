<template>
	<view class="page lab">
		<!-- 页首 -->
		<view class="lab__hero">
			<view class="lab__hero-top">
				<text class="mono lab__kicker">ACOUSTIC LAB · 声学实验室</text>
				<view class="lab__back" hover-class="btn-hover" @tap="goBack">返回</view>
			</view>
			<text class="serif lab__title">把每一副耳机的频响，摊开来读。</text>
			<text class="lab__sub">基于全库 {{ gears.length || '—' }} 件装备的 31 点实测频响曲线：多机叠加对比、10 段 PEQ 模拟、同频相似推荐，以及 6 题本命耳机测试。</text>
			<view class="lab__stats">
				<view class="lab__stat"><text class="lab__stat-n">{{ gears.length || '—' }}</text><text class="mono lab__stat-l">GEARS</text></view>
				<view class="lab__stat"><text class="lab__stat-n">31</text><text class="mono lab__stat-l">频点</text></view>
				<view class="lab__stat"><text class="lab__stat-n">10</text><text class="mono lab__stat-l">段 PEQ</text></view>
				<view class="lab__stat"><text class="lab__stat-n">6</text><text class="mono lab__stat-l">题画像</text></view>
			</view>
		</view>

		<!-- 加载 / 错误 -->
		<view v-if="loading" class="lab__loading card">
			<text class="mono lab__loading-t">LOADING FR DATA…</text>
			<text class="text-sub lab__loading-s">正在读取 {{ '31 点频响档案' }}</text>
		</view>
		<view v-else-if="loadError || !base" class="lab__loading card">
			<text class="serif lab__loading-t">{{ loadError || '暂时没有可用的频响数据' }}</text>
			<view class="btn btn--primary lab__loading-btn" hover-class="btn-hover" @tap="loadGears">重新加载</view>
		</view>

		<template v-else>
			<!-- 基准装备 -->
			<view class="lab__base card">
				<view class="lab__base-main" hover-class="btn-hover" @tap="openPicker('base')">
					<image v-if="base.cover" class="lab__base-cover" :src="base.cover" mode="aspectFill" />
					<view v-else class="lab__base-cover lab__base-cover--ph"><text class="mono">FR</text></view>
					<view class="lab__base-info">
						<text class="mono lab__base-k">当前基准 · BASE GEAR</text>
						<text class="lab__base-name ellipsis">{{ base.name }}</text>
						<text class="lab__base-meta ellipsis">{{ base.brand }} · {{ base.category }} · {{ priceText(base.price) }}</text>
					</view>
					<view class="lab__base-change"><text>更换</text><text class="lab__base-arrow">↗</text></view>
				</view>
			</view>

			<!-- 实验模块切换 -->
			<scroll-view scroll-x class="lab__tabs" :show-scrollbar="false">
				<view class="lab__tabs-inner">
					<view
						v-for="t in TABS"
						:key="t.key"
						class="lab__tab"
						:class="{ 'lab__tab--on': tab === t.key }"
						hover-class="btn-hover"
						@tap="tab = t.key"
					>
						<text class="mono lab__tab-no">{{ t.no }}</text>
						<text class="lab__tab-label">{{ t.label }}</text>
					</view>
				</view>
			</scroll-view>

			<!-- ============ 01 频响对比 ============ -->
			<view v-if="tab === 'compare'" class="lab__panel">
				<view class="lab__panel-head">
					<text class="serif lab__panel-title">多机频响叠加</text>
					<text class="lab__panel-desc">最多 3 副装备同图对比，横轴 20Hz–20kHz 对数刻度，纵轴 ±18dB。</text>
				</view>

				<view class="lab__legend">
					<view v-for="(s, i) in compareStats" :key="s.gear._id" class="lab__legend-item" :class="{ 'lab__legend-item--base': i === 0 }">
						<view class="lab__legend-dot" :style="{ backgroundColor: SLOT_COLORS[i] }"></view>
						<text class="mono lab__legend-key">{{ SLOT_LETTERS[i] }}</text>
						<text class="lab__legend-name ellipsis">{{ s.gear.name }}</text>
						<view v-if="i > 0" class="lab__legend-x" hover-class="btn-hover" @tap.stop="removeCompare(s.gear._id)"><text>×</text></view>
					</view>
				</view>

				<view class="lab__mode">
					<text class="chip" :class="{ 'chip--active': compareMode === 'raw' }" hover-class="btn-hover" @tap="compareMode = 'raw'">实测曲线</text>
					<text class="chip" :class="{ 'chip--active': compareMode === 'diff' }" hover-class="btn-hover" @tap="compareMode = 'diff'">相对 A 差值</text>
					<text class="mono lab__mode-hint">{{ compareMode === 'diff' ? 'B / C 减去 A 后的频响差（dB）' : '原始 31 点频响曲线' }}</text>
				</view>

				<view class="lab__chart card">
					<freq-compare :curves="compareCurves" :height-rpx="430" :min-db="-18" :max-db="18" />
				</view>

				<view v-if="compareIds.length < 2" class="lab__add" hover-class="btn-hover" @tap="openPicker('add')">
					<text class="lab__add-plus">＋</text>
					<text>添加对比装备（还可添加 {{ 2 - compareIds.length }} 副）</text>
				</view>

				<!-- 对比数据 -->
				<view class="lab__cmp-table card">
					<view class="lab__cmp-row lab__cmp-row--head">
						<text class="mono lab__cmp-cell lab__cmp-cell--name">装备</text>
						<text class="mono lab__cmp-cell">价位</text>
						<text class="mono lab__cmp-cell">综合分</text>
						<text class="mono lab__cmp-cell">相对 A 相似度</text>
					</view>
					<view v-for="(s, i) in compareStats" :key="s.gear._id" class="lab__cmp-row" hover-class="btn-hover" @tap="goDetail(s.gear)">
						<view class="lab__cmp-cell lab__cmp-cell--name">
							<view class="lab__legend-dot" :style="{ backgroundColor: SLOT_COLORS[i] }"></view>
							<text class="ellipsis lab__cmp-name">{{ s.gear.name }}</text>
						</view>
						<text class="mono lab__cmp-cell">{{ priceShort(s.gear.price) }}</text>
						<text class="mono lab__cmp-cell">{{ s.gear.overall }}</text>
						<text class="mono lab__cmp-cell lab__cmp-sim">{{ i === 0 ? '—' : s.sim + '%' }}</text>
					</view>
				</view>

				<view class="lab__energy">
					<view v-for="(s, i) in compareStats" :key="s.gear._id" class="lab__energy-card card">
						<view class="lab__energy-head">
							<view class="lab__legend-dot" :style="{ backgroundColor: SLOT_COLORS[i] }"></view>
							<text class="lab__energy-name ellipsis">{{ SLOT_LETTERS[i] }} · {{ s.gear.brand }}</text>
						</view>
						<view class="lab__energy-bars">
							<view class="lab__energy-bar"><text class="mono">低频 {{ signed(s.energy.low) }}</text><view class="lab__bar"><view class="lab__bar-fill" :style="{ width: barWidth(s.energy.low, 12) }"></view></view></view>
							<view class="lab__energy-bar"><text class="mono">中频 {{ signed(s.energy.mid) }}</text><view class="lab__bar"><view class="lab__bar-fill" :style="{ width: barWidth(s.energy.mid, 12) }"></view></view></view>
							<view class="lab__energy-bar"><text class="mono">高频 {{ signed(s.energy.high) }}</text><view class="lab__bar"><view class="lab__bar-fill" :style="{ width: barWidth(s.energy.high, 12) }"></view></view></view>
						</view>
					</view>
				</view>
				<text class="lab__footnote">三段能量为该频段相对 1kHz 的平均增益（dB），仅用于快速判断冷暖 / 亮度取向。</text>
			</view>

			<!-- ============ 02 PEQ 模拟 ============ -->
			<view v-if="tab === 'peq'" class="lab__panel">
				<view class="lab__panel-head">
					<text class="serif lab__panel-title">10 段参数均衡器模拟</text>
					<text class="lab__panel-desc">在 {{ base.name }} 的实测频响上叠加 10 个钟形滤波：灰色虚线为原声，墨线为模拟结果。</text>
				</view>

				<view class="lab__chart card">
					<freq-compare :curves="peqCurves" :height-rpx="430" :min-db="-20" :max-db="20" />
					<view class="lab__peq-legend">
						<view class="lab__peq-leg"><view class="lab__peq-dash"></view><text>原声频响</text></view>
						<view class="lab__peq-leg"><view class="lab__peq-solid"></view><text>PEQ 模拟结果</text></view>
						<view class="lab__peq-leg"><view class="lab__peq-dash lab__peq-dash--target"></view><text>参考目标曲线</text></view>
					</view>
				</view>

				<view class="lab__target">
					<view class="lab__target-head">
						<text class="mono lab__target-k">TARGET · 参考目标</text>
						<text class="mono lab__target-fit">贴合度 {{ peqFit.after }}%</text>
					</view>
					<view class="lab__target-chips">
						<text
							v-for="t in TARGET_CURVES"
							:key="t.key"
							class="chip"
							:class="{ 'chip--active': targetKey === t.key }"
							hover-class="btn-hover"
							@tap="targetKey = t.key"
						>{{ t.label }}</text>
						<text class="chip chip--auto" hover-class="btn-hover" @tap="applyAutoPeq">按目标自动拟合 10 段 PEQ</text>
					</view>
					<text class="lab__target-desc">{{ targetCurve.desc }}<text v-if="peqFit.after > peqFit.before">（当前拟合使目标贴合度由 {{ peqFit.before }}% 提升至 {{ peqFit.after }}%）</text></text>
				</view>

				<scroll-view scroll-x class="lab__presets" :show-scrollbar="false">
					<view class="lab__presets-inner">
						<view
							v-for="p in PEQ_PRESETS"
							:key="p.key"
							class="chip"
							:class="{ 'chip--active': presetKey === p.key }"
							hover-class="btn-hover"
							@tap="applyPreset(p)"
						>{{ p.label }}</view>
					</view>
				</scroll-view>

				<view class="lab__delta">
					<text class="mono lab__delta-t">模拟后三段能量变化</text>
					<view class="lab__delta-vals">
						<text class="lab__delta-chip">低频 {{ signed(peqDelta.low) }}</text>
						<text class="lab__delta-chip">中频 {{ signed(peqDelta.mid) }}</text>
						<text class="lab__delta-chip">高频 {{ signed(peqDelta.high) }}</text>
					</view>
				</view>

				<view class="lab__sliders card">
					<view v-for="(b, i) in PEQ_BANDS" :key="b.key || b.freq" class="lab__slider-row">
						<text class="mono lab__slider-label">{{ b.label }}</text>
						<slider
							class="lab__slider"
							:value="gains[i]"
							:min="-12"
							:max="12"
							:step="0.5"
							activeColor="#141413"
							backgroundColor="#dedcd1"
							block-size="12"
							block-color="#141413"
							@changing="onGain(i, $event)"
							@change="onGain(i, $event)"
						/>
						<text class="mono lab__slider-val" :class="{ 'lab__slider-val--nz': gains[i] !== 0 }">{{ signed(gains[i], 1, true) }}</text>
					</view>
				</view>

				<view class="lab__peq-actions">
					<view class="btn btn--ghost lab__peq-btn" hover-class="btn-hover" @tap="resetPeq">恢复平直</view>
					<view class="btn btn--ghost lab__peq-btn" hover-class="btn-hover" @tap="resetPreset('acg')">试试女毒 ACG</view>
				</view>
				<text class="lab__footnote">数值为 31 个对数频点上的高斯钟形近似，用于听感趋势演示，不等同于专业 DSP 的 biquad 系数。</text>
			</view>

			<!-- ============ 03 同频推荐 ============ -->
			<view v-if="tab === 'similar'" class="lab__panel">
				<view class="lab__panel-head">
					<text class="serif lab__panel-title">同频推荐 · 曲线最像谁</text>
					<text class="lab__panel-desc">在其余 {{ gears.length - 1 }} 件装备中，计算加权 RMSE 相似度，找出与「{{ base.name }}」听感轮廓最接近的 5 副。</text>
				</view>

				<view v-if="!similarList.length" class="lab__loading card">
					<text class="text-sub">暂无相似数据</text>
				</view>

				<view v-for="(row, i) in similarList" :key="row.item._id" class="lab__sim card" hover-class="btn-hover" @tap="goDetail(row.item)">
					<text class="mono lab__sim-rank">{{ String(i + 1).padStart(2, '0') }}</text>
					<image v-if="row.item.cover" class="lab__sim-cover" :src="row.item.cover" mode="aspectFill" />
					<view v-else class="lab__sim-cover lab__sim-cover--ph"><text class="mono">GO</text></view>
					<view class="lab__sim-main">
						<text class="lab__sim-name ellipsis">{{ row.item.name }}</text>
						<text class="lab__sim-meta ellipsis">{{ row.item.brand }} · {{ row.item.category }} · {{ priceText(row.item.price) }}</text>
						<view class="lab__sim-bar">
							<view class="lab__sim-bar-fill" :style="{ width: row.sim + '%' }"></view>
						</view>
					</view>
					<view class="lab__sim-score">
						<text class="serif lab__sim-num">{{ row.sim }}</text>
						<text class="mono lab__sim-pct">% 相似</text>
					</view>
				</view>

				<view class="lab__peq-actions">
					<view class="btn btn--ghost lab__peq-btn" hover-class="btn-hover" @tap="openPicker('base')">换一副基准装备</view>
				</view>
			</view>

			<!-- ============ 04 本命耳机测试 ============ -->
			<view v-if="tab === 'persona'" class="lab__panel">
				<!-- 答题 -->
				<template v-if="!quizDone">
					<view class="lab__quiz-top">
						<text class="mono lab__quiz-progress">{{ String(quizStep + 1).padStart(2, '0') }} / {{ String(PERSONA_QUESTIONS.length).padStart(2, '0') }}</text>
						<view class="lab__quiz-progress-bar"><view class="lab__quiz-progress-fill" :style="{ width: (quizStep / PERSONA_QUESTIONS.length * 100) + '%' }"></view></view>
					</view>
					<view class="lab__quiz card">
						<text class="mono lab__quiz-hint">{{ currentQ.hint }}</text>
						<text class="serif lab__quiz-q">{{ currentQ.title }}</text>
						<view
							v-for="(opt, oi) in currentQ.options"
							:key="oi"
							class="lab__quiz-opt"
							:class="{ 'lab__quiz-opt--on': answers[quizStep] === oi }"
							hover-class="btn-hover"
							@tap="chooseOption(oi)"
						>
							<text class="mono lab__quiz-opt-no">{{ String.fromCharCode(65 + oi) }}</text>
							<text class="lab__quiz-opt-text">{{ opt.label }}</text>
							<text class="lab__quiz-opt-arrow">→</text>
						</view>
					</view>
					<view class="lab__quiz-nav">
						<view v-if="quizStep > 0" class="lab__quiz-prev" hover-class="btn-hover" @tap="prevQuestion">← 上一题</view>
						<view v-else></view>
						<view class="lab__quiz-restart" hover-class="btn-hover" @tap="restartQuiz">重新开始</view>
					</view>
				</template>

				<!-- 结果 -->
				<template v-else>
					<view class="lab__result card">
						<text class="mono lab__result-k">YOUR SOUND PERSONA · 声音人格</text>
						<text class="serif lab__result-title">{{ persona.title }}</text>
						<text class="serif lab__result-tag">「{{ persona.tagline }}」</text>
						<text class="lab__result-desc">{{ persona.desc }}</text>
						<view class="lab__weights">
							<view v-for="w in weightBars" :key="w.key" class="lab__weight-row">
								<text class="mono lab__weight-label">{{ w.label }}</text>
								<view class="lab__weight-track"><view class="lab__weight-fill" :style="{ width: w.pct + '%' }"></view></view>
								<text class="mono lab__weight-val">{{ w.v.toFixed(1) }}</text>
							</view>
						</view>
					</view>

					<view class="section-head">
						<text class="section-head__title">本命装备 Top 3</text>
						<text class="section-head__more">预算 {{ budgetText }}</text>
					</view>

					<view v-for="(m, i) in matches" :key="m.item._id" class="lab__match card" hover-class="btn-hover" @tap="goDetail(m.item)">
						<text class="mono lab__sim-rank">{{ String(i + 1).padStart(2, '0') }}</text>
						<image v-if="m.item.cover" class="lab__sim-cover" :src="m.item.cover" mode="aspectFill" />
						<view class="lab__sim-main">
							<text class="lab__sim-name ellipsis">{{ m.item.name }}</text>
							<text class="lab__sim-meta ellipsis">{{ m.item.brand }} · {{ m.item.category }} · {{ priceText(m.item.price) }}</text>
							<view class="lab__sim-bar"><view class="lab__sim-bar-fill" :style="{ width: m.score + '%' }"></view></view>
						</view>
						<view class="lab__sim-score">
							<text class="serif lab__sim-num">{{ m.score }}</text>
							<text class="mono lab__sim-pct">% 匹配</text>
						</view>
					</view>

					<view class="lab__peq-actions">
						<view class="btn btn--primary lab__peq-btn" hover-class="btn-hover" @tap="copyResult">复制测试结果</view>
						<view class="btn btn--ghost lab__peq-btn" hover-class="btn-hover" @tap="restartQuiz">重新测试</view>
					</view>
					<text class="lab__footnote">匹配分由五维听感权重（低频 / 中频 / 高频 / 声场 / 佩戴）与预算修正计算，仅供娱乐与选购参考。</text>
				</template>
			</view>
		</template>

		<!-- 装备选择底部弹层 -->
		<view v-if="picker.open" class="lab__sheet-mask" @tap="closePicker">
			<view class="lab__sheet" @tap.stop>
				<view class="lab__sheet-head">
					<view>
						<text class="mono lab__sheet-k">{{ picker.mode === 'base' ? 'SELECT BASE GEAR' : 'ADD COMPARE GEAR' }}</text>
						<text class="serif lab__sheet-title">{{ picker.mode === 'base' ? '选择基准装备' : '添加对比装备' }}</text>
					</view>
					<view class="lab__sheet-close" hover-class="btn-hover" @tap="closePicker"><text>×</text></view>
				</view>
				<view class="lab__sheet-search">
					<input
						v-model="picker.keyword"
						class="lab__sheet-input"
						placeholder="搜索装备名 / 品牌"
						placeholder-class="lab__sheet-ph"
						confirm-type="search"
					/>
				</view>
				<scroll-view scroll-x class="lab__sheet-cats" :show-scrollbar="false">
					<view class="lab__sheet-cats-inner">
						<view
							v-for="c in PICKER_CATS"
							:key="c"
							class="chip chip--sm"
							:class="{ 'chip--active': picker.category === c }"
							@tap="picker.category = c"
						>{{ c }}</view>
					</view>
				</scroll-view>
				<scroll-view scroll-y class="lab__sheet-list">
					<view
						v-for="g in pickerList"
						:key="g._id"
						class="lab__pick"
						:class="{ 'lab__pick--disabled': picker.mode === 'add' && (g._id === base._id || compareIds.indexOf(g._id) > -1) }"
						hover-class="btn-hover"
						@tap="chooseGear(g)"
					>
						<image v-if="g.cover" class="lab__pick-cover" :src="g.cover" mode="aspectFill" lazy-load />
						<view v-else class="lab__pick-cover lab__pick-cover--ph"><text class="mono">GO</text></view>
						<view class="lab__pick-main">
							<text class="lab__pick-name ellipsis">{{ g.name }}</text>
							<text class="lab__pick-meta ellipsis">{{ g.brand }} · {{ g.category }} · {{ priceText(g.price) }}</text>
						</view>
						<text v-if="g._id === base._id" class="mono lab__pick-tag">基准</text>
						<text v-else-if="compareIds.indexOf(g._id) > -1" class="mono lab__pick-tag">对比中</text>
						<text v-else class="lab__pick-plus">＋</text>
					</view>
					<view v-if="!pickerList.length" class="lab__pick-empty">没有找到匹配的装备，换个关键词试试</view>
					<view class="lab__sheet-pad"></view>
				</scroll-view>
			</view>
		</view>

		<mini-player page="lab" />
	</view>
</template>

<script setup>
/**
 * 声学实验室（v2.0）
 * 四大实验模块：多机频响对比 / 10 段 PEQ 模拟 / 同频推荐 / 本命耳机测试。
 * 算法位于 common/acoustic.js（纯函数，附带 node:test 单测）。
 */
import { ref, reactive, computed } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { fetchAcousticGears } from '@/common/api.js'
import { setActivePage } from '@/common/player.js'
import { GEAR_CATEGORIES } from '@/common/constants.js'
import {
	PEQ_BANDS, PEQ_PRESETS, PERSONA_QUESTIONS, TARGET_CURVES,
	applyPeq, frSimilarity, topSimilar, computeProfile, pickPersona, matchGears, bandEnergy, sanitizeGains,
	diffFr, getTargetCurve, suggestPeq
} from '@/common/acoustic.js'

const TABS = [
	{ key: 'compare', no: '01', label: '频响对比' },
	{ key: 'peq', no: '02', label: 'PEQ 模拟' },
	{ key: 'similar', no: '03', label: '同频推荐' },
	{ key: 'persona', no: '04', label: '本命测试' }
]
const SLOT_COLORS = ['#141413', '#4f6475', '#a8593a']
const SLOT_LETTERS = ['A', 'B', 'C']
const PICKER_CATS = ['全部'].concat(GEAR_CATEGORIES)

const gears = ref([])
const loading = ref(true)
const loadError = ref('')
const baseId = ref('')
const compareIds = ref([])
const tab = ref('compare')

const base = computed(() => gears.value.find((g) => g._id === baseId.value) || null)

const pendingId = ref('')

async function loadGears() {
	loading.value = true
	loadError.value = ''
	try {
		const list = await fetchAcousticGears()
		gears.value = Array.isArray(list) ? list : []
		if (gears.value.length) {
			const preferred = gears.value.find((g) => g._id === pendingId.value)
				|| gears.value.find((g) => /水月雨/.test(g.brand || ''))
				|| gears.value[0]
			if (!gears.value.some((g) => g._id === baseId.value)) baseId.value = preferred._id
		}
	} catch (e) {
		loadError.value = '频响档案加载失败，请检查网络后重试'
	} finally {
		loading.value = false
	}
}

onLoad((options) => {
	if (options && options.id) pendingId.value = String(options.id)
	loadGears()
})
onShow(() => { setActivePage('lab') })

function goBack() {
	const pages = getCurrentPages()
	if (pages && pages.length > 1) uni.navigateBack()
	else uni.switchTab({ url: '/pages/index/index' })
}

function goDetail(g) {
	if (!g || !g._id) return
	uni.navigateTo({ url: `/pages/detail/detail?type=gear&id=${g._id}` })
}

function priceText(p) {
	const n = Number(p) || 0
	return n > 0 ? '¥' + Math.round(n).toLocaleString('en-US') : '价格待定'
}
function priceShort(p) {
	const n = Number(p) || 0
	if (n <= 0) return '—'
	return n >= 1000 ? '¥' + (n / 1000).toFixed(1) + 'k' : '¥' + Math.round(n)
}
function signed(v, digits = 1, withUnit = false) {
	const n = Number(v) || 0
	const s = (n > 0 ? '+' : '') + n.toFixed(digits)
	return withUnit ? s + ' dB' : s + ' dB'
}
function barWidth(db, max) {
	const v = Math.max(0, Math.min(max, Math.abs(db)))
	return Math.round((v / max) * 100) + '%'
}

/* ---------------- 基准 / 选择器 ---------------- */
const picker = reactive({ open: false, mode: 'base', keyword: '', category: '全部' })
const pickerList = computed(() => {
	const kw = String(picker.keyword || '').trim().toLowerCase()
	return gears.value.filter((g) => {
		if (picker.category !== '全部' && g.category !== picker.category) return false
		if (!kw) return true
		return (String(g.name || '') + ' ' + String(g.brand || '')).toLowerCase().indexOf(kw) > -1
	})
})
function openPicker(mode) {
	picker.mode = mode
	picker.keyword = ''
	picker.category = '全部'
	picker.open = true
}
function closePicker() { picker.open = false }
function chooseGear(g) {
	if (picker.mode === 'base') {
		baseId.value = g._id
		compareIds.value = compareIds.value.filter((id) => id !== g._id).slice(0, 2)
		picker.open = false
		return
	}
	if (g._id === baseId.value || compareIds.value.indexOf(g._id) > -1) return
	if (compareIds.value.length >= 2) {
		uni.showToast({ title: '最多同时对比 3 副装备', icon: 'none' })
		return
	}
	compareIds.value = compareIds.value.concat(g._id)
	picker.open = false
}
function removeCompare(id) {
	compareIds.value = compareIds.value.filter((x) => x !== id)
}

/* ---------------- 01 频响对比 ---------------- */
const compareStats = computed(() => {
	const b = base.value
	if (!b) return []
	const slots = [b].concat(compareIds.value.map((id) => gears.value.find((g) => g._id === id)).filter(Boolean))
	return slots.map((gear, i) => ({
		gear,
		sim: i === 0 ? 100 : frSimilarity(b.fr, gear.fr),
		energy: bandEnergy(gear.fr)
	}))
})
const compareMode = ref('raw')
const compareCurves = computed(() => {
	const stats = compareStats.value
	if (!stats.length) return []
	const baseFr = stats[0].gear.fr
	if (compareMode.value === 'diff') {
		return stats.map((s, i) => ({
			label: i === 0 ? 'A' : SLOT_LETTERS[i] + '-A',
			fr: i === 0 ? new Array(baseFr.length).fill(0) : diffFr(s.gear.fr, baseFr),
			color: SLOT_COLORS[i],
			dashed: i > 0
		}))
	}
	return stats.map((s, i) => ({
		label: SLOT_LETTERS[i],
		fr: s.gear.fr,
		color: SLOT_COLORS[i],
		dashed: i > 0
	}))
})

/* ---------------- 02 PEQ 模拟 ---------------- */
const gains = ref(new Array(PEQ_BANDS.length).fill(0))
const presetKey = ref('flat')
const targetKey = ref('acg')
const targetCurve = computed(() => getTargetCurve(targetKey.value))
const peqSimulated = computed(() => (base.value ? applyPeq(base.value.fr, gains.value) : []))
const peqCurves = computed(() => {
	if (!base.value) return []
	return [
		{ label: '原声', fr: base.value.fr, color: '#87867f', dashed: true },
		{ label: 'PEQ', fr: peqSimulated.value, color: '#141413', dashed: false },
		{ label: '目标', fr: targetCurve.value.fr, color: '#4f6475', dashed: true }
	]
})
const peqFit = computed(() => {
	if (!base.value) return { before: 0, after: 0 }
	const target = targetCurve.value.fr
	return {
		before: frSimilarity(base.value.fr, target),
		after: frSimilarity(peqSimulated.value, target)
	}
})
const peqDelta = computed(() => {
	if (!base.value) return { low: 0, mid: 0, high: 0 }
	const a = bandEnergy(base.value.fr)
	const b = bandEnergy(peqSimulated.value)
	const r = (x) => Math.round(x * 10) / 10
	return { low: r(b.low - a.low), mid: r(b.mid - a.mid), high: r(b.high - a.high) }
})
function applyAutoPeq() {
	if (!base.value) return
	gains.value = suggestPeq(base.value.fr, targetCurve.value.fr)
	presetKey.value = ''
	uni.showToast({ title: `已按「${targetCurve.value.label}」拟合 10 段 PEQ`, icon: 'none', duration: 1800 })
}
function applyPreset(p) {
	presetKey.value = p.key
	gains.value = sanitizeGains(p.gains)
}
function resetPeq() { applyPreset(PEQ_PRESETS[0]) }
function resetPreset(key) {
	const p = PEQ_PRESETS.find((x) => x.key === key)
	if (p) applyPreset(p)
}
function onGain(i, e) {
	const val = Number(e && e.detail && e.detail.value)
	if (!isFinite(val)) return
	const next = gains.value.slice()
	next[i] = val
	gains.value = sanitizeGains(next)
	presetKey.value = ''
}

/* ---------------- 03 同频推荐 ---------------- */
const similarList = computed(() => {
	if (!base.value) return []
	return topSimilar(base.value, gears.value, 5)
})

/* ---------------- 04 本命测试 ---------------- */
const answers = ref(new Array(PERSONA_QUESTIONS.length).fill(-1))
const quizStep = ref(0)
const quizDone = computed(() => quizStep.value >= PERSONA_QUESTIONS.length)
const currentQ = computed(() => PERSONA_QUESTIONS[quizStep.value] || PERSONA_QUESTIONS[0])
let advancing = false

function chooseOption(idx) {
	if (advancing) return
	advancing = true
	const next = answers.value.slice()
	next[quizStep.value] = idx
	answers.value = next
	setTimeout(() => {
		quizStep.value = Math.min(quizStep.value + 1, PERSONA_QUESTIONS.length)
		advancing = false
	}, 180)
}
function prevQuestion() {
	if (quizStep.value > 0) quizStep.value -= 1
}
function restartQuiz() {
	answers.value = new Array(PERSONA_QUESTIONS.length).fill(-1)
	quizStep.value = 0
}
const profile = computed(() => computeProfile(answers.value.map((a) => (a < 0 ? 0 : a))))
const persona = computed(() => pickPersona(profile.value.weights))
const matches = computed(() => matchGears(profile.value, gears.value, 3))
const weightBars = computed(() => {
	const w = profile.value.weights
	const max = Math.max(w.low, w.mid, w.high, w.soundstage, w.comfort, 1)
	const rows = [
		{ key: 'low', label: '低频', v: w.low },
		{ key: 'mid', label: '中频', v: w.mid },
		{ key: 'high', label: '高频', v: w.high },
		{ key: 'soundstage', label: '声场', v: w.soundstage },
		{ key: 'comfort', label: '佩戴', v: w.comfort }
	]
	return rows.map((r) => ({ ...r, pct: Math.max(8, Math.round((r.v / max) * 100)) }))
})
const budgetText = computed(() => {
	const b = profile.value.budget
	return b > 0 ? '¥' + b + ' 以内' : '不设上限'
})
function copyResult() {
	const lines = [
		`我的声音人格：${persona.value.title}`,
		`「${persona.value.tagline}」`,
		'本命装备 Top 3：' + matches.value.map((m, i) => `${i + 1}. ${m.item.name}（${m.score}%）`).join(' / '),
		'—— ACG·HIFI-go 声学实验室'
	]
	uni.setClipboardData({
		data: lines.join('\n'),
		success: () => { try { uni.showToast({ title: '结果已复制', icon: 'success' }) } catch (e) {} }
	})
}
</script>

<style scoped>
.lab { padding-bottom: 200rpx; }

/* 页首 */
.lab__hero { padding: 8rpx 0 28rpx; }
.lab__hero-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24rpx; }
.lab__kicker { font-size: 20rpx; color: #5e5d59; }
.lab__back { font-size: 24rpx; color: #30302e; padding: 8rpx 20rpx; border: 1rpx solid #c2c0b6; border-radius: 999rpx; background: #f5f4ed; }
.lab__title { display: block; font-size: 52rpx; line-height: 1.25; font-weight: 600; letter-spacing: -0.5rpx; color: #141413; }
.lab__sub { display: block; margin-top: 18rpx; font-size: 25rpx; line-height: 1.65; color: #5e5d59; }
.lab__stats { display: flex; margin-top: 28rpx; border-top: 1rpx solid #dedcd1; border-bottom: 1rpx solid #dedcd1; padding: 18rpx 0; }
.lab__stat { flex: 1; display: flex; flex-direction: column; gap: 4rpx; }
.lab__stat-n { font-size: 40rpx; font-weight: 600; line-height: 1.1; color: #141413; font-family: 'Source Serif 4', Georgia, serif; }
.lab__stat-l { font-size: 18rpx; color: #87867f; }

/* 加载态 */
.lab__loading { margin-top: 24rpx; padding: 48rpx 32rpx; display: flex; flex-direction: column; align-items: center; gap: 12rpx; }
.lab__loading-t { font-size: 22rpx; color: #30302e; }
.lab__loading-s { font-size: 24rpx; }
.lab__loading-btn { width: 100%; margin-top: 16rpx; }

/* 基准装备 */
.lab__base { padding: 18rpx; margin-bottom: 22rpx; }
.lab__base-main { display: flex; align-items: center; gap: 20rpx; }
.lab__base-cover { width: 108rpx; height: 108rpx; border-radius: 8rpx; flex-shrink: 0; background: #e8e6dc; }
.lab__base-cover--ph { display: flex; align-items: center; justify-content: center; color: #87867f; font-size: 22rpx; }
.lab__base-info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4rpx; }
.lab__base-k { font-size: 18rpx; color: #87867f; }
.lab__base-name { font-size: 30rpx; font-weight: 600; color: #141413; }
.lab__base-meta { font-size: 22rpx; color: #5e5d59; }
.lab__base-change { display: flex; align-items: center; gap: 4rpx; font-size: 22rpx; color: #30302e; padding: 10rpx 16rpx; border: 1rpx solid #c2c0b6; border-radius: 999rpx; flex-shrink: 0; }
.lab__base-arrow { font-size: 20rpx; color: #5e5d59; }

/* 模块切换 */
.lab__tabs { white-space: nowrap; margin: 0 -40rpx 28rpx; }
.lab__tabs-inner { display: inline-flex; padding: 0 40rpx; gap: 12rpx; }
.lab__tab { flex-shrink: 0; white-space: nowrap; display: inline-flex; align-items: center; gap: 10rpx; padding: 16rpx 26rpx; border-radius: 20rpx; background: #f5f4ed; border: 1rpx solid #e8e6dc; color: #5e5d59; }
.lab__tab--on { background: #141413; border-color: #141413; color: #faf9f5; }
.lab__tab-no { flex-shrink: 0; font-size: 18rpx; opacity: 0.65; }
.lab__tab-label { flex-shrink: 0; white-space: nowrap; font-size: 26rpx; font-weight: 500; }

/* 面板 */
.lab__panel { padding-top: 4rpx; }
.lab__panel-head { margin-bottom: 22rpx; }
.lab__panel-title { display: block; font-size: 38rpx; font-weight: 600; color: #141413; line-height: 1.3; }
.lab__panel-desc { display: block; margin-top: 8rpx; font-size: 24rpx; line-height: 1.6; color: #5e5d59; }

/* 图例 */
.lab__legend { display: flex; flex-wrap: wrap; gap: 10rpx 12rpx; margin-bottom: 16rpx; }
.lab__legend-item { display: flex; align-items: center; gap: 8rpx; max-width: 100%; padding: 8rpx 14rpx; border: 1rpx solid #dedcd1; border-radius: 999rpx; background: #faf9f5; }
.lab__legend-item--base { background: #f5f4ed; }
.lab__legend-dot { width: 14rpx; height: 14rpx; border-radius: 50%; flex-shrink: 0; }
.lab__legend-key { font-size: 18rpx; color: #87867f; }
.lab__legend-name { font-size: 22rpx; color: #30302e; max-width: 340rpx; }
.lab__legend-x { width: 32rpx; height: 32rpx; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: #e8e6dc; color: #5e5d59; font-size: 24rpx; line-height: 1; }

.lab__chart { padding: 20rpx; margin-bottom: 18rpx; }

.lab__add { display: flex; align-items: center; justify-content: center; gap: 10rpx; height: 84rpx; border: 1rpx dashed #c2c0b6; border-radius: 20rpx; color: #5e5d59; font-size: 24rpx; margin-bottom: 26rpx; background: #faf9f5; }
.lab__add-plus { font-size: 30rpx; color: #30302e; }

/* 对比表 */
.lab__cmp-table { overflow: hidden; margin-bottom: 24rpx; }
.lab__cmp-row { display: flex; align-items: center; padding: 18rpx 20rpx; border-top: 1rpx solid #e8e6dc; }
.lab__cmp-row--head { border-top: none; background: #e8e6dc; padding: 12rpx 20rpx; }
.lab__cmp-row--head .lab__cmp-cell { font-size: 18rpx; color: #5e5d59; }
.lab__cmp-cell { font-size: 22rpx; color: #30302e; flex-shrink: 0; }
.lab__cmp-cell--name { flex: 1; min-width: 0; display: flex; align-items: center; gap: 10rpx; padding-right: 10rpx; }
.lab__cmp-row--head .lab__cmp-cell--name { padding-left: 24rpx; }
.lab__cmp-cell:nth-child(2) { width: 110rpx; }
.lab__cmp-cell:nth-child(3) { width: 84rpx; }
.lab__cmp-cell:nth-child(4) { width: 160rpx; text-align: right; }
.lab__cmp-name { font-size: 23rpx; color: #141413; }
.lab__cmp-sim { font-weight: 600; color: #141413; }

/* 三段能量 */
.lab__energy { display: flex; gap: 14rpx; margin-bottom: 14rpx; }
.lab__energy-card { flex: 1; min-width: 0; padding: 16rpx; }
.lab__energy-head { display: flex; align-items: center; gap: 8rpx; margin-bottom: 12rpx; }
.lab__energy-name { font-size: 21rpx; color: #30302e; }
.lab__energy-bars { display: flex; flex-direction: column; gap: 10rpx; }
.lab__energy-bar { display: flex; flex-direction: column; gap: 4rpx; font-size: 17rpx; color: #5e5d59; }
.lab__bar { height: 6rpx; border-radius: 3rpx; background: #e8e6dc; overflow: hidden; }
.lab__bar-fill { height: 100%; background: #30302e; border-radius: 3rpx; }
.lab__footnote { display: block; margin-top: 14rpx; font-size: 21rpx; line-height: 1.6; color: #87867f; }

/* PEQ */
.lab__peq-legend { display: flex; gap: 28rpx; padding: 8rpx 4rpx 0; font-size: 21rpx; color: #5e5d59; }
.lab__peq-leg { display: flex; align-items: center; gap: 10rpx; }
.lab__peq-dash { width: 36rpx; height: 0; border-top: 3rpx dashed #87867f; }
.lab__peq-solid { width: 36rpx; height: 4rpx; background: #141413; border-radius: 2rpx; }
.lab__presets { white-space: nowrap; margin: 0 -40rpx 20rpx; }
.lab__presets-inner { display: inline-flex; padding: 0 40rpx; gap: 10rpx; }
.lab__delta { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10rpx; margin-bottom: 18rpx; padding: 16rpx 20rpx; background: #f5f4ed; border: 1rpx solid #e8e6dc; border-radius: 16rpx; }
.lab__delta-t { font-size: 18rpx; color: #5e5d59; }
.lab__delta-vals { display: flex; flex-wrap: wrap; gap: 8rpx; }
.lab__delta-chip { font-family: 'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace; font-size: 21rpx; color: #141413; padding: 4rpx 12rpx; background: #e8e6dc; border-radius: 8rpx; }
.lab__sliders { padding: 10rpx 20rpx; margin-bottom: 20rpx; }
.lab__slider-row { display: flex; align-items: center; gap: 10rpx; height: 76rpx; }
.lab__slider-label { width: 76rpx; font-size: 21rpx; color: #5e5d59; flex-shrink: 0; }
.lab__slider { flex: 1; margin: 0; }
.lab__slider-val { width: 104rpx; text-align: right; font-size: 21rpx; color: #87867f; flex-shrink: 0; }
.lab__slider-val--nz { color: #141413; font-weight: 600; }
.lab__peq-actions { display: flex; gap: 14rpx; margin-top: 8rpx; }
.lab__peq-btn { flex: 1; font-size: 25rpx; }

/* 相似 / 匹配列表 */
.lab__sim, .lab__match { display: flex; align-items: center; gap: 16rpx; padding: 16rpx; margin-bottom: 14rpx; }
.lab__sim-rank { font-size: 19rpx; color: #87867f; width: 34rpx; flex-shrink: 0; }
.lab__sim-cover { width: 96rpx; height: 96rpx; border-radius: 8rpx; background: #e8e6dc; flex-shrink: 0; }
.lab__sim-cover--ph { display: flex; align-items: center; justify-content: center; font-size: 20rpx; color: #87867f; }
.lab__sim-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4rpx; }
.lab__sim-name { font-size: 26rpx; font-weight: 600; color: #141413; }
.lab__sim-meta { font-size: 21rpx; color: #5e5d59; }
.lab__sim-bar { height: 6rpx; background: #e8e6dc; border-radius: 3rpx; margin-top: 6rpx; overflow: hidden; }
.lab__sim-bar-fill { height: 100%; background: #141413; border-radius: 3rpx; }
.lab__sim-score { display: flex; flex-direction: column; align-items: flex-end; flex-shrink: 0; width: 104rpx; }
.lab__sim-num { font-size: 40rpx; line-height: 1; color: #141413; font-weight: 600; }
.lab__sim-pct { font-size: 17rpx; color: #87867f; margin-top: 4rpx; }

/* 本命测试 */
.lab__quiz-top { display: flex; align-items: center; gap: 16rpx; margin-bottom: 16rpx; }
.lab__quiz-progress { font-size: 20rpx; color: #5e5d59; flex-shrink: 0; }
.lab__quiz-progress-bar { flex: 1; height: 4rpx; background: #e8e6dc; border-radius: 2rpx; overflow: hidden; }
.lab__quiz-progress-fill { height: 100%; background: #141413; border-radius: 2rpx; transition: width 0.25s ease; }
.lab__quiz { padding: 30rpx 26rpx; }
.lab__quiz-hint { font-size: 18rpx; color: #87867f; }
.lab__quiz-q { display: block; margin: 12rpx 0 26rpx; font-size: 40rpx; line-height: 1.35; font-weight: 600; color: #141413; }
.lab__quiz-opt { display: flex; align-items: center; gap: 14rpx; padding: 22rpx 20rpx; border: 1rpx solid #dedcd1; border-radius: 20rpx; margin-bottom: 14rpx; background: #faf9f5; }
.lab__quiz-opt:last-child { margin-bottom: 0; }
.lab__quiz-opt--on { background: #141413; border-color: #141413; }
.lab__quiz-opt--on .lab__quiz-opt-no, .lab__quiz-opt--on .lab__quiz-opt-text, .lab__quiz-opt--on .lab__quiz-opt-arrow { color: #faf9f5; }
.lab__quiz-opt-no { font-size: 20rpx; color: #87867f; width: 28rpx; flex-shrink: 0; }
.lab__quiz-opt-text { flex: 1; font-size: 26rpx; line-height: 1.5; color: #141413; }
.lab__quiz-opt-arrow { font-size: 24rpx; color: #87867f; }
.lab__quiz-nav { display: flex; align-items: center; justify-content: space-between; margin-top: 20rpx; }
.lab__quiz-prev, .lab__quiz-restart { font-size: 23rpx; color: #5e5d59; padding: 10rpx 6rpx; }

.lab__result { padding: 30rpx 26rpx; }
.lab__result-k { font-size: 18rpx; color: #87867f; }
.lab__result-title { display: block; margin-top: 12rpx; font-size: 46rpx; line-height: 1.3; font-weight: 600; color: #141413; }
.lab__result-tag { display: block; margin-top: 10rpx; font-size: 28rpx; color: #30302e; }
.lab__result-desc { display: block; margin-top: 16rpx; font-size: 24rpx; line-height: 1.7; color: #5e5d59; }
.lab__weights { margin-top: 26rpx; padding-top: 22rpx; border-top: 1rpx solid #dedcd1; display: flex; flex-direction: column; gap: 14rpx; }
.lab__weight-row { display: flex; align-items: center; gap: 14rpx; }
.lab__weight-label { font-size: 19rpx; color: #5e5d59; width: 66rpx; flex-shrink: 0; }
.lab__weight-track { flex: 1; height: 8rpx; background: #e8e6dc; border-radius: 4rpx; overflow: hidden; }
.lab__weight-fill { height: 100%; background: #141413; border-radius: 4rpx; }
.lab__weight-val { font-size: 19rpx; color: #30302e; width: 54rpx; text-align: right; flex-shrink: 0; }

/* 底部选择器 */
.lab__sheet-mask { position: fixed; left: 0; top: 0; right: 0; bottom: 0; z-index: 9999; background: rgba(20, 20, 19, 0.42); display: flex; flex-direction: column; justify-content: flex-end; }
.lab__sheet { background: #faf9f5; border-radius: 32rpx 32rpx 0 0; border-top: 1rpx solid #dedcd1; padding: 28rpx 32rpx 0; height: 84vh; display: flex; flex-direction: column; box-sizing: border-box; }
.lab__sheet-head { display: flex; align-items: flex-start; justify-content: space-between; }
.lab__sheet-k { font-size: 18rpx; color: #87867f; }
.lab__sheet-title { display: block; margin-top: 6rpx; font-size: 38rpx; font-weight: 600; color: #141413; }
.lab__sheet-close { width: 60rpx; height: 60rpx; border-radius: 16rpx; background: #f5f4ed; border: 1rpx solid #e8e6dc; display: flex; align-items: center; justify-content: center; font-size: 36rpx; color: #30302e; line-height: 1; }
.lab__sheet-search { margin-top: 20rpx; }
.lab__sheet-input { height: 76rpx; padding: 0 24rpx; background: #f5f4ed; border: 1rpx solid #dedcd1; border-radius: 20rpx; font-size: 26rpx; color: #141413; }
.lab__sheet-ph { color: #87867f; }
.lab__sheet-cats { white-space: nowrap; margin: 18rpx -32rpx 10rpx; }
.lab__sheet-cats-inner { display: inline-flex; padding: 0 32rpx; gap: 10rpx; }
.lab__sheet-list { flex: 1; height: 0; }
.lab__pick { display: flex; align-items: center; gap: 16rpx; padding: 16rpx 4rpx; border-bottom: 1rpx solid #e8e6dc; }
.lab__pick--disabled { opacity: 0.4; }
.lab__pick-cover { width: 82rpx; height: 82rpx; border-radius: 8rpx; background: #e8e6dc; flex-shrink: 0; }
.lab__pick-cover--ph { display: flex; align-items: center; justify-content: center; font-size: 18rpx; color: #87867f; }
.lab__pick-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4rpx; }
.lab__pick-name { font-size: 25rpx; font-weight: 500; color: #141413; }
.lab__pick-meta { font-size: 21rpx; color: #5e5d59; }
.lab__pick-tag { font-size: 18rpx; color: #5e5d59; padding: 4rpx 12rpx; background: #e8e6dc; border-radius: 8rpx; flex-shrink: 0; }
.lab__pick-plus { font-size: 30rpx; color: #30302e; width: 40rpx; text-align: center; flex-shrink: 0; }
.lab__pick-empty { padding: 60rpx 0; text-align: center; color: #87867f; font-size: 24rpx; }
.lab__sheet-pad { height: calc(48rpx + env(safe-area-inset-bottom)); }

/* v3.0 对比模式 / PEQ 目标拟合 */
.lab__mode { display: flex; align-items: center; flex-wrap: wrap; gap: 10rpx 12rpx; margin: 18rpx 0 14rpx; }
.lab__mode-hint { margin-left: auto; font-size: 18rpx; color: #87867f; }
.lab__peq-dash--target { border-top-color: #4f6475; }
.lab__target { margin: 18rpx 0 4rpx; padding: 22rpx; border-radius: 20rpx; background: #f5f4ed; border: 1rpx solid #e8e6dc; }
.lab__target-head { display: flex; align-items: center; justify-content: space-between; gap: 12rpx; }
.lab__target-k { font-size: 18rpx; color: #87867f; letter-spacing: 0.5rpx; }
.lab__target-fit { font-size: 20rpx; color: #141413; font-weight: 600; }
.lab__target-chips { display: flex; flex-wrap: wrap; gap: 10rpx; margin-top: 14rpx; }
.lab__target-desc { display: block; margin-top: 14rpx; font-size: 20rpx; line-height: 1.65; color: #5e5d59; }
.chip--auto { background: #141413 !important; color: #faf9f5 !important; border-color: #141413 !important; font-weight: 600; }
</style>