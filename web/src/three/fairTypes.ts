import { GAMES } from '@/lib/games'
import type { Medals, Progress } from '@/lib/progress'

export type MapState = {
  /** Huy chương gian 1 đến 11; null là chưa chơi. */
  medals: (Medals | null)[]
  /** Gian đang tới lượt; null là đã xong cả 11 gian. */
  current: number | null
  /** Giáo viên: mọi gian đều sáng, không hiện huy chương. */
  openAll: boolean
}
/** Phần khung bị giao diện khác che, tính bằng điểm ảnh. */
export type Insets = { l: number; r: number; t: number; b: number }
export type FairMap = {
  setState(s: MapState): void
  /** Tí Nghé ăn mừng ở gian vừa xong rồi đi tới gian kế (`to` bằng `from` thì chỉ ăn mừng). */
  advance(from: number, to: number): Promise<void>
  /** 11 gian mọc lên lần lượt, máy quay từ trên cao hạ xuống. */
  enter(): void
  /** Rung một gian, ví dụ khi rà chuột vào tên gian. */
  nudge(game: number): void
  /** Tạm ngừng vẽ khi bản đồ đang bị che. */
  setActive(on: boolean): void
  dispose(): void
}
export const mapState = (p: Progress, openAll: boolean): MapState => ({ medals: GAMES.map(g => p.best[g.no] ?? null), current: p.current, openAll })

export type StallState = 'done' | 'now' | 'lock' | 'open'

export function stallState(s: MapState, no: number): StallState {
  if (s.openAll) return 'open'
  if (s.medals[no - 1] !== null) return 'done'
  return s.current === no ? 'now' : 'lock'
}
export function stallText(s: MapState, no: number): string {
  const st = stallState(s, no)
  return st === 'done' ? `Đã chơi, ${s.medals[no - 1]} huy chương` : st === 'now' ? 'Tới lượt gian này' : st === 'open' ? 'Mở sẵn cho thầy cô' : 'Chưa mở'
}
