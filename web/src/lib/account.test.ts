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

test('danh sách Excel tách cột họ và tên thì ghép lại đủ tên', () => {
  expect(parseNames('1\tNguyễn Minh\tAn\n2\tTrần Thị Bảo\tNgọc\n3\tLê Gia\tHuy')).toEqual(['Nguyễn Minh An', 'Trần Thị Bảo Ngọc', 'Lê Gia Huy'])
  expect(parseNames('Nguyễn Văn\tNam')).toEqual(['Nguyễn Văn Nam'])
})
test('bỏ dòng tiêu đề, cột mã, ngày sinh, giới tính, lớp', () => {
  expect(parseNames('STT\tHọ và tên\n1\tNguyễn Minh An')).toEqual(['Nguyễn Minh An'])
  expect(parseNames('1\tHS001\tNguyễn Văn An\tNam\t12/03/2016\n2\tHS002\tLê Thị Bình\tNữ\t01/11/2016')).toEqual(['Nguyễn Văn An', 'Lê Thị Bình'])
  expect(parseNames('STT\tMã HS\tHọ và đệm\tTên\tGiới tính\tLớp\n1\tA1\tNguyễn Văn\tNam\tNam\t4A\n2\tA2\tLê Thị\tBình\tNữ\t4A')).toEqual(['Nguyễn Văn Nam', 'Lê Thị Bình'])
  expect(parseNames('Họ và tên\nTrần Bình')).toEqual(['Trần Bình'])
})
test('cột ghi chú giống nhau cả lớp không bị ghép vào tên', () => {
  expect(parseNames('Nguyễn Văn An\tKinh\nLê Thị Bình\tKinh\nTrần Chi\tKinh')).toEqual(['Nguyễn Văn An', 'Lê Thị Bình', 'Trần Chi'])
})
test('tên một chữ và số thứ tự dính liền vẫn đọc được', () => {
  expect(parseNames('1.An\n2 Bình\nHồ')).toEqual(['An', 'Bình', 'Hồ'])
})
