import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Hội Chợ Toán Học',
  description: 'Vừa chơi vừa học cùng Tí Nghé',
  robots: { index: false },
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#79d3ec' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      {/* tiện ích của trình duyệt hay tự gắn thuộc tính vào body, đừng coi đó là lỗi */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  )
}
