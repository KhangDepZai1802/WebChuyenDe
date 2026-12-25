import { notFound, redirect } from 'next/navigation'
import { GAMES } from '@/lib/games'
import { loadProgress } from '@/lib/loadProgress'
import { canPlay } from '@/lib/progress'
import { requireUser } from '@/lib/session'
import { findSong } from '@/lib/songs'
import { StallShell } from '@/stall/StallShell'

type Props = { params: Promise<{ so: string }> }
const find = async (params: Props['params']) => {
  const { so } = await params
  return GAMES.find(g => String(g.no) === so)
}

export async function generateMetadata({ params }: Props) {
  return { title: (await find(params))?.name ?? 'Không có gian này' }
}
export default async function Page({ params }: Props) {
  const game = await find(params)
  if (!game) notFound()
  const user = await requireUser(), [progress, song] = await Promise.all([loadProgress(user), findSong('phong')])
  if (user.role === 'student' && !canPlay(progress, game.no)) redirect('/#hoi-cho')
  return <StallShell no={game.no} user={user} progress={progress} song={song} />
}
