/**
 * 全局播放器 Store（单例）
 * 音频实例与播放状态独立于页面生命周期：切换页面 / 返回 / 跳转详情时音乐不会中断，
 * 由各页面底部的 <mini-player> 共享控制，点击展开 <vinyl-player> 全屏黑胶舞台。
 */
import { reactive, computed } from 'vue'
import { neteaseAudioUrl } from './constants.js'

const state = reactive({
	playlist: [],
	index: 0,
	/** 全屏黑胶播放器是否展开 */
	visible: false,
	/** 当前处于前台的页面标识（用于多页面共存时只让一个全屏播放器响应） */
	activePage: '',
	playing: false,
	loading: false,
	curSec: 0,
	durationSec: 0,
	errorMsg: ''
})

let audio = null
let bound = false

export const playerState = state
export const currentTrack = computed(() => state.playlist[state.index] || null)
export const hasTrack = computed(() => state.playlist.length > 0)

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
		audio.onPlay(() => { state.playing = true; state.loading = false })
		audio.onPause(() => { state.playing = false })
		audio.onStop(() => { state.playing = false })
		audio.onWaiting(() => { state.loading = true })
		audio.onCanplay(() => { state.loading = false })
		audio.onTimeUpdate(() => {
			if (!audio) return
			state.curSec = audio.currentTime || 0
			if (audio.duration && isFinite(audio.duration) && audio.duration > 0) state.durationSec = audio.duration
		})
		audio.onEnded(() => { next() })
		audio.onError((err) => {
			console.warn('[player] audio error', err)
			state.loading = false
			state.playing = false
			state.errorMsg = '外链音源加载失败（可能为 VIP / 版权受限曲目），换一首试试'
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
	if (!track.neteaseId) {
		state.playing = false
		state.errorMsg = '这首唱片没有绑定网易云歌曲 ID，无法播放外链音源'
		return
	}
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
		else ctx.play()
	}
}

export function next() {
	if (!state.playlist.length) return
	state.index = (state.index + 1) % state.playlist.length
	load(true)
}

export function prev() {
	if (!state.playlist.length) return
	state.index = (state.index - 1 + state.playlist.length) % state.playlist.length
	load(true)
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