import { loadProgress } from '@/lib/loadProgress'
import { requireUser } from '@/lib/session'
import { findSong } from '@/lib/songs'
import { Home } from './Home'

export const metadata = { title: 'Hội Chợ Toán Học' }

export default async function Page({ searchParams }: { searchParams: Promise<{ xong?: string | string[] }> }) {
  const user = await requireUser(), [progress, song] = await Promise.all([loadProgress(user), findSong('quang-truong')])
  // Chỉ diễn cảnh "vừa xong gian" khi đúng là em đã xong gian đó và chưa đi xa hơn.
  const { xong } = await searchParams, no = Number(xong)
  const justDone = progress.best[no] !== undefined && (progress.current === null || progress.current === no + 1) ? no : null
  return <Home user={user} progress={progress} justDone={justDone} toMap={xong !== undefined} song={song} />
}
