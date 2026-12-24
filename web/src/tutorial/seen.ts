// Chỉ để biết khi nào được bỏ qua hướng dẫn. Mất dữ liệu này thì em xem lại hướng dẫn một lần, không sao cả.
const key = (userId: string) => `hoi-cho.da-xem.${userId}`

function read(userId: string): number[] {
  try {
    const list = JSON.parse(localStorage.getItem(key(userId)) ?? '[]')
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}
/** Gian 0 là hướng dẫn ở trang chủ. */
export const tutorialSeen = (userId: string, game: number) => read(userId).includes(game)
export function markTutorialSeen(userId: string, game: number) {
  try {
    localStorage.setItem(key(userId), JSON.stringify([...new Set([...read(userId), game])]))
  } catch {
    // trình duyệt chặn bộ nhớ
  }
}
