'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { saveQueue } from '@/lib/savePlay'
import type { SaveState } from '@/lib/saveQueue'

/** Gửi nốt kết quả còn chờ trên máy và báo cho em biết khi chưa gửi được. */
export function SaveNotice({ userId }: { userId: string }) {
  const router = useRouter()
  const [state, setState] = useState<SaveState>('saved')
  useEffect(() => saveQueue().watch(userId, s => {
    setState(s)
    if (s === 'saved' || s === 'elsewhere') router.refresh()
  }), [userId, router])
  if (state === 'saved' || state === 'elsewhere') return null
  return <p className="notice" role="alert">{state === 'login' ? 'Kết quả vừa chơi chưa lưu được. Em bấm “Đổi bạn khác” rồi đăng nhập lại nhé.' : 'Kết quả vừa chơi chưa lưu được, mình đang thử lại.'}</p>
}
