import { expect, test } from 'vitest'
import { isValidUsername, normalizeUsername, parseNames, suggestPassword, suggestUsername } from './account'

const none = new Set<string>()

test('gợi ý tên đăng nhập từ hai chữ cuối, không dấu', () => {
  expect(suggestUsername('Nguyễn Minh An', none)).toBe('minhan')
  expect(suggestUsername('Đỗ Đăng', none)).toBe('dodang')
})
test('trùng thì thêm số', () => {
  expect(suggestUsername('Trần Minh Ân', new Set(['minhan']))).toBe('minhan2')
  expect(suggestUsername('Trần Minh Ân', new Set(['minhan', 'minhan2']))).toBe('minhan3')
})
test('tên quá ngắn hoặc không có chữ vẫn ra tên hợp lệ', () => {
  expect(suggestUsername('An', none)).toBe('hsan')
  expect(suggestUsername('🌸', none)).toBe('hocsinh')
})
test('tên rất dài vẫn hợp lệ, kể cả khi thêm số', () => {
  const name = 'Christopher Alexanderson Nguyenphuoc', first = suggestUsername(name, none)
  expect(isValidUsername(first)).toBe(true)
  const second = suggestUsername(name, new Set([first]))
  expect(isValidUsername(second)).toBe(true)
  expect(second).not.toBe(first)
})
test('gõ hoa, có dấu, thừa khoảng trắng vẫn ra cùng tên đăng nhập', () => {
  expect(normalizeUsername('  Minh An ')).toBe('minhan')
  expect(normalizeUsername('Minh Ân')).toBe('minhan')
})
test('quy định tên đăng nhập 3 đến 20 ký tự', () => {
  expect(['ab', 'abc', 'a.b2', 'a'.repeat(21), 'minh an', 'Minh'].map(isValidUsername)).toEqual([false, true, true, false, false, false])
})
test('đọc danh sách dán từ Excel hoặc Zalo', () => {
  expect(parseNames('1. Nguyễn An\n\n 2)\tTrần Bình \r\n3\tLê Chi\t4A\n')).toEqual(['Nguyễn An', 'Trần Bình', 'Lê Chi'])
  expect(parseNames('- Phạm  Dung\n5/ Võ Em')).toEqual(['Phạm Dung', 'Võ Em'])
})
test('mật khẩu gợi ý dễ đọc, đủ dài', () => {
  expect(suggestPassword(() => 0)).toMatch(/^[a-z]{4,8}\d{3}$/)
  expect(suggestPassword(() => 0.999999)).toMatch(/^[a-z]{4,8}\d{3}$/)
  expect(new Set(Array.from({ length: 50 }, () => suggestPassword())).size).toBeGreaterThan(40)
})
