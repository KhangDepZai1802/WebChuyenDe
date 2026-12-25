import type { SportRow } from '@/stall/SportGame'
import type { AimView } from '@/stall/view'
import type { Aim, Shot } from './rules'

export type BowView = AimView<Aim, Shot, number>
/** Màu năm vòng của bia, từ hồng tâm ra ngoài. */
export const RINGS = ['#ffc62e', '#f0414f', '#3c9cf0', '#33406f', '#ffffff']
const target = (c: string) => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#fff"/><circle cx="20" cy="20" r="16" fill="none" stroke="#d8dff0" stroke-width="2"/><circle cx="20" cy="20" r="9.5" fill="${c}" stroke="#22336b" stroke-width="1.6"/></svg>`
export const BULL = target(RINGS[0])
export const MISS = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#fff"/><path d="M12 12l16 16M28 12L12 28" stroke="#7b829c" stroke-width="5.5" stroke-linecap="round"/></svg>'
const COLORS = [['#ffc62e', '#b97f00', '#4a3000', '#a87200'], ['#f0414f', '#a81f33'], ['#3c9cf0', '#1c62a8'], ['#46558c', '#26315c'], ['#ffffff', '#b9c4de', '#22336b', '#5a678f']]
export const ROWS: readonly SportRow[] = [
  ...COLORS.map(([color, deep, ink, num], i) => ({ name: `${10 - i}`, label: `${10 - i} điểm`, color, deep, ink, num, icon: target(RINGS[i]), plain: true })),
  { name: 'Trượt', color: '#9aa1b8', deep: '#666d86', icon: MISS, plain: true, miss: true },
]
