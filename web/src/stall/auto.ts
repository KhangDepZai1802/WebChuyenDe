import type { Medals } from '@/lib/progress'
import { TURNS } from './turns'

/** Luật chung của các trò "đủ 10 lượt, em đoán, máy tự ghi bảng" ở khu 2. `T` là thứ ra ở mỗi lượt. */
export type AutoState<T> = {
  phase: 'ready' | 'roll' | 'show' | 'again' | 'quiz' | 'done'
  /** Số lượt đã có kết quả. */
  turn: number
  /** Hàng em đoán ở lượt này. */
  guess: number
  got: T | null
  /** Số lần hòa phải ra lại, không tính vào 10 lượt. */
  draws: number
  hist: { row: number; guess: number; ok: boolean; got: T }[]
  tally: number[]
  right: number
  medals: Medals
  /** Lượt này vừa chạm mốc huy chương. */
  won: boolean
  /** Số lần trả lời sai câu đọc bảng. */
  wrong: number
  /** Câu trả lời sai gần nhất, -1 là "Bằng nhau". */
  missed: number | null
}
export type AutoAction<T> =
  | { type: 'go'; guess: number; got: T }
  | { type: 'stop' } // kết quả vừa hiện
  | { type: 'next' } // ngắm xong
  | { type: 'answer'; row: number }
export type AutoRules<T> = { start: AutoState<T>; step(s: AutoState<T>, a: AutoAction<T>): AutoState<T>; goals: readonly number[]; rowOf(got: T, guess: number): number | null }

export const medalsFor = (right: number, goals: readonly number[]) => goals.filter(g => right >= g).length as Medals
/** Hàng nhiều nhất; -1 là có từ hai hàng cùng nhiều nhất. */
export function topRow(tally: readonly number[]) {
  const top = Math.max(...tally)
  return tally.filter(n => n === top).length > 1 ? -1 : tally.indexOf(top)
}

type Options<T> = {
  rows: number
  /** Ra hàng nào; null là hòa, phải ra lại. */
  rowOf(got: T, guess: number): number | null
  /** Em đúng hay chưa; không nói gì thì đúng là ra trúng hàng em đoán. */
  okOf?(row: number, guess: number): boolean
  goals: readonly number[]
}
export function createAuto<T>({ rows, rowOf, okOf = (row, guess) => row === guess, goals }: Options<T>): AutoRules<T> {
  const start: AutoState<T> = { phase: 'ready', turn: 0, guess: -1, got: null, draws: 0, hist: [], tally: Array<number>(rows).fill(0), right: 0, medals: 0, won: false, wrong: 0, missed: null }
  /** Việc không hợp lúc thì trả lại nguyên trạng thái cũ. */
  function step(s: AutoState<T>, a: AutoAction<T>): AutoState<T> {
    switch (a.type) {
      case 'go':
        return s.phase === 'ready' ? { ...s, phase: 'roll', guess: a.guess, got: a.got, won: false } : s
      case 'stop': {
        if (s.phase !== 'roll') return s
        const got = s.got!, row = rowOf(got, s.guess)
        if (row === null) return { ...s, phase: 'again', draws: s.draws + 1 }
        const ok = okOf(row, s.guess), right = s.right + (ok ? 1 : 0), medals = medalsFor(right, goals)
        return { ...s, phase: 'show', turn: s.turn + 1, hist: [...s.hist, { row, guess: s.guess, ok, got }], tally: s.tally.map((n, i) => (i === row ? n + 1 : n)), right, medals, won: medals > s.medals }
      }
      case 'next':
        if (s.phase === 'again') return { ...s, phase: 'ready' }
        return s.phase === 'show' ? { ...s, phase: s.turn < TURNS ? 'ready' : 'quiz', won: false } : s
      case 'answer':
        if (s.phase !== 'quiz') return s
        return a.row === topRow(s.tally) ? { ...s, phase: 'done', missed: null } : { ...s, missed: a.row, wrong: s.wrong + 1 }
    }
  }
  return { start, step, goals, rowOf }
}
