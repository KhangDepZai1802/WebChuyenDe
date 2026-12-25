'use client'
import { useEffect, useRef, useState } from 'react'
import { FlatRoom, useParty } from '@/stall/FlatRoom'
import type { StageProps } from '@/stall/SceneSlot'
import css from './race.module.css'
import { BUNNIES } from './look'
import { GOAL, type Nums } from './rules'
import type { RaceView } from './view'

const ROLL_MS = 1100, SHOW_MS = 700, RUN_MS = 700, HAIL_MS = 1100
const PIPS = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]]
const laneX = (at: number) => 24 + at * 34

/** Đường đua phẳng cho máy không chạy được 3D. */
export function FlatRace({ look, onView }: StageProps<RaceView>) {
  const tray = useRef<HTMLButtonElement>(null), toss = useRef<(() => void) | null>(null), pick = useRef<((side: number) => void) | null>(null), { party, acts } = useParty()
  const [at, setAt] = useState([0, 0]), [nums, setNums] = useState<Nums>([2, 5]), [rolls, setRolls] = useState(0), [hot, setHot] = useState<number | null>(null), [arena, setArena] = useState(false)
  useEffect(() => {
    let timers: ReturnType<typeof setTimeout>[] = []
    const stop = () => {
      timers.forEach(clearTimeout)
      timers = []
    }
    const after = (ms: number, f: () => void) => void timers.push(setTimeout(f, ms))
    const quiet = () => {
      stop()
      toss.current = pick.current = null
    }
    onView({
      cheer: acts.cheer,
      wave: acts.wave,
      sync(next, _guess, n) {
        quiet()
        setArena(false)
        setAt(next)
        if (n) setNums(n)
      },
      choose(f) {
        quiet()
        setArena(true)
        pick.current = f
      },
      hint: setHot,
      hail(side, on) {
        quiet()
        setArena(true)
        setHot(side)
        after(100, on.shout)
        after(HAIL_MS, () => {
          setHot(null)
          setArena(false)
          on.done()
        })
      },
      ask(f) { toss.current = f },
      area: () => tray.current?.getBoundingClientRect() ?? null,
      roll(n, done) {
        quiet()
        setRolls(k => k + 1)
        after(ROLL_MS / 2, () => setNums(n))
        after(ROLL_MS, done)
      },
      follow() {},
      dash(side, done) {
        stop()
        after(SHOW_MS, () => setAt(a => a.map((x, i) => x + +(i === side))))
        after(SHOW_MS + RUN_MS, done)
      },
      finish: (_winner, right) => (right ? acts.win : acts.cheer)(),
      demo() {},
    })
    return () => {
      stop()
      onView(null)
    }
  }, [onView, acts])
  return (
    <FlatRoom look={look} party={party}>
      {arena
        ? <div className={css.flatDuel}>{BUNNIES.map((b, i) => <button key={b.name} tabIndex={-1} aria-hidden="true" data-hot={hot === i || undefined} style={{ background: b.color }} onClick={() => pick.current?.(i)}><svg viewBox="-26 -44 52 70"><Bunny side={i} /></svg></button>)}</div>
        : <div className={css.flatRace}>
            <svg viewBox="0 0 224 104" aria-hidden="true">
              {[0, 1].map(i => <g key={i} transform={`translate(0 ${i * 50 + 6})`}>
                <rect width="224" height="42" rx="10" fill="#e9604a" />
                {Array.from({ length: GOAL }, (_, k) => <text key={k} x={laneX(k + 1)} y="30" textAnchor="middle" fontWeight="800" fontSize="24" fill="#fff" opacity=".85">{k + 1}</text>)}
                <g className={css.flatBunny} style={{ transform: `translate(${laneX(at[i])}px, 24px) scale(.62)` }}><Bunny side={i} /></g>
              </g>)}
            </svg>
            <button ref={tray} className={css.flatDice} tabIndex={-1} aria-hidden="true" onClick={() => toss.current?.()}>{nums.map((n, i) => <Die key={`${rolls}-${i}`} n={n} />)}</button>
          </div>}
    </FlatRoom>
  )
}
function Bunny({ side }: { side: number }) {
  const fur = side ? '#dfe6f2' : '#f23b4b', ear = side ? '#aab8d4' : '#b51d33'
  return <><path d="M-9-14q-10-26-1-28 8 2 7 26zM9-14q10-26 1-28-8 2-7 26z" fill={fur} stroke={ear} strokeWidth="2.5" /><circle r="20" fill={fur} stroke={ear} strokeWidth="2.5" /><ellipse cy="6" rx="14" ry="11" fill="#fff6ea" /><circle cx="-7" cy="0" r="3" fill="#231a2c" /><circle cx="7" cy="0" r="3" fill="#231a2c" /><path d="M-3 6h6l-3 3.5z" fill="#ff7f9d" /></>
}
const Die = ({ n }: { n: number }) => <svg viewBox="0 0 60 60"><rect x="2" y="2" width="56" height="56" rx="13" fill="#fff" stroke="#d9c9a0" strokeWidth="3" />{PIPS[n].map(p => <circle key={p} cx={15 + p % 3 * 15} cy={15 + Math.floor(p / 3) * 15} r={n === 1 ? 9 : 5.5} fill={n === 1 || n === 4 ? '#e8323f' : '#2d3368'} />)}</svg>
