import { notFound } from 'next/navigation'
import { Demo } from './Demo'

/** Trang thử bản đồ, chỉ có trên máy đang phát triển. */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  if (process.env.NODE_ENV === 'production') notFound()
  return <Demo photo={'anh' in (await searchParams)} />
}
