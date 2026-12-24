import { notFound } from 'next/navigation'
import { Demo } from './Demo'

/** Trang thử bản đồ, chỉ có trên máy đang phát triển. */
export default function Page() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <Demo />
}
