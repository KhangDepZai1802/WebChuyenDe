'use client'
import { useEffect, useRef, useState } from 'react'
import { FlatRoom, useParty } from '@/stall/FlatRoom'
import type { StageProps } from '@/stall/SceneSlot'
import css from './box.module.css'
import { COLORS } from './look'
import type { Color } from './rules'
import type { BoxView } from './view'

const SPOTS = [[-46, 24], [-15, 28], [17, 28], [47, 23], [-31, -4], [0, 0], [32, -4], [2, -31]]
const SHAKE_MS = 900, SHOW_MS = 1100

/** Hộp banh phẳng cho máy không chạy được 3D. */
export function FlatBox({ look, onView }: StageProps<BoxView>) {
  const dome = useRef<SVGCircleElement>(null), pick = useRef<((at: number) => void) | null>(null), { party, acts } = useParty()
  const [out, setOut] = useState<{ at: number; color: Color; done: boolean } | null>(null)
  const [hot, setHot] = useState<number | null>(null), [open, setOpen] = useState(false), [shakes, setShakes] = useState(0)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const ask: BoxView['ask'] = f => {
      pick.current = f
      setOpen(!!f)
      setHot(null)
    }
    onView({
      ...acts,
      shake(done) {
        clearTimeout(timer)
        ask(null)
        setOut(null)
        setShakes(n => n + 1)
        timer = setTimeout(done, SHAKE_MS)
      },
      ask,
      hint: setHot,
      take(at, color, done) {
        clearTimeout(timer)
        ask(null)
        setOut({ at, color, done: false })
        timer = setTimeout(() => {
          setOut({ at, color, done: true })
          done()
        }, SHOW_MS)
      },
      rest: () => setOut(null),
      area: () => dome.current?.getBoundingClientRect() ?? null,
    })
    return () => {
      clearTimeout(timer)
      onView(null)
    }
  }, [onView, acts])
  return (
    <FlatRoom look={look} party={party}>
      <svg viewBox="-110 -112 220 236" aria-hidden="true" data-mau={out?.done ? out.color : undefined}>
        <path d="M-78 58H78L62 112H-62Z" fill="#f2608f" /><rect x="-86" y="50" width="172" height="16" rx="8" fill="#fff1d6" /><circle cy="88" r="15" fill="#7b2348" stroke="#ffc928" strokeWidth="5" />
        <rect x="-32" y="-98" width="64" height="16" rx="8" fill="#f2608f" /><circle cy="-101" r="7" fill="#ffc928" />
        <circle ref={dome} cy="-14" r="80" fill="#eafaff" stroke="#fff" strokeWidth="5" />
        <g key={shakes} className={css.pile} data-open={open || undefined}>
          {SPOTS.map(([x, y], i) => out?.at !== i && <g key={i} transform={`translate(${x} ${y})`} onClick={() => pick.current?.(i)}><circle r="16.500" fill="#8d95b0" stroke={hot === i ? '#ffc928' : '#fff'} strokeWidth={hot === i ? 5 : 2} /><text y="8" className={css.mark}>?</text></g>)}
        </g>
        {out && <g className={css.out}><circle cy="-8" r="46" fill="#8d95b0" /><circle cy="-8" r="46" fill={COLORS[out.color].color} className={css.tint} /><circle cy="-8" r="46" fill="none" stroke="#fff" strokeWidth="4" /></g>}
      </svg>
    </FlatRoom>
  )
}
