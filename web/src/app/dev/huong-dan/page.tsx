import { notFound } from 'next/navigation'
import { Demo } from './Demo'

/** Trang thử bộ hướng dẫn, chỉ có trên máy đang phát triển. */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  if (process.env.NODE_ENV === 'production') notFound()
  return <Demo mode={(await searchParams)['che-do'] === 'di-cung' ? 'coach' : 'spotlight'} />
}
