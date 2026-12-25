import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

/** Làm mới phiên và chặn sớm. Từng trang vẫn tự kiểm tra lại bằng requireUser. */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })
  const db = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list, headers) {
        list.forEach(c => request.cookies.set(c.name, c.value))
        response = NextResponse.next({ request })
        list.forEach(c => response.cookies.set(c.name, c.value, c.options))
        Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v))
      },
    },
  })
  const { data } = await db.auth.getClaims()
  const path = request.nextUrl.pathname
  const go = (to: string) => {
    const r = NextResponse.redirect(new URL(to, request.url))
    response.cookies.getAll().forEach(c => r.cookies.set(c))
    return r
  }
  if (!data && path !== '/dang-nhap') return go('/dang-nhap')
  if (data && path.startsWith('/giao-vien') && data.claims.app_metadata?.role !== 'teacher') return go('/')
  return response
}

export const config = { matcher: ['/((?!api/|_next/|models/|images/|music/|favicon.ico|.*\\.(?:png|webp|svg|ico|txt)$).*)'] }
