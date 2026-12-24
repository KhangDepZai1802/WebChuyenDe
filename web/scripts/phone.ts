// Mở web thử cho điện thoại cùng Wi-Fi. Chạy: npm run thu-dien-thoai [cổng]. Bấm Ctrl+C để tắt.
import { spawn } from 'node:child_process'
import { createSocket } from 'node:dgram'

// hỏi hệ điều hành xem đi ra mạng bằng địa chỉ nào; không gửi gói tin nào cả
const host = await new Promise<string>((done, fail) => {
  const s = createSocket('udp4')
  s.once('error', fail)
  s.connect(53, '192.0.2.1', () => { done(s.address().address); s.close() })
})
const port = process.argv[2] ?? '3100', api = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!)
api.hostname = host
console.log(`\nTrên điện thoại cùng Wi-Fi, mở: http://${host}:${port}\n`)
spawn(process.execPath, ['node_modules/next/dist/bin/next', 'dev', '-H', '0.0.0.0', '-p', port], {
  stdio: 'inherit',
  env: { ...process.env, LAN_HOST: host, NEXT_PUBLIC_SUPABASE_URL: api.origin },
}).on('exit', code => process.exit(code ?? 0))
