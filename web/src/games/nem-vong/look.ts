import type { SportRow } from '@/stall/SportGame'
import type { AimView } from '@/stall/view'
import type { Aim, Toss } from './rules'

export type TossView = AimView<Aim, Toss>
export const PICS = ['vit', 'chai', 'cup'].map(n => `/images/nem-vong/${n}.webp`)
/** Màu năm loại vòng, xen với sọc trắng. */
export const STRIPES = ['#f0535f', '#3c8cf0', '#a578e6', '#ff8a2a', '#2fb8a8']
const pic = (i: number) => `<img src="${PICS[i]}" alt="">`
export const ROWS: readonly SportRow[] = [
  { name: 'Vịt', label: 'trúng vịt', color: '#ffc62e', deep: '#c98d00', ink: '#4a3000', num: '#a87200', icon: pic(0) },
  { name: 'Chai', label: 'trúng chai', color: '#2fb866', deep: '#1a7c42', icon: pic(1) },
  { name: 'Cúp', label: 'trúng cúp', color: '#f4744f', deep: '#b43f1d', icon: pic(2) },
  { name: 'Trượt', label: 'trượt', color: '#9aa1b8', deep: '#666d86', miss: true, icon: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#fff"/><path d="M12 12l16 16M28 12L12 28" stroke="#7b829c" stroke-width="5.5" stroke-linecap="round"/></svg>' },
]
