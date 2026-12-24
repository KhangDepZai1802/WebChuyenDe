import { expect, test } from 'vitest'
import { ASKS, hello, nudges } from './lines'

const em = { name: 'An', teacher: false, touch: false, progress: { best: {}, done: 3, total: 3, current: 4, plays: 3 } }
test('màn bản đồ: nói đúng gian đang tới lượt', () => {
  expect(hello(2, em)).toContain('gian 4: ')
  expect(nudges(2, em)[0]).toBe('Gian 4 đang chờ em kìa!')
})
test('xong hết 11 gian thì mời chơi lại', () => { expect(hello(2, { ...em, progress: { ...em.progress, current: null } })).toContain('chơi lại') })
test('giáo viên thì không bị nhắc tới lượt', () => {
  expect(hello(2, { ...em, teacher: true })).toContain('gian nào cũng vào được')
  expect(nudges(2, { ...em, teacher: true })[0]).not.toContain('Gian 4')
})
test('điện thoại thì nhắc vuốt, máy tính thì nhắc lăn chuột', () => {
  expect(hello(0, { ...em, touch: true })).toContain('Vuốt lên')
  expect(hello(0, em)).toContain('Lăn chuột')
})
test('mỗi màn đều có câu nhắc, câu hỏi nào cũng có lời đáp', () => {
  for (const m of [0, 1, 2] as const) expect(nudges(m, em).length).toBeGreaterThan(1)
  for (const a of ASKS) expect(a.a.length).toBeGreaterThan(5)
})
