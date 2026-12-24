import { createBrowser } from './supabase/browser'

/** Tải lại cả trang để không còn dữ liệu của bạn trước trong bộ nhớ trình duyệt. */
export async function signOut(): Promise<void> {
  await createBrowser().auth.signOut({ scope: 'local' })
  location.replace('/dang-nhap')
}
