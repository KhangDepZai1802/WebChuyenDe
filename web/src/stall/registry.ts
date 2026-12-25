import type { GameModule } from './types'

/** Trò nào làm xong thì thêm một dòng ở đây. Gian không có trong danh sách sẽ hiện "đang dựng". */
export const registry: Partial<Record<number, () => Promise<{ default: GameModule }>>> = {
  1: () => import('@/games/vong-quay'),
  2: () => import('@/games/boc-banh'),
  3: () => import('@/games/dua-tho'),
  6: () => import('@/games/sap-ngua'),
  8: () => import('@/games/dia-sen'),
}

// Gian thử để đi hết khung web trên máy đang phát triển; không có trong bản đưa lên mạng.
if (process.env.NODE_ENV !== 'production') for (let no = 1; no <= 10; no++) registry[no] ??= () => import('./dev/TestGame')
