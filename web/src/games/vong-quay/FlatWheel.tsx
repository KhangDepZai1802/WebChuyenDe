'use client'
import { useEffect, useRef } from 'react'
import { FlatRoom, useParty } from '@/stall/FlatRoom'
import type { StageProps } from '@/stall/SceneSlot'
import { isCalm } from '@/three/quality'
import { COLORS } from './look'
import { restAngle, slotAt } from './rules'
import { CALM_SPIN_SECS, SPIN_SECS, type WheelView } from './view'

const at = (deg: number, r: number) => [Math.sin(deg * Math.PI / 180) * r, -Math.cos(deg * Math.PI / 180) * r].map(n => n.toFixed(2)).join(' ')

export function FlatWheel({ look, onView }: StageProps<WheelView>) {
  const wheel = useRef<SVGGElement>(null), box = useRef<HTMLDivElement>(null), { party, acts } = useParty()
  useEffect(() => {
    let angle = 30, timer: ReturnType<typeof setTimeout> | undefined
    const secs = isCalm() ? CALM_SPIN_SECS : SPIN_SECS
    onView({
      ...acts,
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
    })
    return () => {
      clearTimeout(timer)
      onView(null)
    }
  }, [onView, acts])
  return (
    <FlatRoom ref={box} look={look} party={party}>
      <svg viewBox="-110 -122 220 236" aria-hidden="true">
        <circle r="106" fill="#8a5bd6" />
        <g ref={wheel} transform="rotate(-30)">
          {[0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M0 0L${at(i * 60, 96)}A96 96 0 0 1 ${at(i * 60 + 60, 96)}Z`} fill={COLORS[i % 3].color} stroke="#fff" strokeWidth="3" />)}
          <g transform="rotate(90) translate(0 -62)" fill="#2f9e57"><circle cx="-8" cy="-8" r="10" /><circle cx="8" cy="-8" r="10" /><circle cx="-8" cy="8" r="10" /><circle cx="8" cy="8" r="10" /></g>
        </g>
        <circle r="17" fill="#fff" />
        <path d="M-14 -120H14L0 -88Z" fill="#e3364a" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
      </svg>
    </FlatRoom>
  )
}
