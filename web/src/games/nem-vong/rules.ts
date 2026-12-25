import { createSport, medalCount, type SportState } from '@/stall/sport'
import type { GameResult } from '@/stall/types'

/** `p` là lực từ 0 tới 1, `yaw` là góc lệch, dương là sang phải. */
export type Aim = { p: number; yaw: number }
/** Một lần ném. `clock` là đồng hồ của cúp lúc thả tay, nhờ vậy cảnh diễn lại đúng y kết quả đã tính. */
export type Toss = Aim & { clock: number; /** Lọt vào món số mấy. */ item: number | null; row: number; /** Chạm vào món số mấy rồi nảy ra. */ touched: number | null; why: string | null }
/** Món đồ: loại 0 vịt, 1 chai, 2 cúp; chỗ đứng; đỉnh cao bao nhiêu; vòng nằm ở đâu; lệch bao nhiêu vẫn lọt; thân to cỡ nào. */
export type Item = { kind: number; x: number; y: number; z: number; tall: number; seat: number; reach: number; body: number }
export const NAMES = ['vịt', 'chai', 'cúp']
/** Ống vòng dày, vòng chồng lên nhau cao thêm, tay em ở đâu, kéo hết cỡ bao nhiêu px. */
export const TUBE = 0.046, STACK = 0.078, HAND = { x: 0, y: 0.98, z: 2.75 }, DRAW = 165, GRAVITY = 9.2, STEP = 1 / 240
const SLACK = 12, TURN = 0.0042, RISE = 58 * Math.PI / 180, TAN = Math.tan(RISE), COS = Math.cos(RISE)

const KINDS = [
  { at: [-1.55, 0, 1.55], y: 0.445, z: 0.35, tall: 1.14, seat: 0.4, reach: 0.3, body: 0.4 },
  { at: [-0.8, 0.8], y: 0.875, z: -0.45, tall: 1.12, seat: TUBE, reach: 0.36, body: 0.3 },
  { at: [0], y: 1.42, z: -1.25, tall: 1, seat: TUBE, reach: 0.38, body: 0.33 },
]
export const ITEMS: readonly Item[] = KINDS.flatMap(({ at, ...k }, kind) => at.map(x => ({ ...k, kind, x })))
/** Cúp nhích qua lại, `t` tính bằng giây. */
export const cupX = (t: number) => Math.sin(t * Math.PI * 2 / 11) * 0.5
export const itemX = (item: Item, clock: number) => (item.kind === 2 ? cupX(clock) : item.x)
/** Độ cao của bậc ở vị trí `z`. */
export const tierAt = (z: number) => (z > 0.75 ? 0 : z > -0.05 ? 0.42 : z > -0.85 ? 0.85 : 1.28)

/** Kéo lùi như ná: kéo xuống `y` px là lực, lệch sang trái thì vòng sang phải. */
export const pull = (x: number, y: number): Aim => ({ p: Math.max(0, Math.min(1, (y - SLACK) / (DRAW - SLACK))), yaw: Math.max(-0.62, Math.min(0.62, -x * TURN)) })
const speed = (p: number) => Math.sqrt((1 + 3 * p) * GRAVITY / 2) / COS

