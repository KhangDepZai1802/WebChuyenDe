import { randomUUID } from 'node:crypto'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { toEmail } from '@/lib/account'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(url)) throw new Error('Bài kiểm tra này xóa dữ liệu, chỉ được chạy với Supabase trên máy.')

const opts = { auth: { persistSession: false, autoRefreshToken: false } }
export const admin = createClient(url, process.env.SUPABASE_SECRET_KEY!, opts)
export const PASSWORD = 'matkhau-thu-1'

export const anon = () => createClient(url, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, opts)

export async function wipe() {
  const { data, error } = await admin.auth.admin.listUsers({ perPage: 1000 })
  if (error) throw error
  await Promise.all(data.users.map(u => admin.auth.admin.deleteUser(u.id)))
}

export type Person = { id: string; username: string; db: SupabaseClient }

export async function person(username: string, name: string, role: 'student' | 'teacher' = 'student'): Promise<Person> {
  const { data, error } = await admin.auth.admin.createUser({ email: toEmail(username), password: PASSWORD, email_confirm: true, app_metadata: { role, display_name: name } })
  if (error) throw error
  return { id: data.user.id, username, db: await login(username) }
}

export async function login(username: string, password = PASSWORD) {
  const db = anon()
  const { error } = await db.auth.signInWithPassword({ email: toEmail(username), password })
  if (error) throw error
  return db
}

export async function finish(db: SupabaseClient, game: number, medals: number, id: string = randomUUID(), stats: unknown = {}) {
  const { data, error } = await db.rpc('finish_game', { p_id: id, p_game: game, p_medals: medals, p_stats: stats })
  return error ? `lỗi ${error.code}` : (data as string)
}

export async function playTo(db: SupabaseClient, last: number, medals = 1) {
  for (let g = 1; g <= last; g++) if ((await finish(db, g, medals)) !== 'saved') throw new Error(`không lưu được gian ${g}`)
}
