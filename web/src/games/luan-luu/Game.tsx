'use client'
import { useEffect, useEffectEvent } from 'react'
import { SportGame, type Turn } from '@/stall/SportGame'
import css from '@/stall/sport.module.css'
import type { GameProps } from '@/stall/types'
import { GoalStage } from './GoalStage'
import { ROWS, TURNED, WAYS, type KickView } from './look'
import { GOALS, kick, rules, toResult, type Kick } from './rules'

const KEYS = ['ArrowLeft', 'ArrowUp', 'ArrowRight']

/** Ba nút chọn hướng; chạm vào khung thành hay nhấn phím mũi tên cũng được. */
function Ways({ turn: { ready, view, go }, sure }: { turn: Turn<Kick, null, KickView>; /** Lượt thử: gấu trúc đoán sai để em thấy bàn thắng. */ sure: boolean }) {
  const shoot = useEffectEvent((to: number) => go(sure ? { to, dive: (to + 1) % 3 } : kick(to)))
  useEffect(() => {
    if (!ready || !view) return
    const onKey = (e: KeyboardEvent) => {
      const to = KEYS.indexOf(e.key)
      if (to < 0) return
      e.preventDefault()
      shoot(to)
    }
    view.ask(to => shoot(to))
    document.addEventListener('keydown', onKey)
    return () => {
      view.ask(null)
      document.removeEventListener('keydown', onKey)
    }
  }, [ready, view])
  if (!ready) return null
  return (
    <div className={css.ways} role="group" aria-label="Chọn hướng sút" data-tut="buoc-ke" tabIndex={-1}>
      {WAYS.map((name, i) => <button key={name} disabled={!view} onClick={() => go(sure ? { to: i, dive: (i + 1) % 3 } : kick(i))} onPointerEnter={() => view?.hint(i)} onPointerLeave={() => view?.hint(null)} onFocus={() => view?.hint(i)} onBlur={() => view?.hint(null)}>
        <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 6l13 14h-7.5v13h-11V20H7z" fill="currentColor" transform={`rotate(${TURNED[i]} 20 20)`} /></svg>{name}
      </button>)}
    </div>
  )
}

export const Game = (game: GameProps) => (
  <SportGame<Kick, null, KickView> game={game} rules={rules} rows={ROWS} toResult={toResult} next={() => null}
    words={{
      head: 'Kết quả', turn: 'Cú sút', all: 'cú sút', goals: GOALS.map(n => `${n} bàn`),
      count: s => <>Bàn thắng <b>{s.tally[0]}</b></>,
      ready: s => (s.turn ? null : 'Em chọn một hướng để sút nhé!'),
      end: s => `Em sút vào ${s.tally[0]} lần. Mình đọc bảng nhé!`,
      right: ({ tally: [a, b] }) => (a === b ? 'Đúng rồi! Mỗi kết quả có 5 lần.' : `Đúng rồi! ${Math.max(a, b)} lần nhiều hơn ${Math.min(a, b)} lần.`),
      sum: ({ tally: [a, b] }) => `${a} lần vào + ${b} lần bị chặn = 10 cú sút`,
    }}
    tell={(k, s) => (k.to === k.dive ? { tell: 'Gấu trúc chặn được rồi!', secs: 1.5 } : { shout: 'Vào!', secs: s.fresh >= 0 ? 2.6 : 1.5 })}
    stage={onView => <GoalStage look="play" onView={onView} />}
    action={turn => <Ways turn={turn} sure={!!game.script} />} />
)
