import { createAuto, type AutoState } from '@/stall/auto'
import type { GameResult } from '@/stall/types'

/** 0 là sấp, 1 là ngửa. */
export type Side = 0 | 1
export const toss = (random = Math.random): Side => (random() < 0.5 ? 0 : 1)
export const rules = createAuto<Side>({ rows: 2, rowOf: s => s, goals: [2, 4, 8] })
const KEYS = ['sap', 'ngua']
export const toResult = (s: AutoState<Side>): GameResult => ({ medals: s.medals, stats: { ra: s.hist.map(h => KEYS[h.row]), doan: s.hist.map(h => KEYS[h.guess]), docSai: s.wrong } })
