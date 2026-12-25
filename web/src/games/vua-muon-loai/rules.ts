import { createPick, type State } from '@/stall/pick'
import type { GameResult } from '@/stall/types'

/** Con nào tới bước GOAL trước là thắng, không giới hạn số lần tung. */
export const GOAL = 5
export const winnerOf = (s: { tally: number[] }) => s.tally.indexOf(GOAL)
export const rules = createPick<number>({
  rows: 6,
  rowOf: n => n - 1,
  judge(s) {
    const winner = winnerOf(s), over = winner >= 0, won = over && winner === s.guess
    return { over, won, party: over, medals: won ? 3 : 0 }
  },
})
export const { start, step } = rules
const KEYS = ['capybara', 'ca-sau', 'huou-cao-co', 'khi-dot', 'su-tu', 'ran']
export const toResult = (s: State<number>): GameResult => ({ medals: s.medals, stats: { chon: KEYS[s.guess], thang: KEYS[winnerOf(s)] ?? null, tung: s.gots, chamSai: s.wrong } })
