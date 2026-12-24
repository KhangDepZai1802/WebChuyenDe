'use client'
import { useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type Ref } from 'react'
import { LESSON } from '@/content/lesson'
import type { Rect } from '@/three/landing'
import { tally, TALLY_HEIGHT } from '@/stall/tally'
import css from './board.module.css'
import { BALLS, COLORS, draw, MAX, most, type Counts } from './draw'

export type BoardHandle = { put(rest: Rect, dx: number, dy: number): void }

/** Chữ phấn nằm đúng trên mặt bảng 3D. Máy không có 3D thì bảng tự có nền và khung riêng. */
export function LessonBoard({ ref, on, flat, onDraw }: { ref: Ref<BoardHandle>; on: boolean; flat: boolean; onDraw(total: number): void }) {
  const box = useRef<HTMLDivElement>(null), size = useRef('')
  const [n, setN] = useState<Counts>([0, 0, 0]), [got, setGot] = useState<{ c: number; k: number } | null>(null)
  const all = n[0] + n[1] + n[2], full = all >= MAX
  useImperativeHandle(ref, () => ({
    put(r, dx, dy) {
      const s = box.current?.style, key = `${r.x},${r.y},${r.w},${r.h}`
      if (!s) return
      if (key !== size.current) { size.current = key; Object.assign(s, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` }) }
      s.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`
    },
  }), [])
  function pick() {
    if (full) { setN([0, 0, 0]); return setGot(null) }
    const c = draw(Math.random())
    setGot({ c, k: all })
    setN(n.map((x, i) => x + (i === c ? 1 : 0)) as Counts)
    onDraw(all + 1)
  }
  const high = Math.max(6, ...n)
  const art = [
    <div key="0" className={css.jar}>
      <svg viewBox="0 0 150 104" aria-hidden="true">
        <path d="M37 26h76M43 26v8c-12 6-17 16-17 28v24c0 8 5 13 13 13h72c8 0 13-5 13-13V62c0-12-5-22-17-28v-8" />
        {BALLS.map((c, i) => <circle key={i} cx={[48, 75, 102, 60, 89, 75][i]} cy={[83, 84, 83, 61, 61, 40][i]} r="11.5" fill={COLORS[c].ink} />)}
      </svg>
      {got && <i key={got.k} className={css.ball} style={{ '--k': COLORS[got.c].ink } as CSSProperties}>{COLORS[got.c].name}</i>}
      <button className={css.pick} onClick={pick}>{full ? 'Xóa bảng, bốc lại' : 'Bốc banh'}</button>
    </div>,
    <ul key="1" className={css.count}>
      {COLORS.map((c, i) => { const t = tally(n[i]); return (
        <li key={c.name} style={{ '--k': c.ink } as CSSProperties}><b>{c.name}</b>
          <svg viewBox={`0 0 ${Math.max(174, t.width)} ${TALLY_HEIGHT}`} preserveAspectRatio="xMinYMid meet" role="img" aria-label={`${n[i]} vạch`}>{t.lines.map((l, j) => <line key={j} pathLength={1} {...l} />)}</svg>
        </li>
      ) })}
    </ul>,
    <div key="2" className={css.chart} role="img" aria-label={COLORS.map((c, i) => `${c.name} ${n[i]}`).join(', ')}>
      {COLORS.map((c, i) => <div key={c.name} style={{ '--k': c.ink, '--h': n[i] / high } as CSSProperties}><span><i /><b>{n[i]}</b></span><small>{c.name}</small></div>)}
    </div>,
  ]
  return (
    <div ref={box} className={css.board} data-on={on} data-flat={flat} data-testid="bang-phan">
      <Chalk on={on} />
      <div className={css.head}><h2>{LESSON.head}</h2><p role="status">{most(n)}</p></div>
      <ol className={css.steps}>
        {LESSON.steps.map((s, i) => (
          <li key={s.name} style={{ '--i': i } as CSSProperties}>
            <h3><b>{i + 1}</b>{s.name}</h3>
            <p>{s.say}</p>
            {art[i]}
          </li>
        ))}
      </ol>
    </div>
  )
}

/** Rà chuột trên bảng thì vẽ ra vệt phấn, rồi phai dần. */
function Chalk({ on }: { on: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (!on || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const c = ref.current!, x = c.getContext('2d')
    if (!x) return
    let raf = 0, last: { x: number; y: number } | null = null, ink = 0, hue = 0
    const fit = new ResizeObserver(() => { c.width = c.clientWidth; c.height = c.clientHeight })
    fit.observe(c)
    const tones = ['255,255,255', '255,226,120', '255,170,196', '160,214,255']
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const r = c.getBoundingClientRect(), p = { x: e.clientX - r.x, y: e.clientY - r.y }
      if (p.x < 0 || p.y < 0 || p.x > r.width || p.y > r.height) { last = null; return }
      if (last) {
        const d = Math.hypot(p.x - last.x, p.y - last.y)
        hue += d
        // phấn thật không đều: chấm nhiều hạt nhỏ quanh đường đi
        for (let i = 0; i < d; i += 1.6) for (let j = 0; j < 3; j++) {
          x.fillStyle = `rgba(${tones[Math.floor(hue / 420) % 4]},${.25 + Math.random() * .5})`
          x.fillRect(last.x + (p.x - last.x) * i / d + (Math.random() - .5) * 6, last.y + (p.y - last.y) * i / d + (Math.random() - .5) * 6, 1.6, 1.6)
        }
        ink = 1
        if (!raf) raf = requestAnimationFrame(fade)
      }
      last = p
    }
    let n = 0
    const fade = () => {
      if (++n % 3 === 0) { x.globalCompositeOperation = 'destination-out'; x.fillStyle = 'rgba(0,0,0,.05)'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'source-over'; ink *= .955 }
      if (ink < .02) { x.clearRect(0, 0, c.width, c.height); raf = 0; return }
      raf = requestAnimationFrame(fade)
    }
    addEventListener('pointermove', move, { passive: true })
    return () => { removeEventListener('pointermove', move); cancelAnimationFrame(raf); fit.disconnect(); x.clearRect(0, 0, c.width, c.height) }
  }, [on])
  return <canvas ref={ref} className={css.chalk} aria-hidden="true" />
}
