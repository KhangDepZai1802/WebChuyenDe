import type { TallyRow } from '@/stall/TallyBoard'

/** Thứ tự trùng với `sideOf` trong `rules.ts`. */
export const BUNNIES: [TallyRow, TallyRow] = [
  { name: 'Chẵn', color: '#f23b4b', deep: '#b51d33' },
  { name: 'Lẻ', color: '#2f7be0', deep: '#1c55a8' },
]
