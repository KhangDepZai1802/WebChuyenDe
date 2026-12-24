'use client'
import { useEffect, useState } from 'react'
import { Medal } from '@/ui/Medals'
import css from './tutorial.module.css'

const PER_SECOND = 35
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Chữ chạy ra dần như đang nói. Đặt `key` theo câu để câu mới chạy lại từ đầu. */
export function ChatBubble({ text, art, tail, onTap, children }: { text: string; art?: 'medal'; tail: 'left' | 'down' | 'none'; onTap?(): void; children?: React.ReactNode }) {
  const chars = [...text]
  const [n, setN] = useState(0)
  const full = n >= chars.length
  useEffect(() => {
    if (full) return
    const t = setTimeout(() => setN(calm() ? chars.length : n + 1), 1000 / PER_SECOND)
    return () => clearTimeout(t)
  }, [n, full, chars.length])

  return (
    <div data-bubble className={css.bubble} data-tail={tail} onClick={e => { if ((e.target as Element).closest('button')) return; if (full) onTap?.(); else setN(chars.length) }}>
      {art === 'medal' && <span className={css.art}><Medal size={34} /><Medal size={42} /><Medal size={34} /></span>}
      <p aria-hidden="true"><span data-typed>{chars.slice(0, n).join('')}</span><span className={css.rest}>{chars.slice(n).join('')}</span></p>
      <p className="sr" aria-live="polite">{text}</p>
      {children}
    </div>
  )
}
