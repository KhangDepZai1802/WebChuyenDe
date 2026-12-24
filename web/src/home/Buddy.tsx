'use client'
import Link from 'next/link'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { HeroSlot, type HeroClip } from '@/ui/HeroSlot'
import { Medals } from '@/ui/Medals'
import css from './buddy.module.css'
import { ASKS, type Man } from './lines'

export type Say = { text: string; medals?: number; replay?: number; clip?: HeroClip }
const FIRST = 12_000

/** Tí Nghé đứng góc dưới bên phải: chào, trả lời, và nhắc khi em ngồi yên lâu. `say` đổi thì nói câu mới. */
export function Buddy({ say, onSay, nudges, onGo, quiet }: { say: Say | null; onSay(s: Say | null): void; nudges: string[]; onGo(man: Man): void; /** Đang chuyển màn thì khoan nói. */ quiet: boolean }) {
  const [open, setOpen] = useState(false), [clip, setClip] = useState<HeroClip>('Idle')
  const turn = useRef(0)

  // lời tự tắt, trừ khi có nút để bấm; múa xong thì đứng yên lại
  useEffect(() => {
    if (!say) return
    const a = setTimeout(() => setClip(say.clip ?? 'Wave'), 0), b = setTimeout(() => setClip('Idle'), 2600)
    const c = say.replay ? undefined : setTimeout(() => onSay(null), 4500 + say.text.length * 55)
    return () => { clearTimeout(a); clearTimeout(b); clearTimeout(c) }
  }, [say, onSay])

  // 12 giây không chạm gì thì nhắc, càng về sau càng thưa để khỏi phiền
  const remind = useEffectEvent(() => {
    if (!open && !quiet && !say?.replay && !document.hidden && !document.querySelector('dialog[open]')) onSay({ text: nudges[turn.current++ % nudges.length] })
  })
  useEffect(() => {
    let wait = FIRST, t: ReturnType<typeof setTimeout>
    const arm = () => { clearTimeout(t); t = setTimeout(() => { remind(); wait = Math.min(wait * 1.8, 60_000); arm() }, wait) }
    const reset = () => { wait = FIRST; arm() }
    const EVENTS = ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchstart'] as const
    EVENTS.forEach(e => addEventListener(e, reset, { passive: true }))
    arm()
    return () => { clearTimeout(t); EVENTS.forEach(e => removeEventListener(e, reset)) }
  }, [])

  return (
    <aside className={css.buddy} data-giu data-testid="ti-nghe" aria-label="Tí Nghé">
      <div className={css.talk}>
        <div role="status">
          {say && !quiet && (
            <div key={say.text} className={css.say}>
              <p>{say.text}</p>
              {say.medals !== undefined && <Medals n={say.medals} size={24} />}
              {say.replay && <Link className="btn main" href={`/gian/${say.replay}`}>Chơi lại</Link>}
              <button className={css.close} aria-label="Đóng" onClick={() => onSay(null)}>×</button>
            </div>
          )}
        </div>
        {open && (
          <ul className={css.asks}>
            {ASKS.map((x, i) => <li key={x.q} style={{ '--i': i } as React.CSSProperties}><button onClick={() => { setOpen(false); onSay({ text: x.a, clip: 'Cheer' }); if (x.go !== undefined) onGo(x.go) }}>{x.q}</button></li>)}
          </ul>
        )}
      </div>
      <button className={css.me} aria-label="Hỏi Tí Nghé" aria-expanded={open} onClick={() => { setOpen(!open); if (!open) onSay({ text: 'Em muốn hỏi mình gì nè?', clip: 'Cheer' }) }}>
        <HeroSlot clip={clip} size="100%" follow />
      </button>
    </aside>
  )
}
