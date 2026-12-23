/**
 * 全局播放器 Store（单例 · v2.0）
 * 音频实例与播放状态独立于页面生命周期：切换页面 / 返回 / 跳转详情时音乐不会中断，
 * 由各页面底部的 <mini-player> 共享控制，点击展开 <vinyl-player> 全屏黑胶舞台。
 *
 * v2.0 新增：
 *  - 播放模式：列表循环 / 单曲循环 / 随机播放（state.playMode）
 *  - 播放队列抽屉（state.queueOpen）与队列操作（playQueueAt / removeFromQueue / clearQueue）
 *  - 播放历史与收听时长记录（state.history，本地持久化，供「听歌报告」统计）
 */
import { reactive, computed } from 'vue'
import { neteaseAudioUrl } from './constants.js'
import { callApi } from './api.js'

const HISTORY_KEY = 'acghifi_listen_history_v2'
const MODE_KEY = 'acghifi_play_mode_v2'
const HISTORY_LIMIT = 300
export const PLAY_MODES = [
	{ key: 'list', label: '列表循环', icon: '↻' },
	{ key: 'single', label: '单曲循环', icon: '↺1' },
	{ key: 'shuffle', label: '随机播放', icon: '⤨' }
]

function readStorage(key, fallback) {
	try {
		const v = uni.getStorageSync(key)
		if (v === '' || v === null || v === undefined) return fallback
		return v
	} catch (e) { return fallback }
}
function writeStorage(key, val) {
	try { uni.setStorageSync(key, val) } catch (e) {}
}
function loadHistory() {
	const raw = readStorage(HISTORY_KEY, [])
	if (!Array.isArray(raw)) return []
	return raw.filter((x) => x && typeof x === 'object').slice(-HISTORY_LIMIT)
}
function loadMode() {
	const m = readStorage(MODE_KEY, 'list')
	return PLAY_MODES.some((x) => x.key === m) ? m : 'list'
}

const state = reactive({
	playlist: [],
	index: 0,
	/** 全屏黑胶播放器是否展开 */
	visible: false,
	/** 播放队列抽屉是否展开 */
	queueOpen: false,
	/** 当前处于前台的页面标识（用于多页面共存时只让一个全屏播放器响应） */
	activePage: '',
	playing: false,
	loading: false,
	curSec: 0,
	durationSec: 0,
	errorMsg: '',
	/** list | single | shuffle */
	playMode: loadMode(),
	/** 播放历史：[{ trackId, title, artist, album, category, cover, at, seconds }] */
	history: loadHistory()
})

let audio = null
let bound = false
let sessionStart = 0
let currentEntry = null
const lyricFetching = new Set()

/**
 * 云端列表接口为性能剔除了歌词大字段，播放到某首云端唱片时按需拉取详情补齐 LRC。
 * 本地兜底种子本身已带歌词，不触发额外请求。
 */
function hydrateLyrics(track) {
	if (!track || track.lyrics || !track._id || !track.title) return
	const id = String(track._id)
	if (id.startsWith('local') || lyricFetching.has(id)) return
	lyricFetching.add(id)
	callApi('detail', { type: 'album', id }).then((data) => {
		const lyrics = data && data.lyrics
		if (!lyrics) return
		state.playlist.forEach((t) => {
			if (t && String(t._id) === id && !t.lyrics) t.lyrics = lyrics
		})
		state.playlist = state.playlist.slice()
	}).catch(() => {
		lyricFetching.delete(id)
	})
}

export const playerState = state
export const currentTrack = computed(() => state.playlist[state.index] || null)
export const hasTrack = computed(() => state.playlist.length > 0)
export const currentMode = computed(() => PLAY_MODES.find((m) => m.key === state.playMode) || PLAY_MODES[0])

/* ------------------------------ 收听历史 ------------------------------ */
function persistHistory() {
	if (state.history.length > HISTORY_LIMIT) state.history = state.history.slice(-HISTORY_LIMIT)
	writeStorage(HISTORY_KEY, state.history)
}

/** 把当前播放会话的时长结算进历史条目 */
function flushSession() {
	if (!currentEntry || !sessionStart) return
	const delta = Math.max(0, Math.round((Date.now() - sessionStart) / 1000))
	sessionStart = Date.now()
	if (delta > 0) {
		currentEntry.seconds = (Number(currentEntry.seconds) || 0) + delta
		// 单次播放最多计 1.5 小时，避免挂机异常数据
		if (currentEntry.seconds > 5400) currentEntry.seconds = 5400
		state.history = state.history.slice()
		persistHistory()
	}
}

