import type { TallyRow } from '@/stall/TallyBoard'

/** Thứ tự trùng với `Color` trong `rules.ts`. */
export const COLORS: TallyRow[] = [
  { name: 'Xanh dương', color: '#2f7be0', deep: '#1c55a8' },
  { name: 'Đỏ', color: '#f23b4b', deep: '#b51d33' },
  { name: 'Tím', color: '#8a4fe0', deep: '#5f2fad' },
  { name: 'Vàng', color: '#ffc928', deep: '#d3941a', ink: 'var(--ink)' },
]
