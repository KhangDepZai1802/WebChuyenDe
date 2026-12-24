// Quy tắc "một cú cuộn, một màn". Hàm thuần, không đụng tới trình duyệt.
export type Dir = -1 | 0 | 1
const QUIET = 150, NEED = 24

/** Bánh xe chuột bắn từng nấc, bàn di chuột bắn cả tràng rồi còn trôi theo đà. Cả hai đều phải ra đúng một màn. */
export function createWheelGate() {
  let last = -Infinity, sum = 0, used = false, level = 0
  return {
    /** `busy`: đang đổi màn. Trả về hướng cần đi, 0 là đứng yên. */
    feed(delta: number, now: number, busy: boolean): Dir {
      const size = Math.abs(delta), fresh = now - last > QUIET || (used && !busy && size > 30 && size > level * 2)
      last = now
      if (fresh) { sum = 0; used = false }
      level = fresh ? size : level * .7 + size * .3
      if (busy) used = true
      if (used) return 0
      sum += delta
      if (Math.abs(sum) < NEED) return 0
      used = true
      return sum > 0 ? 1 : -1
    },
  }
}

/** `dy` âm là ngón tay đi lên. */
export function swipeDir(dy: number, height: number, ms: number): Dir {
  const far = Math.abs(dy) > Math.min(70, height * .12), flick = Math.abs(dy) > 28 && Math.abs(dy) / ms > .35
  return far || flick ? (dy < 0 ? 1 : -1) : 0
}
export const ease = (t: number) => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
