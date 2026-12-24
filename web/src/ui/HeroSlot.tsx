'use client'
import { useEffect, useRef, useState } from 'react'
import type { HeroClip, HeroView } from '@/three/hero'
import css from './hero.module.css'
import { useRevive } from './useRevive'

export type { HeroClip }

/** Chỗ đứng của Tí Nghé: hiện ảnh trước, phần 3D tải xong thì thay vào. Máy không chạy được 3D thì vẫn còn ảnh. */
export function HeroSlot({ clip = 'Idle', size = 230, follow = false }: { clip?: HeroClip; size?: number | string; /** Quay mặt theo con trỏ chuột. */ follow?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null), view = useRef<HeroView | null>(null), want = useRef(clip)
  const [live, setLive] = useState(false), { round, lost } = useRevive()
  useEffect(() => {
    let gone = false
    import('@/three/hero')
      .then(m => (gone || !canvas.current ? null : m.createHero(canvas.current, () => { setLive(false); lost() })))
      .then(v => {
        if (!v) return
        if (gone) return v.dispose()
        view.current = v
        v.play(want.current)
        setLive(true)
      })
      .catch(e => console.warn('Không dựng được Tí Nghé 3D, dùng ảnh thay thế.', e))
    return () => {
      gone = true
      view.current?.dispose()
      view.current = null
    }
  }, [round, lost])
  useEffect(() => {
    want.current = clip
    view.current?.play(clip)
  }, [clip])
  useEffect(() => {
    if (!follow) return
    const look = (e: PointerEvent) => {
      const r = canvas.current?.getBoundingClientRect()
      if (r && e.pointerType === 'mouse') view.current?.look(Math.max(-1, Math.min(1, (e.clientX - r.x - r.width / 2) / (innerWidth * 0.5))))
    }
    addEventListener('pointermove', look, { passive: true })
    return () => removeEventListener('pointermove', look)
  }, [follow])
  return (
    <div className={css.slot} style={{ width: size, height: size }} data-live={live} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh nhỏ, không cần tối ưu qua máy chủ */}
      <img src="/images/ti-nghe.webp" alt="" />
      <canvas key={round} ref={canvas} />
    </div>
  )
}
