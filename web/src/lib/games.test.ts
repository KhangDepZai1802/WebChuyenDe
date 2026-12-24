import { expect, test } from 'vitest'
import { GAMES } from './games'

test('đủ 11 gian theo thứ tự', () => {
  expect(GAMES.map(g => g.no)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])
})
test('chia ba khu 5, 3, 3', () => {
  expect(GAMES.map(g => g.zone)).toEqual([1, 1, 1, 1, 1, 2, 2, 2, 3, 3, 3])
})
test('tên gian đúng bản đồ đã duyệt', () => {
  expect(GAMES[4].name).toBe('Vua Muôn Loài')
})
