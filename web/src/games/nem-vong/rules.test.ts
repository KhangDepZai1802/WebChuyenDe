import { expect, test } from 'vitest'
import { ITEMS, landing, needed, pull, rules, throwRing, toResult, type Toss } from './rules'

const run = (list: Toss[]) => list.reduce((s, got) => [{ type: 'go', got }, { type: 'stop' }, { type: 'next', cond: null }].reduce((x, a) => rules.step(x, a as never), s), rules.start)

test('ba vịt, hai chai, một cúp', () => {
  expect([0, 1, 2].map(k => ITEMS.filter(i => i.kind === k).length)).toEqual([3, 2, 1])
})
test('ngắm đúng thì vòng lọt vào món nào cũng được, kể cả cúp đang chạy', () => {
  ITEMS.forEach((item, i) => {
    for (const clock of [0, 1.7, 4.2, 8]) expect(throwRing(needed(item, clock), clock, []), `món ${i} lúc ${clock}`).toMatchObject({ item: i, row: item.kind })
  })
})
test('đã có vòng nằm sẵn thì vẫn ném thêm được', () => {
  let hist: Toss[] = []
  for (let n = 0; n < 5; n++) hist = [...hist, throwRing(needed(ITEMS[1], 0), 0, hist)]
  expect(hist.map(h => h.item)).toEqual([1, 1, 1, 1, 1])
})
test('kéo ngắn quá hay dài quá thì trượt và nói được vì sao', () => {
  const near = throwRing({ p: 0, yaw: 0 }, 0, []), far = throwRing({ p: 1, yaw: 0.25 }, 0, [])
  expect([near.row, far.row]).toEqual([3, 3])
  expect(near.why).toMatch(/Nhẹ tay|Chạm/)
  expect(far.why).toMatch(/Mạnh tay|Chạm/)
})
test('vòng đỏ báo trước nằm ngay dưới món sẽ trúng', () => {
  for (const item of ITEMS.filter(i => i.kind < 2)) {
    const at = landing(needed(item, 0))!
    expect(Math.hypot(at.x - item.x, at.z - item.z)).toBeLessThan(0.2)
    expect(at.y).toBeCloseTo(item.y, 1)
  }
})
test('kéo dài thì bay xa, kéo lệch trái thì sang phải', () => {
  expect(pull(0, 165).p).toBe(1)
  expect(pull(-60, 90).yaw).toBeGreaterThan(0)
})
test('mỗi loại trúng lần đầu được một huy chương', () => {
  const toss = (row: number): Toss => ({ p: 0, yaw: 0, clock: 0, item: row < 3 ? row * 3 % 6 : null, row, touched: null, why: null })
  expect(run([toss(0), toss(0)]).medals).toEqual([true, false, false])
  expect(toResult(run([toss(0), toss(2), toss(1), toss(3)]))).toEqual({ medals: 3, stats: { ra: ['vit', 'cup', 'chai', 'truot'], docSai: 0 } })
})
test('hỏi kết quả nhiều nhất, có hai kết quả bằng nhau thì hỏi số lần trượt', () => {
  expect(rules.quiz([5, 2, 1, 2])).toMatchObject({ ask: 'Kết quả nào xảy ra nhiều lần nhất?', key: 0 })
  const q = rules.quiz([4, 1, 1, 4])
  expect(q.ask).toBe('Em ném trượt mấy lần?')
  expect(q.answers[q.key]).toBe('4 lần')
  expect(rules.quiz([5, 5, 0, 0]).answers).toEqual(['0 lần', '1 lần', '2 lần'])
})
