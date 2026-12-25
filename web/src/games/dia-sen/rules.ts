import { createAuto, type AutoState } from '@/stall/auto'
import type { GameResult } from '@/stall/types'

/** Năm cánh sen, true là ngửa mặt đỏ. */
export type Faces = readonly boolean[]
export const PETALS = 5
export const flip = (random = Math.random): Faces => Array.from({ length: PETALS }, () => random() < 0.5)
export const reds = (f: Faces) => f.filter(Boolean).length
/** 0 là đỏ nhiều hơn, 1 là trắng nhiều hơn. Năm cánh nên không có hòa. */
export const sideOf = (f: Faces) => (reds(f) * 2 > PETALS ? 0 : 1)
export const rules = createAuto<Faces>({ rows: 2, rowOf: sideOf, goals: [2, 4, 8] })
const KEYS = ['do', 'trang']
export const toResult = (s: AutoState<Faces>): GameResult => ({ medals: s.medals, stats: { ra: s.hist.map(h => KEYS[h.row]), doan: s.hist.map(h => KEYS[h.guess]), canhDo: s.hist.map(h => reds(h.got)), docSai: s.wrong } })
