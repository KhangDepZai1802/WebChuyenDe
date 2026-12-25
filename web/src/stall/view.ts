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
/** Cảnh khu 3: em tự tay sút, bắn hay ném. `T` là thứ ra ở mỗi lượt, `C` là điều kiện của lượt. */
export type SportView<T, C = null> = Pick<RoomView, 'cheer' | 'wave'> & {
  /** Đặt cảnh đúng chỗ ván đang chơi, sẵn sàng cho lượt kế. Gọi lại cùng một lượt thì không đổi gì. */
  set(hist: readonly T[], cond: C): void
  /** Diễn cả lượt tới lúc thấy kết quả rồi gọi `done`. */
  play(got: T, done: () => void): void
  /** Ăn mừng hay thôi, sau khi kết quả hiện. */
  react(got: T, medal: boolean): void
  demo(): void
}
/** Cảnh có kéo ngược để ngắm: `A` là lực và hướng. */
export type AimView<A, T, C = null> = SportView<T, C> & {
  /** Em đang kéo tới đâu; null là chưa kéo. */
  aim(a: A | null): void
  /** Đồng hồ của vật đang chạy trong cảnh, tính bằng giây. */
  clock(): number
}
export type Box = { x: number; y: number; w: number; h: number }
/** Cảnh của trò "chọn một trong sáu rồi tung xí ngầu" ở khu 1. Hàng và lựa chọn đánh số từ 0, `n` là số chấm. */
export type PickView = Pick<RoomView, 'cheer' | 'wave'> & {
  /** Đặt cảnh đúng chỗ ván đang chơi; `n` có mặt khi xí ngầu đang giơ ra cho em đếm. */
  sync(tally: readonly number[], guess: number, n: number | null): void
  /** Mở chỗ chọn. `front`: em vừa xoay tới lựa chọn này. `place`: sáu chỗ bấm trên cảnh, tính từ góc khung. */
  choose(on: { pick(i: number): void; front(i: number): void; place(boxes: Box[]): void }): void
  /** Làm nổi một lựa chọn. */
  hint(i: number | null): void
  /** Lựa chọn của em diễn một màn rồi vào chỗ chơi. */
  hail(i: number, on: { shout(): void; wipe(): void; done(): void }): void
  /** Cho em chạm vào xí ngầu; null là thôi. */
  ask(toss: (() => void) | null): void
  /** Chỗ xí ngầu trên màn hình. */
  area(): DOMRect | null
  roll(n: number, done: () => void): void
  /** Dòng chữ đi theo xí ngầu đang giơ ra. */
  follow(el: HTMLElement | null): void
  /** Cất xí ngầu, hàng này thêm một nấc. */
  dash(row: number, done: () => void): void
  /** Ăn mừng ở hàng `row`; `medals` là số huy chương bay ra. */
  finish(row: number, r: { won: boolean; medals: number }): void
  /** Ăn mừng xong, trở lại chỗ chơi. */
  back(): void
  demo(): void
}
