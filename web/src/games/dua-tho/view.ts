import type { RoomView } from '@/stall/view'
import type { Nums } from './rules'

/** Cảnh đua thỏ, bản 3D và bản phẳng đều làm được. */
export type RaceView = Pick<RoomView, 'cheer' | 'wave'> & {
  /** Đặt cảnh đúng chỗ ván đang chơi; `nums` có mặt khi xí ngầu đang giơ ra cho em cộng. */
  sync(at: [number, number], guess: number, nums: Nums | null): void
  /** Mở sân khấu cho em chọn thỏ. */
  choose(pick: (side: number) => void): void
  /** Làm nổi một con khi em rê hay chọn nút tên nó. */
  hint(side: number | null): void
  /** Thỏ được chọn diễn một màn rồi vào đường đua. */
  hail(side: number, on: { shout(): void; wipe(): void; done(): void }): void
  /** Cho em chạm vào xí ngầu; null là thôi. */
  ask(toss: (() => void) | null): void
  /** Chỗ hai xí ngầu trên màn hình. */
  area(): DOMRect | null
  roll(nums: Nums, done: () => void): void
  /** Phép cộng đi theo hai xí ngầu đang giơ ra. */
  follow(el: HTMLElement | null): void
  /** Cất xí ngầu rồi cho thỏ tiến một bước. */
  dash(side: number, done: () => void): void
  /** Có thỏ về đích. */
  finish(winner: number, right: boolean): void
  /** Tự diễn ở poster. */
  demo(): void
}
