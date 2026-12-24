'use client'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { HeroSlot, type HeroClip } from '@/ui/HeroSlot'
import { ChatBubble } from './ChatBubble'
import { createEngine, type Engine } from './engine'
import { place, type Box, type Spot } from './layout'
import type { Stage } from './stage'
import type { TutorialStep } from './types'
import css from './tutorial.module.css'

type Props = { stage: Stage; steps: TutorialStep[]; mode: 'spotlight' | 'coach'; canSkip?: boolean; /** Lối ra ở góc, vì các nút khác đang bị chặn. */ exit?: React.ReactNode; /** false khi trong cảnh của trò đã có Tí Nghé. */ hero?: boolean; onDone?(): void }

const PAD = 10, HAND = 62, IDLE_MS = 6000, LOST_MS = 4000

/** Hướng dẫn của Tí Nghé. Muốn chạy lại từ đầu thì đổi `key`. */
export function Tutorial(props: Props) {
  const [engine] = useState(() => createEngine(props.steps))
  const step = useSyncExternalStore(engine.subscribe, () => engine.step, () => 0)
  const { stage, onDone } = props
  useEffect(() => stage.onEvent(engine.emit), [stage, engine])
  const finish = useRef(onDone)
  useEffect(() => { finish.current = onDone })
  const done = step >= props.steps.length
  useEffect(() => { if (done) finish.current?.() }, [done])
  return props.mode === 'coach' ? <Coach {...props} engine={engine} step={step} /> : done ? null : <Spotlight {...props} engine={engine} step={step} />
}

/** Vị trí chỗ cần chỉ, đọc lại mỗi khung hình vì nút có thể đi chuyển khi cuộn, xoay máy hay trò chơi chạy. */
function useRect(stage: Stage, id: string | undefined, scroll: boolean) {
  const [rect, setRect] = useState<Box | null>(null)
  useEffect(() => {
    if (!id) return
    let raf = 0, last = '', scrolledAt = -Infinity
    const look = (now: number) => {
      const r = stage.rectOf(id)
      const box = r && r.width > 0 ? { x: r.x, y: r.y, w: r.width, h: r.height } : null
      if (box && scroll && now - scrolledAt > 900 && (box.y < 0 || box.y + box.h > innerHeight) && box.h < innerHeight) {
        scrolledAt = now
        stage.elementOf(id)?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
      }
      const key = box ? [box.x, box.y, box.w, box.h].map(Math.round).join() : ''
      if (key !== last) { last = key; setRect(box) }
      raf = requestAnimationFrame(look)
    }
    raf = requestAnimationFrame(look)
    return () => { cancelAnimationFrame(raf); setRect(null) }
  }, [stage, id, scroll])
  return id ? rect : null
}

function useViewport() {
  const [v, setV] = useState({ w: 0, h: 0 })
  useLayoutEffect(() => {
    const read = () => setV({ w: document.documentElement.clientWidth, h: innerHeight })
    read()
    addEventListener('resize', read)
    return () => removeEventListener('resize', read)
  }, [])
  return v
}

const inside = (b: Box, x: number, y: number) => x >= b.x - PAD && x <= b.x + b.w + PAD && y >= b.y - PAD && y <= b.y + b.h + PAD

