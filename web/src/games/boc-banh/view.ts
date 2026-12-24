import type { RoomView } from '@/stall/view'
import type { Color } from './rules'

/** Hộp banh, bản 3D (`scene.ts`) và bản phẳng (`FlatBox.tsx`) đều làm được những việc này. Cảnh không biết màu cho tới lúc bốc. */
export type BoxView = RoomView & {
  /** Lắc hộp, đang cầm quả nào thì trả về trước. Banh nằm yên thì gọi `done`. */
  shake(done: () => void): void
  /** Cho em chạm chọn một quả; null là thôi. */
  ask(pick: ((at: number) => void) | null): void
  /** Làm sáng một quả, cho em dùng bàn phím. */
  hint(at: number | null): void
  /** Lấy quả này ra khỏi hộp rồi hiện màu dần. */
  take(at: number, color: Color, done: () => void): void
  /** Vùng hộp banh trên màn hình. */
  area(): DOMRect | null
}
