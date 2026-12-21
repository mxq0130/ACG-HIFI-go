<template>
	<view class="page publish-page">
		<view v-if="loading" class="loading-tip">加载中…</view>

		<template v-else>
			<!-- 类型切换（仅新增时显示） -->
			<view class="seg-wrap" v-if="!isEdit">
				<uni-segmented-control
					:current="typeIndex"
					:values="['发布装备', '发布唱片']"
					style-type="button"
					active-color="#7c5cff"
					in-active-color="#1d2140"
					@clickItem="onTypeChange"
				/>
			</view>

			<view class="tip-card">
				<text class="tip-card__icon">💡</text>
				<text class="tip-card__text">{{ tipText }}</text>
			</view>

			<!-- 封面 -->
			<view class="card panel">
				<view class="panel__title">封面图 <text class="panel__optional">（可选）</text></view>
				<view class="cover-row">
					<view class="cover-box" :class="'tone-' + coverTone" @tap="chooseCover">
						<image v-if="form.cover" class="cover-box__img" :src="form.cover" mode="aspectFill" />
						<view v-else class="cover-box__empty">
							<text class="cover-box__plus">＋</text>
							<text class="cover-box__text">{{ uploading ? '上传中…' : '上传封面' }}</text>
						</view>
					</view>
					<view class="cover-side">
						<view class="cover-side__text">不传封面也可以发布，系统会自动生成一个渐变占位封面；上传的图片会保存到 uniCloud 云存储。</view>
						<view class="cover-side__btns">
							<text class="link" @tap="chooseCover">{{ form.cover ? '更换封面' : '选择图片' }}</text>
							<text v-if="form.cover" class="link link--danger" @tap="removeCover">移除封面</text>
						</view>
					</view>
				</view>
			</view>

			<!-- ================= 装备表单 ================= -->
			<template v-if="type === 'gear'">
				<view class="card panel">
					<view class="panel__title">基础信息</view>

					<view class="field">
						<view class="field__label">装备名称 <text class="req">*</text></view>
						<input class="field__input" v-model="form.name" placeholder="如：水月雨 Aria 2" placeholder-class="input-ph" maxlength="40" />
						<text v-if="errors.name" class="field__error">{{ errors.name }}</text>
					</view>

					<view class="field">
						<view class="field__label">品牌 <text class="req">*</text></view>
						<input class="field__input" v-model="form.brand" placeholder="如：水月雨 / Sennheiser" placeholder-class="input-ph" maxlength="24" />
						<text v-if="errors.brand" class="field__error">{{ errors.brand }}</text>
					</view>

					<view class="field">
						<view class="field__label">分类 <text class="req">*</text></view>
						<picker :range="categories" :value="categoryIndex" @change="onCategoryChange">
							<view class="field__picker" :class="{ 'field__picker--empty': !form.category }">
								<text>{{ form.category || '请选择装备分类' }}</text>
								<text class="field__picker-arrow">▾</text>
							</view>
						</picker>
						<text v-if="errors.category" class="field__error">{{ errors.category }}</text>
					</view>

					<view class="field-row">
						<view class="field field--half">
							<view class="field__label">参考价格（元） <text class="req">*</text></view>
							<input class="field__input" v-model="form.price" type="digit" placeholder="如：499" placeholder-class="input-ph" />
							<text v-if="errors.price" class="field__error">{{ errors.price }}</text>
						</view>
						<view class="field field--half">
							<view class="field__label">阻抗（Ω）</view>
							<input class="field__input" v-model="form.impedance" type="digit" placeholder="如：32" placeholder-class="input-ph" />
							<text v-if="errors.impedance" class="field__error">{{ errors.impedance }}</text>
						</view>
					</view>

					<view class="field">
						<view class="field__label">灵敏度（dB）</view>
						<input class="field__input" v-model="form.sensitivity" type="digit" placeholder="如：105" placeholder-class="input-ph" />
						<text v-if="errors.sensitivity" class="field__error">{{ errors.sensitivity }}</text>
					</view>
				</view>

				<view class="card panel">
					<view class="panel__title">五维听感评分 <text class="panel__hint">综合 {{ overallText }} 分</text></view>
					<view class="slider-row" v-for="d in SCORE_DIMS" :key="d.key">
						<text class="slider-row__label">{{ d.label }}</text>
						<view class="slider-row__slider">
							<slider
								:value="form.scores[d.key]"
								:min="0"
								:max="10"
								:step="0.5"
								activeColor="#7c5cff"
								backgroundColor="#262a4a"
								block-size="18"
								show-value
								@change="onScoreChange(d.key, $event)"
							/>
						</view>
					</view>
				</view>
			</template>

			<!-- ================= 唱片表单 ================= -->
			<template v-else>
				<view class="card panel">
					<view class="panel__title">唱片信息</view>

					<view class="field">
						<view class="field__label">唱片 / 专辑名称 <text class="req">*</text></view>
						<input class="field__input" v-model="form.title" placeholder="如：孤独摇滚！OST" placeholder-class="input-ph" maxlength="60" />
						<text v-if="errors.title" class="field__error">{{ errors.title }}</text>
					</view>

					<view class="field">
						<view class="field__label">艺术家 / 社团 / 歌手 <text class="req">*</text></view>
						<input class="field__input" v-model="form.artist" placeholder="如：結束バンド / 澤野弘之" placeholder-class="input-ph" maxlength="40" />
						<text v-if="errors.artist" class="field__error">{{ errors.artist }}</text>
					</view>

					<view class="field">
						<view class="field__label">出处（番剧 / 游戏） <text class="req">*</text></view>
						<input class="field__input" v-model="form.source" placeholder="如：孤独摇滚！/ 原神" placeholder-class="input-ph" maxlength="40" />
						<text v-if="errors.source" class="field__error">{{ errors.source }}</text>
					</view>

					<view class="field">
						<view class="field__label">分类 <text class="req">*</text></view>
						<picker :range="categories" :value="categoryIndex" @change="onCategoryChange">
							<view class="field__picker" :class="{ 'field__picker--empty': !form.category }">
								<text>{{ form.category || '请选择唱片分类' }}</text>
								<text class="field__picker-arrow">▾</text>
							</view>
						</picker>
						<text v-if="errors.category" class="field__error">{{ errors.category }}</text>
					</view>

					<view class="field-row">
						<view class="field field--half">
							<view class="field__label">发行年份 <text class="req">*</text></view>
							<input class="field__input" v-model="form.year" type="number" placeholder="如：2022" placeholder-class="input-ph" maxlength="4" />
							<text v-if="errors.year" class="field__error">{{ errors.year }}</text>
						</view>
						<view class="field field--half">
							<view class="field__label">评分（0-10）</view>
							<view class="score-inline">
								<text class="score-inline__num">{{ Number(form.rating).toFixed(1) }}</text>
								<slider
									class="score-inline__slider"
									:value="form.rating"
									:min="0"
									:max="10"
									:step="0.5"
									activeColor="#ff5c8a"
									backgroundColor="#262a4a"
									block-size="18"
									@change="onRatingChange"
								/>
							</view>
						</view>
					</view>
				</view>
			</template>

			<!-- 公共：标签 + 点评 -->
			<view class="card panel">
				<view class="panel__title">{{ type === 'gear' ? '点评与标签' : '乐评与标签' }}</view>

				<view class="field">
					<view class="field__label">标签 <text class="panel__optional">（用逗号或空格分隔，最多 5 个）</text></view>
					<input class="field__input" v-model="form.tagsText" placeholder="如：杂食 人声 女毒" placeholder-class="input-ph" maxlength="80" />
					<view class="tag-preview" v-if="tagPreview.length">
						<text class="chip chip--sm" v-for="t in tagPreview" :key="t">#{{ t }}</text>
					</view>
					<text v-if="errors.tagsText" class="field__error">{{ errors.tagsText }}</text>
				</view>

				<view class="field">
					<view class="field__label">{{ type === 'gear' ? '听感点评' : '乐评短评' }} <text class="req">*</text></view>
					<textarea
						class="field__textarea"
						v-model="form.review"
						:placeholder="reviewPlaceholder"
						placeholder-class="input-ph"
						maxlength="500"
						auto-height
					/>
					<view class="field__counter">{{ form.review.length }}/500</view>
					<text v-if="errors.review" class="field__error">{{ errors.review }}</text>
				</view>
			</view>

			<view class="btn btn--primary submit-btn" :class="{ 'btn--disabled': submitting || uploading }" hover-class="btn-hover" @tap="onSubmit">
				{{ submitting ? '提交中…' : isEdit ? '保存修改' : '立即发布' }}
			</view>
			<view class="submit-tip">发布后将同步写入 uniCloud 云数据库，可在「我的柜子」查看与编辑</view>
		</template>
	</view>
