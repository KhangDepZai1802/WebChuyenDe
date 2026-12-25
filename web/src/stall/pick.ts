import type { Medals } from '@/lib/progress'

/** Luật chung của các trò "chọn trước rồi tung, em tự gạch vạch" có sáu kết quả ở khu 1. `T` là thứ ra ở mỗi lần tung. */
export type State<T> = {
  /** pick: em chọn. cheer: thứ em chọn đang diễn. mark: em đánh dấu. run: kết quả đang diễn. win: ăn mừng. fill: em điền số lần. */
  phase: 'pick' | 'cheer' | 'ready' | 'roll' | 'mark' | 'run' | 'win' | 'fill' | 'done'
  guess: number
  /** Số lần tung đã có kết quả. */
  turn: number
  got: T | null
  gots: T[]
  tally: number[]
  medals: Medals
  /** Số huy chương vừa thêm ở lần tung này. */
  fresh: number
  /** Lần ăn mừng này có huy chương hay đúng ý em. */
  won: boolean
  /** Không còn lần tung nào nữa. */
  over: boolean
  /** Số lần chạm sai ở lượt này, và cả ván. */
  misses: number
  wrong: number
  /** Ô vừa chạm sai. */
  missed: number | null
  count: number[]
  checked: (boolean | null)[]
}
export type Action<T> =
  | { type: 'pick'; side: number }
  | { type: 'go' } // vào chỗ chơi
  | { type: 'roll'; got: T }
  | { type: 'stop' } // xí ngầu nằm yên
  | { type: 'mark'; row: number }
  | { type: 'ran' } // kết quả diễn xong
  | { type: 'count' } // ăn mừng xong
  | { type: 'guess'; row: number; by: 1 | -1 }
  | { type: 'check' }
/** Sau mỗi lần tung: có ăn mừng không, đúng ý em không, tổng huy chương, đã hết ván chưa. */
export type Verdict = { party: boolean; won: boolean; medals: Medals; over: boolean }
export type Rules<T> = { start: State<T>; step(s: State<T>, a: Action<T>): State<T>; rowOf(got: T): number }

const put = <V,>(list: V[], i: number, v: V) => list.map((x, j) => (j === i ? v : x))

export function createPick<T>({ rows, rowOf, judge }: { rows: number; rowOf(got: T): number; judge(s: State<T>): Verdict }): Rules<T> {
  const zero = Array<number>(rows).fill(0)
  const start: State<T> = { phase: 'pick', guess: -1, turn: 0, got: null, gots: [], tally: zero, medals: 0, fresh: 0, won: false, over: false, misses: 0, wrong: 0, missed: null, count: zero, checked: Array<null>(rows).fill(null) }

  /** Việc không hợp lúc thì trả lại nguyên trạng thái cũ. */
  function step(s: State<T>, a: Action<T>): State<T> {
    switch (a.type) {
      case 'pick':
        return s.phase === 'pick' ? { ...s, phase: 'cheer', guess: a.side } : s
      case 'go':
        return s.phase === 'cheer' ? { ...s, phase: 'ready' } : s
      case 'roll':
        return s.phase === 'ready' ? { ...s, phase: 'roll', got: a.got, won: false } : s
      case 'stop':
        return s.phase === 'roll' ? { ...s, phase: 'mark', turn: s.turn + 1, gots: [...s.gots, s.got!] } : s
      case 'mark':
        if (s.phase !== 'mark') return s
        if (a.row !== rowOf(s.got!)) return { ...s, misses: s.misses + 1, wrong: s.wrong + 1, missed: a.row }
        return { ...s, phase: 'run', misses: 0, missed: null, tally: put(s.tally, a.row, s.tally[a.row] + 1) }
      case 'ran': {
        if (s.phase !== 'run') return s
        const { party, ...rest } = judge(s)
        return { ...s, ...rest, fresh: rest.medals - s.medals, phase: party ? 'win' : rest.over ? 'fill' : 'ready' }
      }
      case 'count':
        return s.phase === 'win' ? { ...s, phase: s.over ? 'fill' : 'ready' } : s
      case 'guess':
        if (s.phase !== 'fill') return s
        return { ...s, count: put(s.count, a.row, Math.max(0, Math.min(10, s.count[a.row] + a.by))), checked: put(s.checked, a.row, null) }
      case 'check': {
        if (s.phase !== 'fill') return s
        const checked = s.count.map((n, i) => n === s.tally[i])
        return { ...s, checked, phase: checked.every(Boolean) ? 'done' : 'fill' }
      }
    }
  }
  return { start, step, rowOf }
}
