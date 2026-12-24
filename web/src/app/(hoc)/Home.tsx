'use client'
import Link from 'next/link'
import { useCallback, useState, useSyncExternalStore } from 'react'
import { LESSON } from '@/content/lesson'
import type { Progress } from '@/lib/progress'
import type { User } from '@/lib/session'
import { useFreshProgress } from '@/lib/useFreshProgress'
import { markTutorialSeen, tutorialSeen } from '@/tutorial/seen'
import { createStage } from '@/tutorial/stage'
import { Tutorial } from '@/tutorial/Tutorial'
import type { TutorialStep } from '@/tutorial/types'
import { HeroSlot } from '@/ui/HeroSlot'
import { SaveNotice } from '@/ui/SaveNotice'
import { SignOutButton } from '@/ui/SignOutButton'
import { FairSection } from './FairSection'
import css from './home.module.css'

const TOUR: TutorialStep[] = [
  { say: 'Chào em! Mình là Tí Nghé, mình dẫn em đi chơi hội chợ nhé!', wait: 'next' },
  { say: 'Em bấm vào đây để tới hội chợ nào!', target: 'toi-hoi-cho', wait: { event: 'toi-hoi-cho' } },
  { say: 'Có 11 gian, chơi xong gian này thì mở gian kế. Gom thật nhiều huy chương nha!', wait: 'next', art: 'medal' },
  { say: 'Gian số 1 đang chờ em đó. Em bấm vào đây nhé!', target: 'gian-1', wait: { event: 'gian-1' } },
]
const never = () => () => {}

export function Home({ user, progress, justDone, children }: { user: User; progress: Progress; justDone: number | null; children: React.ReactNode }) {
  const [stage] = useState(createStage)
  const teacher = user.role === 'teacher'
  useFreshProgress(user.id, progress.plays)
  const seen = useSyncExternalStore(never, () => tutorialSeen(user.id, 0), () => true) // máy chủ không biết, coi như đã xem
  const [touring, setTouring] = useState(true)
  const endTour = useCallback(() => { markTutorialSeen(user.id, 0); setTouring(false) }, [user.id])

  function toFair(e: React.MouseEvent) {
    e.preventDefault()
    document.getElementById('hoi-cho')!.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
    stage.api.emit('toi-hoi-cho')
  }
  return (
    <main>
      <header className={css.top}>
        <p>Chào <b>{user.name}</b></p>
        <nav>
          {teacher && <><Link className="btn" href="/giao-vien/thong-ke">Thống kê</Link><Link className="btn" href="/giao-vien/tai-khoan">Tài khoản</Link></>}
          <SignOutButton userId={user.id} />
        </nav>
      </header>
      <SaveNotice userId={user.id} />
      <section className={css.intro}>
        <div className={css.words}>
          <h1>{LESSON.title}</h1>
          <p className={css.lead}>{LESSON.intro}</p>
          <a className={`btn main ${css.go}`} href="#hoi-cho" data-tut="toi-hoi-cho" onClick={toFair}>Tới hội chợ</a>
        </div>
        <HeroSlot clip="Wave" size="clamp(210px, 42svh, 400px)" />
      </section>
      {children}
      <FairSection progress={progress} teacher={teacher} justDone={justDone} stage={stage} />
      {!teacher && progress.plays === 0 && !seen && touring && <Tutorial stage={stage} steps={TOUR} mode="spotlight" exit={<SignOutButton userId={user.id} />} onDone={endTour} />}
    </main>
  )
}
