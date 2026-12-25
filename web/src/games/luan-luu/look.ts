import type { SportRow } from '@/stall/SportGame'
import type { SportView } from '@/stall/view'
import type { Kick } from './rules'

export type KickView = SportView<Kick> & {
  /** Cho em chạm vào khung thành để chọn hướng; null là thôi. */
  ask(pick: ((to: number) => void) | null): void
  hint(to: number | null): void
}
export const WAYS = ['Trái', 'Giữa', 'Phải'], TURNED = [-52, 0, 52]
const BALL = (c: string) => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#fff"/><circle cx="20" cy="20" r="14.5" fill="#fff" stroke="${c}" stroke-width="2.4"/><path d="M20 12.5l7 5.1-2.7 8.2h-8.6L13 17.6z" fill="${c}"/><path d="M20 12.5V6M27 17.6l6-2M24.3 25.8l3.7 5M15.7 25.8l-3.7 5M13 17.600l-6-2" stroke="${c}" stroke-width="2.2"/></svg>`
const GLOVE = (c: string) => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#fff"/><path d="M11 32V19a3 3 0 0 1 5.3-1.9V11a2.7 2.7 0 0 1 5.4 0v-.6a2.7 2.7 0 0 1 5.4 0V13a2.6 2.6 0 0 1 5 .8V24a9 9 0 0 1-9 9H14" fill="${c}"/></svg>`
export const ROWS: readonly SportRow[] = [
  { name: 'Vào lưới', color: '#2fb866', deep: '#1a7c42', icon: BALL('#1f9d55') },
  { name: 'Bị chặn', color: '#f4744f', deep: '#b43f1d', icon: GLOVE('#f0633c'), miss: true },
]
