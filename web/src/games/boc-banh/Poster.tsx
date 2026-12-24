'use client'
import { useEffect, useState } from 'react'
import { PosterFrame } from '@/stall/PosterFrame'
import { isCalm } from '@/three/quality'
import { BoxStage } from './BoxStage'
import css from './box.module.css'
import { COLORS } from './look'
import { POOL, type Color } from './rules'
import type { BoxView } from './view'

const STARS: Color[] = [1, 0, 2]

/** Lắc hộp, bốc một quả, lần nào cũng trúng để khoe huy chương, khoảng 11 giây lặp lại một lần. */
export function Poster({ actions }: { actions: React.ReactNode }) {
  const [view, setView] = useState<BoxView | null>(null)
  useEffect(() => {
    if (!view) return
    let again: ReturnType<typeof setTimeout> | undefined, n = 0
    const show = () => {
      view.wave(3)
      view.shake(() => view.take(Math.floor(Math.random() * POOL.length), STARS[n++ % 3], () => {
        view.win()
        if (!isCalm()) again = setTimeout(show, 3600)
      }))
    }
    show()
    return () => clearTimeout(again)
  }, [view])
  return (
    <PosterFrame no={2} rule="Bốc 10 lượt. Banh xanh dương, đỏ, tím mỗi màu giấu một huy chương!" scene={<BoxStage look="poster" onView={setView} />} actions={actions}>
      <div className={css.hang} role="img" aria-label="Trong hộp có 3 banh xanh dương, 1 đỏ, 2 tím, 2 vàng">{POOL.map((c, i) => <i key={i} style={{ '--c': COLORS[c].color } as React.CSSProperties} />)}</div>
    </PosterFrame>
  )
}
