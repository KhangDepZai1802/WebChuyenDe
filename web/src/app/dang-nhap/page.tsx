import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getUser } from '@/lib/session'
import { LoginForm } from './LoginForm'

export const metadata: Metadata = { title: 'Đăng nhập · Hội Chợ Toán Học' }

export default async function Page() {
  if (await getUser()) redirect('/')
  return <LoginForm />
}
