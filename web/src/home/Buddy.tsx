'use client'
import Link from 'next/link'
import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react'
import { HeroSlot, type HeroClip } from '@/ui/HeroSlot'
import { Medals } from '@/ui/Medals'
import css from './buddy.module.css'
import { answer, ASKS, type Man, type Who } from './lines'

export type Say = { text: string; medals?: number; replay?: number; clip?: HeroClip }
type Line = Say & { id: number; mine?: boolean }
export type Talk = { say: Say | null; log: Line[]; tell(s: Say | null, mine?: boolean): void }
const FIRST = 12_000, THINK = 650, KEEP = 40

/** Lời đang nói và những gì đã nói từ đầu buổi. `tell(null)` là thôi nói. */
export function useTalk(): Talk {
  const [say, setSay] = useState<Say | null>(null), [log, setLog] = useState<Line[]>([]), id = useRef(0)
  const tell = useCallback((s: Say | null, mine = false) => {
    if (!mine) setSay(s)
    if (!s) return
    const line = { ...s, mine, id: ++id.current }
    setLog(l => (l.at(-1)?.text === s.text && !l.at(-1)?.mine === !mine ? l : [...l.slice(1 - KEEP), line]))
  }, [])
  return { say, log, tell }
}

const More = ({ x }: { x: Say }) => (
  <>
    {x.medals !== undefined && <Medals n={x.medals} size={24} />}
    {x.replay && <Link className="btn main" href={`/gian/${x.replay}`}>Chơi lại</Link>}
  </>
)

/** Tí Nghé đứng góc dưới bên phải: chào, nhắc khi em ngồi yên lâu, bấm vào thì mở hộp chat. */
export function Buddy({ talk: { say, log, tell }, who, nudges, onGo, quiet }: { talk: Talk; who: Who; nudges: string[]; onGo(man: Man): void; /** Đang chuyển màn thì khoan nói. */ quiet: boolean }) {
  const [open, setOpen] = useState(false), [clip, setClip] = useState<HeroClip>('Idle'), [thinking, setThinking] = useState(false)
  const turn = useRef(0), asked = useRef(0), later = useRef<ReturnType<typeof setTimeout>>(undefined), list = useRef<HTMLDivElement>(null), field = useRef<HTMLInputElement>(null), me = useRef<HTMLButtonElement>(null)

  // lời tự tắt, trừ khi có nút để bấm; múa xong thì đứng yên lại
  useEffect(() => {
    if (!say) return
    const a = setTimeout(() => setClip(say.clip ?? 'Wave'), 0), b = setTimeout(() => setClip('Idle'), 2600)
    const c = say.replay ? undefined : setTimeout(() => tell(null), 4500 + say.text.length * 55)
    return () => { clearTimeout(a); clearTimeout(b); clearTimeout(c) }
  }, [say, tell])

  // 12 giây không chạm gì thì nhắc, càng về sau càng thưa để khỏi phiền
  const remind = useEffectEvent(() => {
    if (!open && !quiet && !say?.replay && !document.hidden && !document.querySelector('dialog[open]')) tell({ text: nudges[turn.current++ % nudges.length] })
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

  useEffect(() => () => clearTimeout(later.current), [])
  // có tin mới thì kéo xuống cuối
  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' }) }, [log, thinking, open])
  // máy tính thì gõ được ngay; điện thoại thì đợi em chạm vào ô, khỏi bật bàn phím che mất
  useEffect(() => { if (open && matchMedia('(hover: hover)').matches) field.current?.focus({ preventScroll: true }) }, [open])

  function show() {
    setOpen(true)
    tell({ text: 'Em muốn hỏi mình gì nè?', clip: 'Cheer' })
  }
  function close() {
    clearTimeout(later.current)
    setThinking(false)
    setOpen(false)
    tell(null)
    me.current?.focus({ preventScroll: true })
  }
  function ask(q: string) {
    if (!q.trim() || thinking) return
    tell({ text: q.trim() }, true)
    setThinking(true)
    later.current = setTimeout(() => {
      const x = answer(q, who, asked.current++)
      setThinking(false)
      tell({ text: x.a, clip: 'Cheer' })
      if (x.go === undefined) return
      setOpen(false) // cất hộp chat để em thấy đường đi
      onGo(x.go)
    }, THINK)
  }

  return (
    <aside className={css.buddy} data-giu data-mo={open || undefined} data-testid="ti-nghe" aria-label="Tí Nghé">
      {open ? (
        <section className={css.chat} data-yen aria-label="Trò chuyện với Tí Nghé" onKeyDown={e => { if (e.key === 'Escape') close() }}>
          <header>
            <span className={css.face} aria-hidden="true" />
            <p><b>Tí Nghé</b>Hỏi gì mình cũng ráng trả lời!</p>
            <button className={css.close} aria-label="Đóng hộp chat" onClick={close}><Cross /></button>
          </header>
          <div ref={list} className={css.log} role="log" data-cuon tabIndex={-1}>
            {log.map(x => <div key={x.id} className={x.mine ? css.mine : css.his}><p>{x.text}</p><More x={x} /></div>)}
            {thinking && <div className={`${css.his} ${css.dots}`} aria-label="Tí Nghé đang nghĩ"><i /><i /><i /></div>}
          </div>
          <ul className={css.asks} aria-label="Câu hỏi gợi ý">
            {ASKS.map(x => <li key={x.q}><button disabled={thinking} onClick={() => ask(x.q)}>{x.q}</button></li>)}
          </ul>
          <form className={css.type} onSubmit={e => { e.preventDefault(); ask(field.current!.value); field.current!.value = '' }}>
            <input ref={field} aria-label="Nhắn cho Tí Nghé" placeholder="Em gõ câu hỏi ở đây" autoComplete="off" maxLength={120} enterKeyHint="send" />
            <button aria-label="Gửi" disabled={thinking}><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M3.5 11.2 20 4l-5.5 16.5-3.7-6.5z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg></button>
          </form>
        </section>
      ) : (
        <div className={css.talk} role="status">
          {say && !quiet && (
            <div key={say.text} className={css.glass}>
              <div className={css.say}><p>{say.text}</p><More x={say} /></div>
              <button className={css.close} aria-label="Đóng" onClick={() => tell(null)}><Cross /></button>
            </div>
          )}
        </div>
      )}
      <button ref={me} className={css.me} aria-label="Hỏi Tí Nghé" aria-expanded={open} onClick={open ? close : show}>
        <HeroSlot clip={clip} size="100%" follow />
      </button>
    </aside>
  )
}
const Cross = () => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" /></svg>
