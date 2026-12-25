import type { Side } from '@/stall/GuessGame'

const petal = (i: number) => `<path d="M20 14.5q3.4-3.6 0-8.4q-3.4 4.8 0 8.4z" fill="${i % 2 ? '#fff' : '#ffb3cf'}" transform="rotate(${i * 45} 20 20)"/>`
const hole = '<rect x="16" y="16" width="8" height="8" rx="1.5" fill="#fff6de" stroke="#ffc436" stroke-width="2.4"/>'
const eye = (x: number) => `<ellipse cx="${x}" cy="14.6" rx="2.5" ry="3.2" fill="#231a2c"/>`
const coin = (color: string, art: string) => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#ffc436"/><circle cx="20" cy="20" r="15.5" fill="${color}"/>${art}</svg>`

/** Hình vẽ giống hai mặt đồng xu: sấp là hoa sen, ngửa là mặt cười. Thứ tự trùng với `Side` trong `rules.ts`. */
export const SIDES: readonly [Side, Side] = [
  { name: 'Sấp', act: 'Gõ Sấp', color: '#2f7fe6', deep: '#1c55a8', icon: coin('#2f7fe6', [0, 1, 2, 3, 4, 5, 6, 7].map(petal).join('') + hole) },
  { name: 'Ngửa', act: 'Gõ Ngửa', color: '#e8323f', deep: '#a81f33', icon: coin('#e8323f', eye(12.6) + eye(27.4) + hole + '<path d="M13 27h14q-1.6 6.6-7 6.6T13 27z" fill="#6e1226"/>') },
]
