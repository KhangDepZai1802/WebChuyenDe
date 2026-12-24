import { createRules, resultOf, type State } from '@/stall/turns'

/** Xanh dương, đỏ, tím, vàng. */
export type Color = 0 | 1 | 2 | 3
export type Ball = { color: Color; /** Giấu huy chương. */ lucky: boolean }
/** Quả em vừa bốc, `at` là số thứ tự trong hộp. */
export type Pick = Ball & { at: number }
export const POOL: readonly Color[] = [0, 0, 0, 1, 2, 2, 3, 3]
const PRIZES: readonly Color[] = [0, 1, 2]

/** Lắc hộp: định sẵn màu và chỗ giấu huy chương của cả 8 quả, trước khi em chọn. */
export function deal(random = Math.random): Ball[] {
  const colors = [...POOL]
  for (let i = colors.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [colors[i], colors[j]] = [colors[j], colors[i]]
  }
  const lucky = new Set(PRIZES.map(c => {
    const same = colors.flatMap((x, i) => (x === c ? [i] : []))
    return same[Math.floor(random() * same.length)]
  }))
  return colors.map((color, i) => ({ color, lucky: lucky.has(i) }))
}

export const rules = createRules<Pick>({ rows: 4, rowOf: b => b.color, wins: (b, prizes) => b.lucky && !prizes.includes(b.color) })
export const toResult = (s: State<Pick>) => resultOf(s, ['xanh-duong', 'do', 'tim', 'vang'])
