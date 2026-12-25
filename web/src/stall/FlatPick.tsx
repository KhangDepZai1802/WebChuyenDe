'use client'
import { useEffect, useRef, useState } from 'react'
import { FlatRoom, useParty } from './FlatRoom'
import css from './pick.module.css'
import { paint } from './PickGame'
import { Pips } from './Pips'
import type { StageProps } from './SceneSlot'
import type { TallyRow } from './TallyBoard'
import type { Box, PickView } from './view'

const ROLL_MS = 1100, RUN_MS = 800, HAIL_MS = 1100

/** Bản phẳng của trò 4 và 5: sáu cột, xí ngầu ra số nào thì cột đó dâng một nấc. `top` là số nấc cao nhất. */
export function FlatPick({ look, onView, rows, top }: StageProps<PickView> & { rows: TallyRow[]; top: number }) {
  const cols = useRef<HTMLDivElement>(null), die = useRef<HTMLButtonElement>(null), toss = useRef<(() => void) | null>(null), pick = useRef<((i: number) => void) | null>(null), front = useRef<((i: number) => void) | null>(null), { party, acts } = useParty()
  const [at, setAt] = useState<readonly number[]>(() => rows.map(() => (look === 'poster' ? 2 : 0))), [n, setN] = useState(5), [rolls, setRolls] = useState(0), [hot, setHot] = useState<number | null>(null), [mine, setMine] = useState(-1)
  useEffect(() => {
    let timers: ReturnType<typeof setTimeout>[] = [], spots: ResizeObserver | null = null
    const after = (ms: number, f: () => void) => void timers.push(setTimeout(f, ms))
    const quiet = () => {
      timers.forEach(clearTimeout)
      timers = []
      spots?.disconnect()
      toss.current = pick.current = front.current = null
    }
    onView({
      cheer: acts.cheer,
      wave: acts.wave,
      sync(next, guess, got) {
        quiet()
        setAt(next)
        setMine(guess)
        if (got) setN(got)
      },
      choose(on) {
        quiet()
        pick.current = on.pick
        front.current = on.front
        const box = cols.current!
        const place = () => {
          const o = box.closest('[data-tut="canh"]')?.getBoundingClientRect()
          if (o) on.place([...box.children].map((c): Box => { const r = c.getBoundingClientRect(); return { x: r.x - o.x, y: r.y - o.y, w: r.width, h: r.height } }))
        }
        spots = new ResizeObserver(place)
        spots.observe(box)
      },
      hint: i => {
        setHot(i)
        if (i !== null) front.current?.(i)
      },
      hail(i, on) {
        quiet()
        setHot(i)
        setMine(i)
        after(100, on.shout)
        after(HAIL_MS, () => {
          setHot(null)
          on.done()
        })
      },
      ask(f) { toss.current = f },
      area: () => die.current?.getBoundingClientRect() ?? null,
      roll(got, done) {
        quiet()
        setRolls(k => k + 1)
        after(ROLL_MS / 2, () => setN(got))
        after(ROLL_MS, done)
      },
      follow() {},
      dash(row, done) {
        setAt(a => a.map((x, i) => x + +(i === row)))
        after(RUN_MS, done)
      },
      finish: (_row, r) => (r.medals ? acts.win : acts.cheer)(),
      back() {},
      demo() {},
    })
    return () => {
      quiet()
      onView(null)
    }
  }, [onView, acts])
  return (
    <FlatRoom look={look} party={party}>
      <div className={css.flat}>
        <div ref={cols} className={css.cols}>{rows.map((r, i) => <button key={r.name} tabIndex={-1} aria-hidden="true" style={paint(r)} data-hot={hot === i || undefined} data-mine={mine === i || undefined} onClick={() => pick.current?.(i)}><i style={{ height: `${at[i] / top * 60}%` }} />{r.badge}{r.name}</button>)}</div>
        <button ref={die} tabIndex={-1} aria-hidden="true" onClick={() => toss.current?.()}><span key={rolls}><Pips n={n} /></span></button>
      </div>
    </FlatRoom>
  )
}
