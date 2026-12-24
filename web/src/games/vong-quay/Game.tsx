'use client'
import { TurnsGame } from '@/stall/TurnsGame'
import type { GameProps } from '@/stall/types'
import { COLORS } from './look'
import { colorOf, isLucky, pickSlot, rules, toResult, type Slot } from './rules'
import type { WheelView } from './view'
import { WheelStage } from './WheelStage'

const WORDS = {
  first: 'Em bấm Quay nhé!',
  ask: 'Kim chỉ màu nào? Em chạm vào màu đó trong bảng.',
  wrong: 'Em nhìn xem kim đang chỉ màu gì nhé!',
  unit: 'lần quay',
  result: (slot: Slot) => `Kim chỉ màu ${COLORS[colorOf(slot)].name.toLowerCase()}${isLucky(slot) ? ', ô may mắn' : ''}`,
}

export function Game(game: GameProps) {
  const next = (turn: number) => (game.script ? game.script[turn % game.script.length] as Slot : pickSlot())
  return (
    <TurnsGame<Slot, WheelView> game={game} rules={rules} rows={COLORS} words={WORDS} toResult={toResult}
      stage={onView => <WheelStage look="play" onView={onView} />}
      show={(view, slot, done) => view.spinTo(slot, done)}
      ready={({ view, open, turn, draw }) => <button className="btn main" data-tut={open ? 'buoc-ke' : undefined} disabled={!open || !view} onClick={() => draw(next(turn))}>Quay</button>} />
  )
}
