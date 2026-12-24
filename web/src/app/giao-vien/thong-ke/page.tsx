import type { Metadata } from 'next'
import { rankRows, type Medals } from '@/lib/progress'
import { requireUser } from '@/lib/session'
import { createServer } from '@/lib/supabase/server'
import { whenText } from '@/lib/when'
import { Board } from './Board'

export const metadata: Metadata = { title: 'Thống kê · Hội Chợ Toán Học' }

export default async function Page() {
  await requireUser('teacher')
  const { data, error } = await (await createServer()).from('leaderboard').select('*')
  if (error) throw new Error(`Không đọc được bảng xếp hạng: ${error.message}`)
  const rows = data.map(r => ({ id: r.id as string, name: r.name as string, total: r.total as number, done: r.done as number, plays: r.plays as number, lastAt: r.last_at as string | null, best: r.best as Record<number, Medals> }))
  const best = new Map(rows.map(r => [r.id, r.best]))
  return <Board rows={rankRows(rows).map(r => ({ ...r, when: whenText(r.lastAt), best: best.get(r.id)! }))} />
}
