'use client'
import { signOut } from '@/lib/signOut'

export function SignOutButton() {
  return <button className="btn" onClick={() => void signOut()}>Đổi bạn khác</button>
}
