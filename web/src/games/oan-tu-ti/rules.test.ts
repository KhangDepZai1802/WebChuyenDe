import { expect, test } from 'vitest'
import { hand, losing, rules, toResult, type Hand } from './rules'

const turn = (s: typeof rules.start, me: number, teu: number) => [{ type: 'go', guess: me, got: teu }, { type: 'stop' }, { type: 'next' }].reduce((x, a) => rules.step(x, a as never), s)

test('búa đập kéo, kéo cắt bao, bao trùm búa', () => {
  const row = ([0, 1, 2] as Hand[]).map(me => ([0, 1, 2] as Hand[]).map(teu => rules.rowOf(teu, me)))
  expect(row).toEqual([[null, 0, 1], [1, null, 0], [0, 1, null]])
  for (const me of [0, 1, 2]) expect(rules.rowOf(losing(me), me)).toBe(0)
})
test('hòa thì ra lại, không tính vào 10 lượt', () => {
  const going = rules.step(rules.start, { type: 'go', guess: 1, got: 1 }), tie = rules.step(going, { type: 'stop' })
  expect(tie).toMatchObject({ phase: 'again', turn: 0, draws: 1, tally: [0, 0], hist: [] })
  expect(rules.step(tie, { type: 'go', guess: 0, got: 1 })).toBe(tie)
  expect(rules.step(tie, { type: 'next' })).toMatchObject({ phase: 'ready', turn: 0, draws: 1 })
})
test('thắng 2, 4, 8 lần được huy chương, chọn món nào cũng tính', () => {
  let s = rules.start
  const got: number[] = []
  for (const me of [0, 1, 2, 0, 1, 2, 0, 1]) {
    s = turn(s, me, losing(me))
    got.push(s.medals)
  }
  expect(got).toEqual([0, 1, 1, 2, 2, 2, 2, 3])
  s = turn(turn(s, 0, 2), 1, 0)
  expect(s).toMatchObject({ phase: 'quiz', turn: 10, tally: [8, 2], right: 8 })
})
test('chú Tễu ra ba món đều nhau', () => {
  const n = [0, 0, 0]
  for (let i = 0; i < 9000; i++) n[hand()]++
  for (const k of n) expect(k / 9000).toBeCloseTo(1 / 3, 1)
  expect([0, 0.34, 0.99].map(r => hand(() => r))).toEqual([0, 1, 2])
})
test('lưu hai bên ra gì, số lần hòa, số lần đọc bảng sai', () => {
  const s = turn(turn(turn(rules.start, 0, 1), 2, 2), 1, 0)
  expect(toResult(s)).toEqual({ medals: 0, stats: { em: ['bua', 'keo'], teu: ['keo', 'bua'], hoa: 1, docSai: 0 } })
})
