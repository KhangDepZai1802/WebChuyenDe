import 'server-only'
import { createClient } from '@supabase/supabase-js'

/** Bỏ qua mọi phân quyền. Chỉ gọi sau khi đã chắc người dùng là giáo viên. */
export function createAdmin() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
