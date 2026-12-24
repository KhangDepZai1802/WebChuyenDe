import { expect, test } from 'vitest'
import { BALLS, draw, MAX, most, type Counts } from './draw'

test('hộp có 3 đỏ, 2 vàng, 1 xanh và quả nào cũng bốc được như nhau', () => {
  const got: Counts = [0, 0, 0]
  for (let i = 0; i < 6; i++) got[draw((i + .5) / 6)]++
  expect(got).toEqual([3, 2, 1])
  expect(BALLS).toHaveLength(6)
})
test('số ngẫu nhiên sát mép vẫn hợp lệ', () => {
  expect(draw(0)).toBe(0)
  expect(draw(.999999)).toBe(2)
})
test('nói đúng màu ra nhiều nhất, bằng nhau thì nói bằng nhau', () => {
  expect(most([0, 0, 0])).toBe('Chưa bốc lần nào')
  expect(most([1, 0, 0])).toBe('Bốc 1 lần. Đỏ đang nhiều nhất!')
  expect(most([2, 4, 1])).toBe('Bốc 7 lần. Vàng đang nhiều nhất!')
  expect(most([2, 2, 1])).toBe('Bốc 5 lần. Đỏ và vàng đang bằng nhau!')
  expect(most([2, 2, 2])).toBe('Bốc 6 lần. Ba màu đang bằng nhau!')
})
test('bảng đủ chỗ cho số lần bốc tối đa', () => { expect(MAX).toBe(15) })
