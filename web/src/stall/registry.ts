import type { GameModule } from './types'

type Load = () => Promise<{ default: GameModule }>
const GAMES: Record<number, Load> = {
  1: () => import('@/games/vong-quay'),
  2: () => import('@/games/boc-banh'),
  3: () => import('@/games/dua-tho'),
  4: () => import('@/games/xi-ngau'),
  5: () => import('@/games/vua-muon-loai'),
  6: () => import('@/games/sap-ngua'),
  7: () => import('@/games/oan-tu-ti'),
  8: () => import('@/games/dia-sen'),
  9: () => import('@/games/cung-thu'),
  10: () => import('@/games/luan-luu'),
  11: () => import('@/games/nem-vong'),
}
/** Tải trò của gian `no`. Trên máy đang phát triển, bài thử tự động đặt cờ này để gian đó chạy trò thử ngắn trong `dev/`. */
export function loadGame(no: number) {
  if (process.env.NODE_ENV !== 'production' && localStorage.getItem('hoi-cho.gian-thu') === String(no)) return import('./dev/TestGame')
  return GAMES[no]()
}
