import type { Medals } from '@/lib/progress'
import { createPick, type State } from '@/stall/pick'
import { TURNS } from '@/stall/turns'
import type { GameResult } from '@/stall/types'

export { rollDie } from '@/stall/die'
/** Hàng thứ i là mặt i + 1 chấm. Ra đúng số bí ẩn thì được 1 huy chương, tối đa 3; luôn tung đủ 10 lần. */
export const rules = createPick<number>({
  rows: 6,
  rowOf: n => n - 1,
  judge(s) {
    const won = s.got === s.guess + 1
    return { won, party: won, medals: Math.min(3, s.medals + +won) as Medals, over: s.turn === TURNS }
  },
})
export const { start, step } = rules
export const toResult = (s: State<number>): GameResult => ({ medals: s.medals, stats: { chon: s.guess + 1, tung: s.gots, chamSai: s.wrong } })
