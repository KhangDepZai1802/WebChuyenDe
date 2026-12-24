import type { TallyRow } from '@/stall/TallyBoard'

/** Thứ tự trùng với `Color` trong `rules.ts`. */
export const COLORS: TallyRow[] = [
  { name: 'Đỏ', color: '#f23b4b', deep: '#b51d33' },
  { name: 'Vàng', color: '#ffc928', deep: '#d3941a', ink: 'var(--ink)' },
  { name: 'Xanh lá', color: '#2fb563', deep: '#1c7d41' },
]
