import { AuthRetryableFetchError, type SupabaseClient } from '@supabase/supabase-js'
import { expect, test, vi } from 'vitest'
import { sendPlay } from './savePlay'
import type { Pending } from './saveQueue'

const play: Pending = { id: 'p1', userId: 'u1', game: 1, medals: 2, stats: { chu: 'ă'.repeat(5000) } }
type Reply = { data: unknown; error: { code: string; message: string } | null; status: number }
function fake(session: { user: { id: string } } | null, authError: Error | null, ...replies: Reply[]) {
  const signals: AbortSignal[] = [], sent: { p_stats: unknown; p_id: string }[] = []
  const db = {
    auth: { getSession: async () => ({ data: { session }, error: authError }) },
    rpc: (_: string, args: { p_stats: unknown; p_id: string }) => ({ abortSignal: async (s: AbortSignal) => { signals.push(s); sent.push(args); return replies.shift() } }),
  }
  return { db: db as unknown as SupabaseClient, signals, sent }
}
const me = { user: { id: 'u1' } }

test('phiên hết hạn mà không gia hạn được vì mạng thì coi là lỗi mạng để còn gửi lại', async () => {
  vi.stubGlobal('navigator', { onLine: true })
  expect(await sendPlay(play, fake(null, new AuthRetryableFetchError('Failed to fetch', 0)).db)).toBe('network')
  expect(await sendPlay(play, fake(null, null).db)).toBe('auth')
  vi.unstubAllGlobals()
})
test('mỗi lượt gửi có hạn giờ, không treo mãi', async () => {
  const f = fake(me, null, { data: 'saved', error: null, status: 200 })
  expect(await sendPlay(play, f.db)).toBe('saved')
  expect(f.signals[0]).toBeInstanceOf(AbortSignal)
})
test('bảng số liệu quá dài thì vẫn lưu huy chương, bỏ số liệu, cùng một mã lần chơi', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  const f = fake(me, null, { data: null, error: { code: '23514', message: 'stats' }, status: 400 }, { data: 'saved', error: null, status: 200 })
  expect(await sendPlay(play, f.db)).toBe('saved')
  expect(f.sent.map(s => [s.p_id, s.p_stats])).toEqual([['p1', play.stats], ['p1', {}]])
})
test('dữ liệu sai hẳn thì không gửi mãi', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  const bad = { data: null, error: { code: '23514', message: 'medals' }, status: 400 }
  expect(await sendPlay(play, fake(me, null, bad, bad).db)).toBe('forbidden')
})
