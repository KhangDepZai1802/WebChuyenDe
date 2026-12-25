import { expect, test } from 'vitest'
import { flip, reds, rules, sideOf, toResult } from './rules'

test('năm cánh nên không bao giờ hòa: từ 3 cánh đỏ là đỏ nhiều hơn', () => {
  expect([0, 1, 2, 3, 4, 5].map(n => sideOf([0, 1, 2, 3, 4].map(i => i < n)))).toEqual([1, 1, 1, 0, 0, 0])
})
test('mỗi cánh lật độc lập, hai bên công bằng', () => {
  let red = 0, side = 0
  for (let i = 0; i < 10_000; i++) { const f = flip(); expect(f).toHaveLength(5); red += reds(f); side += sideOf(f) }
  expect(red / 50_000).toBeGreaterThan(0.48)
  expect(red / 50_000).toBeLessThan(0.52)
  expect(side / 10_000).toBeGreaterThan(0.47)
  expect(side / 10_000).toBeLessThan(0.53)
})
test('lưu số cánh đỏ của từng lượt', () => {
  let s = rules.start
  for (const a of [{ type: 'go', guess: 0, got: [true, true, true, false, false] }, { type: 'stop' }, { type: 'next' }] as const) s = rules.step(s, a as never)
  expect(s.tally).toEqual([1, 0])
  expect(toResult(s)).toEqual({ medals: 0, stats: { ra: ['do'], doan: ['do'], canhDo: [3], docSai: 0 } })
})
