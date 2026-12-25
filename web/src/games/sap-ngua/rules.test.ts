import { expect, test } from 'vitest'
import { rules, toResult, toss } from './rules'

test('hai mặt ra đều nhau, không phụ thuộc em đoán gì', () => {
  let n = 0
  for (let i = 0; i < 10_000; i++) n += toss()
  expect(n / 10_000).toBeGreaterThan(0.47)
  expect(n / 10_000).toBeLessThan(0.53)
  expect([toss(() => 0), toss(() => 0.49), toss(() => 0.5), toss(() => 0.99)]).toEqual([0, 0, 1, 1])
})
test('lưu mặt đã ra, mặt em đoán và số lần đọc bảng sai', () => {
  let s = rules.start
  for (const [guess, got] of [[0, 0], [1, 0], [1, 1]] as const) for (const a of [{ type: 'go', guess, got }, { type: 'stop' }, { type: 'next' }] as const) s = rules.step(s, a)
  expect(toResult(s)).toEqual({ medals: 1, stats: { ra: ['sap', 'sap', 'ngua'], doan: ['sap', 'ngua', 'ngua'], docSai: 0 } })
})
