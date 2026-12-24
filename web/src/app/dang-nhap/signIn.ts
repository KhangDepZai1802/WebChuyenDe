import { isValidUsername, normalizeUsername, toEmail } from '@/lib/account'

export type SignInResult = 'ok' | 'wrong' | 'busy' | 'offline'
type Deps = {
  send?: (c: { email: string; password: string }) => Promise<{ error: (Error & { status?: number }) | null }>
  sleep?: (ms: number) => Promise<unknown>
  /** Gọi khi phải chờ, để Tí Nghé báo "Đông bạn quá". */
  onBusy?: () => void
}

const sendToSupabase: NonNullable<Deps['send']> = async c => {
  const { createBrowser } = await import('@/lib/supabase/browser')
  return createBrowser().auth.signInWithPassword(c)
}

export async function signIn(username: string, password: string, { send = sendToSupabase, sleep = ms => new Promise(r => setTimeout(r, ms)), onBusy }: Deps = {}): Promise<SignInResult> {
  if (!password || !isValidUsername(normalizeUsername(username))) return 'wrong'
  for (const wait of [2000, 4000, 8000, null]) {
    // rớt mạng lúc đang tải thư viện thì send ném lỗi thay vì trả về
    const { error } = await send({ email: toEmail(username), password }).catch(() => ({ error: Object.assign(new Error('không tải được'), { status: 0 }) }))
    if (!error) return 'ok'
    const status = error.status ?? 0
    if (status === 0) return 'offline'
    if (status !== 429 && status < 500) return 'wrong'
    if (wait === null) break
    onBusy?.()
    await sleep(wait + Math.random() * 999) // lệch nhau để cả lớp không gửi lại cùng lúc
  }
  return 'busy'
}