export type Ring = { x: number; y: number; z: number; vx: number; vy: number; vz: number }
export function launch({ p, yaw }: Aim): Ring {
  const v = speed(p)
  return { ...HAND, vx: Math.sin(yaw) * v * COS, vy: v * Math.sin(RISE), vz: -Math.cos(yaw) * v * COS }
}
export type Meet = { type: 'in' | 'touch'; item: number } | { type: 'tier' }
/** Vòng bay thêm một nhịp `STEP`; trả về thứ vừa gặp. `piles` là số vòng đã nằm ở từng món. */
export function fly(r: Ring, clock: number, piles: readonly number[]): Meet | null {
  const before = r.y
  r.vy -= GRAVITY * STEP
  r.x += r.vx * STEP
  r.y += r.vy * STEP
  r.z += r.vz * STEP
  for (const [item, o] of ITEMS.entries()) {
    const off = Math.hypot(r.x - itemX(o, clock), r.z - o.z), top = o.y + Math.max(o.tall, o.seat + piles[item] * STACK) + 0.05
    if (r.vy < 0 && before >= top && r.y < top && off < o.reach) return { type: 'in', item }
    if (off < o.body + 0.16 && r.y < top - 0.06 && r.y > o.y) return { type: 'touch', item }
  }
  keepInside(r)
  return r.y < tierAt(r.z) + TUBE ? { type: 'tier' } : null
}
/** Vách sau và hai bên quầy. */
export function keepInside(r: Ring) {
  if (r.z < -1.72) {
    r.z = -1.72
    r.vz = Math.abs(r.vz) * 0.3
  }
  if (Math.abs(r.x) > 2.1 && r.z < 0.9) {
    r.x = Math.sign(r.x) * 2.1
    r.vx *= -0.4
  }
}
export function pilesOf(hist: readonly Toss[]) {
  const piles = ITEMS.map(() => 0)
  for (const h of hist) if (h.item !== null) piles[h.item]++
  return piles
}
/** Lực và hướng cần có để vòng lọt vào món đó; cúp đang chạy thì đón đầu. */
export function needed(item: Item, clock: number): Aim {
  let x = itemX(item, clock), aim: Aim = { p: 0, yaw: 0 }
  for (let n = 0; n < 5; n++) {
    const dx = x - HAND.x, dz = item.z - HAND.z, s = Math.hypot(dx, dz)
    aim = { p: (s * s / (HAND.y + s * TAN - item.y - item.tall - 0.05) - 1) / 3, yaw: Math.atan2(dx, -dz) }
    x = itemX(item, clock + s / (speed(aim.p) * COS))
  }
  return aim
}
/** Chỗ vòng sẽ rơi trên bậc nếu thả tay lúc này, và mất bao lâu để tới đó. */
export function landing(aim: Aim) {
  const v = launch(aim)
  for (let t = v.vy / GRAVITY; t < 3; t += 0.01) {
    const z = v.z + v.vz * t, y = tierAt(z)
    if (v.y + v.vy * t - GRAVITY * t * t / 2 < y + 1.14) return { x: v.x + v.vx * t, y, z, t }
  }
  return null
}
/** Vì sao trượt, so với món gần chỗ vòng tới nhất. */
function reason(aim: Aim, clock: number, touched: number | null) {
  if (touched !== null) return `Chạm ${NAMES[ITEMS[touched].kind]} rồi, suýt trúng!`
  const near = ITEMS.map(item => ({ item, want: needed(item, clock) })).map(o => ({ ...o, gap: Math.abs(o.want.p - aim.p) * 2 + Math.abs(o.want.yaw - aim.yaw) })).reduce((a, b) => (b.gap < a.gap ? b : a))
  const { item, want } = near, dp = aim.p - want.p, side = aim.yaw - want.yaw, far = Math.hypot(item.x - HAND.x, item.y - HAND.y, item.z - HAND.z)
  if (Math.abs(side) * far > Math.abs(dp) * 3.2) return `Vòng bay lệch ${side > 0 ? 'phải' : 'trái'} rồi!`
  return dp > 0 ? 'Mạnh tay quá, vòng bay qua!' : 'Nhẹ tay quá, vòng chưa tới!'
}
export function throwRing(aim: Aim, clock: number, hist: readonly Toss[]): Toss {
  const r = launch(aim), piles = pilesOf(hist)
  let met: Meet | null = null
  for (let n = 1; !met; n++) met = fly(r, clock + n * STEP, piles)
  const item = met.type === 'in' ? met.item : null, touched = met.type === 'touch' ? met.item : null
  return { ...aim, clock, item, row: item === null ? 3 : ITEMS[item].kind, touched, why: item === null ? reason(aim, clock, touched) : null }
}

export const rules = createSport<Toss, null>({
  rows: 4, first: null,
  rowOf: t => t.row,
  earned: t => [0, 1, 2].map(k => t[k] > 0),
  quiz(t) {
    const top = Math.max(...t), n = t[3], list = n === 0 ? [0, 1, 2] : [n - 1, n, n + 1]
    if (t.filter(k => k === top).length === 1) return { ask: 'Kết quả nào xảy ra nhiều lần nhất?', answers: ['Vịt', 'Chai', 'Cúp', 'Trượt'], key: t.indexOf(top) }
    return { ask: 'Em ném trượt mấy lần?', answers: list.map(k => `${k} lần`), key: list.indexOf(n) }
  },
})
const KEYS = ['vit', 'chai', 'cup', 'truot']
export const toResult = (s: SportState<Toss, null>): GameResult => ({ medals: medalCount(s), stats: { ra: s.hist.map(h => KEYS[h.row]), docSai: s.wrong } })
