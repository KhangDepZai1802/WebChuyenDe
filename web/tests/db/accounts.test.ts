import type { SupabaseClient } from '@supabase/supabase-js'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { admin, login, PASSWORD, person, playTo, wipe, type Person } from '../helpers'

// Chỉ thay chỗ đọc cookie của trình duyệt; phân quyền và cơ sở dữ liệu đều là thật.
let current: SupabaseClient
vi.mock('@/lib/supabase/server', () => ({ createServer: async () => current }))
const { createStudents, updateStudent, deleteStudent } = await import('@/app/giao-vien/tai-khoan/actions')

let A: Person, T: Person
beforeEach(async () => {
  await wipe()
  ;[A, T] = await Promise.all([person('minhan', 'Minh An'), person('cogiao', 'Cô Giáo', 'teacher')])
  current = T.db
})
const S = (username: string, name = 'Em ' + username, password = 'taodo123') => ({ username, name, password })
const students = async () => (await admin.from('profiles').select('username').eq('role', 'student').order('username')).data!.map(p => p.username)

describe('tạo', () => {
  test('em trùng tên đăng nhập báo riêng, các em khác vẫn được tạo', async () => {
    expect(await createStudents([S('giahuy'), S('minhan'), S('baongoc')])).toEqual([
      { username: 'giahuy', ok: true }, { username: 'minhan', ok: false, error: 'taken' }, { username: 'baongoc', ok: true }])
    await login('giahuy', 'taodo123')
  })
  test('gửi hai lần cùng danh sách không tạo thêm', async () => {
    await Promise.all([createStudents([S('giahuy')]), createStudents([S('giahuy')])])
    expect(await students()).toEqual(['giahuy', 'minhan'])
  })
  test('thông tin sai quy định bị từ chối', async () => {
    const out = await createStudents([S('ab'), S('hople', '  '), S('hople', 'Tên', '12345'), S('hople', 'a'.repeat(61)), null as never])
    expect(out.map(r => r.error)).toEqual(['invalid', 'invalid', 'invalid', 'invalid', 'invalid'])
    expect(await students()).toEqual(['minhan'])
  })
})

describe('sửa và xóa', () => {
  test('đổi tên đăng nhập và tên hiển thị, kết quả chơi giữ nguyên', async () => {
    await playTo(A.db, 2)
    expect(await updateStudent(A.id, { username: 'minhan2', name: 'Minh Ân' })).toBe('ok')
    await login('minhan2')
    await expect(login('minhan')).rejects.toThrow()
    expect((await admin.from('leaderboard').select('name, done').eq('id', A.id)).data).toEqual([{ name: 'Minh Ân', done: 2 }])
  })
  test('đặt mật khẩu mới thì mật khẩu cũ hết dùng được', async () => {
    expect(await updateStudent(A.id, { password: 'chuoi456' })).toBe('ok')
    await login('minhan', 'chuoi456')
    await expect(login('minhan', PASSWORD)).rejects.toThrow()
  })
  test('trùng tên hoặc sai quy định', async () => {
    await createStudents([S('giahuy')])
    expect(await updateStudent(A.id, { username: 'giahuy' })).toBe('taken')
    expect(await updateStudent(A.id, { password: '123' })).toBe('invalid')
    expect(await updateStudent(A.id, { name: '' })).toBe('invalid')
    await login('minhan')
  })
  test('xóa em thì kết quả mất theo', async () => {
    await playTo(A.db, 1)
    expect(await deleteStudent(A.id)).toBe('ok')
    expect((await admin.from('plays').select('id')).data).toEqual([])
    expect(await students()).toEqual([])
  })
  test('không đụng được vào tài khoản giáo viên', async () => {
    expect(await updateStudent(T.id, { name: 'X' })).toBe('failed')
    expect(await deleteStudent(T.id)).toBe('failed')
    expect(await deleteStudent('khong-phai-ma')).toBe('failed')
    await login('cogiao')
  })
})

test('học sinh gọi thẳng chức năng giáo viên thì bị đưa về trang chủ', async () => {
  current = A.db
  for (const call of [() => createStudents([S('giahuy')]), () => updateStudent(A.id, { name: 'X' }), () => deleteStudent(A.id)])
    await expect(call()).rejects.toMatchObject({ digest: expect.stringContaining('NEXT_REDIRECT') })
  expect(await students()).toEqual(['minhan'])
})
