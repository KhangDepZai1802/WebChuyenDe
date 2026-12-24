import 'server-only'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createServer() {
  const jar = await cookies()
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: list => {
        try {
          list.forEach(c => jar.set(c.name, c.value, c.options))
        } catch {
          // trang chỉ đọc không ghi được cookie; proxy.ts đã làm mới phiên trước đó
        }
      },
    },
  })
}
