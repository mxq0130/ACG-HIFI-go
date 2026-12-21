/**
 * 听歌报告统计模块单元测试
 * 运行：npm test
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = fs.readFileSync(path.join(root, 'common', 'listen-report.js'), 'utf8').replace(/^export /gm, '')
const code = src + '\nexport { buildReport, formatListenTime, startOfDay, PERIODS }'
const R = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'))

const DAY = 24 * 3600 * 1000
const NOW = new Date(2026, 11, 22, 15, 30, 0).getTime() // 2026-12-22 15:30 本地时间

function entry(over = {}) {
	return {
		trackId: 'a1', title: 'Song', artist: 'Artist', album: 'Alb', category: '游戏原声', cover: '',
		neteaseId: 1, duration: 200000, at: NOW, seconds: 120, ...over
	}
}

test('空历史：全部统计为 0，热力图仍有 30 天', () => {
	const r = R.buildReport([], NOW, 30)
	assert.equal(r.totalPlays, 0)
	assert.equal(r.totalSeconds, 0)
	assert.equal(r.categories.length, 0)
	assert.equal(r.artists.length, 0)
	assert.equal(r.heatmap.length, 30)
	assert.equal(r.heatmap[29].count, 0)
	assert.equal(r.topPeriod, null)
	assert.equal(R.formatListenTime(0), '0 秒')
})

test('总览：次数、时长、去重曲目与歌手', () => {
	const list = [
		entry({ trackId: 'a1', artist: 'A', at: NOW, seconds: 100 }),
		entry({ trackId: 'a1', artist: 'A', at: NOW - 1000, seconds: 50 }),
		entry({ trackId: 'a2', artist: 'B', at: NOW - DAY, seconds: 30, category: '日系流行' })
	]
	const r = R.buildReport(list, NOW, 30)
	assert.equal(r.totalPlays, 3)
	assert.equal(r.totalSeconds, 180)
	assert.equal(r.uniqueTracks, 2)
	assert.equal(r.uniqueArtists, 2)
	assert.equal(r.activeDays, 2)
	assert.equal(r.todayPlays, 2)
	assert.equal(r.categories[0].name, '游戏原声')
	assert.equal(r.categories[0].count, 2)
	assert.equal(r.categories[0].pct, 67)
	assert.equal(r.artists[0].name, 'A')
})

test('分类与歌手按次数降序，歌手最多 6 位', () => {
	const list = []
	for (let i = 0; i < 8; i++) list.push(entry({ trackId: 't' + i, artist: 'S' + i, category: 'C' + (i % 2), at: NOW - i * 1000 }))
	list.push(entry({ trackId: 'x', artist: 'S0', category: 'C1', at: NOW }))
	const r = R.buildReport(list, NOW, 30)
	assert.equal(r.artists.length, 6)
	assert.equal(r.artists[0].name, 'S0')
	assert.equal(r.artists[0].count, 2)
	assert.ok(r.categories[0].count >= r.categories[1].count)
})

test('热力图：近 30 天窗口、最大值为 4 级、日期标签正确', () => {
	const list = [
		entry({ at: NOW, trackId: 'd1' }),
		entry({ at: NOW, trackId: 'd2' }),
		entry({ at: NOW - 5 * DAY, trackId: 'd3' }),
		entry({ at: NOW - 40 * DAY, trackId: 'd4' }) // 窗口外，不应进入热力图
	]
	const r = R.buildReport(list, NOW, 30)
	assert.equal(r.heatmap.length, 30)
	const todayCell = r.heatmap[29]
	assert.equal(todayCell.date, '2026-12-22')
	assert.equal(todayCell.label, '12/22')
	assert.equal(todayCell.count, 2)
	assert.equal(todayCell.level, 4)
	const cell5 = r.heatmap[24]
	assert.equal(cell5.count, 1)
	assert.ok(cell5.level >= 1 && cell5.level <= 4)
	assert.equal(r.heatmap.reduce((a, c) => a + c.count, 0), 3)
})

test('时段分布：按小时落入四个时段，topPeriod 正确', () => {
	const at = (h) => new Date(2026, 11, 22, h, 0, 0).getTime()
	const list = [
		entry({ at: at(9), trackId: 'm1' }),
		entry({ at: at(10), trackId: 'm2' }),
		entry({ at: at(23), trackId: 'n1' }),
		entry({ at: at(1), trackId: 'd1' })
	]
	const r = R.buildReport(list, NOW, 30)
	assert.equal(r.topPeriod.key, 'morning')
	assert.equal(r.periods.find((p) => p.key === 'morning').count, 2)
	assert.equal(r.periods.find((p) => p.key === 'dawn').count, 1)
	assert.equal(r.periods.find((p) => p.key === 'night').count, 1)
	assert.equal(r.periods.find((p) => p.key === 'afternoon').count, 0)
})

test('最近在听：按时间倒序，最多 8 条', () => {
	const list = []
	for (let i = 0; i < 10; i++) list.push(entry({ trackId: 'r' + i, at: NOW - i * 1000 }))
	const r = R.buildReport(list, NOW, 30)
	assert.equal(r.recent.length, 8)
	assert.equal(r.recent[0].trackId, 'r0')
	assert.ok(r.recent[0].at >= r.recent[1].at)
})

test('formatListenTime：秒 / 分钟 / 小时格式', () => {
	assert.equal(R.formatListenTime(45), '45 秒')
	assert.equal(R.formatListenTime(125), '2 分钟')
	assert.equal(R.formatListenTime(3660), '1 小时 1 分钟')
	assert.equal(R.formatListenTime(-5), '0 秒')
})

test('异常输入：非数组与脏数据不会抛错', () => {
	const r = R.buildReport([null, 1, { title: 'ok' }, undefined], NOW, 10)
	assert.equal(r.totalPlays, 1)
	assert.equal(r.heatmap.length, 10)
	assert.equal(r.totalSeconds, 0)
	const r2 = R.buildReport(null, NOW, 30)
	assert.equal(r2.totalPlays, 0)
})