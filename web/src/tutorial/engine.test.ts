import { expect, test, vi } from 'vitest'
import { createEngine } from './engine'
import type { TutorialStep } from './types'

const steps: TutorialStep[] = [
  { say: 'Chào em!', wait: 'next' },
  { say: 'Em bấm nút QUAY nhé!', target: 'quay', wait: { event: 'quay' } },
  { say: 'Trúng ô may mắn rồi!', target: 'ket-qua', wait: 'next' },
]
test('đi hết các bước', () => {
  const e = createEngine(steps), seen = vi.fn()
  e.subscribe(seen)
  e.next(); e.emit('quay'); e.next()
  expect([e.step, e.done]).toEqual([3, true])
  expect(seen).toHaveBeenCalledTimes(3)
})
test('bước cần bấm thì phải làm đúng việc mới qua', () => {
  const e = createEngine(steps)
  e.next(); e.next(); e.emit('thoat')
  expect(e.step).toBe(1)
})
test('làm sớm hơn bước của nó thì không tính', () => {
  const e = createEngine(steps)
  e.emit('quay'); e.next()
  expect(e.step).toBe(1)
})
test('bỏ qua là xong, sau đó không nhảy lung tung', () => {
  const e = createEngine(steps)
  e.skip(); e.next(); e.emit('quay'); e.skip()
  expect(e.done).toBe(true)
})
test('không có bước nào thì xong luôn', () => {
  expect(createEngine([]).done).toBe(true)
})
test('câu quá 90 ký tự bị báo lỗi ngay', () => {
  expect(() => createEngine([{ say: 'a'.repeat(91), wait: 'next' }])).toThrow('90')
  expect(() => createEngine([{ say: 'a'.repeat(90), wait: 'next' }])).not.toThrow()
})