function Spotlight({ stage, steps, engine, step, canSkip, exit }: Props & { engine: Engine; step: number }) {
  const now = steps[step], waiting = now.wait !== 'next', watching = now.wait !== 'next' && !!now.wait.watch
  const rect = useRect(stage, now.target, true), view = useViewport()
  const [shake, setShake] = useState(0)
  const [spot, setSpot] = useState<Spot | null>(null)
  const root = useRef<HTMLDivElement>(null), block = useRef<HTMLDivElement>(null), nextButton = useRef<HTMLButtonElement>(null)

  // Chỗ cần bấm mãi không hiện ra (mạng yếu, 3D hỏng): cho em đường đi tiếp thay vì kẹt lại.
  const missing = waiting && !rect, [lostStep, setLostStep] = useState(-1)
  useEffect(() => {
    if (!missing) return
    const t = setTimeout(() => setLostStep(step), LOST_MS)
    return () => clearTimeout(t)
  }, [missing, step])
  const lost = missing && lostStep === step

  // Tay chỉ từ dưới lên; sát đáy màn hình thì chỉ từ trên xuống.
  const handUp = !rect || rect.y + rect.h + HAND < view.h
  const showHand = waiting && !watching && !!rect
  const avoid: Box | null = rect && {
    x: rect.x - PAD, w: rect.w + PAD * 2,
    y: rect.y - PAD - (showHand && !handUp ? HAND : 0), h: rect.h + PAD * 2 + (showHand ? HAND : 0),
  }

  useLayoutEffect(() => {
    const el = block.current
    if (!el || !view.w) return
    if (now.target && !rect && spot) return // chưa biết nút ở đâu thì đứng yên chỗ cũ
    const measure = (w: number, hero: number) => {
      el.style.width = `${w}px`
      el.style.setProperty('--hero', `${hero}px`)
      return el.offsetHeight
    }
    const next = place(view.w, view.h, avoid, measure)
    measure(next.w, next.hero)
    setSpot(next)
    // avoid tính ra từ rect nên không cần ghi lại
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, view.w, view.h, rect?.x, rect?.y, rect?.w, rect?.h])

  // Đưa con trỏ bàn phím tới chỗ cần bấm.
  const focusTarget = useCallback(() => {
    if (!waiting) nextButton.current?.focus({ preventScroll: true })
    else if (now.target) stage.elementOf(now.target)?.focus({ preventScroll: true })
  }, [waiting, now.target, stage])
  const ready = !!spot // lúc còn ẩn thì nút Tiếp chưa nhận con trỏ được
  useEffect(() => { if (ready) focusTarget() }, [focusTarget, ready])

  // Chặn mọi cú bấm ngoài chỗ sáng, kể cả bấm bằng bàn phím.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = e.target as Element
      if (root.current?.contains(el) && !el.hasAttribute('data-dim')) return
      const target = now.target ? stage.elementOf(now.target) : null
      const byKeyboard = e.detail === 0
      if (waiting && !watching && (target?.contains(el) || (!byKeyboard && rect && inside(rect, e.clientX, e.clientY)))) return
      e.preventDefault()
      e.stopPropagation()
      if (waiting && !watching) { setShake(n => n + 1); focusTarget() }
    }
    const onPointer = (e: PointerEvent) => {
      const el = e.target as Element
      if (root.current?.contains(el) || (waiting && !watching && rect && inside(rect, e.clientX, e.clientY))) return
      e.stopPropagation()
    }
    addEventListener('click', onClick, true)
    addEventListener('pointerdown', onPointer, true)
    return () => { removeEventListener('click', onClick, true); removeEventListener('pointerdown', onPointer, true) }
  }, [now.target, waiting, watching, rect, stage, focusTarget])

  const clip = rect ? hole(view.w, view.h, rect) : undefined
  const clipShow: HeroClip = now.art === 'medal' ? 'Cheer' : step === 0 ? 'Wave' : 'Idle'
  return (
    <div ref={root} className={css.root} role="dialog" aria-label="Tí Nghé hướng dẫn">
      <div data-dim className={css.dim} style={{ clipPath: clip, WebkitClipPath: clip }} />
      {rect && (!waiting || watching) && <div data-dim className={css.shield} style={{ left: rect.x - PAD, top: rect.y - PAD, width: rect.w + PAD * 2, height: rect.h + PAD * 2 }} />}
      {rect && <div key={shake} data-ring data-shake={shake > 0} className={css.ring} style={{ left: rect.x - PAD, top: rect.y - PAD, width: rect.w + PAD * 2, height: rect.h + PAD * 2 }} />}
      {showHand && <Hand rect={rect} up={handUp} />}
      <div ref={block} className={css.block} data-side={spot?.side} style={{ left: spot?.x, top: spot?.y, visibility: spot ? 'visible' : 'hidden' }}>
        <div data-hero className={css.hero}><HeroSlot clip={clipShow} size={spot?.hero || 150} /></div>
        <ChatBubble key={step} text={now.say} art={now.art} tail={spot?.hero ? 'left' : 'none'} onTap={engine.next}>
          {!waiting && <button ref={nextButton} className={css.next} onClick={engine.next}>Tiếp</button>}
        </ChatBubble>
      </div>
      {exit && <div className={css.exit}>{exit}</div>}
      {(canSkip || lost) && <button className={`btn ${css.skip}`} onClick={engine.skip}>Bỏ qua</button>}
    </div>
  )
}

