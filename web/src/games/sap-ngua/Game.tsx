'use client'
import { GuessGame } from '@/stall/GuessGame'
import type { GameProps } from '@/stall/types'
import { CoinStage } from './CoinStage'
import { SIDES } from './look'
import { rules, toResult, toss, type Side } from './rules'

const WORDS = {
  head: 'Mặt xu',
  first: 'Em đoán đồng xu ra mặt nào? Gõ trống bên đó nhé!',
  going: (g: number) => `Em đoán mặt ${SIDES[g].name.toLowerCase()}…`,
  result: (s: Side) => <>Mặt <b style={{ color: SIDES[s].deep }}>{SIDES[s].name.toLowerCase()}</b></>,
  quiz: 'Mặt nào ra nhiều hơn?',
  unit: 'lần tung',
}
export const Game = (game: GameProps) => <GuessGame game={game} rules={rules} sides={SIDES} words={WORDS} toResult={toResult} deal={guess => (guess === undefined ? toss() : guess as Side)} stage={onView => <CoinStage look="play" onView={onView} />} />
