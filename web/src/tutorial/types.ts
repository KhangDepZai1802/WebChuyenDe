export type TutorialStep = {
  /** Lời Tí Nghé nói, một ý, tối đa 90 ký tự. */
  say: string
  /** Chỗ được làm sáng: `data-tut` của nút HTML, hoặc tên đã đăng ký bằng `registerTarget`. */
  target?: string
  /** 'next': em chạm để qua. { event }: chờ em làm xong việc đó. Thêm `watch` khi em chỉ cần ngồi xem: không có tay chỉ. */
  wait: 'next' | { event: string; watch?: boolean }
  /** Hình kèm trong bong bóng. */
  art?: 'medal'
}

export type TutorialApi = {
  /** Trò chơi báo một việc vừa xảy ra, ví dụ `emit('quay')`. */
  emit(event: string): void
  /** Đăng ký vùng của vật thể 3D, vì nó không có phần tử HTML. Trả về hàm gỡ. */
  registerTarget(id: string, rect: () => DOMRect | null): () => void
}
