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
/** Cảnh khu 2: em đoán một trong hai bên, `T` là thứ máy ra. Bản 3D và bản phẳng đều làm được. */
export type GuessView<T> = Pick<RoomView, 'cheer' | 'wave'> & {
  /** Cho em chạm thẳng vào cảnh để đoán; null là thôi. */
  ask(pick: ((side: number) => void) | null): void
  /** Làm nổi một bên khi em rê hay chọn nút bên đó. */
  hint(side: number | null): void
  /** Diễn cả lượt tới lúc thấy kết quả rồi gọi `done`. `cry` là tiếng hô lớn, `tell` là dòng chữ nhỏ dưới cảnh. */
  play(got: T, guess: number, on: { done(): void; cry(text: string): void; tell(text: string): void }): void
  /** Ăn mừng hay thôi, sau khi kết quả hiện. */
  react(r: { row: number; guess: number; ok: boolean; medal: boolean }): void
  /** Cất đồ về chỗ cũ, chờ lượt sau. */
  rest(): void
  /** Tự diễn ở poster. */
  demo(): void
}