/** Cả màn hình trừ một ô bo tròn quanh nút. */
function hole(vw: number, vh: number, b: Box) {
  const x = b.x - PAD, y = b.y - PAD, w = b.w + PAD * 2, h = b.h + PAD * 2, r = Math.min(24, w / 2, h / 2)
  return `path(evenodd, "M0 0H${vw}V${vh}H0Z M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z")`
}

function Hand({ rect, up }: { rect: Box; up: boolean }) {
  return (
    <div data-hand className={css.hand} data-up={up} style={{ left: rect.x + rect.w / 2, top: up ? rect.y + rect.h - 6 : rect.y + 6 }}>
      <svg viewBox="0 0 48 60" width="50" height="62" aria-hidden="true">
        <path d="M19 6.5a4.5 4.5 0 0 1 9 0V27l11.500 2.800a6 6 0 0 1 4.500 6.700l-1.800 12.200A9.500 9.500 0 0 1 32.800 57H24a11 11 0 0 1-8.600-4.200L5.600 40.200a4.400 4.400 0 0 1 6.500-5.900L19 40z" fill="#fff" stroke="#2d3368" strokeWidth="3" strokeLinejoin="round" />
        <path d="M28 27v7M34 29v6" stroke="#2d3368" strokeWidth="2.500" strokeLinecap="round" />
      </svg>
    </div>
  )
}

/** Đi cùng lúc chơi thật: nằm trong dòng chảy của trang nên không che trò chơi. */
function Coach({ stage, steps, engine, step, hero = true }: Props & { engine: Engine; step: number }) {
  const [idle, setIdle] = useState(false)
  // hết lời dặn thì vẫn ở lại, nhớ chỗ cần bấm gần nhất để chỉ khi em ngồi yên
  const lastTarget = [...steps].reverse().find(s => s.target && s.wait !== 'next')
  const now = steps[step] ?? (idle ? lastTarget : undefined), target = (steps[step] ?? lastTarget)?.target
  const rect = useRect(stage, idle ? target : undefined, false)

  useEffect(() => {
    let t: ReturnType<typeof setTimeout>
    const wake = () => { setIdle(false); clearTimeout(t); t = setTimeout(() => setIdle(true), IDLE_MS) }
    wake()
    const off = stage.onEvent(wake)
    addEventListener('pointerdown', wake, true)
    addEventListener('keydown', wake, true)
    return () => { clearTimeout(t); off(); removeEventListener('pointerdown', wake, true); removeEventListener('keydown', wake, true) }
  }, [stage])

  // câu chỉ để nghe thì tự qua sau khi kịp đọc
  const listening = steps[step]?.wait === 'next', length = steps[step]?.say.length ?? 0
  useEffect(() => {
    if (!listening) return
    const t = setTimeout(engine.next, 2500 + length * 70)
    return () => clearTimeout(t)
  }, [listening, length, engine])

  // chỉ vào cả bảng thì tay nằm gọn trong bảng, khỏi che lời dặn ngay bên dưới
  const within = !!rect && !!target && stage.elementOf(target)?.tagName === 'TABLE'
  const up = !rect || within || rect.y + rect.h + HAND < innerHeight
  return (
    <div className={css.coach}>
      {hero && <div data-hero><HeroSlot clip="Idle" size={84} /></div>}
      {now && <ChatBubble key={now.say} text={now.say} art={now.art} tail={hero ? 'left' : 'none'} onTap={engine.next} />}
      {rect && <Hand rect={within ? { ...rect, h: rect.h - HAND } : rect} up={up} />}
    </div>
  )
}
