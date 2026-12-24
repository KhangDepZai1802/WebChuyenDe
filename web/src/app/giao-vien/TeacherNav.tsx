'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import css from './teacher.module.css'

const LINKS = [['/', 'Hội chợ'], ['/giao-vien/thong-ke', 'Thống kê'], ['/giao-vien/tai-khoan', 'Tài khoản']]

export function TeacherNav() {
  const path = usePathname()
  return (
    <nav className={css.nav} aria-label="Trang giáo viên">
      {LINKS.map(([href, text]) => <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>{text}</Link>)}
    </nav>
  )
}
