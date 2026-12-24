import { expect, test } from 'vitest'
import { answer, ASKS, hello, LOST, nudges } from './lines'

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
test('em tự gõ câu hỏi: có dấu, không dấu, viết hoa đều hiểu', () => {
  for (const q of ['Huy chương để làm gì?', 'huy chuong de lam gi', 'HUY CHƯƠNG']) expect(answer(q, em).a).toContain('3 huy chương')
  expect(answer('đưa mình ra bản đồ', em).go).toBe(2)
  expect(answer('mình tới lượt nào', em).a).toContain('gian 4: ')
  expect(answer('xác suất là gì', em).a).toContain('dễ xảy ra')
  expect(answer('biểu đồ cột là gì vậy', em).a).toContain('Thống kê')
  expect(answer('em quên mật khẩu', em).a).toContain('thầy cô')
})
test('câu nào trong gợi ý mà em gõ tay cũng được đáp y như vậy', () => {
  for (const x of ASKS.slice(0, 3)) expect(answer(x.q, em)).toMatchObject({ a: x.a })
})
test('không hiểu thì nói thật, không đoán bừa', () => {
  for (const q of ['thủ đô nước Pháp', '???', 'asdf', 'thích ăn chi']) expect(answer(q, em).a).toBe(LOST)
})
test('kể chuyện vui lần sau khác lần trước', () => { expect(answer('kể chuyện vui', em, 0).a).not.toBe(answer('kể chuyện vui', em, 1).a) })
test('em đã xong hết thì hỏi tới lượt gian nào cũng không hỏng', () => { expect(answer('gian nào', { ...em, progress: { ...em.progress, current: null } }).a).toContain('mở hết') })
