'use client'
import { useState } from 'react'
import { saveQueue } from '@/lib/savePlay'
import { signOut } from '@/lib/signOut'
import { Ask } from './Ask'

export function SignOutButton({ userId }: { userId?: string }) {
  const [asking, setAsking] = useState(false)
  const waiting = () => !!userId && saveQueue().pending(userId).length > 0
  return (
    <>
      <button className="btn" onClick={() => (waiting() ? setAsking(true) : void signOut())}>Đổi bạn khác</button>
      {asking && <Ask text="Kết quả em vừa chơi chưa lưu xong. Đổi bạn bây giờ thì lần sau em phải đăng nhập lại đúng máy này mới lưu tiếp được."
        stay="Chờ lưu xong" leave="Vẫn đổi bạn" onStay={() => setAsking(false)} onLeave={() => void signOut()} />}
    </>
  )
}
