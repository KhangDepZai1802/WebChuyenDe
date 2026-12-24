import { expect, test } from 'vitest'
import { createWheelGate, swipeDir } from './pager'

test('một nấc bánh xe là một màn', () => {
  const g = createWheelGate()
  expect(g.feed(100, 0, false)).toBe(1)
  expect(g.feed(-100, 2000, false)).toBe(-1)
})
test('lăn dồn nhiều nấc liền tay vẫn chỉ qua một màn', () => {
  const g = createWheelGate(), got = [0, 60, 120, 180, 240].map((t, i) => g.feed(100, t, i > 0))
  expect(got).toEqual([1, 0, 0, 0, 0])
})
test('bàn di chuột: đà trôi sau cú vuốt không làm nhảy thêm màn', () => {
  const g = createWheelGate()
  let hits = 0
  for (let t = 0; t < 2400; t += 16) hits += g.feed(Math.max(1, 60 * Math.exp(-t / 500)), t, t > 100 && t < 1200)
  expect(hits).toBe(1)
})
test('vuốt cú mới khi đà cũ còn trôi thì vẫn nhận', () => {
  const g = createWheelGate()
  for (let t = 0; t < 1400; t += 16) g.feed(Math.max(2, 60 * Math.exp(-t / 300)), t, t < 1200)
  expect(g.feed(70, 1410, false)).toBe(1)
})
test('chạm nhẹ bàn di chuột chưa đủ một cú thì đứng yên', () => {
  const g = createWheelGate()
  expect([2, 3, 2].map((d, i) => g.feed(d, i * 16, false))).toEqual([0, 0, 0])
})
test('bánh xe tính theo dòng (Firefox) vẫn được', () => {
  expect(createWheelGate().feed(3 * 16, 0, false)).toBe(1)
})
test('vuốt điện thoại: vuốt dài hoặc hất nhanh mới qua màn', () => {
  expect(swipeDir(-120, 700, 400)).toBe(1) // vuốt lên là đi tiếp
  expect(swipeDir(120, 700, 400)).toBe(-1)
  expect(swipeDir(-35, 700, 80)).toBe(1)
  expect(swipeDir(-20, 700, 60)).toBe(0)
  expect(swipeDir(-40, 700, 600)).toBe(0)
})
