'use client'
import { useEffect, useRef, useState } from 'react'
import { Confetti } from '@/stall/Confetti'
import { isCalm } from '@/three/quality'
import { Medal } from '@/ui/Medals'
import { COLORS } from './look'
import { restAngle, slotAt } from './rules'
import { CALM_SPIN_SECS, SPIN_SECS, type Look, type WheelView } from './view'
import css from './wheel.module.css'

const at = (deg: number, r: number) => [Math.sin(deg * Math.PI / 180) * r, -Math.cos(deg * Math.PI / 180) * r].map(n => n.toFixed(2)).join(' ')

/** Vòng quay phẳng cho máy không chạy được 3D, để em vẫn chơi xong gian này. */
export function FlatWheel({ look, onView }: { look: Look; onView(v: WheelView | null): void }) {
  const wheel = useRef<SVGGElement>(null), box = useRef<HTMLDivElement>(null)
  const [party, setParty] = useState({ n: 0, medal: false })
  useEffect(() => {
    let angle = 30, timer: ReturnType<typeof setTimeout> | undefined
    const secs = isCalm() ? CALM_SPIN_SECS : SPIN_SECS
    onView({
      spinTo(slot, done) {
        clearTimeout(timer)
        const from = angle
        angle = restAngle(from, slot)
        delete box.current!.dataset.slot
        // góc mâm tính ngược chiều kim đồng hồ, còn CSS xoay thuận chiều
        wheel.current!.animate([{ transform: `rotate(${-from}deg)` }, { transform: `rotate(${-angle}deg)` }], { duration: secs * 1000, easing: 'cubic-bezier(.12, .6, .2, 1)', fill: 'forwards' })
        timer = setTimeout(() => {
          box.current!.dataset.slot = String(slotAt(angle))
          done()
        }, secs * 1000)
      },
      win: () => setParty(p => ({ n: p.n + 1, medal: true })),
      cheer: () => setParty(p => ({ n: p.n + 1, medal: false })),
      wave() {},
    })
    return () => {
      clearTimeout(timer)
      onView(null)
    }
  }, [onView])
  return (
    <div ref={box} className={css.flat} data-flat={look}>
      <svg viewBox="-110 -122 220 236" aria-hidden="true">
        <circle r="106" fill="#8a5bd6" />
        <g ref={wheel} transform="rotate(-30)">
          {[0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M0 0L${at(i * 60, 96)}A96 96 0 0 1 ${at(i * 60 + 60, 96)}Z`} fill={COLORS[i % 3].color} stroke="#fff" strokeWidth="3" />)}
          <g transform="rotate(90) translate(0 -62)" fill="#2f9e57"><circle cx="-8" cy="-8" r="10" /><circle cx="8" cy="-8" r="10" /><circle cx="-8" cy="8" r="10" /><circle cx="8" cy="8" r="10" /></g>
        </g>
        <circle r="17" fill="#fff" />
        <path d="M-14 -120H14L0 -88Z" fill="#e3364a" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
      </svg>
      {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh nhỏ */}
      <img src="/images/ti-nghe.webp" alt="" />
      {party.n > 0 && <Confetti key={party.n} />}
      {party.medal && <span key={-party.n} className={css.prize}><Medal size={110} /></span>}
    </div>
  )
}
