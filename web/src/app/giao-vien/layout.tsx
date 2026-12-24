import { requireUser } from '@/lib/session'
import { SignOutButton } from '@/ui/SignOutButton'
import { TeacherNav } from './TeacherNav'
import css from './teacher.module.css'

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await requireUser('teacher')
  return (
    <div className={css.shell}>
      <header className={css.bar}>
        <TeacherNav />
        <span className={css.who}>{user.name}</span>
        <SignOutButton />
      </header>
      <main className={css.main}>{children}</main>
    </div>
  )
}
