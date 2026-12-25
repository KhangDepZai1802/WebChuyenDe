import { createAuto, type AutoState } from '@/stall/auto'
import type { GameResult } from '@/stall/types'

/** 0 búa, 1 kéo, 2 bao: món nào cũng thắng món đứng ngay sau nó. */
export type Hand = 0 | 1 | 2
export const losing = (me: number) => (me + 1) % 3 as Hand
export const hand = (random = Math.random) => Math.floor(random() * 3) as Hand
/** Thứ ra ở mỗi lượt là món của chú Tễu; hàng 0 là em thắng, hàng 1 là chú Tễu thắng. */
export const rules = createAuto<Hand>({ rows: 2, rowOf: (teu, me) => (teu === me ? null : teu === losing(me) ? 0 : 1), okOf: row => row === 0, goals: [2, 4, 8] })
const KEYS = ['bua', 'keo', 'bao']
export const toResult = (s: AutoState<Hand>): GameResult => ({ medals: s.medals, stats: { em: s.hist.map(h => KEYS[h.guess]), teu: s.hist.map(h => KEYS[h.got]), hoa: s.draws, docSai: s.wrong } })
