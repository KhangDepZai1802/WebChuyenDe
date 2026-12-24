export type Look = 'poster' | 'play'
/** Những việc cảnh nào ở khu 1 cũng làm được, dù là 3D hay bản phẳng. */
export type RoomView = {
  /** Ăn mừng huy chương: pháo giấy và huy chương bay ra. */
  win(): void
  /** Bảng đúng hết: pháo giấy. */
  cheer(): void
  /** Tí Nghé vẫy tay. */
  wave(secs: number): void
  /** Em vừa đánh dấu xong lượt này. */
  rest?(): void
}
