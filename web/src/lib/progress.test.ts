import { describe, expect, test } from 'vitest'
import { GAMES } from './games'
import { canPlay, progressFrom, rankRows, type Medals, type Play, type Row } from './progress'

const P = (game: number, medals: Medals): Play => ({ game, medals, finishedAt: '2026-12-24T00:00:00Z' })
const all = GAMES.map(g => P(g.no, 1))

describe('tiến độ', () => {
  test('chưa chơi thì tới lượt gian 1', () => {
    expect(progressFrom([])).toMatchObject({ done: 0, current: 1, total: 0, plays: 0 })
  })
  test('0 huy chương vẫn mở gian kế', () => {
    expect(progressFrom([P(1, 0)])).toMatchObject({ done: 1, current: 2, total: 0, best: { 1: 0 } })
  })
  test('chưa xong 11 gian thì chỉ chơi được gian đang tới lượt', () => {
    const p = progressFrom([P(1, 2)])
    expect([1, 2, 3].map(g => canPlay(p, g))).toEqual([false, true, false])
  })
  test('xong 11 gian thì chơi lại gian nào cũng được', () => {
    expect(progressFrom(all).current).toBeNull()
    expect(canPlay(progressFrom(all), 4)).toBe(true)
  })
  test('số gian lạ thì không chơi được', () => {
    expect([0, 12, 1.5].map(g => canPlay(progressFrom(all), g))).toEqual([false, false, false])
  })
  test('giữ kết quả tốt nhất, đếm mọi lượt', () => {
    expect(progressFrom([...all, P(4, 3), P(4, 0)])).toMatchObject({ total: 13, plays: 13 })
  })
})

describe('xếp hạng', () => {
  const R = (name: string, total: number, plays: number): Row => ({ id: name, name, total, done: 0, plays, lastAt: null })
  test('nhiều huy chương trước, rồi ít lượt hơn, bằng cả hai thì cùng hạng', () => {
    const out = rankRows([R('Chưa Chơi', 0, 0), R('Bảo', 21, 9), R('Ngọc', 27, 17), R('Ân', 21, 9), R('An', 27, 14)])
    expect(out.map(r => [r.name, r.rank])).toEqual([['An', 1], ['Ngọc', 2], ['Ân', 3], ['Bảo', 3], ['Chưa Chơi', 5]])
  })
  test('em chưa chơi luôn đứng sau em đã chơi mà được 0 huy chương', () => {
    expect(rankRows([R('Chưa', 0, 0), R('Rồi', 0, 2)]).map(r => [r.name, r.rank])).toEqual([['Rồi', 1], ['Chưa', 2]])
  })
})
