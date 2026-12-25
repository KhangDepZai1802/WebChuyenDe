import { createSport, medalCount, type SportState } from '@/stall/sport'
import type { GameResult } from '@/stall/types'

/** `p` là lực từ 0 tới 1, `yaw` là góc lệch, dương là sang phải. */
export type Aim = { p: number; yaw: number }
/** Mũi tên: tầm bay theo mét, gió (số vòng, âm là sang trái), chỗ cắm lệch tâm bao nhiêu vòng, hàng trên bảng. */
export type Shot = { range: number; yaw: number; wind: number; dx: number; dy: number; row: number }
/** Bia cách bao nhiêu mét, và kéo bao nhiêu px thì căng hết cung. */
export const DIST = 15, DRAW = 165
export const POINTS = [10, 9, 8, 7, 6, 0], GOALS = [20, 40, 80]
/** Kích thước trong cảnh: một mét, bán kính bia, tâm bia cao, bề rộng một vòng, tên rời cung ở độ cao này. */
export const METRE = 0.42, RADIUS = 1.36, HEIGHT = 1.62, RING = RADIUS / 5, NOCK = 1.1
const SLACK = 12, TURN = 0.0023
export const FAR = DIST * METRE

export const rangeOf = (p: number) => 5 + 20 * p
export const totalOf = (tally: readonly number[]) => tally.reduce((sum, n, i) => sum + n * POINTS[i], 0)
/** Kéo lùi như ná: kéo xuống `y` px là lực, lệch sang trái thì tên sang phải. */
export const pull = (x: number, y: number): Aim => ({ p: Math.max(0, Math.min(1, (y - SLACK) / (DRAW - SLACK))), yaw: Math.max(-0.3, Math.min(0.3, -x * TURN)) })
/** Ngắm thế này thì trúng hồng tâm khi có gió `wind`. */
export const needed = (wind: number): Aim => ({ p: (DIST - 5) / 20, yaw: -Math.atan(wind * RING / FAR) })
export type Flight = Pick<Shot, 'range' | 'yaw' | 'wind'>
/** Tên ở đâu sau khi bay `f` lần quãng đường `far` tới bia: lệch ngang, độ cao, đã bay bao xa. */
export function path({ range, yaw, wind }: Flight, f: number, far = FAR) {
  const s = f * far, L = range * METRE
  return { x: Math.tan(yaw) * s + wind * RING * f * f, y: NOCK + (HEIGHT - NOCK) * s / L + 0.6 / L * s * (L - s), s }
}
export function shoot({ p, yaw }: Aim, wind: number): Shot {
  const range = rangeOf(p), at = path({ range, yaw, wind }, 1), dx = at.x / RING, dy = (at.y - HEIGHT) / RING, off = Math.hypot(dx, dy)
  return { range, yaw, wind, dx, dy, row: off <= 5 ? Math.min(4, Math.floor(off + 1e-6)) : 5 }
}
/** Gió của lượt `turn` (đếm từ 0): đầu tiên lặng, rồi 1 vòng, sau đó không quá 2 vòng. */
export function wind(turn: number, random = Math.random) {
  const force = turn === 0 ? 0 : turn === 1 ? 1 : [0, 1, 1, 1, 2, 2][Math.floor(random() * 6)]
  return force && (random() < 0.5 ? -force : force)
}
export const rules = createSport<Shot, number>({
  rows: 6, first: 0,
  rowOf: s => s.row,
  earned: t => GOALS.map(g => totalOf(t) >= g),
  /** Hỏi số lần của mức điểm nhiều nhất. */
  quiz(t) {
    const top = Math.max(...t), row = t.indexOf(top), picks = new Set([top])
    for (const d of [1, -1, 2, -2]) if (picks.size < 3 && top + d >= 0 && top + d <= 10) picks.add(top + d)
    const list = [...picks].sort((a, b) => a - b)
    return { ask: row < 5 ? `Em được ${POINTS[row]} điểm mấy lần?` : 'Em bắn trượt mấy lần?', answers: list.map(n => `${n} lần`), key: list.indexOf(top) }
  },
})
export const toResult = (s: SportState<Shot, number>): GameResult => ({ medals: medalCount(s), stats: { diem: s.hist.map(h => POINTS[h.row]), gio: s.hist.map(h => h.wind), tong: totalOf(s.tally), docSai: s.wrong } })