</template>

<script setup>
/**
 * 发布 / 编辑页（装备与唱片共用）
 * 功能：类型切换、动态表单、完整前端校验 + 服务端二次校验、封面上传云存储、新增与编辑复用
 */
import { ref, reactive, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { callApi, toastError, toastSuccess } from '@/common/api.js'
import { getOwnerKey, getDisplayName } from '@/common/store.js'
import { GEAR_CATEGORIES, ALBUM_CATEGORIES, SCORE_DIMS } from '@/common/constants.js'
import { markDirty } from '@/common/dirty.js'
import { colorIndex } from '@/common/format.js'

const type = ref('gear')
const editId = ref('')
const loading = ref(false)
const submitting = ref(false)
const uploading = ref(false)
const errors = ref({})

function defaultScores() {
	return { high: 7, mid: 7, low: 7, soundstage: 7, comfort: 7 }
}

const form = reactive({
	name: '',
	brand: '',
	category: '',
	price: '',
	impedance: '',
	sensitivity: '',
	scores: defaultScores(),
	title: '',
	artist: '',
	source: '',
	year: '',
	rating: 8,
	tagsText: '',
	review: '',
	cover: ''
})

const isEdit = computed(() => !!editId.value)
const typeIndex = computed(() => (type.value === 'gear' ? 0 : 1))
const categories = computed(() => (type.value === 'gear' ? GEAR_CATEGORIES : ALBUM_CATEGORIES))
const categoryIndex = computed(() => {
	const i = categories.value.indexOf(form.category)
	return i >= 0 ? i : 0
})
const coverTone = computed(() => colorIndex(type.value + (form.name || form.title || form.brand || '')))
const tipText = computed(() => {
	if (isEdit.value) return '正在编辑已发布的内容，保存后立即生效'
	return type.value === 'gear'
		? '填写装备的参考参数与五维听感，分享给其他烧友'
		: '晒出你收藏的那张 ACG 专辑，写下你的乐评'
})
const reviewPlaceholder = computed(() =>
	type.value === 'gear' ? '声音风格、适合曲风、佩戴体验…（至少 5 个字）' : '这张专辑哪里打动了你？（至少 5 个字）'
)
const overallText = computed(() => {
	const s = form.scores
	const sum = SCORE_DIMS.reduce((acc, d) => acc + (Number(s[d.key]) || 0), 0)
	return (sum / SCORE_DIMS.length).toFixed(1)
})
const tagPreview = computed(() => parseTags())

function parseTags() {
	const raw = String(form.tagsText || '')
	const arr = raw.split(/[,，、\s]+/).map((t) => t.replace(/^#/, '').trim()).filter(Boolean)
	const out = []
	arr.forEach((t) => {
		if (out.indexOf(t) === -1) out.push(t)
	})
	return out
}

function resetForm() {
	form.name = ''
	form.brand = ''
	form.category = ''
	form.price = ''
	form.impedance = ''
	form.sensitivity = ''
	form.scores = defaultScores()
	form.title = ''
	form.artist = ''
	form.source = ''
	form.year = ''
	form.rating = 8
	form.tagsText = ''
	form.review = ''
	form.cover = ''
	errors.value = {}
}

onLoad(async (query) => {
	type.value = query && query.type === 'album' ? 'album' : 'gear'
	editId.value = (query && query.id) || ''
	updateTitle()
	if (isEdit.value) {
		await loadForEdit()
	}
})

function updateTitle() {
	let title = type.value === 'gear' ? '发布装备' : '发布唱片'
	if (isEdit.value) title = type.value === 'gear' ? '编辑装备' : '编辑唱片'
	uni.setNavigationBarTitle({ title })
}

async function loadForEdit() {
	loading.value = true
	try {
		const detail = await callApi('detail', { type: type.value, id: editId.value })
		if (type.value === 'gear') {
			form.name = detail.name || ''
			form.brand = detail.brand || ''
			form.category = detail.category || ''
			form.price = detail.price !== undefined && detail.price !== null ? String(detail.price) : ''
			form.impedance = detail.impedance !== null && detail.impedance !== undefined ? String(detail.impedance) : ''
			form.sensitivity = detail.sensitivity !== null && detail.sensitivity !== undefined ? String(detail.sensitivity) : ''
			Object.assign(form.scores, defaultScores(), detail.scores || {})
			form.tagsText = Array.isArray(detail.tags) ? detail.tags.join(' ') : ''
			form.review = detail.review || ''
			form.cover = detail.cover || ''
		} else {
			form.title = detail.title || ''
			form.artist = detail.artist || ''
			form.source = detail.source || ''
			form.category = detail.category || ''
			form.year = detail.year ? String(detail.year) : ''
			form.rating = Number(detail.rating) || 0
			form.tagsText = Array.isArray(detail.tags) ? detail.tags.join(' ') : ''
			form.review = detail.review || ''
			form.cover = detail.cover || ''
		}
	} catch (e) {
		toastError(e, '加载失败')
		setTimeout(() => uni.navigateBack(), 800)
	} finally {
		loading.value = false
	}
}

function onTypeChange(e) {
	const idx = e && e.currentIndex !== undefined ? e.currentIndex : 0
	const next = idx === 0 ? 'gear' : 'album'
	if (next === type.value) return
	type.value = next
	resetForm()
	updateTitle()
}

function onCategoryChange(e) {
	const idx = Number(e.detail.value)
	form.category = categories.value[idx] || ''
	if (errors.value.category) delete errors.value.category
}

function onScoreChange(key, e) {
	form.scores[key] = Number(e.detail.value)
}

function onRatingChange(e) {
	form.rating = Number(e.detail.value)
}

/* ------------------------------ 封面上传 ------------------------------ */

function chooseCover() {
	if (uploading.value) return
	uni.chooseImage({
		count: 1,
		sizeType: ['compressed'],
		sourceType: ['album', 'camera'],
		success: (res) => {
			const path = res.tempFilePaths && res.tempFilePaths[0]
			if (path) uploadCover(path)
		}
	})
}

async function uploadCover(filePath) {
	uploading.value = true
	uni.showLoading({ title: '封面上传中…', mask: true })
	try {
		const m = /\.([a-zA-Z0-9]+)$/.exec(filePath)
		const ext = m ? m[1] : 'jpg'
		const cloudPath = `acghifi/${type.value}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`
		const res = await uniCloud.uploadFile({ filePath, cloudPath })
		if (!res || !res.fileID) throw new Error('上传失败，请重试')
		form.cover = res.fileID
		uni.hideLoading()
		uni.showToast({ title: '封面上传成功', icon: 'none' })
	} catch (e) {
		uni.hideLoading()
		toastError(e, '封面上传失败')
	} finally {
		uploading.value = false
	}
}

function removeCover() {
	form.cover = ''
}

/* ------------------------------ 校验与提交 ------------------------------ */

function validate() {
	const e = {}
	const yearNow = new Date().getFullYear()

	if (type.value === 'gear') {
		const name = form.name.trim()
		if (!name) e.name = '请填写装备名称'
		else if (name.length > 40) e.name = '装备名称最多 40 个字'
		if (!form.brand.trim()) e.brand = '请填写品牌'
		if (categories.value.indexOf(form.category) === -1) e.category = '请选择装备分类'
		const price = Number(form.price)
		if (String(form.price).trim() === '') e.price = '请填写参考价格'
		else if (!isFinite(price) || price <= 0) e.price = '价格需为大于 0 的数字'
		else if (price > 1000000) e.price = '价格数值过大，请检查'
		if (String(form.impedance).trim() !== '') {
			const imp = Number(form.impedance)
			if (!isFinite(imp) || imp <= 0 || imp > 100000) e.impedance = '阻抗需为大于 0 的数字'
		}
		if (String(form.sensitivity).trim() !== '') {
			const sen = Number(form.sensitivity)
			if (!isFinite(sen) || sen <= 0 || sen > 200) e.sensitivity = '灵敏度需在 1-200 dB 之间'
		}
	} else {
		if (!form.title.trim()) e.title = '请填写唱片 / 专辑名称'
		if (!form.artist.trim()) e.artist = '请填写艺术家 / 社团 / 歌手'
		if (!form.source.trim()) e.source = '请填写出处（番剧 / 游戏）'
		if (categories.value.indexOf(form.category) === -1) e.category = '请选择唱片分类'
		const yStr = String(form.year).trim()
		const y = Number(yStr)
		if (!/^\d{4}$/.test(yStr)) e.year = '请输入四位年份，如 2022'
		else if (y < 1950 || y > yearNow + 1) e.year = `年份需在 1950 - ${yearNow + 1} 之间`
		const rating = Number(form.rating)
		if (!isFinite(rating) || rating < 0 || rating > 10) e.rating = '评分需在 0-10 之间'
	}

	const tags = parseTags()
	if (tags.length > 5) e.tagsText = '最多填写 5 个标签'
	else if (tags.some((t) => t.length > 12)) e.tagsText = '单个标签最多 12 个字'

	const review = form.review.trim()
	if (review.length < 5) e.review = '至少写 5 个字的点评'
	else if (review.length > 500) e.review = '点评最多 500 字'

	return e
}

function buildPayload() {
	const tags = parseTags().slice(0, 5)
	if (type.value === 'gear') {
		return {
			name: form.name.trim(),
			brand: form.brand.trim(),
			category: form.category,
			price: Number(form.price),
			impedance: String(form.impedance).trim() === '' ? null : Number(form.impedance),
			sensitivity: String(form.sensitivity).trim() === '' ? null : Number(form.sensitivity),
			scores: {
				high: Number(form.scores.high),
				mid: Number(form.scores.mid),
				low: Number(form.scores.low),
				soundstage: Number(form.scores.soundstage),
				comfort: Number(form.scores.comfort)
			},
			tags,
			review: form.review.trim(),
			cover: form.cover
		}
	}
	return {
		title: form.title.trim(),
		artist: form.artist.trim(),
		source: form.source.trim(),
		category: form.category,
		year: Number(form.year),
		rating: Number(form.rating),
		tags,
		review: form.review.trim(),
		cover: form.cover
	}
}

async function onSubmit() {
	if (submitting.value || uploading.value) return
	const e = validate()
	errors.value = e
	const keys = Object.keys(e)
	if (keys.length) {
		uni.showToast({ title: e[keys[0]], icon: 'none', duration: 2200 })
		return
	}

	submitting.value = true
	uni.showLoading({ title: isEdit.value ? '保存中…' : '发布中…', mask: true })
	try {
		const data = buildPayload()
		if (isEdit.value) {
			await callApi('update', { type: type.value, id: editId.value, ownerKey: getOwnerKey(), data })
			markDirty()
			uni.hideLoading()
			toastSuccess('修改成功')
			setTimeout(() => uni.navigateBack(), 600)
		} else {
			const res = await callApi('add', { type: type.value, ownerKey: getOwnerKey(), ownerName: getDisplayName(), data })
			markDirty()
			uni.hideLoading()
			toastSuccess('发布成功')
			setTimeout(() => {
				uni.redirectTo({ url: `/pages/detail/detail?type=${type.value}&id=${res.id}` })
			}, 600)
		}
	} catch (err) {
		uni.hideLoading()
		toastError(err, '提交失败')
	} finally {
		submitting.value = false
	}
}
</script>

<style scoped>
.publish-page {
	padding-bottom: 80rpx;
}

.loading-tip {
	padding: 120rpx 0;
	text-align: center;
	font-size: 24rpx;
	color: #626889;
}

.seg-wrap {
	margin-bottom: 22rpx;
	padding: 0 4rpx;
}

.tip-card {
	display: flex;
	align-items: center;
	gap: 12rpx;
	padding: 20rpx 24rpx;
	margin-bottom: 24rpx;
	border-radius: 20rpx;
	background-color: rgba(124, 92, 255, 0.1);
	border: 1rpx solid rgba(124, 92, 255, 0.28);
}

.tip-card__icon {
	font-size: 28rpx;
}

.tip-card__text {
	font-size: 24rpx;
	color: #c9c0ff;
	line-height: 1.5;
}

.panel {
	padding: 28rpx;
	margin-bottom: 24rpx;
}

.panel__title {
	font-size: 29rpx;
	font-weight: 700;
	color: #f2f3ff;
	margin-bottom: 20rpx;
}

.panel__optional {
	font-size: 22rpx;
	font-weight: 400;
	color: #7d82a0;
}

.panel__hint {
	margin-left: 12rpx;
	font-size: 23rpx;
	font-weight: 600;
	color: #ffc857;
}

/* 封面 */
.cover-row {
	display: flex;
	align-items: center;
}

.cover-box {
	width: 180rpx;
	height: 180rpx;
	border-radius: 20rpx;
	overflow: hidden;
	flex-shrink: 0;
	margin-right: 24rpx;
	border: 1rpx dashed rgba(255, 255, 255, 0.25);
}

.tone-0 { background: linear-gradient(135deg, #4338ca, #7c3aed); }
.tone-1 { background: linear-gradient(135deg, #0e7490, #2563eb); }
.tone-2 { background: linear-gradient(135deg, #be185d, #f97316); }
.tone-3 { background: linear-gradient(135deg, #4d7c0f, #0d9488); }
.tone-4 { background: linear-gradient(135deg, #7c2d12, #b91c1c); }
.tone-5 { background: linear-gradient(135deg, #334155, #0f766e); }

.cover-box__img {
	width: 100%;
	height: 100%;
}

.cover-box__empty {
	width: 100%;
	height: 100%;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
}

.cover-box__plus {
	font-size: 56rpx;
	color: rgba(255, 255, 255, 0.9);
	line-height: 1;
}

.cover-box__text {
	margin-top: 8rpx;
	font-size: 22rpx;
	color: rgba(255, 255, 255, 0.9);
}

.cover-side {
	flex: 1;
}

.cover-side__text {
	font-size: 22rpx;
	color: #7d82a0;
	line-height: 1.6;
}

.cover-side__btns {
	margin-top: 16rpx;
	display: flex;
	gap: 32rpx;
}

.link {
	font-size: 25rpx;
	color: #9b7cff;
	font-weight: 600;
}

.link--danger {
	color: #ff7a88;
}

/* 表单字段 */
.field {
	margin-bottom: 26rpx;
}

.field:last-child {
	margin-bottom: 0;
}

.field-row {
	display: flex;
	gap: 20rpx;
}

.field-row .field {
	flex: 1;
	min-width: 0;
}

.field__label {
	font-size: 24rpx;
	color: #9aa0bb;
	margin-bottom: 10rpx;
}

.req {
	color: #ff5c8a;
}

.field__input {
	height: 84rpx;
	padding: 0 24rpx;
	border-radius: 18rpx;
	background-color: #0f1224;
	border: 1rpx solid rgba(255, 255, 255, 0.08);
	font-size: 27rpx;
	color: #f2f3ff;
}

.field__picker {
	height: 84rpx;
	padding: 0 24rpx;
	border-radius: 18rpx;
	background-color: #0f1224;
	border: 1rpx solid rgba(255, 255, 255, 0.08);
	display: flex;
	align-items: center;
	justify-content: space-between;
	font-size: 27rpx;
	color: #f2f3ff;
}

.field__picker--empty {
	color: #626889;
}

.field__picker-arrow {
	color: #9b7cff;
}

.field__textarea {
	width: 100%;
	min-height: 190rpx;
	padding: 20rpx 24rpx;
	border-radius: 18rpx;
	background-color: #0f1224;
	border: 1rpx solid rgba(255, 255, 255, 0.08);
	font-size: 27rpx;
	line-height: 1.6;
	color: #f2f3ff;
	box-sizing: border-box;
}

.input-ph {
	color: #626889;
}

.field__counter {
	margin-top: 8rpx;
	text-align: right;
	font-size: 21rpx;
	color: #626889;
}

.field__error {
	display: block;
	margin-top: 8rpx;
	font-size: 22rpx;
	color: #ff7a88;
}

/* 滑块 */
.slider-row {
	display: flex;
	align-items: center;
	margin-top: 8rpx;
}

.slider-row__label {
	width: 84rpx;
	font-size: 25rpx;
	color: #c9cdee;
}

.slider-row__slider {
	flex: 1;
}

.score-inline {
	display: flex;
	align-items: center;
	gap: 12rpx;
	height: 84rpx;
}

.score-inline__num {
	font-size: 30rpx;
	font-weight: 700;
	color: #ff7aa8;
	min-width: 56rpx;
}

.score-inline__slider {
	flex: 1;
}

.tag-preview {
	margin-top: 14rpx;
	display: flex;
	flex-wrap: wrap;
	gap: 10rpx;
}

.submit-btn {
	margin-top: 12rpx;
	height: 94rpx;
	font-size: 31rpx;
}

.submit-tip {
	margin-top: 18rpx;
	text-align: center;
	font-size: 21rpx;
	color: #4b5070;
}
</style>