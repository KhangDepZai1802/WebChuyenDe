'use client'
import { useEffect, useState } from 'react'
import { FlatRoom, useParty } from '@/stall/FlatRoom'
import type { StageProps } from '@/stall/SceneSlot'
import { RINGS, type BowView } from './look'
import type { Aim, Shot } from './rules'

const FLY_MS = 800, R = 90

/** Bản phẳng: tấm bia nhìn thẳng, mũi tên cắm ở đâu hiện dấu ở đó. */
export function FlatBow({ look, onView }: StageProps<BowView>) {
  const { party, acts } = useParty(), [hits, setHits] = useState<readonly Shot[]>([]), [aim, setAim] = useState<Aim | null>(null)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    onView({
      cheer: acts.cheer,
      wave: acts.wave,
      set: setHits,
      aim: setAim,
      clock: () => 0,
      play(got, done) {
        clearTimeout(timer)
        setAim(null)
        timer = setTimeout(() => {
          setHits(list => [...list, got])
          done()
        }, FLY_MS)
      },
      react: (_, medal) => { if (medal) acts.win() },
      demo() {},
    })
    return () => {
      clearTimeout(timer)
      onView(null)
    }
  }, [onView, acts])
  const far = aim ? 26 + aim.p * 60 : 0
  return (
    <FlatRoom look={look} party={party}>
      <svg viewBox="0 0 320 250" aria-hidden="true">
        <path d="M0 200h320v50H0z" fill="#8fd06a" /><path d="M112 180l-22 56M208 180l22 56" stroke="#9a6233" strokeWidth="11" strokeLinecap="round" />
        {[...RINGS].reverse().map((c, i) => <circle key={c} cx="160" cy="108" r={R * (5 - i) / 5} fill={c} stroke="#22336b" strokeWidth="1.5" />)}
        {hits.filter(h => h.row < 5).map((h, i) => <circle key={i} cx={160 + h.dx * R / 5} cy={108 - h.dy * R / 5} r="6" fill="#7a3f16" stroke="#fff" strokeWidth="2.5" />)}
        {aim && <g transform={`rotate(${aim.yaw * 90} 160 244)`} stroke="#22336b" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none"><path d={`M160 244v${-far}M150 ${256 - far}l10-13 10 13`} /></g>}
      </svg>
    </FlatRoom>
  )
}
