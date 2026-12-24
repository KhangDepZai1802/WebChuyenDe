import type { Slot } from './rules'

/** Vòng quay, bản 3D (`scene.ts`) và bản phẳng (`FlatWheel.tsx`) đều làm được những việc này. */
export type WheelView = {
  /** Quay rồi dừng ở ô này. Đang quay mà gọi lại thì lượt trước bị bỏ. */
  spinTo(slot: Slot, done: () => void): void
  /** Ăn mừng huy chương: pháo giấy và huy chương bay ra. */
  win(): void
  /** Bảng đúng hết: pháo giấy. */
  cheer(): void
  /** Tí Nghé vẫy tay. */
  wave(secs: number): void
}
export type Look = 'poster' | 'play'
export const SPIN_SECS = 4.6, CALM_SPIN_SECS = 1
/** Quay nhanh rồi chậm dần. */
export const ease = (k: number) => 1 - (1 - k) ** 3.6
