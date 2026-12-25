import type { Medals } from '@/lib/progress'
import type { GameResult } from '@/stall/types'

/** Thỏ nào tới ô GOAL trước thì thắng, nên nhiều nhất MOST lần tung. */
export const GOAL = 5, MOST = GOAL * 2 - 1
/** 0 là Thỏ Chẵn, 1 là Thỏ Lẻ. */
export type Nums = [a: number, b: number]
export const sideOf = (n: Nums) => (n[0] + n[1]) % 2
export const rollDice = (random = Math.random): Nums => [1 + Math.floor(random() * 6), 1 + Math.floor(random() * 6)]

export type State = {
  /** pick: đoán thỏ. cheer: thỏ được chọn đang diễn. mark: em đánh dấu. run: thỏ đang chạy. win: ăn mừng. fill: em điền số lần. */
  phase: 'pick' | 'cheer' | 'ready' | 'roll' | 'mark' | 'run' | 'win' | 'fill' | 'done'
  guess: number
  /** Số lần tung đã có kết quả. */
  turn: number
  nums: Nums | null
  rolls: Nums[]
  tally: [number, number]
  winner: number | null
  medals: Medals
  /** Số lần chạm sai ở lượt này, và cả ván. */
  misses: number
  wrong: number
  /** Ô vừa chạm sai. */
  missed: number | null
  count: [number, number]
  checked: (boolean | null)[]
}
export type Action =
  | { type: 'pick'; side: number }
  | { type: 'go' } // vào đường đua
  | { type: 'roll'; nums: Nums }
  | { type: 'stop' } // xí ngầu nằm yên
  | { type: 'mark'; row: number }
  | { type: 'ran' } // thỏ chạy xong một bước
  | { type: 'count' } // ăn mừng xong
  | { type: 'guess'; row: number; by: 1 | -1 }
  | { type: 'check' }

export const start: State = { phase: 'pick', guess: -1, turn: 0, nums: null, rolls: [], tally: [0, 0], winner: null, medals: 0, misses: 0, wrong: 0, missed: null, count: [0, 0], checked: [null, null] }
const put = <L extends unknown[]>(list: L, i: number, v: L[number]) => list.map((x, j) => (j === i ? v : x)) as L

/** Việc không hợp lúc thì trả lại nguyên trạng thái cũ. */
export function step(s: State, a: Action): State {
  switch (a.type) {
    case 'pick':
      return s.phase === 'pick' ? { ...s, phase: 'cheer', guess: a.side } : s
    case 'go':
      return s.phase === 'cheer' ? { ...s, phase: 'ready' } : s
    case 'roll':
      return s.phase === 'ready' ? { ...s, phase: 'roll', nums: a.nums } : s
    case 'stop':
      return s.phase === 'roll' ? { ...s, phase: 'mark', turn: s.turn + 1, rolls: [...s.rolls, s.nums!] } : s
    case 'mark':
      if (s.phase !== 'mark') return s
      if (a.row !== sideOf(s.nums!)) return { ...s, misses: s.misses + 1, wrong: s.wrong + 1, missed: a.row }
      return { ...s, phase: 'run', misses: 0, missed: null, tally: put(s.tally, a.row, s.tally[a.row] + 1) }
    case 'ran': {
      if (s.phase !== 'run') return s
      const winner = s.tally.indexOf(GOAL)
      return winner < 0 ? { ...s, phase: 'ready' } : { ...s, phase: 'win', winner, medals: winner === s.guess ? 3 : 0 }
    }
    case 'count':
      return s.phase === 'win' ? { ...s, phase: 'fill' } : s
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
const KEYS = ['chan', 'le']
export const toResult = (s: State): GameResult => ({ medals: s.medals, stats: { doan: KEYS[s.guess], thang: s.winner === null ? null : KEYS[s.winner], tung: s.rolls, chamSai: s.wrong } })
