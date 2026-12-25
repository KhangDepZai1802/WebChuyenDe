'use client'
import { useEffect, useRef, useState } from 'react'
import { FlatRoom, useParty } from '@/stall/FlatRoom'
import type { StageProps } from '@/stall/SceneSlot'
import css from './flat.module.css'
import type { KickView } from './look'
import type { Kick } from './rules'

const FLY_MS = 900, X = [75, 160, 245]

/** Bản phẳng: khung thành nhìn thẳng, ba vòng để chọn hướng. */
export function FlatGoal({ look, onView }: StageProps<KickView>) {
  const pick = useRef<((to: number) => void) | null>(null), { party, acts } = useParty()
  const [kick, setKick] = useState<Kick | null>(null), [open, setOpen] = useState(false), [hot, setHot] = useState<number | null>(null)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    onView({
      cheer: acts.cheer,
      wave: acts.wave,
      set: () => setKick(null),
      ask(f) {
        pick.current = f
        setOpen(!!f)
      },
      hint: setHot,
      play(got, done) {
        clearTimeout(timer)
        setKick(got)
        timer = setTimeout(done, FLY_MS)
      },
      react: (_, medal) => { if (medal) acts.win() },
      demo() {},
    })
    return () => {
      clearTimeout(timer)
      onView(null)
    }
  }, [onView, acts])
  const saved = kick && kick.to === kick.dive, side = kick ? kick.dive - 1 : 0
  return (
    <FlatRoom look={look} party={party}>
      <svg className={css.goal} viewBox="0 0 320 230" aria-hidden="true">
        <path d="M0 150h320v80H0z" fill="#8fd06a" />
        <path d="M28 150V34h264v116" fill="#ffffff55" />
        <path d="M28 57h264M28 80h264M28 103h264M28 126h264M61 34v116M94 34v116M127 34v116M160 34v116M193 34v116M226 34v116M259 34v116" stroke="#fff" strokeWidth="2" opacity=".7" />
        <path d="M28 152V34h264v118" fill="none" stroke="#fff" strokeWidth="9" strokeLinejoin="round" />
        {open && X.map((x, i) => <circle key={x} cx={x} cy="92" r={hot === i ? 34 : 30} fill="#ffee9666" stroke={hot === i ? '#ffc62e' : '#22336b'} strokeWidth="6" strokeDasharray="16 10" onClick={() => pick.current?.(i)} />)}
        <g className={css.move} style={{ transform: `translate(${160 + side * 72}px, ${side ? 112 : 118}px) rotate(${side * 62}deg)` }}>
          <ellipse cx="0" cy="24" rx="20" ry="17" fill="#ffc62e" /><ellipse cx="-24" cy="6" rx="9" ry="11" fill="#e8323f" /><ellipse cx="24" cy="6" rx="9" ry="11" fill="#e8323f" />
          <circle cx="-19" cy="-26" r="9" fill="#2d2b3a" /><circle cx="19" cy="-26" r="9" fill="#2d2b3a" /><ellipse cx="0" cy="-10" rx="27" ry="23" fill="#fff" />
          <ellipse cx="-11" cy="-10" rx="8" ry="9" fill="#2d2b3a" /><ellipse cx="11" cy="-10" rx="8" ry="9" fill="#2d2b3a" /><circle cx="-10" cy="-11" r="3" fill="#fff" /><circle cx="10" cy="-11" r="3" fill="#fff" />
          <ellipse cx="0" cy="1" rx="4" ry="3" fill="#2d2b3a" />
        </g>
        <g className={css.move} style={{ transform: kick ? `translate(${X[kick.to] + (saved ? (kick.to - 1) * 22 : 0)}px, ${saved ? 88 : 74}px) scale(.72)` : 'translate(160px, 200px)' }}>
          <circle r="17" fill="#fff" stroke="#22336b" strokeWidth="3" /><path d="M0-8l8 6-3 9h-10l-3-9z" fill="#22336b" />
        </g>
      </svg>
    </FlatRoom>
  )
}
