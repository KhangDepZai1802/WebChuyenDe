import { isAuthRetryableFetchError, type SupabaseClient } from '@supabase/supabase-js'
import { createSaveQueue, type Pending, type SaveQueue, type SendResult } from './saveQueue'
import { createBrowser } from './supabase/browser'

const TOO_SLOW = 15_000

export async function sendPlay(p: Pending, db: SupabaseClient): Promise<SendResult> {
  // bạn khác có thể vừa đăng nhập ở thẻ bên cạnh: chỉ gửi khi đúng chủ của kết quả
  const { data, error: noSession } = await db.auth.getSession()
  if (data.session?.user.id !== p.userId) return !navigator.onLine || isAuthRetryableFetchError(noSession) ? 'network' : 'auth'
  // có hạn giờ để một lượt gửi bị treo không chặn các lượt sau; gửi lại cùng mã thì máy chủ không ghi hai lần
  const call = (stats: Pending['stats']) => db.rpc('finish_game', { p_id: p.id, p_game: p.game, p_medals: p.medals, p_stats: stats }).abortSignal(AbortSignal.timeout(TOO_SLOW))
  let { data: result, error, status } = await call(p.stats)
  if (error?.code === '23514') {
    console.error('Máy chủ từ chối bảng số liệu (có thể dài quá 8.000 byte), gửi lại không kèm số liệu:', error.message)
    ;({ data: result, error, status } = await call({}))
  }
  if (!error) return result as SendResult
  if (status === 401 || error.code === 'PGRST301') return 'auth'
  if (/^2[23]/.test(error.code)) {
    console.error('Kết quả không hợp lệ:', error.message) // gửi lại cũng vô ích
    return 'forbidden'
  }
  return 'network'
}

let queue: SaveQueue | undefined
export const saveQueue = () => (queue ??= createSaveQueue({
  storage: { getItem: k => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v), removeItem: k => localStorage.removeItem(k) },
  send: p => sendPlay(p, createBrowser()),
}))
