import { createRules, resultOf, type State } from '@/stall/turns'

export type Color = 0 | 1 | 2
export type Slot = 0 | 1 | 2 | 3 | 4 | 5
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

export const rules = createRules<Slot>({ rows: 3, rowOf: colorOf, wins: isLucky })
export const toResult = (s: State<Slot>) => resultOf(s, ['do', 'vang', 'xanh'])
