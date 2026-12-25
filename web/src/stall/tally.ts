type Line = { x1: number; y1: number; x2: number; y2: number }
const GROUP = 58, GAP = 11
export const TALLY_HEIGHT = 40

/** Số lần em điền đúng hết với số vạch. */
export const sameCount = (guess: readonly number[], tally: readonly number[]) => guess.every((g, i) => g === tally[i])

/** Vạch kiểm đếm: bốn vạch đứng, vạch thứ năm gạch chéo, rồi sang nhóm mới. */
export function tally(n: number): { lines: Line[]; width: number } {
  const lines = Array.from({ length: n }, (_, i): Line => {
    const x = Math.floor(i / 5) * GROUP, j = i % 5
    return j < 4 ? { x1: x + 9 + j * GAP, y1: 5, x2: x + 9 + j * GAP, y2: 35 } : { x1: x + 2, y1: 31, x2: x + 50, y2: 9 }
  })
  return { lines, width: Math.max(1, Math.ceil(n / 5)) * GROUP }
}
