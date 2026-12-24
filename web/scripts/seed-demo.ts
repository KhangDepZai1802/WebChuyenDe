// Tạo vài tài khoản để xem thử trên máy. Chạy lại bao nhiêu lần cũng được, tài khoản đã có thì giữ nguyên.
// Chỉ chạy được với Supabase ở máy. Tên và mật khẩu ghi trong docs/chay-thu-tren-may.md.
import { admin, person, playTo } from '../tests/helpers'

const { data, error } = await admin.from('profiles').select('username, role')
if (error) throw error
const has = (u: string) => data.some(p => p.username === u)
if (!data.some(p => p.role === 'teacher')) await person('cogiao', 'Cô Giáo', 'teacher')
for (const [username, name, done, medals] of [['minhan', 'Minh An', 0, 0], ['baongoc', 'Bảo Ngọc', 4, 2], ['giahuy', 'Gia Huy', 11, 3]] as const) {
  if (!has(username)) await playTo((await person(username, name)).db, done, medals)
}
console.log('Xong. Xem tên đăng nhập và mật khẩu trong docs/chay-thu-tren-may.md')
