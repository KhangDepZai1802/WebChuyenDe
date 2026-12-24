import Link from 'next/link'
import { HeroSlot } from '@/ui/HeroSlot'

export default function NotFound() {
  return (
    <main style={{ minHeight: '100svh', display: 'grid', placeContent: 'center', justifyItems: 'center', gap: 14, padding: 20, textAlign: 'center' }}>
      <p className="bubble">Ủa, hội chợ không có gian này. Mình quay lại nhé!</p>
      <HeroSlot clip="Wave" />
      <Link className="btn main" href="/">Về trang chủ</Link>
    </main>
  )
}
