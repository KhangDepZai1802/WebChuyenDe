import { notFound } from 'next/navigation'
import { Demo, type StepSet } from './Demo'

/** Trang thử bộ hướng dẫn, chỉ có trên máy đang phát triển. */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  if (process.env.NODE_ENV === 'production') notFound()
  const mode = (await searchParams)['che-do']
  return <Demo mode={mode === 'di-cung' ? 'coach' : 'spotlight'} set={mode === 'mat-nut' || mode === 'ngoi-xem' ? mode satisfies StepSet : undefined} />
}
