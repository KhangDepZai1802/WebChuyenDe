import { LESSON } from '@/content/lesson'
import { loadProgress } from '@/lib/loadProgress'
import { requireUser } from '@/lib/session'
import { Home } from './Home'
import css from './home.module.css'

export const metadata = { title: 'Hội Chợ Toán Học' }

export default async function Page({ searchParams }: { searchParams: Promise<{ xong?: string | string[] }> }) {
  const user = await requireUser(), progress = await loadProgress(user)
  // Chỉ diễn cảnh "vừa xong gian" khi đúng là em đã xong gian đó và chưa đi xa hơn.
  const { xong } = await searchParams, no = Number(xong)
  const justDone = progress.best[no] !== undefined && (progress.current === null || progress.current === no + 1) ? no : null
  return (
    <Home user={user} progress={progress} justDone={justDone}>
      {LESSON.sections.length > 0 && (
        <section className={css.lesson} data-testid="bai-hoc">
          {LESSON.sections.map(s => <article key={s.heading}><h2>{s.heading}</h2><p>{s.body}</p></article>)}
        </section>
      )}
    </Home>
  )
}
