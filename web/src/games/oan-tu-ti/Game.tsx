'use client'
import { GuessGame } from '@/stall/GuessGame'
import type { GameProps } from '@/stall/types'
import { HANDS, SIDES, VERBS } from './look'
import { hand, losing, rules, toResult, type Hand } from './rules'
import { TeuStage } from './TeuStage'

function told(teu: Hand, me: number) {
  if (teu === me) return <>Hòa rồi, <b>ra lại</b> nhé!</>
  const [a, b] = teu === losing(me) ? [me, teu] : [teu, me]
  return <b style={{ color: SIDES[a === me ? 0 : 1].deep }}>{HANDS[a].name} {VERBS[a]} {HANDS[b].name.toLowerCase()}!</b>
}
const WORDS = {
  head: 'Kết quả',
  first: 'Em chọn búa, kéo hay bao để đấu với chú Tễu nhé!',
  going: (me: number) => `Em ra ${HANDS[me].name.toLowerCase()}…`,
  result: told,
  quiz: 'Ai thắng nhiều lần hơn?',
  unit: 'lượt',
  win: { count: 'Em thắng', goal: 'thắng', praise: 'Em thắng rồi!', ok: 'em thắng', no: 'chú Tễu thắng', names: ['Em', 'Chú Tễu'] as const, more: 'thắng nhiều hơn', same: 'cùng thắng' },
}
/** Lượt thử thì chú Tễu ra món thua em. */
export const Game = (game: GameProps) => <GuessGame game={game} rules={rules} sides={SIDES} picks={HANDS} words={WORDS} toResult={toResult} deal={me => (me === undefined ? hand() : losing(me))} stage={onView => <TeuStage look="play" onView={onView} />} />
