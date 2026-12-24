import { createAdmin } from '@/lib/supabase/admin'

/** Vercel gọi mỗi ngày một lần để cơ sở dữ liệu miễn phí đỡ bị tạm dừng vì lâu không ai dùng. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) return new Response(null, { status: 401 })
  // Supabase nói vài lượt đọc mỗi ngày thường là đủ để không bị coi là bỏ hoang
  for (let i = 0; i < 5; i++) {
    const { error } = await createAdmin().from('profiles').select('id').limit(1)
    if (!error) continue
    console.error('Tác vụ hằng ngày không đọc được dữ liệu:', error.message)
    return new Response(null, { status: 500 })
  }
  return new Response('ok')
}
