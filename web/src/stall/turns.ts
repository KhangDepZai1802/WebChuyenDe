import type { Medals } from '@/lib/progress'
import type { GameResult } from './types'

/** Luật chung của các trò "đủ 10 lượt, mỗi lượt em tự gạch một vạch" ở khu 1. `T` là thứ ra ở mỗi lượt. */
export const TURNS = 10
export type State<T> = {
  phase: 'ready' | 'draw' | 'mark' | 'fill' | 'done'
  /** Số lượt đã có kết quả. */
  turn: number
  /** Thứ ra ở lượt này. */
  got: T | null
  /** Hàng của từng huy chương đã nhận. */
  prizes: number[]
  /** Lượt này vừa được thêm huy chương. */
  won: boolean
  /** Hàng em đã đánh dấu ở từng lượt. */
  rows: number[]
  tally: number[]
  /** Tổng số lần chạm sai hàng. */
  wrong: number
  /** Hàng vừa chạm sai. */
  missed: number | null
  guess: number[]
  /** Kết quả lần bấm Kiểm tra gần nhất, từng hàng. */
  checked: (boolean | null)[]
}
export type Action<T> =
  | { type: 'draw'; got: T }
  | { type: 'stop' } // kết quả vừa hiện
  | { type: 'ask' } // ăn mừng xong, tới lượt em đánh dấu
  | { type: 'mark'; row: number }
  | { type: 'guess'; row: number; by: 1 | -1 }
  | { type: 'check' }
export type Rules<T> = { start: State<T>; step(s: State<T>, a: Action<T>): State<T>; rowOf(got: T): number }

const put = <V,>(list: V[], i: number, v: V) => list.map((x, j) => (j === i ? v : x))
export const medalsOf = (s: { prizes: number[] }) => Math.min(3, s.prizes.length) as Medals
/** Kết quả vừa hiện, em chưa được đánh dấu vì còn đang ngắm. */
export const isStopped = (s: State<unknown>) => s.phase === 'draw' && s.turn > s.rows.length

export function createRules<T>({ rows, rowOf, wins }: { rows: number; rowOf(got: T): number; /** Lượt này có thêm huy chương không; đủ 3 rồi thì không hỏi nữa. */ wins(got: T, prizes: number[]): boolean }): Rules<T> {
  const zero = Array<number>(rows).fill(0)
  const start: State<T> = { phase: 'ready', turn: 0, got: null, prizes: [], won: false, rows: [], tally: zero, wrong: 0, missed: null, guess: zero, checked: Array<null>(rows).fill(null) }

  /** Việc không hợp lúc thì trả lại nguyên trạng thái cũ. */
  function step(s: State<T>, a: Action<T>): State<T> {
    switch (a.type) {
      case 'draw':
        return s.phase === 'ready' ? { ...s, phase: 'draw', got: a.got, won: false } : s
      case 'stop': {
        if (s.phase !== 'draw' || isStopped(s)) return s
        const won = s.prizes.length < 3 && wins(s.got!, s.prizes)
        return { ...s, turn: s.turn + 1, won, prizes: won ? [...s.prizes, rowOf(s.got!)] : s.prizes }
      }
      case 'ask':
        return isStopped(s) ? { ...s, phase: 'mark' } : s
      case 'mark':
        if (s.phase !== 'mark') return s
        if (a.row !== rowOf(s.got!)) return { ...s, wrong: s.wrong + 1, missed: a.row }
        return { ...s, phase: s.turn < TURNS ? 'ready' : 'fill', missed: null, rows: [...s.rows, a.row], tally: put(s.tally, a.row, s.tally[a.row] + 1) }
      case 'guess':
        if (s.phase !== 'fill') return s
        return { ...s, guess: put(s.guess, a.row, Math.max(0, Math.min(TURNS, s.guess[a.row] + a.by))), checked: put(s.checked, a.row, null) }
      case 'check': {
        if (s.phase !== 'fill') return s
        const checked = s.guess.map((g, i) => g === s.tally[i])
        return { ...s, checked, phase: checked.every(Boolean) ? 'done' : 'fill' }
      }
    }
  }
  return { start, step, rowOf }
}

/** `keys` là tên từng hàng khi lưu. */
export const resultOf = (s: State<unknown>, keys: readonly string[]): GameResult => ({ medals: medalsOf(s), stats: { mau: s.rows.map(r => keys[r]), chamSai: s.wrong } })
