// Thử 45 em đăng nhập trong 60 giây trên Supabase chạy ở máy, với giới hạn giống bản miễn phí trên mạng
// (mỗi địa chỉ mạng dồn được 30 lượt, sau đó thêm 150 lượt mỗi 5 phút). Chạy: npm run thu-dang-nhap [số giây]
import { randomUUID } from 'node:crypto'
import { signIn } from '../src/app/dang-nhap/signIn'
import { toEmail } from '../src/lib/account'
import { admin, anon, PASSWORD } from '../tests/helpers' // tự từ chối nếu không phải Supabase ở máy

const PUPILS = 45, SECONDS = Number(process.argv[2] ?? 60), tag = 'tai' + randomUUID().slice(0, 8)
const names = Array.from({ length: PUPILS }, (_, i) => `${tag}${i}`), ids: string[] = []
let tokens = 30, last = Date.now(), refused = 0
const allowed = () => {
  const now = Date.now()
  tokens = Math.min(30, tokens + (now - last) / 1000 * (150 / 300))
  last = now
  if (tokens < 1) { refused++; return false }
  tokens--
  return true
}
try {
  for (let i = 0; i < PUPILS; i += 9) await Promise.all(names.slice(i, i + 9).map(async n => {
    const { data, error } = await admin.auth.admin.createUser({ email: toEmail(n), password: PASSWORD, email_confirm: true, app_metadata: { role: 'student', display_name: n } })
    if (error) throw error
    ids.push(data.user.id)
  }))
  tokens = 30
  last = Date.now()
  const results = await Promise.all(names.map(async (n, i) => {
    await new Promise(r => setTimeout(r, i / PUPILS * SECONDS * 1000))
    const from = Date.now()
    const result = await signIn(n, PASSWORD, { send: async c => (allowed() ? anon().auth.signInWithPassword(c) : { error: Object.assign(new Error('đông quá'), { status: 429 }) }) })
    return { result, ms: Date.now() - from }
  }))
  const ok = results.filter(r => r.result === 'ok').length
  console.log(`${SECONDS} giây: ${ok}/${PUPILS} em vào được, ${refused} lượt bị chặn tạm, chờ lâu nhất ${(Math.max(...results.map(r => r.ms)) / 1000).toFixed(1)} giây`)
  process.exitCode = ok === PUPILS ? 0 : 1
} finally {
  await Promise.all(ids.map(id => admin.auth.admin.deleteUser(id)))
}
