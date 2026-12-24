'use client'
import { useEffect, useEffectEvent, useState } from 'react'
import { TurnsGame, type Ready } from '@/stall/TurnsGame'
import type { GameProps } from '@/stall/types'
import type { TutorialApi } from '@/tutorial/types'
import { BoxStage } from './BoxStage'
import { COLORS } from './look'
import { deal, POOL, rules, toResult, type Ball, type Color, type Pick } from './rules'
import type { BoxView } from './view'

const WORDS = {
  first: 'Em chạm vào một quả banh nhé!',
  ask: 'Banh màu gì? Em chạm vào màu đó trong bảng.',
  wrong: 'Em nhìn lại xem quả banh màu gì nhé!',
  unit: 'lần bốc',
  result: (b: Pick) => `Quả banh màu ${COLORS[b.color].name.toLowerCase()}${b.lucky ? ', có giấu huy chương' : ''}`,
  note: (b: Pick, won: boolean) => (b.lucky && !won ? 'Huy chương này em có rồi!' : null),
}

export function Game(game: GameProps) {
  return (
    <TurnsGame<Pick, BoxView> game={game} rules={rules} rows={COLORS} words={WORDS} toResult={toResult} busy
      stage={onView => <BoxStage look="play" onView={onView} />}
      show={(view, b, done) => view.take(b.at, b.color, done)}
      ready={r => <PickBall {...r} script={game.script} tutorial={game.tutorial} />} />
  )
}

/** Một lần lắc hộp và chọn banh. Mỗi lượt dựng lại từ đầu nên có bộ banh mới, định sẵn trước khi em chọn. */
function PickBall({ view, open, turn, draw, script, tutorial }: Ready<Pick, BoxView> & { script?: unknown[]; tutorial: TutorialApi }) {
  // lượt chơi thử: quả nào cũng ra màu đã sắp và có huy chương
  const [balls] = useState<Ball[]>(() => (script ? POOL.map(() => ({ color: script[turn % script.length] as Color, lucky: true })) : deal()))
  const [settled, setSettled] = useState<BoxView | null>(null), ready = open && !!view && settled === view
  useEffect(() => { view?.shake(() => setSettled(view)) }, [view])
  const onPick = useEffectEvent((at: number) => draw({ at, ...balls[at] }))
  const target = useEffectEvent((v: BoxView) => tutorial.registerTarget('buoc-ke', v.area))
  useEffect(() => {
    if (!ready) return
    view.ask(at => onPick(at))
    const off = target(view)
    return () => {
      view.ask(null)
      off()
    }
  }, [ready, view])
  return <>
    <p data-dan>{ready ? 'Em chạm vào một quả banh trong hộp nhé!' : open ? 'Hộp đang lắc…' : 'Banh đang hiện màu…'}</p>
    {/* chọn bằng bàn phím hay trình đọc màn hình: quả đang chọn sáng lên trong hộp */}
    {ready && <div className="sr" role="group" aria-label="8 quả banh trong hộp" data-tut="buoc-ke" tabIndex={-1}>{balls.map((_, i) => <button key={i} onFocus={() => view.hint(i)} onBlur={() => view.hint(null)} onClick={() => draw({ at: i, ...balls[i] })}>Quả banh {i + 1}</button>)}</div>}
  </>
}