/** 开始新一首歌的收听记录 */
function recordStart(track) {
	flushSession()
	const entry = {
		trackId: track._id || ('t_' + (track.neteaseId || track.title || 'unknown')),
		title: track.title || '未知曲目',
		artist: track.artist || '未知艺术家',
		album: track.album || '',
		category: track.category || '未分类',
		cover: track.cover || '',
		neteaseId: Number(track.neteaseId) || 0,
		duration: Number(track.duration) || 0,
		at: Date.now(),
		seconds: 0
	}
	const nextHistory = state.history.concat([entry])
	if (nextHistory.length > HISTORY_LIMIT) nextHistory.splice(0, nextHistory.length - HISTORY_LIMIT)
	state.history = nextHistory
	currentEntry = entry
	sessionStart = Date.now()
	persistHistory()
}

/** 清空听歌历史 */
export function clearHistory() {
	flushSession()
	currentEntry = null
	state.history = []
	persistHistory()
}

function setMediaSession(track) {
	// #ifdef H5
	try {
		if (typeof navigator !== 'undefined' && navigator.mediaSession && typeof MediaMetadata !== 'undefined' && track) {
			navigator.mediaSession.metadata = new MediaMetadata({
				title: track.title || '未知曲目',
				artist: track.artist || '未知艺术家',
				album: track.album || ''
			})
			if (navigator.mediaSession.setActionHandler) {
				navigator.mediaSession.setActionHandler('play', () => togglePlay())
				navigator.mediaSession.setActionHandler('pause', () => togglePlay())
				navigator.mediaSession.setActionHandler('nexttrack', () => next())
				navigator.mediaSession.setActionHandler('previoustrack', () => prev())
			}
		}
	} catch (e) {}
	// #endif
}

function ensureAudio() {
	if (audio) return audio
	audio = uni.createInnerAudioContext()
	audio.obeyMuteSwitch = false
	// H5 端音乐在后台 / 切换页面时继续保持播放
	// #ifdef H5
	try { audio.autoplay = false } catch (e) {}
	// #endif
	if (!bound) {
		bound = true
		audio.onPlay(() => {
			state.playing = true
			state.loading = false
			if (currentEntry && !sessionStart) sessionStart = Date.now()
		})
		audio.onPause(() => {
			state.playing = false
			flushSession()
			sessionStart = 0
		})
		audio.onStop(() => {
			state.playing = false
			flushSession()
			sessionStart = 0
		})
		audio.onWaiting(() => { state.loading = true })
		audio.onCanplay(() => { state.loading = false })
		audio.onTimeUpdate(() => {
			if (!audio) return
			state.curSec = audio.currentTime || 0
			if (audio.duration && isFinite(audio.duration) && audio.duration > 0) state.durationSec = audio.duration
			// 播放中每 15 秒落一次盘，避免直接关闭页面丢时长
			if (sessionStart && Date.now() - sessionStart > 15000) flushSession()
		})
		audio.onEnded(() => {
			flushSession()
			if (state.playMode === 'single') {
				// 单曲循环：自动重播当前曲目
				load(true)
			} else {
				advanceNext()
			}
		})
		audio.onError((err) => {
			console.warn('[player] audio error', err)
			state.loading = false
			state.playing = false
			state.errorMsg = '外链音源加载失败（可能为 VIP / 版权受限曲目），换一首试试'
			flushSession()
			sessionStart = 0
		})
	}
	return audio
}

function load(autoplay = true) {
	const track = state.playlist[state.index]
	if (!track) return
	state.errorMsg = ''
	state.curSec = 0
	state.durationSec = (Number(track.duration) || 0) / 1000
	setMediaSession(track)
	hydrateLyrics(track)
	if (!track.neteaseId) {
		state.playing = false
		state.errorMsg = '这首唱片没有绑定网易云歌曲 ID，无法播放外链音源'
		return
	}
	if (autoplay) recordStart(track)
	const ctx = ensureAudio()
	state.loading = true
	try { ctx.stop() } catch (e) {}
	ctx.src = neteaseAudioUrl(track.neteaseId)
	if (autoplay) ctx.play()
}

/** 播放单曲 */
export function playTrack(track) {
	if (!track) return
	state.playlist = [track]
	state.index = 0
	load(true)
}

