import { expect, test } from 'vitest'
import { whenText } from './when'

const now = new Date('2026-12-24T02:20:00Z') // 9:20 sáng ở Việt Nam
test('hôm nay, hôm qua, ngày khác, tính theo giờ Việt Nam', () => {
  expect(whenText('2026-12-23T17:05:00Z', now)).toBe('hôm nay 0:05')
  expect(whenText('2026-12-23T16:59:00Z', now)).toBe('hôm qua 23:59')
  expect(whenText('2026-12-20T03:00:00Z', now)).toBe('20/12')
  expect(whenText('2025-12-24T03:00:00Z', now)).toBe('24/12/2025')
  expect(whenText(null, now)).toBe('chưa vào chơi')
})
