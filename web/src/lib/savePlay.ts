import { createSaveQueue, type Pending, type SaveQueue, type SendResult } from './saveQueue'
import { createBrowser } from './supabase/browser'

async function send(p: Pending): Promise<SendResult> {
  const db = createBrowser()
  // bạn khác có thể vừa đăng nhập ở thẻ bên cạnh: chỉ gửi khi đúng chủ của kết quả
  const { data } = await db.auth.getSession()
  if (data.session?.user.id !== p.userId) return navigator.onLine ? 'auth' : 'network'
  const { data: result, error, status } = await db.rpc('finish_game', { p_id: p.id, p_game: p.game, p_medals: p.medals, p_stats: p.stats })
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
  send,
}))
