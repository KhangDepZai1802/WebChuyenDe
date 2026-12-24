// Tạo tài khoản giáo viên duy nhất, hoặc đặt lại mật khẩu khi giáo viên quên. Mật khẩu gõ ngay trong cửa sổ lệnh, không hiện ra và không nằm trong lịch sử lệnh.
// Trên máy:  npm run tao-giao-vien
// Trên mạng: npm run tao-giao-vien -- .env.mang
import { createInterface } from 'node:readline'
import { Writable } from 'node:stream'
import { isValidPassword, isValidUsername, normalizeUsername, toEmail } from '../src/lib/account'
import { createAdmin } from '../src/lib/supabase/admin'

process.loadEnvFile(process.argv[2] ?? '.env.local')

let hidden = false
const output = new Writable({ write(chunk, _, done) { if (!hidden) process.stdout.write(chunk); done() } })
const rl = createInterface({ input: process.stdin, output, terminal: process.stdin.isTTY })
const lines = rl[Symbol.asyncIterator]()
async function ask(question: string, secret = false) {
  process.stdout.write(question)
  hidden = secret
  const { value } = await lines.next()
  hidden = false
  if (secret) process.stdout.write('\n')
  return String(value ?? '')
}
const stop = (message: string): never => {
  console.error(message)
  process.exit(1)
}

const db = createAdmin()
console.log('Máy chủ:', process.env.NEXT_PUBLIC_SUPABASE_URL)
const { data, error } = await db.from('profiles').select('id, username').eq('role', 'teacher')
if (error) stop(`Không kết nối được cơ sở dữ liệu: ${error.message}`)
async function askPassword() {
  const password = await ask('Mật khẩu (không hiện khi gõ): ', true)
  if (!isValidPassword(password)) stop('Mật khẩu cần ít nhất 6 ký tự.')
  if (password !== (await ask('Gõ lại mật khẩu: ', true))) stop('Hai lần gõ không giống nhau.')
  return password
}
// chỉ có một giáo viên: đã có rồi thì đây là đường đặt lại mật khẩu khi quên
if (data!.length) {
  const { id, username } = data![0]
  if (normalizeUsername(await ask(`Đã có tài khoản giáo viên "${username}". Gõ lại tên đó để đặt mật khẩu mới, hoặc Enter để thôi: `)) !== username) stop('Không đổi gì.')
  const { error } = await db.auth.admin.updateUserById(id, { password: await askPassword() })
  if (error) stop(`Chưa đổi được: ${error.message}`)
  console.log('Đã đặt mật khẩu mới.')
  process.exit(0)
}

const name = (await ask('Tên hiển thị (ví dụ: Cô Lan): ')).trim()
const username = normalizeUsername(await ask('Tên đăng nhập: '))
if (!name || name.length > 60) stop('Tên hiển thị cần từ 1 đến 60 ký tự.')
if (!isValidUsername(username)) stop('Tên đăng nhập cần 3 đến 20 ký tự, gồm chữ thường, số và dấu chấm.')
const password = await askPassword()

const made = await db.auth.admin.createUser({ email: toEmail(username), password, email_confirm: true, app_metadata: { role: 'teacher', display_name: name } })
if (made.error) stop(`Chưa tạo được: ${made.error.message}`)
console.log(`Xong! Đăng nhập bằng tên: ${username}`)
rl.close()
