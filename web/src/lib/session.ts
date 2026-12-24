import 'server-only'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { createServer } from './supabase/server'

export type Role = 'student' | 'teacher'
export type User = { id: string; role: Role; name: string; username: string }

/** Người đang đăng nhập, đã kiểm chữ ký phiên và đọc lại vai trò từ cơ sở dữ liệu. */
export const getUser = cache(async (): Promise<User | null> => {
  const db = await createServer()
  const { data } = await db.auth.getClaims()
  if (!data) return null
  const { data: p, error } = await db.from('profiles').select('id, role, display_name, username').eq('id', data.claims.sub).maybeSingle()
  if (error) throw new Error(`Không đọc được hồ sơ: ${error.message}`)
  return p && { id: p.id, role: p.role as Role, name: p.display_name, username: p.username }
})

export async function requireUser(role?: 'teacher'): Promise<User> {
  const user = await getUser()
  if (!user) redirect('/dang-nhap')
  if (role && user.role !== role) redirect('/')
  return user
}
