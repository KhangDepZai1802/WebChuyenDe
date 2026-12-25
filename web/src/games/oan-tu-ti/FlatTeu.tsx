'use client'
import { useEffect, useRef, useState } from 'react'
import { FlatRoom, useParty } from '@/stall/FlatRoom'
import { Icon } from '@/stall/GuessGame'
import type { StageProps } from '@/stall/SceneSlot'
import type { GuessView } from '@/stall/view'
import css from './flat.module.css'
import { HANDS } from './look'
import type { Hand } from './rules'

const ROLL_MS = 1200

/** Bản phẳng: ba lá sen để chọn, hai món của em và chú Tễu ở trên. */
export function FlatTeu({ look, onView }: StageProps<GuessView<Hand>>) {
  const pick = useRef<((k: number) => void) | null>(null), { party, acts } = useParty()
  const [shown, setShown] = useState<[me: number, teu: number] | null>(null), [rolls, setRolls] = useState(0), [hot, setHot] = useState<number | null>(null)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    onView({
      cheer: acts.cheer,
      wave: acts.wave,
      ask(f) { pick.current = f },
      hint: setHot,
      play(teu, me, on) {
        clearTimeout(timer)
        setShown(null)
        setRolls(n => n + 1)
        timer = setTimeout(() => {
          setShown([me, teu])
          on.done()
        }, ROLL_MS)
      },
      react: r => { if (r.medal) acts.win() },
      rest: () => setShown(null),
      demo() {},
    })
    return () => {
      clearTimeout(timer)
      onView(null)
    }
  }, [onView, acts])
  const side = (i: 0 | 1) => (shown ? <Icon svg={HANDS[shown[i]].icon} /> : <i className={css.trong}>?</i>)
  return (
    <FlatRoom look={look} party={party}>
      <div className={css.ao}>
        <div key={rolls} className={css.dau}><b>Tễu</b><span>{side(1)}</span><span>{side(0)}</span><b>Em</b></div>
        <div className={css.la}>{HANDS.map((h, i) => <button key={h.name} tabIndex={-1} aria-hidden="true" data-hot={hot === i || undefined} onClick={() => pick.current?.(i)}><Icon svg={h.icon} /></button>)}</div>
      </div>
    </FlatRoom>
  )
}
