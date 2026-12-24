'use client'
import { Oops } from '@/ui/Oops'
import './globals.css'

/** Khi hỏng cả khung ngoài cùng nên phải tự có html và body. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return <html lang="vi"><body><Oops onRetry={retry} /></body></html>
}
