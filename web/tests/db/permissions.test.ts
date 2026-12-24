import { randomUUID } from 'node:crypto'
import { beforeEach, describe, expect, test } from 'vitest'
import { toEmail } from '@/lib/account'
import { admin, anon, finish, login, person, playTo, wipe, type Person } from '../helpers'

let A: Person, B: Person, T: Person
beforeEach(async () => {
  await wipe()
  ;[A, B, T] = await Promise.all([person('minhan', 'Minh An'), person('baongoc', 'Bảo Ngọc'), person('cogiao', 'Cô Giáo', 'teacher')])
})
const count = async (id: string) => (await admin.from('plays').select('id', { count: 'exact', head: true }).eq('student_id', id)).count

describe('đọc', () => {
  test('học sinh chỉ thấy dữ liệu của mình', async () => {
    await finish(A.db, 1, 2)
    await finish(B.db, 1, 3)
    expect((await A.db.from('profiles').select('username')).data).toEqual([{ username: 'minhan' }])
    expect((await A.db.from('plays').select('student_id')).data).toEqual([{ student_id: A.id }])
    expect((await A.db.from('leaderboard').select('name')).data).toEqual([{ name: 'Minh An' }])
  })
  test('giáo viên thấy cả lớp, bảng xếp hạng không có giáo viên', async () => {
    await finish(A.db, 1, 2)
    expect((await T.db.from('profiles').select('id')).data).toHaveLength(3)
    const { data } = await T.db.from('leaderboard').select('*').order('name')
    expect(data).toMatchObject([
      { name: 'Bảo Ngọc', username: 'baongoc', total: 0, done: 0, plays: 0, last_at: null, best: {} },
      { name: 'Minh An', username: 'minhan', total: 2, done: 1, plays: 1, best: { 1: 2 } },
    ])
  })
  test('chưa đăng nhập thì không đọc được gì', async () => {
    for (const t of ['profiles', 'plays', 'leaderboard']) expect((await anon().from(t).select('*')).data ?? []).toEqual([])
    expect(await finish(anon(), 1, 1)).toBe('lỗi 42501')
  })
})

describe('ghi thẳng vào bảng', () => {
  test('học sinh bị từ chối', async () => {
    await finish(A.db, 1, 1)
    const row = { id: randomUUID(), student_id: A.id, game: 2, medals: 3 }
    expect((await A.db.from('plays').insert(row)).error).not.toBeNull()
    expect((await A.db.from('plays').update({ medals: 3 }).eq('student_id', A.id)).error).not.toBeNull()
    expect((await A.db.from('plays').delete().eq('student_id', A.id)).error).not.toBeNull()
    expect((await A.db.from('profiles').update({ role: 'teacher' }).eq('id', A.id)).error).not.toBeNull()
    expect((await admin.from('plays').select('game, medals').eq('student_id', A.id)).data).toEqual([{ game: 1, medals: 1 }])
  })
  test('học sinh không tự đổi được vai trò, tên hiển thị hay tên đăng nhập', async () => {
    await A.db.auth.updateUser({ data: { display_name: 'X', role: 'teacher' } })
    await A.db.auth.updateUser({ email: toEmail('trumlop') })
    expect((await admin.from('profiles').select('role, username, display_name').eq('id', A.id)).data).toEqual([{ role: 'student', username: 'minhan', display_name: 'Minh An' }])
    await login('minhan')
  })
  test('người lạ không tự đăng ký được', async () => {
    expect((await anon().auth.signUp({ email: 'nguoila@example.com', password: 'matkhau-thu-1' })).error).not.toBeNull()
    expect((await admin.from('profiles').select('id')).data).toHaveLength(3)
  })
})

describe('lưu một lần chơi', () => {
  test('gửi trùng chỉ tính một lần', async () => {
    const id = randomUUID()
    expect(await finish(A.db, 1, 2, id)).toBe('saved')
    expect(await finish(A.db, 1, 2, id)).toBe('duplicate')
    expect(await count(A.id)).toBe(1)
  })
  test('sai thứ tự bị từ chối', async () => {
    await finish(A.db, 1, 2)
    expect(await finish(A.db, 1, 3)).toBe('wrong_order')
    expect(await finish(A.db, 5, 3)).toBe('wrong_order')
    expect(await count(A.id)).toBe(1)
  })
  test('số vô lý bị từ chối', async () => {
    expect(await finish(A.db, 1, 4)).toBe('lỗi 23514')
    expect(await finish(A.db, 1, -1)).toBe('lỗi 23514')
    expect(await finish(A.db, 1, 1, randomUUID(), { x: 'a'.repeat(20_000) })).toBe('lỗi 23514')
    expect(await count(A.id)).toBe(0)
  })
  test('xong 11 gian thì chơi lại được, gian 12 thì không', async () => {
    await playTo(A.db, 11)
    expect(await finish(A.db, 3, 3)).toBe('saved')
    expect(await finish(A.db, 12, 3)).toBe('lỗi 23514')
    expect((await T.db.from('leaderboard').select('total, done, plays').eq('id', A.id)).data).toEqual([{ total: 13, done: 11, plays: 12 }])
  })
  test('bạn khác dùng lại mã lần chơi thì không lưu và không lộ gì', async () => {
    const id = randomUUID()
    await finish(A.db, 1, 2, id)
    expect(await finish(B.db, 1, 2, id)).toBe('forbidden')
    expect(await count(B.id)).toBe(0)
  })
  test('hai máy cùng lưu một gian: chỉ một máy được', async () => {
    const other = await login('minhan')
    const out = await Promise.all([finish(A.db, 1, 1), finish(other, 1, 3)])
    expect(out.sort()).toEqual(['saved', 'wrong_order'])
  })
  test('giáo viên không lưu kết quả', async () => {
    expect(await finish(T.db, 1, 3)).toBe('forbidden')
  })
})

test('sửa tài khoản giữ nguyên kết quả, xóa thì mất theo', async () => {
  await playTo(A.db, 2, 3)
  await admin.auth.admin.updateUserById(A.id, { email: toEmail('minhan2'), app_metadata: { display_name: 'Minh Ân' } })
  expect((await admin.from('profiles').select('role, username, display_name').eq('id', A.id)).data).toEqual([{ role: 'student', username: 'minhan2', display_name: 'Minh Ân' }])
  expect(await count(A.id)).toBe(2)
  await admin.auth.admin.deleteUser(A.id)
  expect(await count(A.id)).toBe(0)
})
test('chỉ có một giáo viên', async () => {
  await expect(person('cogiao2', 'Cô Hai', 'teacher')).rejects.toThrow()
})
