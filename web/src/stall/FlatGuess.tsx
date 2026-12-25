'use client'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { FlatRoom, useParty } from './FlatRoom'
import css from './flatGuess.module.css'
import { Icon, type Side } from './GuessGame'
import type { StageProps } from './SceneSlot'
import type { GuessView } from './view'

const ROLL_MS = 1100
type Props<T> = StageProps<GuessView<T>> & { sides: readonly [Side, Side]; /** Hình kết quả; null là chưa có. */ face(got: T | null): ReactNode }

/** Cảnh phẳng của khu 2 cho máy không chạy được 3D: hai bên để đoán, kết quả hiện ở giữa. */
export function FlatGuess<T>({ look, onView, sides, face }: Props<T>) {
  const pick = useRef<((side: number) => void) | null>(null), { party, acts } = useParty()
  const [got, setGot] = useState<T | null>(null), [rolls, setRolls] = useState(0), [hot, setHot] = useState<number | null>(null)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    onView({
      cheer: acts.cheer,
      wave: acts.wave,
      ask(f) { pick.current = f },
      hint: setHot,
      play(t, _guess, on) {
        clearTimeout(timer)
        setGot(null)
        setRolls(n => n + 1)
        timer = setTimeout(() => {
          setGot(() => t)
          on.done()
        }, ROLL_MS)
      },
      react: r => { if (r.medal) acts.win() },
      rest: () => setGot(null),
      demo() {},
    })
    return () => {
      clearTimeout(timer)
      onView(null)
    }
  }, [onView, acts])
  return (
    <FlatRoom look={look} party={party}>
      <div className={css.row} data-ra={got === null ? undefined : ''}>
        {sides.map((s, i) => <button key={s.name} tabIndex={-1} aria-hidden="true" data-hot={hot === i || undefined} style={{ order: i * 2 }} onClick={() => pick.current?.(i)}><Icon svg={s.icon} /></button>)}
        <div key={rolls} className={css.mid} style={{ order: 1 }}>{face(got)}</div>
      </div>
    </FlatRoom>
  )
}
