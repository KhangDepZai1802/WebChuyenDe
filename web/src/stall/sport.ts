import type { Medals } from '@/lib/progress'
import { TURNS } from './turns'

/** Luật chung của khu 3: 10 lượt tự tay chơi, máy tự ghi bảng, cuối ván đọc bảng. `T` là thứ ra ở mỗi lượt, `C` là điều kiện của lượt (gió). */
export type SportState<T, C> = {
  phase: 'ready' | 'roll' | 'show' | 'quiz' | 'done'
  /** Số lượt đã có kết quả. */
  turn: number
  cond: C
  got: T | null
  hist: T[]
  tally: number[]
  /** Từng huy chương đã có hay chưa. */
  medals: boolean[]
  /** Huy chương vừa thêm ở lượt này, -1 là không có. */
  fresh: number
  /** Số lần trả lời sai câu đọc bảng. */
  wrong: number
  missed: number | null
}
export type SportAction<T, C> =
  | { type: 'go'; got: T }
  | { type: 'stop' } // kết quả vừa hiện
  | { type: 'next'; cond: C } // ngắm xong
  | { type: 'answer'; i: number }
export type Quiz = { ask: string; answers: string[]; key: number }
type Options<T, C> = {
  rows: number
  /** Điều kiện của lượt đầu. */
  first: C
  rowOf(got: T): number
  /** Có những huy chương nào khi bảng đang như thế này. */
  earned(tally: readonly number[]): boolean[]
  quiz(tally: readonly number[]): Quiz
}
export type SportRules<T, C> = Pick<Options<T, C>, 'rowOf' | 'quiz'> & { start: SportState<T, C>; step(s: SportState<T, C>, a: SportAction<T, C>): SportState<T, C> }

export const medalCount = (s: { medals: readonly boolean[] }) => s.medals.filter(Boolean).length as Medals

export function createSport<T, C>({ rows, first, rowOf, earned, quiz }: Options<T, C>): SportRules<T, C> {
  const zero = Array<number>(rows).fill(0)
  const start: SportState<T, C> = { phase: 'ready', turn: 0, cond: first, got: null, hist: [], tally: zero, medals: earned(zero), fresh: -1, wrong: 0, missed: null }
  /** Việc không hợp lúc thì trả lại nguyên trạng thái cũ. */
  function step(s: SportState<T, C>, a: SportAction<T, C>): SportState<T, C> {
    switch (a.type) {
      case 'go':
        return s.phase === 'ready' ? { ...s, phase: 'roll', got: a.got } : s
      case 'stop': {
        if (s.phase !== 'roll') return s
        const got = s.got!, row = rowOf(got), tally = s.tally.map((n, i) => (i === row ? n + 1 : n)), medals = earned(tally)
        return { ...s, phase: 'show', turn: s.turn + 1, hist: [...s.hist, got], tally, medals, fresh: medals.findLastIndex((on, i) => on && !s.medals[i]) }
      }
      case 'next':
        return s.phase === 'show' ? { ...s, phase: s.turn < TURNS ? 'ready' : 'quiz', cond: a.cond, fresh: -1 } : s
      case 'answer':
        if (s.phase !== 'quiz') return s
        return a.i === quiz(s.tally).key ? { ...s, phase: 'done', missed: null } : { ...s, missed: a.i, wrong: s.wrong + 1 }
    }
  }
  return { start, step, rowOf, quiz }
}
