'use server'
import type { AuthError } from '@supabase/supabase-js'
import { isValidPassword, isValidUsername, toEmail } from '@/lib/account'
import { requireUser } from '@/lib/session'
import { createAdmin } from '@/lib/supabase/admin'

export type NewStudent = { name: string; username: string; password: string }
type Problem = 'taken' | 'invalid' | 'failed'
export type Created = { username: string; ok: boolean; error?: Problem }

const goodName = (s: unknown): s is string => typeof s === 'string' && s.trim().length > 0 && s.trim().length <= 60
const goodUsername = (s: unknown): s is string => typeof s === 'string' && isValidUsername(s)
const goodPassword = (s: unknown): s is string => typeof s === 'string' && isValidPassword(s)

function problem(error: AuthError): Problem {
  if (error.code === 'email_exists') return 'taken'
  console.error('Supabase Auth:', error.code, error.message)
  return 'failed'
}

export async function createStudents(list: NewStudent[]): Promise<Created[]> {
  await requireUser('teacher')
  const db = createAdmin(), out: Created[] = []
  for (const s of list) {
    if (!goodName(s?.name) || !goodUsername(s.username) || !goodPassword(s.password)) {
      out.push({ username: String(s?.username ?? ''), ok: false, error: 'invalid' })
      continue
    }
    const { error } = await db.auth.admin.createUser({
      email: toEmail(s.username), password: s.password, email_confirm: true,
      app_metadata: { role: 'student', display_name: s.name.trim() },
    })
    out.push(error ? { username: s.username, ok: false, error: problem(error) } : { username: s.username, ok: true })
  }
  return out
}

const isStudent = async (db: ReturnType<typeof createAdmin>, id: string) =>
  !!(await db.from('profiles').select('id').eq('id', id).eq('role', 'student').maybeSingle()).data

export async function updateStudent(id: string, patch: { name?: string; username?: string; password?: string }): Promise<'ok' | Problem> {
  await requireUser('teacher')
  const { name, username, password } = patch
  if ((name !== undefined && !goodName(name)) || (username !== undefined && !goodUsername(username)) || (password !== undefined && !goodPassword(password))) return 'invalid'
  const db = createAdmin()
  if (!(await isStudent(db, id))) return 'failed'
  // lúc sửa, Supabase chỉ báo lỗi chung chung khi trùng tên nên phải tự kiểm trước
  if (username && (await db.from('profiles').select('id').eq('username', username).neq('id', id).maybeSingle()).data) return 'taken'
  const { error } = await db.auth.admin.updateUserById(id, {
    ...(username && { email: toEmail(username), email_confirm: true }),
    ...(password && { password }),
    ...(name && { app_metadata: { display_name: name.trim() } }),
  })
  return error ? problem(error) : 'ok'
}

export async function deleteStudent(id: string): Promise<'ok' | 'failed'> {
  await requireUser('teacher')
  const db = createAdmin()
  if (!(await isStudent(db, id))) return 'failed'
  const { error } = await db.auth.admin.deleteUser(id)
  if (error) problem(error)
  return error ? 'failed' : 'ok'
}
