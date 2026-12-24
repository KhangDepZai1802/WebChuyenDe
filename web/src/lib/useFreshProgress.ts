'use client'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

const known = new Map<string, number>()

/** Ghi nhận em đã có ít nhất chừng này lượt chơi trên máy chủ. */
export const notePlays = (userId: string, plays: number) => void known.set(userId, Math.max(plays, known.get(userId) ?? 0))

/** Bấm Back hay Forward thì Next đưa lại trang cũ trong bộ nhớ. Thấy trang cũ hơn điều đã biết thì tải lại. */
export function useFreshProgress(userId: string, plays: number) {
  const router = useRouter()
  useEffect(() => {
    if (plays < (known.get(userId) ?? 0)) router.refresh()
    else notePlays(userId, plays)
  }, [router, userId, plays])
}