/** 播放一个队列（唱片墙 / 搜索结果） */
export function playQueue(list, index = 0) {
	if (!Array.isArray(list) || !list.length) return
	state.playlist = list.slice()
	state.index = Math.min(Math.max(0, index), list.length - 1)
	load(true)
}

export function togglePlay() {
	const track = state.playlist[state.index]
	if (!track) return
	if (state.errorMsg || !track.neteaseId) { retry(); return }
	const ctx = ensureAudio()
	if (state.playing) ctx.pause()
	else {
		if (!ctx.src) load(true)
		else {
			if (currentEntry && !sessionStart) sessionStart = Date.now()
			ctx.play()
		}
	}
}

function advanceNext() {
	const len = state.playlist.length
	if (!len) return
	if (state.playMode === 'shuffle' && len > 1) {
		let idx = state.index
		while (idx === state.index) idx = Math.floor(Math.random() * len)
		state.index = idx
	} else {
		state.index = (state.index + 1) % len
	}
	load(true)
}

export function next() {
	flushSession()
	advanceNext()
}

export function prev() {
	flushSession()
	const len = state.playlist.length
	if (!len) return
	if (state.playMode === 'shuffle' && len > 1) {
		let idx = state.index
		while (idx === state.index) idx = Math.floor(Math.random() * len)
		state.index = idx
	} else {
		state.index = (state.index - 1 + len) % len
	}
	load(true)
}

/** 切换播放模式：列表循环 → 单曲循环 → 随机播放 */
export function cyclePlayMode() {
	const idx = PLAY_MODES.findIndex((m) => m.key === state.playMode)
	const nextMode = PLAY_MODES[(idx + 1) % PLAY_MODES.length]
	state.playMode = nextMode.key
	writeStorage(MODE_KEY, nextMode.key)
	return nextMode
}

export function setPlayMode(mode) {
	if (!PLAY_MODES.some((m) => m.key === mode)) return
	state.playMode = mode
	writeStorage(MODE_KEY, mode)
}

/* ------------------------------ 队列操作 ------------------------------ */
export function openQueue() {
	if (state.playlist.length) state.queueOpen = true
}
export function closeQueue() {
	state.queueOpen = false
}
export function toggleQueue() {
	if (state.queueOpen) closeQueue()
	else openQueue()
}

/** 从队列抽屉点播某一首 */
export function playQueueAt(index) {
	if (index < 0 || index >= state.playlist.length) return
	if (index === state.index && state.playing) return
	flushSession()
	state.index = index
	load(true)
}

/** 从队列移除一首（不传 index 时移除当前曲目） */
export function removeFromQueue(index) {
	const i = index === undefined ? state.index : index
	if (i < 0 || i >= state.playlist.length) return
	const wasCurrent = i === state.index
	const list = state.playlist.slice()
	list.splice(i, 1)
	if (!list.length) {
		clearQueue()
		return
	}
	state.playlist = list
	if (wasCurrent) {
		flushSession()
		state.index = Math.min(i, list.length - 1)
		load(true)
	} else if (i < state.index) {
		state.index -= 1
	}
}

/** 清空队列并停止播放 */
export function clearQueue() {
	flushSession()
	currentEntry = null
	sessionStart = 0
	const ctx = ensureAudio()
	try { ctx.stop() } catch (e) {}
	state.playlist = []
	state.index = 0
	state.playing = false
	state.loading = false
	state.curSec = 0
	state.durationSec = 0
	state.visible = false
	state.queueOpen = false
	state.errorMsg = ''
}

/** 把当前队列洗牌（保持当前曲目在首位） */
export function shuffleQueue() {
	if (state.playlist.length <= 1) return
	const current = state.playlist[state.index]
	const rest = state.playlist.filter((_, i) => i !== state.index).slice()
	for (let i = rest.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1))
		const tmp = rest[i]; rest[i] = rest[j]; rest[j] = tmp
	}
	state.playlist = [current].concat(rest)
	state.index = 0
}

export function seek(sec) {
	const val = Number(sec)
	if (!isFinite(val)) return
	state.curSec = val
	const ctx = ensureAudio()
	try { ctx.seek(val) } catch (e) {}
}

export function retry() {
	load(true)
}

export function openFull() {
	if (!state.playlist.length) return
	state.visible = true
}

export function closeFull() {
	state.visible = false
}

export function setActivePage(name) {
	state.activePage = name
}

/** 若无当前歌曲则播放，否则仅展开全屏舞台 */
export function expandFull() {
	openFull()
}

export function pause() {
	if (audio && state.playing) {
		try { audio.pause() } catch (e) {}
	}
}