'use client'
import { useMemo, useState, type ReactNode, type Ref } from 'react'
import { Medal } from '@/ui/Medals'
import { Confetti } from './Confetti'
import css from './turns.module.css'
import type { Look } from './view'

/** Pháo giấy và huy chương của bản phẳng. */
export function useParty() {
  const [party, setParty] = useState({ n: 0, medal: false })
  const acts = useMemo(() => ({
    win: () => setParty(p => ({ n: p.n + 1, medal: true })),
    cheer: () => setParty(p => ({ n: p.n + 1, medal: false })),
    wave() {},
  }), [])
  return { party, acts }
}
/** Khung bản phẳng: hình của trò, Tí Nghé đứng góc, hiệu ứng ăn mừng. */
export function FlatRoom({ look, party, children, ref }: { look: Look; party: { n: number; medal: boolean }; children: ReactNode; ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className={css.flat} data-flat={look}>
      {children}
      {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh nhỏ */}
      <img src="/images/ti-nghe.webp" alt="" />
      {party.n > 0 && <Confetti key={party.n} />}
      {party.medal && <span key={-party.n} className={css.prize}><Medal size={110} /></span>}
    </div>
  )
}
