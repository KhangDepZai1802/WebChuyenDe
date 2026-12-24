'use client'
import { useEffect, useRef, useState } from 'react'
import { GAMES } from '@/lib/games'
import { stallState, stallText, type MapState } from '@/three/fairTypes'
import { Medals } from '@/ui/Medals'
import { SPOTS } from '@/ui/miniMapSpots'
import css from './stall.module.css'

/** Bản đồ nhỏ ở góc: ảnh phẳng chụp từ bản đồ 3D, phủ số gian lên trên. */
export function MiniMap({ state, here }: { state: MapState; here: number }) {
  const [open, setOpen] = useState(false)
  const [x, y] = SPOTS.ngang[here - 1]
  return (
    <>
      <button className={css.mini} data-mini aria-label="Phóng to bản đồ" onClick={() => setOpen(true)}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh đã nén sẵn */}
        <img src="/images/mini-map-ngang.webp" alt="" />
        <i style={{ left: `${x}%`, top: `${y}%` }} />
        <span aria-hidden="true"><svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3h5v5M17 3l-6 6M8 17H3v-5M3 17l6-6" /></svg></span>
      </button>
      {open && <BigMap state={state} here={here} onClose={() => setOpen(false)} />}
    </>
  )
}

function BigMap({ state, here, onClose }: { state: MapState; here: number; onClose(): void }) {
  const box = useRef<HTMLDialogElement>(null)
  useEffect(() => { box.current!.showModal() }, [])
  return (
    <dialog ref={box} className={css.big} aria-label="Bản đồ" onCancel={e => { e.preventDefault(); onClose() }} onClick={e => { if (e.target === box.current) onClose() }}>
      {(['ngang', 'doc'] as const).map(shape => (
        <div key={shape} className={css.sheet} data-shape={shape}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh đã nén sẵn */}
          <img src={`/images/mini-map-${shape}.webp`} alt="" loading="lazy" />
          {GAMES.map(g => {
            const st = stallState(state, g.no), [x, y] = SPOTS[shape][g.no - 1]
            return (
              <div key={g.no} role="img" data-spot={g.no} data-state={st} data-here={g.no === here} aria-label={`Gian ${g.no}: ${stallText(state, g.no)}`} className={css.spot} style={{ left: `${x}%`, top: `${y}%`, '--c': `var(--k${g.zone})` } as React.CSSProperties}>
                <b>{g.no}</b>
                {st === 'done' && <Medals n={state.medals[g.no - 1] ?? 0} size={13} />}
                {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh nhỏ */}
                {g.no === here && <img src="/images/ti-nghe.webp" alt="" />}
              </div>
            )
          })}
        </div>
      ))}
      <button className={`btn main ${css.shrink}`} onClick={onClose}>Thu nhỏ bản đồ</button>
    </dialog>
  )
}
