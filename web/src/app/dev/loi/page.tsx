import { notFound } from 'next/navigation'

export const dynamic = 'force-dynamic'

/** Trang cố ý hỏng để thử màn báo lỗi, chỉ có trên máy đang phát triển. */
export default function Page() {
  if (process.env.NODE_ENV === 'production') notFound()
  throw new Error('Lỗi thử')
}
