/** Báo khi trình duyệt thu hồi cảnh 3D. Gọi hàm trả về trước khi dọn, vì tự dọn cũng làm mất cảnh. */
export function watchLost(canvas: HTMLCanvasElement, onLost: () => void) {
  canvas.addEventListener('webglcontextlost', onLost, { once: true })
  return () => canvas.removeEventListener('webglcontextlost', onLost)
}
