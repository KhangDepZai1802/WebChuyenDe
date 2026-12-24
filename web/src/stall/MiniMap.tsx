'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { GAMES } from '@/lib/games'
import { stallState, stallText, type MapState } from '@/three/fairTypes'
import { Medals } from '@/ui/Medals'
import { SPOTS } from '@/ui/miniMapSpots'
import css from './stall.module.css'

const NUDGE = 'cubic-bezier(.3, 1.45, .5, 1)'
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Bản đồ nhỏ ở góc: ảnh phẳng chụp từ bản đồ 3D, phủ số gian lên trên. Bấm vào thì bay từ góc ra giữa màn hình, đóng lại thì bay về góc. */
export function MiniMap({ state, here }: { state: MapState; here: number }) {
  const [open, setOpen] = useState(false), mini = useRef<HTMLButtonElement>(null)
  const [x, y] = SPOTS.ngang[here - 1]
  const back = useCallback(() => {
    setOpen(false)
    if (!calm()) mini.current?.animate([{ scale: '1' }, { scale: '1.28 .82' }, { scale: '.9 1.12' }, { scale: '1.05 .97' }, { scale: '1' }], { duration: 480, easing: 'ease-out' })
  }, [])
  return (
    <>
      <button ref={mini} className={css.mini} data-mini aria-label="Phóng to bản đồ" onClick={() => setOpen(true)} style={open ? { opacity: 0 } : undefined}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh đã nén sẵn */}
        <img src="/images/mini-map-ngang.webp" alt="" />
        <i style={{ left: `${x}%`, top: `${y}%` }} />
        <span aria-hidden="true"><svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3h5v5M17 3l-6 6M8 17H3v-5M3 17l6-6" /></svg></span>
      </button>
      {open && <BigMap state={state} here={here} from={() => mini.current!.getBoundingClientRect()} onClose={back} />}
    </>
  )
}

function BigMap({ state, here, from, onClose }: { state: MapState; here: number; /** Bản đồ nhỏ đang nằm ở đâu. */ from(): DOMRect; onClose(): void }) {
  const box = useRef<HTMLDialogElement>(null), corner = useRef(from), [leaving, setLeaving] = useState(false)
  /** Bay giữa góc màn hình và chỗ hiện tại. */
  const fly = useCallback((out: boolean) => {
    const sheet = [...box.current!.querySelectorAll<HTMLElement>('[data-shape]')].find(s => s.offsetWidth)
    if (!sheet || calm()) return null
    const a = corner.current(), b = sheet.getBoundingClientRect()
    const small = `translate(${a.x + a.width / 2 - b.x - b.width / 2}px, ${a.y + a.height / 2 - b.y - b.height / 2}px) scale(${a.width / b.width}, ${a.height / b.height}) rotate(${out ? 8 : -8}deg)`
    return sheet.animate(out ? [{ transform: 'none' }, { transform: 'scale(1.04)', offset: .18 }, { transform: small }] : [{ transform: small }, { transform: 'none' }], { duration: out ? 420 : 620, easing: out ? 'cubic-bezier(.5, 0, .7, .6)' : NUDGE, fill: out ? 'forwards' : 'none' })
  }, [])
  useEffect(() => {
    const d = box.current!
    d.showModal()
    fly(false)
  }, [fly])
  function close() {
    if (leaving) return
    setLeaving(true)
    const a = fly(true), end = () => box.current?.close()
    if (a) a.finished.then(end, end)
    else end()
  }
  return (
    <dialog ref={box} className={css.big} data-leaving={leaving} aria-label="Bản đồ" onClose={onClose} onCancel={e => { e.preventDefault(); close() }} onClick={e => { if (e.target === box.current) close() }}>
      {(['ngang', 'doc'] as const).map(shape => (
        <div key={shape} className={css.sheet} data-shape={shape}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh đã nén sẵn */}
          <img src={`/images/mini-map-${shape}.webp`} alt="" loading="lazy" />
          {GAMES.map(g => {
            const st = stallState(state, g.no), [x, y] = SPOTS[shape][g.no - 1]
            return (
              <div key={g.no} role="img" data-spot={g.no} data-state={st} data-here={g.no === here} aria-label={`Gian ${g.no}: ${stallText(state, g.no)}`} className={css.spot} style={{ left: `${x}%`, top: `${y}%`, '--c': `var(--k${g.zone})`, '--i': g.no } as React.CSSProperties}>
                <b>{g.no}</b>
                {st === 'done' && <Medals n={state.medals[g.no - 1] ?? 0} size={13} />}
                {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh nhỏ */}
                {g.no === here && <img src="/images/ti-nghe.webp" alt="" />}
              </div>
            )
          })}
          <div className={css.mist} aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh đã nén sẵn */}
            {[0, 1, 2, 3].map(i => <img key={i} src="/images/may.webp" alt="" />)}
          </div>
        </div>
      ))}
      <button className={`btn main ${css.shrink}`} onClick={close}>Thu nhỏ bản đồ</button>
    </dialog>
  )
}
