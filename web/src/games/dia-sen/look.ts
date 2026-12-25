import type { Side } from '@/stall/GuessGame'

export const petalArt = (fill: string, line: string) => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18.5" fill="#fff"/><path d="M20 6q15 15 0 28q-15-13 0-28z" fill="${fill}" stroke="${line}" stroke-width="2.5"/></svg>`
/** Thứ tự trùng với `sideOf` trong `rules.ts`. */
export const SIDES: readonly [Side, Side] = [
  { name: 'Đỏ', color: '#e2483d', deep: '#a82a22', icon: petalArt('#e23b32', '#a3201b') },
  { name: 'Trắng', color: '#fff', deep: '#6b7aa6', ink: '#2d3368', icon: petalArt('#fff8ec', '#7d8bb0') },
]
