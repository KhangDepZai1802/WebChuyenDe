'use client'
import { useEffect, useRef, useState } from 'react'
import type { GateView } from '@/three/gate'
import { Bubbly } from '@/ui/Bubbly'
import { useRevive } from '@/ui/useRevive'
import { signIn, type SignInResult } from './signIn'
import css from './login.module.css'

const HELLO = 'Chào em! Tí Nghé gác cổng nè, em đưa vé cho mình nhé!'
const BUSY = 'Đông bạn quá, chờ mình một xíu.'
const SAY: Record<SignInResult, string> = {
  ok: 'Đúng rồi! Cổng mở rồi, chạy theo mình!',
  wrong: 'Tên hoặc mật khẩu chưa đúng, em thử lại nhé.',
  busy: BUSY,
  offline: 'Máy chưa có mạng, em kiểm tra lại nhé.',
}
const POKE = { nghe: 'Hihi, nhột quá!', cua: 'Cốc cốc! Có vé mới vào được nha.', vong: 'Quay trúng màu gì ta?', bong: 'Bụp! Để mình thổi quả khác.' }

export function LoginForm() {
  const [say, setSay] = useState(HELLO), [sending, setSending] = useState(false), [show, setShow] = useState(false)
  const [look, setLook] = useState<'loading' | 'ready' | 'none'>('loading'), [step, setStep] = useState<'ask' | 'wrong' | 'in'>('ask')
  const page = useRef<HTMLElement>(null), scene = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), gate = useRef<GateView | null>(null), { round, lost } = useRevive()

  // tải sẵn phần đăng nhập để lúc bấm nút khỏi phải chờ
  useEffect(() => { import('@/lib/supabase/browser').catch(() => {}) }, [])
  useEffect(() => {
    let gone = false
    import('@/three/gate')
      .then(m => (gone ? null : m.createGate(scene.current!, {
        area: () => { const a = stage.current!.getBoundingClientRect(), b = scene.current!.getBoundingClientRect(); return { x: a.x - b.x, y: a.y - b.y, w: a.width, h: a.height } },
        onHead: (x, y) => {
          const s = page.current!.style, right = stage.current!.offsetLeft + stage.current!.offsetWidth
          s.setProperty('--hx', `${Math.round(x)}px`)
          s.setProperty('--hy', `${Math.round(y)}px`)
          s.setProperty('--hw', `${Math.round(right - x - 12)}px`) // lời nói không lấn sang tấm vé
        },
        onPoke: name => setSay(POKE[name]),
        onLost: () => { setLook('none'); lost() },
      })))
      .then(g => {
        if (!g) return
        if (gone) return g.dispose()
        gate.current = g
        setLook('ready')
      })
      .catch(e => {
        console.warn('Không dựng được cổng 3D, dùng ảnh thay thế.', e)
        if (!gone) setLook('none')
      })
    return () => {
      gone = true
      gate.current?.dispose()
      gate.current = null
    }
  }, [round, lost])

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (sending) return
    const f = new FormData(e.currentTarget)
    setSending(true)
    setStep('ask')
    const result = await signIn(String(f.get('username')), String(f.get('password')), { onBusy: () => setSay(BUSY) })
    setSay(SAY[result])
    if (result === 'ok') {
      ;(document.activeElement as HTMLElement | null)?.blur() // cất bàn phím điện thoại
      setStep('in')
      // có 3D thì xem cổng mở rồi mới vào; phòng khi thẻ bị ẩn, quá 3 giây là vào luôn
      if (gate.current) await Promise.race([gate.current.enter(), new Promise(r => setTimeout(r, 3000))])
      location.replace('/')
    } else {
      setStep('wrong')
      gate.current?.no()
      setSending(false)
    }
  }
  const typing = (e: React.FormEvent) => { if ((e.nativeEvent as InputEvent).inputType !== 'deleteContentBackward') gate.current?.key() }

  return (
    <main ref={page} className={css.page} data-canh={look} data-buoc={step}>
      <div ref={scene} className={css.scene} />
      <div ref={stage} className={css.stage}>
        <h1><Bubbly text="Hội Chợ Toán Học" /></h1>
        {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh nhỏ, đứng tạm khi phần 3D chưa tải xong */}
        <img src="/images/ti-nghe.webp" alt="" />
      </div>
      <p key={say} className={css.say} role="status">{say}</p>
      {/* method=post: lỡ bấm trước khi trang chạy xong thì mật khẩu cũng không lọt lên thanh địa chỉ */}
      <form className={css.ticket} onSubmit={submit} onInput={typing} onAnimationEnd={e => { if (e.target === e.currentTarget && step === 'wrong') setStep('ask') }} method="post" inert={step === 'in'}>
        <header>
          <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M12 1.8l3.1 6.5 7.1.9-5.2 5 1.3 7.1L12 17.8l-6.3 3.5 1.3-7.1-5.2-5 7.100-.9z" fill="#fff" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" /></svg>
          <h2>Vé vào cổng</h2>
        </header>
        <div className={css.body}>
          <label>
            Tên đăng nhập
            <input name="username" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} required maxLength={40} onFocus={() => { if (step !== 'wrong') setSay('Em gõ tên đăng nhập thầy cô phát nha.') }} />
          </label>
          <label>
            Mật khẩu
            <span className={css.pass}>
              <input name="password" type={show ? 'text' : 'password'} autoComplete="current-password" autoCapitalize="none" autoCorrect="off" spellCheck={false} required maxLength={72} onFocus={() => { gate.current?.hide(true); setSay('Mình quay lưng rồi, em gõ mật khẩu đi!') }} onBlur={() => gate.current?.hide(false)} />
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
          <p className={css.help}>Quên mật khẩu? Em nhờ thầy cô giúp nhé.</p>
        </div>
        {step === 'in' && <b className={css.stamp} aria-hidden="true">Mời vào!</b>}
      </form>
      <div className={css.flash} aria-hidden="true" />
    </main>
  )
}
