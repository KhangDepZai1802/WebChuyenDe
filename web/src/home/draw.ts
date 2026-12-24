// Trò bốc banh nhỏ trên bảng phấn.
export type Counts = [number, number, number]
export const COLORS = [{ name: 'Đỏ', ink: '#ff8a93' }, { name: 'Vàng', ink: '#ffdc5e' }, { name: 'Xanh', ink: '#8fd0ff' }] as const
export const BALLS = [0, 0, 0, 1, 1, 2] as const
export const MAX = 15

/** `r` từ 0 đến dưới 1. */
export const draw = (r: number): number => BALLS[Math.min(5, Math.floor(r * 6))]

export function most(n: Readonly<Counts>): string {
  const all = n[0] + n[1] + n[2], top = Math.max(...n)
  if (!all) return 'Chưa bốc lần nào'
  const lead = COLORS.filter((_, i) => n[i] === top).map(c => c.name)
  return `Bốc ${all} lần. ${lead.length === 1 ? `${lead[0]} đang nhiều nhất!` : lead.length === 2 ? `${lead[0]} và ${lead[1].toLowerCase()} đang bằng nhau!` : 'Ba màu đang bằng nhau!'}`
}
