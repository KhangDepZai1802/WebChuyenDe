'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { GAMES } from '@/lib/games'
import type { Progress } from '@/lib/progress'
import type { Pending } from '@/lib/saveQueue'
import type { User } from '@/lib/session'
import { useFreshProgress } from '@/lib/useFreshProgress'
import { uuid } from '@/lib/uuid'
import { SoundButton } from '@/sound/SoundButton'
import { play, setPlaying } from '@/sound/sound'
import { useSong } from '@/sound/useSong'
import { mapState } from '@/three/fairTypes'
import { markTutorialSeen, tutorialSeen } from '@/tutorial/seen'
import { createStage } from '@/tutorial/stage'
import { Tutorial } from '@/tutorial/Tutorial'
import { Ask } from '@/ui/Ask'
import { MiniMap } from './MiniMap'
import { loadGame } from './registry'
import { Result } from './Result'
import css from './stall.module.css'
import type { GameModule, GameResult } from './types'

type Phase = { name: 'poster' } | { name: 'practice'; canSkip: boolean } | { name: 'real'; playId: string } | { name: 'result'; result: GameResult; pending: Pending | null }

/** Mọi nút trong gian đều kêu nhẹ khi bấm. */
const tap = (e: React.MouseEvent) => { if ((e.target as Element).closest('button:not([data-tieng]), a')) play('bam') }

/** Vỏ chung của 11 gian: poster, hướng dẫn, chơi, kết quả, lưu. */
export function StallShell({ no, user, progress, song }: { no: number; user: User; progress: Progress; /** Nhạc nền trong gian. */ song: string | null }) {
  const router = useRouter(), game = GAMES[no - 1], teacher = user.role === 'teacher'
  useFreshProgress(user.id, progress.plays)
  const first = progress.best[no] === undefined // chưa từng chơi xong gian này
  const [stage] = useState(createStage)
  const [mod, setMod] = useState<GameModule | 'loading' | 'failed'>('loading'), [attempt, setAttempt] = useState(0)
  const [phase, setPhase] = useState<Phase>({ name: 'poster' })
  const [coach, setCoach] = useState(first), [asking, setAsking] = useState(false)
  const map = useMemo(() => mapState(progress, teacher), [progress, teacher])

  useEffect(() => {
    let gone = false
    loadGame(no).then(m => { if (!gone) setMod(m.default) }, e => { console.error(e); if (!gone) setMod('failed') })
    return () => { gone = true }
  }, [no, attempt])

  useSong(song)
  const quiet = phase.name === 'poster'
  useEffect(() => {
    setPlaying(!quiet)
    return () => setPlaying(false)
  }, [quiet])

  const real = () => setPhase({ name: 'real', playId: uuid() })
  const practice = () => setPhase({ name: 'practice', canSkip: teacher || !first || tutorialSeen(user.id, no) })
  function practiced() {
    markTutorialSeen(user.id, no)
    setCoach(true)
    real()
  }
  /** Chỉ lần gọi đầu được tính: gọi lần nữa thì pha đã đổi. */
  function finish(playId: string, result: GameResult) {
    setPhase(p => p.name !== 'real' || p.playId !== playId ? p
      : { name: 'result', result, pending: teacher ? null : { id: playId, userId: user.id, game: no, medals: result.medals, stats: result.stats } })
  }
  const leave = () => router.push('/#hoi-cho')

  const ready = typeof mod === 'object' ? mod : null, poster = ready && phase.name === 'poster'
  const mini = <MiniMap state={map} here={no} />
  return (
    <main className={css.shell} data-zone={game.zone} data-poster={poster ? true : undefined} style={{ '--c': `var(--k${game.zone})` } as React.CSSProperties} onClickCapture={tap}>
      <header className={css.bar}>
        <button className="btn" onClick={() => (phase.name === 'real' ? setAsking(true) : leave())}>Thoát</button>
        {!poster && <h1><b>{no}</b>{game.name}</h1>}
        {phase.name === 'real' && !coach && <button className={css.help} aria-label="Tí Nghé nhắc" onClick={() => setCoach(true)}>?</button>}
        <SoundButton />
      </header>
      <div className={css.stage}>
        {mod === 'loading' && <p className={css.wait}>Đang mở gian…</p>}
        {mod === 'failed' && <div className={css.wait}><p>Chưa mở được gian này. Em kiểm tra mạng rồi thử lại nhé.</p><button className="btn main" onClick={() => { setMod('loading'); setAttempt(attempt + 1) }}>Thử lại</button></div>}
        {ready && phase.name === 'poster' && (
          <ready.Poster actions={<>
            <button className="btn main" onClick={first ? practice : real}>Vào chơi</button>
            {!first && <button className="btn" onClick={practice}>Xem hướng dẫn</button>}
          </>} />
        )}
        {ready && phase.name === 'practice' && <ready.Game key="thu" mode="practice" script={ready.practiceScript} tutorial={stage.api} map={mini} coach={null} onFinish={() => {}} />}
        {ready && phase.name === 'real' && (
          <ready.Game key={phase.playId} mode="real" tutorial={stage.api} map={mini} onFinish={r => finish(phase.playId, r)}
            coach={coach && <Tutorial key={phase.playId} stage={stage} steps={ready.coachSteps} mode="coach" hero={false} />} />
        )}
        {phase.name === 'result' && <Result no={no} result={phase.result} pending={phase.pending} stage={stage} guide={first && !teacher} plays={progress.plays} />}
      </div>
      {ready && phase.name === 'practice' && <Tutorial stage={stage} steps={ready.practiceSteps} mode="spotlight" canSkip={phase.canSkip} exit={<button className="btn" onClick={leave}>Thoát</button>} onDone={practiced} />}
      {asking && phase.name === 'real' && <Ask text="Em thoát bây giờ thì phải chơi lại gian này từ đầu nhé. Huy chương các gian khác vẫn còn nguyên." stay="Chơi tiếp" leave="Thoát ra" onStay={() => setAsking(false)} onLeave={leave} />}
    </main>
  )
}
