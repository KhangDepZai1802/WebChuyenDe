import { createSport, medalCount, type SportState } from '@/stall/sport'
import type { GameResult } from '@/stall/types'

/** Hướng 0 trái, 1 giữa, 2 phải: `to` là em sút, `dive` là gấu trúc bay. */
export type Kick = { to: number; dive: number }
export const GOALS = [3, 5, 7]
/** Gấu trúc bay ngẫu nhiên một trong ba phía, không biết em sút đâu. */
export const kick = (to: number, random = Math.random): Kick => ({ to, dive: Math.floor(random() * 3) })
/** Hàng 0 vào lưới, hàng 1 bị chặn. */
export const rules = createSport<Kick, null>({
  rows: 2, first: null,
  rowOf: k => (k.to === k.dive ? 1 : 0),
  earned: ([goals]) => GOALS.map(g => goals >= g),
  quiz: ([a, b]) => ({ ask: 'Kết quả nào xảy ra nhiều lần hơn?', answers: ['Vào lưới', 'Bị chặn', 'Bằng nhau'], key: a === b ? 2 : a > b ? 0 : 1 }),
})
const KEYS = ['trai', 'giua', 'phai']
export const toResult = (s: SportState<Kick, null>): GameResult => ({ medals: medalCount(s), stats: { sut: s.hist.map(k => KEYS[k.to]), bay: s.hist.map(k => KEYS[k.dive]), vao: s.tally[0], docSai: s.wrong } })
