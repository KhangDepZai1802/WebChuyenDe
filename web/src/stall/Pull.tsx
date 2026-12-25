'use client'
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react'
import type { Turn } from './SportGame'
import css from './sport.module.css'
import type { AimView } from './view'

type Aim = { p: number; yaw: number }
type Props<T, C> = {
  turn: Turn<T, C, AimView<Aim, T, C>>
  /** Đổi độ kéo (px, đã tính theo cỡ khung) ra lực và hướng. */
  pull(x: number, y: number): Aim
  /** Kéo bao nhiêu thì hết cỡ. */
  reach: number
  /** Lời cho người dùng bàn phím và trình đọc màn hình. */
  label: string
  gauge: { labels: readonly [text: string, at: number][]; minor?: readonly number[]; mark?: { at: number; icon: ReactNode } }
  /** Thả tay với lực và hướng này thì ra gì. */
  fire(a: Aim, view: AimView<Aim, T, C>): T
}
type Cord = { a: number; b: number; x: number; y: number }
const SHORTEST = 16, OVER = 1.25, NUDGE: Record<string, [number, number]> = { ArrowUp: [0, -3], ArrowDown: [0, 3], ArrowLeft: [3, 0], ArrowRight: [-3, 0] }

/** Giữ trong cảnh rồi kéo lùi như ná thun, thả tay là bắn. Bàn phím: mũi tên để ngắm, phím cách để thả. Kèm thước lực. */
export function Pull<T, C>({ turn: { ready, view, go, hush, note, emit }, pull, reach, label, gauge, fire }: Props<T, C>) {
  const pad = useRef<HTMLDivElement>(null), held = useRef<{ id: number; x: number; y: number } | null>(null), keyed = useRef<{ x: number; y: number } | null>(null)
  const [cord, setCord] = useState<Cord | null>(null), [aim, setAim] = useState<Aim | null>(null), on = ready && !!view

  const limit = (x: number, y: number) => {
    const long = Math.hypot(x, y), k = long > reach * OVER ? reach * OVER / long : 1
    return { x: x * k, y: y * k }
  }
  function take(a: Aim | null) {
    setAim(a)
    view?.aim(a)
  }
  function release(x: number, y: number, ok = true) {
    held.current = keyed.current = null
    setCord(null)
    setAim(null)
    if (!on) return
    if (ok && y > SHORTEST) return go(fire(pull(x, y), view))
    view.aim(null)
    if (ok) note('Em kéo xuống dài hơn rồi mới thả nhé!')
  }
  /** Độ kéo tính theo cỡ khung, màn lớn nhỏ đều vừa tay. */
  function read(e: React.PointerEvent) {
    const box = pad.current!.getBoundingClientRect(), k = Math.max(0.62, Math.min(1.25, Math.min(box.width, box.height * 1.15) / 440)), h = held.current!
    return { ...limit((e.clientX - h.x) / k, (e.clientY - h.y) / k), k, box }
  }
  function onDown(e: React.PointerEvent) {
    if (!on || held.current || e.button) return
    pad.current!.setPointerCapture(e.pointerId)
    held.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
    keyed.current = null
    hush()
    onMove(e)
  }
  function onMove(e: React.PointerEvent) {
    const h = held.current
    if (h?.id !== e.pointerId) return
    if (!on) return release(0, 0, false)
    const { x, y, k, box } = read(e), a = h.x - box.x, b = h.y - box.y
    setCord({ a, b, x: a + x * k, y: b + y * k })
    take(pull(x, y))
    if (y > reach * 0.2) emit('dang-keo')
  }
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (held.current) return
    const by = NUDGE[e.key], k = keyed.current
    if (by) {
      e.preventDefault()
      hush()
      const at = keyed.current = limit((k?.x ?? 0) + by[0], Math.max(SHORTEST + 2, (k?.y ?? reach * 0.4) + by[1]))
      take(pull(at.x, at.y))
      emit('dang-keo')
    } else if (e.code === 'Space' && k && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault()
      release(k.x, k.y)
    }
  })
  useEffect(() => {
    if (!on) return
    const f = (e: KeyboardEvent) => onKey(e)
    document.addEventListener('keydown', f)
    return () => document.removeEventListener('keydown', f)
  }, [on])

  const top = (at: number) => ({ top: `${100 - at * 100}%` })
  return <>
    <div ref={pad} className={css.pad} data-on={on || undefined} role="img" aria-label={label} onPointerDown={onDown} onPointerMove={onMove}
      onPointerUp={e => { if (held.current?.id === e.pointerId) { const { x, y } = read(e); release(x, y) } }} onPointerCancel={e => { if (held.current?.id === e.pointerId) release(0, 0, false) }}>
      {cord && <svg aria-hidden="true"><line x1={cord.a} y1={cord.b} x2={cord.x} y2={cord.y} /><line x1={cord.a} y1={cord.b} x2={cord.x} y2={cord.y} /><circle cx={cord.a} cy={cord.b} r="15" /><circle cx={cord.x} cy={cord.y} r="21" /></svg>}
    </div>
    <div className={css.gauge} data-tut="thuoc" aria-hidden="true"><div>
      {gauge.minor?.map(at => <i key={at} style={top(at)} />)}
      {gauge.labels.map(([text, at]) => <span key={text} style={top(at)}>{text}</span>)}
      {gauge.mark && <b style={top(gauge.mark.at)}>{gauge.mark.icon}</b>}
      {aim && <em style={top(aim.p)} />}
    </div></div>
  </>
}
