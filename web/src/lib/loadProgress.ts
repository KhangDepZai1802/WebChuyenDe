import 'server-only'
import { progressFrom, type Progress } from './progress'
import type { User } from './session'
import { createServer } from './supabase/server'

/** Tiến độ của em đang đăng nhập. Giáo viên không lưu kết quả nên luôn trống. */
export async function loadProgress(user: User): Promise<Progress> {
  if (user.role === 'teacher') return progressFrom([])
  const { data, error } = await (await createServer()).from('plays').select('game, medals, finished_at').eq('student_id', user.id)
  if (error) throw new Error(`Không đọc được kết quả chơi: ${error.message}`)
  return progressFrom(data.map(p => ({ game: p.game, medals: p.medals, finishedAt: p.finished_at })))
}
