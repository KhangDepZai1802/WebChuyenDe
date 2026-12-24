import type { Medals } from '@/lib/progress'
import type { GameResult } from '@/stall/types'

export const TURNS = 10
export type Color = 0 | 1 | 2
export type Slot = 0 | 1 | 2 | 3 | 4 | 5
type Three<T> = [T, T, T]
const KEYS = ['do', 'vang', 'xanh'] as const
const LUCKY: Slot = 1, MARGIN = 8

/** Ô chạy theo chiều kim đồng hồ: đỏ, vàng, xanh lá, đỏ, vàng, xanh lá. */
export const colorOf = (slot: Slot) => (slot % 3) as Color
export const isLucky = (slot: Slot) => slot === LUCKY
export const pickSlot = (random = Math.random) => Math.floor(random() * 6) as Slot

/** Ô kim đang chỉ khi mâm đã xoay `angle` độ. */
export const slotAt = (angle: number) => Math.floor((((angle % 360) + 360) % 360) / 60) as Slot
/** Góc mâm sẽ dừng: quay thêm 5 đến 6 vòng, không bao giờ dừng sát vạch. */
export function restAngle(from: number, slot: Slot, random = Math.random) {
  const to = slot * 60 + MARGIN + random() * (60 - MARGIN * 2)
  return to - Math.ceil((to - from + 1800) / 360) * 360
}

export type State = {
  phase: 'ready' | 'spin' | 'mark' | 'fill' | 'done'
  /** Số lượt đã quay. */
  turn: number
  slot: Slot
  medals: Medals
  /** Lượt này vừa được thêm huy chương. */
  won: boolean
  colors: Color[]
  tally: Three<number>
  /** Tổng số lần chạm sai màu. */
  wrong: number
  /** Màu vừa chạm sai. */
  missed: Color | null
  guess: Three<number>
  /** Kết quả lần bấm Kiểm tra gần nhất, từng màu. */
  checked: Three<boolean | null>
}
export type Action =
  | { type: 'spin'; slot: Slot }
  | { type: 'stop' } // vòng vừa dừng
  | { type: 'ask' } // ăn mừng xong, tới lượt em đánh dấu
  | { type: 'mark'; color: Color }
  | { type: 'guess'; color: Color; by: 1 | -1 }
  | { type: 'check' }

const UNCHECKED: Three<null> = [null, null, null]
export const start: State = { phase: 'ready', turn: 0, slot: 0, medals: 0, won: false, colors: [], tally: [0, 0, 0], wrong: 0, missed: null, guess: [0, 0, 0], checked: UNCHECKED }

const put = <T,>(list: Three<T>, i: Color, v: T) => list.map((x, j) => (j === i ? v : x)) as Three<T>
/** Vòng vừa dừng, em chưa được đánh dấu vì còn đang ngắm kết quả. */
export const isStopped = (s: State) => s.phase === 'spin' && s.turn > s.colors.length

/** Việc không hợp lúc thì trả lại nguyên trạng thái cũ. */
export function step(s: State, a: Action): State {
  switch (a.type) {
    case 'spin':
      return s.phase === 'ready' ? { ...s, phase: 'spin', slot: a.slot, won: false } : s
    case 'stop': {
      if (s.phase !== 'spin' || isStopped(s)) return s
      const won = isLucky(s.slot) && s.medals < 3
      return { ...s, turn: s.turn + 1, won, medals: (s.medals + Number(won)) as Medals }
    }
    case 'ask':
      return isStopped(s) ? { ...s, phase: 'mark' } : s
    case 'mark':
      if (s.phase !== 'mark') return s
      if (a.color !== colorOf(s.slot)) return { ...s, wrong: s.wrong + 1, missed: a.color }
      return { ...s, phase: s.turn < TURNS ? 'ready' : 'fill', missed: null, colors: [...s.colors, a.color], tally: put(s.tally, a.color, s.tally[a.color] + 1) }
    case 'guess':
      if (s.phase !== 'fill') return s
      return { ...s, guess: put(s.guess, a.color, Math.max(0, Math.min(TURNS, s.guess[a.color] + a.by))), checked: put(s.checked, a.color, null) }
    case 'check': {
      if (s.phase !== 'fill') return s
      const checked = s.guess.map((g, i) => g === s.tally[i]) as Three<boolean>
      return { ...s, checked, phase: checked.every(Boolean) ? 'done' : 'fill' }
    }
  }
}

export const toResult = (s: State): GameResult => ({ medals: s.medals, stats: { mau: s.colors.map(c => KEYS[c]), chamSai: s.wrong } })
