'use client'
import { useEffect, useState } from 'react'
import { HeroSlot } from '@/ui/HeroSlot'
import { signIn, type SignInResult } from './signIn'
import css from './login.module.css'

const HELLO = 'Chào em! Mình là Tí Nghé. Em đăng nhập để vào hội chợ nhé!'
const BUSY = 'Đông bạn quá, chờ mình một xíu.'
const SAY: Record<SignInResult, string> = {
  ok: 'Đúng rồi! Mình vào hội chợ thôi!',
  wrong: 'Tên hoặc mật khẩu chưa đúng, em thử lại nhé.',
  busy: BUSY,
  offline: 'Máy chưa có mạng, em kiểm tra lại nhé.',
}

export function LoginForm() {
  const [say, setSay] = useState(HELLO)
  const [sending, setSending] = useState(false)
  const [show, setShow] = useState(false)

  // tải sẵn phần đăng nhập để lúc bấm nút khỏi phải chờ
  useEffect(() => { import('@/lib/supabase/browser').catch(() => {}) }, [])

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (sending) return
    const f = new FormData(e.currentTarget)
    setSending(true)
    const result = await signIn(String(f.get('username')), String(f.get('password')), { onBusy: () => setSay(BUSY) })
    setSay(SAY[result])
    if (result === 'ok') location.replace('/')
    else setSending(false)
  }

  return (
    <main className={css.page}>
      <h1 className={css.title}>Hội Chợ Toán Học</h1>
      <div className={css.hero}>
        <p className="bubble" role="status">{say}</p>
        <HeroSlot clip="Wave" size="clamp(130px, 25svh, 230px)" />
      </div>
      {/* method=post: lỡ bấm trước khi trang chạy xong thì mật khẩu cũng không lọt lên thanh địa chỉ */}
      <form className={css.card} onSubmit={submit} method="post">
        <label>
          Tên đăng nhập
          <input name="username" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} required maxLength={40} />
        </label>
        <label>
          Mật khẩu
          <span className={css.pass}>
            <input name="password" type={show ? 'text' : 'password'} autoComplete="current-password" autoCapitalize="none" autoCorrect="off" spellCheck={false} required maxLength={72} />
            <button type="button" aria-label={show ? 'Giấu mật khẩu' : 'Xem mật khẩu'} aria-pressed={show} onClick={() => setShow(!show)}>
              <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
                <circle cx="12" cy="12" r="3" />
                {!show && <path d="M4 20 20 4" />}
              </svg>
            </button>
          </span>
        </label>
        <button className="btn main" disabled={sending}>{sending ? 'Đang vào…' : 'Vào hội chợ'}</button>
        <p className={css.help}>Quên mật khẩu? Nhờ thầy cô đặt lại giúp em nhé.</p>
      </form>
    </main>
  )
}
