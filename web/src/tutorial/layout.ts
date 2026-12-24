export type Box = { x: number; y: number; w: number; h: number }
export type Spot = { side: 'top' | 'bottom' | 'left' | 'right' | 'center'; hero: number; x: number; y: number; w: number }

const GAP = 14, EDGE = 10
const HEROES = [190, 150, 120, 92]
/** Tí Nghé không chiếm quá một phần ba bề ngang, để bong bóng còn chỗ cho chữ. */
const heroesFor = (w: number) => HEROES.filter(s => s <= w * 0.35)

/**
 * Tìm chỗ cho Tí Nghé và bong bóng mà không đè lên vùng cần chừa.
 * `measure` cho biết khối cao bao nhiêu khi rộng `w` với Tí Nghé cỡ `hero` (hero = 0 là chỉ có bong bóng).
 */
export function place(vw: number, vh: number, avoid: Box | null, measure: (w: number, hero: number) => number): Spot {
  const wide = Math.min(560, vw - EDGE * 2), clampX = (x: number, w: number) => Math.max(EDGE, Math.min(vw - w - EDGE, x))
  if (!avoid) {
    const hero = heroesFor(wide).find(s => measure(wide, s) <= vh - EDGE * 2) ?? 0
    return { side: 'center', hero, w: wide, x: (vw - wide) / 2, y: Math.max(EDGE, (vh - measure(wide, hero)) / 2) }
  }
  const mid = avoid.x + avoid.w / 2
  const room = {
    top: avoid.y - GAP - EDGE,
    bottom: vh - avoid.y - avoid.h - GAP - EDGE,
    left: avoid.x - GAP - EDGE,
    right: vw - avoid.x - avoid.w - GAP - EDGE,
  }
  for (const hero of [...heroesFor(wide), 0]) {
    const h = measure(wide, hero)
    const v = room.bottom >= room.top ? 'bottom' as const : 'top' as const
    if (h <= room[v]) return { side: v, hero, w: wide, x: clampX(mid - wide / 2, wide), y: v === 'bottom' ? avoid.y + avoid.h + GAP + Math.min(24, (room.bottom - h) / 2) : avoid.y - GAP - h - Math.min(24, (room.top - h) / 2) }
    const s = room.right >= room.left ? 'right' as const : 'left' as const
    const w = Math.min(460, room[s])
    if (w >= Math.max(230, hero + 170)) {
      const hh = measure(w, hero)
      if (hh <= vh - EDGE * 2) return { side: s, hero, w, x: s === 'right' ? avoid.x + avoid.w + GAP : avoid.x - GAP - w, y: Math.max(EDGE, Math.min(vh - hh - EDGE, avoid.y + avoid.h / 2 - hh / 2)) }
    }
  }
  // vùng sáng chiếm gần hết màn hình: đành nép sát mép, phía còn rộng hơn
  const h = measure(wide, 0), low = room.bottom >= room.top
  return { side: low ? 'bottom' : 'top', hero: 0, w: wide, x: (vw - wide) / 2, y: low ? vh - h - EDGE : EDGE }
}
