'use client'
import { GuessGame } from '@/stall/GuessGame'
import type { GameProps } from '@/stall/types'
import { LotusStage } from './LotusStage'
import { SIDES } from './look'
import { flip, PETALS, reds, rules, sideOf, toResult, type Faces } from './rules'

const WORDS = {
  head: 'Nhiều hơn',
  first: 'Cánh đỏ hay cánh trắng sẽ nhiều hơn? Em chọn một bông sen nhé!',
  going: (g: number) => `Em đoán ${SIDES[g].name.toLowerCase()} nhiều hơn…`,
  result: (f: Faces) => <>{reds(f)} đỏ, {PETALS - reds(f)} trắng: <b style={{ color: SIDES[sideOf(f)].deep }}>{SIDES[sideOf(f)].name.toLowerCase()}</b> nhiều hơn</>,
  quiz: 'Màu nào thắng nhiều lần hơn?',
  unit: 'lần',
}
/** Lượt thử: lật hết các cánh khi chưa đúng ý em. */
function deal(guess?: number): Faces {
  const f = flip()
  return guess === undefined || sideOf(f) === guess ? f : f.map(x => !x)
}
export const Game = (game: GameProps) => <GuessGame game={game} rules={rules} sides={SIDES} words={WORDS} toResult={toResult} deal={deal} stage={onView => <LotusStage look="play" onView={onView} />} />
