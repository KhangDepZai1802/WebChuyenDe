import { GAMES } from './games'

export type Medals = 0 | 1 | 2 | 3
export type Play = { game: number; medals: Medals; finishedAt: string }
export type Progress = {
  best: Record<number, Medals>
  done: number
  /** Gian đang tới lượt; null khi đã xong cả 11 gian. */
  current: number | null
  total: number
  plays: number
}

export function progressFrom(plays: Play[]): Progress {
  const best: Record<number, Medals> = {}
  for (const p of plays) best[p.game] = Math.max(best[p.game] ?? 0, p.medals) as Medals
  return {
    best,
    done: Object.keys(best).length,
    current: GAMES.find(g => best[g.no] === undefined)?.no ?? null,
    total: Object.values(best).reduce((a: number, b) => a + b, 0),
    plays: plays.length,
  }
}

export function canPlay(p: Progress, game: number): boolean {
  return p.current === null ? GAMES.some(g => g.no === game) : game === p.current
}

export type Row = { id: string; name: string; total: number; done: number; plays: number; lastAt: string | null }

export function rankRows(rows: Row[]): (Row & { rank: number })[] {
  const byScore = (a: Row, b: Row) => b.total - a.total || Number(a.plays === 0) - Number(b.plays === 0) || a.plays - b.plays
  const sorted = [...rows].sort((a, b) => byScore(a, b) || a.name.localeCompare(b.name, 'vi'))
  let rank = 1
  return sorted.map((r, i) => {
    if (i && byScore(sorted[i - 1], r) !== 0) rank = i + 1
    return { ...r, rank }
  })
}
