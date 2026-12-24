import type { WebGLRenderer } from 'three'

export const isPhone = () => matchMedia('(pointer: coarse)').matches
export const isCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Máy chạy không kịp thì tự giảm độ nét. `sample` gọi mỗi khung hình. */
export function createQuality(renderer: WebGLRenderer, onChange: () => void) {
  let ratio = Math.min(devicePixelRatio, isPhone() ? 1.75 : 2), slow = 0, seen = 0
  renderer.setPixelRatio(ratio)
  return {
    sample(dt: number) {
      if (!document.hasFocus() || dt >= 0.3) return // thẻ đang ẩn thì trình duyệt tự hãm, không tính
      seen++
      if (dt > 1 / 38) slow++
      if (seen <= 90) return
      if (slow > 45 && ratio > 1) {
        ratio = Math.max(1, ratio - 0.35)
        renderer.setPixelRatio(ratio)
        onChange()
      }
      seen = slow = 0
    },
  }
}
