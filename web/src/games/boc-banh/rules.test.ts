import { expect, test } from 'vitest'
import { medalsOf, TURNS, type State } from '@/stall/turns'
import { deal, rules, toResult, type Ball, type Color, type Pick } from './rules'

const { start, step } = rules
const ball = (color: Color, lucky = false): Pick => ({ at: 0, color, lucky })
/** Bốc quả này rồi đánh dấu đúng màu. */
const turn = (s: State<Pick>, got: Pick) => [{ type: 'draw', got }, { type: 'stop' }, { type: 'ask' }, { type: 'mark', row: got.color }].reduce((x, a) => step(x, a as Parameters<typeof step>[1]), s)
const play = (...picks: Pick[]) => picks.reduce(turn, start)
const count = (list: Ball[], f: (b: Ball) => boolean) => list.filter(f).length

test('lần lắc nào cũng đủ 3 xanh dương, 1 đỏ, 2 tím, 2 vàng', () => {
  for (let i = 0; i < 300; i++) expect([0, 1, 2, 3].map(c => count(deal(), b => b.color === c))).toEqual([3, 1, 2, 2])
})
test('xanh dương, đỏ, tím mỗi màu giấu đúng 1 huy chương, vàng không có', () => {
  for (let i = 0; i < 300; i++) {
    const box = deal()
    expect([0, 1, 2, 3].map(c => count(box, b => b.color === c && b.lucky))).toEqual([1, 1, 1, 0])
  }
})
test('mỗi lần lắc, chỗ nào cũng có thể là quả đỏ như nhau', () => {
  const at = Array<number>(8).fill(0)
  for (let i = 0; i < 40_000; i++) at[deal().findIndex(b => b.color === 1)]++
  for (const n of at) expect(Math.abs(n / 40_000 - 1 / 8)).toBeLessThan(0.012)
})
test('quả xanh dương nào cũng có cơ hội giấu huy chương như nhau', () => {
  const nth = [0, 0, 0]
  for (let i = 0; i < 30_000; i++) nth[deal().filter(b => b.color === 0).findIndex(b => b.lucky)]++
  for (const n of nth) expect(Math.abs(n / 30_000 - 1 / 3)).toBeLessThan(0.02)
})
test('mỗi màu chỉ nhận huy chương một lần, bốc lại vẫn gạch vạch', () => {
  const s = play(ball(1, true), ball(1, true))
  expect(medalsOf(s)).toBe(1)
  expect(s.won).toBe(false)
  expect(s.tally).toEqual([0, 2, 0, 0])
})
test('đủ ba màu là 3 huy chương, vẫn bốc tiếp cho đủ 10 lượt', () => {
  const s = play(ball(0, true), ball(1, true), ball(2, true))
  expect(medalsOf(s)).toBe(3)
  expect(s.phase).toBe('ready')
  const end = Array.from({ length: TURNS - 3 }, () => ball(3)).reduce(turn, s)
  expect(end).toMatchObject({ phase: 'fill', turn: TURNS, tally: [1, 1, 1, 7] })
  expect(medalsOf(end)).toBe(3)
})
test('cùng màu nhưng không phải quả giấu huy chương thì không được', () => {
  expect(medalsOf(play(ball(0), ball(2)))).toBe(0)
  expect(medalsOf(play(ball(0), ball(0, true)))).toBe(1)
})
test('kết quả lưu lại: huy chương, dãy màu, số lần chạm sai', () => {
  const s = turn(step(step(step(step(start, { type: 'draw', got: ball(2, true) }), { type: 'stop' }), { type: 'ask' }), { type: 'mark', row: 0 }), ball(2, true))
  expect(s.wrong).toBe(1)
  expect(toResult(step(s, { type: 'mark', row: 2 }))).toEqual({ medals: 1, stats: { mau: ['tim'], chamSai: 1 } })
  expect(toResult(play(ball(0), ball(1, true), ball(3))).stats.mau).toEqual(['xanh-duong', 'do', 'vang'])
})
