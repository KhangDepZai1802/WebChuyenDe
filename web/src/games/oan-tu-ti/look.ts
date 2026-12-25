import type { Side } from '@/stall/GuessGame'

const pic = (name: string) => `<img src="/images/oan-tu-ti/${name}.webp" alt="">`
export const HANDS: readonly Side[] = [
  { name: 'Búa', color: '#e8323f', deep: '#a81f33', icon: pic('bua') },
  { name: 'Kéo', color: '#f0a015', deep: '#a86a00', icon: pic('keo') },
  { name: 'Bao', color: '#2fa85c', deep: '#1c7a40', icon: pic('bao') },
]
/** Món thắng làm gì món thua. */
export const VERBS = ['đập', 'cắt', 'trùm']
export const SIDES: readonly [Side, Side] = [
  { name: 'Em thắng', color: '#2f7fe6', deep: '#1c55a8', icon: pic('em') },
  { name: 'Tễu thắng', color: '#e8323f', deep: '#a81f33', icon: pic('teu') },
]
