import { useCallback, useEffect, useRef, useState } from 'react'

const MOST = 3, CALM = 30_000

/**
 * Trình duyệt chỉ cho khoảng 16 cảnh 3D cùng chạy, tính gộp mọi thẻ; quá số đó thì cảnh cũ nhất bị tắt.
 * `round` tăng lên là lúc dựng lại cảnh. `lost()` hẹn dựng lại khi em đang xem thẻ này, trả về false nếu mất quá nhiều lần liền thì thôi.
 */
export function useRevive() {
  const [round, setRound] = useState(0), times = useRef<number[]>([]), stop = useRef<() => void>(undefined)
  useEffect(() => () => stop.current?.(), [])
  const lost = useCallback(() => {
    stop.current?.()
    const now = performance.now()
    times.current = [...times.current.filter(t => now - t < CALM), now]
    if (times.current.length > MOST) return false
    const wake = () => {
      if (document.hidden) return
      stop.current?.()
      setRound(r => r + 1)
    }
    const t = setTimeout(wake, 200)
    document.addEventListener('visibilitychange', wake)
    stop.current = () => { clearTimeout(t); document.removeEventListener('visibilitychange', wake) }
    return true
  }, [])
  return { round, lost }
}
