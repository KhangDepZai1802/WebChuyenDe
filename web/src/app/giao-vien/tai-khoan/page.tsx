import type { Metadata } from 'next'
import { requireUser } from '@/lib/session'
import { createServer } from '@/lib/supabase/server'
import { Accounts } from './Accounts'

export const metadata: Metadata = { title: 'Tài khoản · Hội Chợ Toán Học' }

export default async function Page() {
  await requireUser('teacher')
  const { data, error } = await (await createServer()).from('profiles').select('id, role, username, display_name')
  if (error) throw new Error(`Không đọc được danh sách: ${error.message}`)
  const students = data
    .filter(p => p.role === 'student')
    .map(p => ({ id: p.id as string, username: p.username as string, name: p.display_name as string }))
    .sort((a, b) => a.name.localeCompare(b.name, 'vi'))
  return <Accounts students={students} usernames={data.map(p => p.username)} />
}
