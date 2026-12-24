import type { NextConfig } from 'next'

// Trang nào cũng phụ thuộc người đăng nhập nên không bật cacheComponents:
// dữ liệu học sinh không bao giờ nằm trong bộ nhớ đệm dùng chung.
const nextConfig: NextConfig = {
  devIndicators: false,
  // mở thử bằng điện thoại cùng Wi-Fi, xem scripts/phone.ts
  allowedDevOrigins: process.env.LAN_HOST ? [process.env.LAN_HOST] : [],
  async headers() {
    return [{ source: '/models/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] }]
  },
}

export default nextConfig
