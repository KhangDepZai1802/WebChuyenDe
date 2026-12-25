'use client'
import { useEffect, useState } from 'react'
import { FlatRoom, useParty } from '@/stall/FlatRoom'
import type { StageProps } from '@/stall/SceneSlot'
import { PICS, STRIPES, type TossView } from './look'
import { ITEMS, landing, tierAt, type Aim, type Toss } from './rules'

const FLY_MS = 900, TIERS = [[0.42, 192, '#e8656f'], [0.85, 146, '#f3a24a'], [1.28, 100, '#7cc36a']] as const
const X = (x: number) => 160 + x * 62, Y = (z: number) => TIERS.find(([y]) => y === tierAt(z))?.[1] ?? 222

/** Bản phẳng: ba bậc nhìn thẳng, vòng đỏ báo chỗ vòng sẽ rơi. */
export function FlatToss({ look, onView }: StageProps<TossView>) {
  const { party, acts } = useParty(), [rings, setRings] = useState<readonly Toss[]>([]), [aim, setAim] = useState<Aim | null>(null)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    onView({
      cheer: acts.cheer,
      wave: acts.wave,
      set: setRings,
      aim: setAim,
      clock: () => 0, // cúp đứng yên ở giữa
      play(got, done) {
        clearTimeout(timer)
        setAim(null)
        timer = setTimeout(() => {
          setRings(list => [...list, got])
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
  const spot = aim && landing(aim)
  return (
    <FlatRoom look={look} party={party}>
      <svg viewBox="0 0 320 250" aria-hidden="true">
        <path d="M0 205h320v45H0z" fill="#8fd06a" />
        {[...TIERS].reverse().map(([y, top, color]) => <rect key={y} x="24" y={top} width="272" height="46" rx="6" fill={color} />)}
        {spot && <ellipse cx={X(spot.x)} cy={Y(spot.z)} rx="28" ry="8" fill="none" stroke="#f0414f" strokeWidth="6" />}
        {ITEMS.map((item, i) => {
          const won = rings.filter(r => r.item === i)
          return <g key={i}><image href={PICS[item.kind]} x={X(item.x) - 21} y={Y(item.z) - 44} width="42" height="42" clipPath="circle(21px at 50% 50%)" />{won.map((_, k) => <ellipse key={k} cx={X(item.x)} cy={Y(item.z) - 4 - k * 6} rx="26" ry="7" fill="none" stroke={STRIPES[k % 5]} strokeWidth="5" />)}</g>
        })}
        {rings.filter(r => r.item === null).map((_, i) => <ellipse key={i} cx={40 + i * 26} cy="234" rx="20" ry="6" fill="none" stroke={STRIPES[i % 5]} strokeWidth="5" />)}
      </svg>
    </FlatRoom>
  )
}
