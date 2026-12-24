'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useImperativeHandle, useMemo, useRef, useState, useSyncExternalStore, type Ref } from 'react'
import type { Say } from '@/home/Buddy'
import { GAMES } from '@/lib/games'
import type { Progress } from '@/lib/progress'
import { mapState, stallState, type FairMap, type Insets } from '@/three/fairTypes'
import { Bubbly } from '@/ui/Bubbly'
import { FairMapView } from '@/ui/FairMapView'
import css from './home.module.css'
import { StallList } from './StallList'

/** Màn đủ rộng để bảng tên 11 gian nằm cạnh bản đồ. */
const ROOMY = '(min-width: 1000px) and (min-height: 520px)'
const watchRoomy = (f: () => void) => { const m = matchMedia(ROOMY); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }
const insets = (): Insets => matchMedia(ROOMY).matches ? { l: 346, r: 30, t: 70, b: 10 } : innerHeight < 480 ? { l: 60, r: 80, t: 44, b: 6 } : { l: 0, r: 0, t: 100, b: 92 }

export type FairHandle = { /** Bản đồ hiện ra hay bị che. */ show(on: boolean): void }

export function FairSection({ ref, load, progress, teacher, justDone, onSay, onSettled }: { ref: Ref<FairHandle>; load: boolean; progress: Progress; teacher: boolean; justDone: number | null; onSay(s: Say): void; onSettled(): void }) {
  const router = useRouter(), map = useRef<FairMap | null>(null), shown = useRef(false), walked = useRef(false), sheet = useRef<HTMLDialogElement>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'none'>('loading')
  const roomy = useSyncExternalStore(watchRoomy, () => matchMedia(ROOMY).matches, () => false)
  const state = useMemo(() => mapState(progress, teacher), [progress, teacher])

  useImperativeHandle(ref, () => ({
    show(on) {
      if (on === shown.current) return
      shown.current = on
      map.current?.setActive(on)
      if (on) map.current?.enter()
    },
  }), [])
  useEffect(() => { if (roomy) sheet.current?.close() }, [roomy])

  function pick(no: number) {
    const st = stallState(state, no), medals = progress.best[no] ?? 0
    sheet.current?.close()
    if (st === 'now' || st === 'open') router.push(`/gian/${no}`)
    else if (st === 'lock') onSay({ text: `Chơi xong gian ${progress.current} trước đã nhé!` })
    else onSay({ text: `${GAMES[no - 1].name}: em được ${medals} huy chương.`, medals, replay: progress.current === null ? no : undefined, clip: 'Cheer' })
  }
  function onReady(m: FairMap | null) {
    map.current = m
    setStatus(m ? 'ready' : 'none')
    onSettled()
    if (!m) return
    m.setActive(shown.current)
    // bản đồ dựng lại giữa chừng thì không diễn cảnh đi lần nữa
    if (justDone !== null && !walked.current) void m.advance(justDone, progress.current ?? justDone)
    else if (shown.current) m.enter()
    walked.current = true
  }
  const list = <StallList state={state} onPick={pick} onPoint={no => map.current?.nudge(no)} />
  const inline = roomy || status === 'none'
  return (
    <div className={css.fair} data-map={status}>
      {status !== 'none' && <div className={roomy ? css.map : `${css.map} names`}>{load && <FairMapView className={css.fill} state={state} onPick={pick} onReady={onReady} insets={insets} />}</div>}
      {status === 'loading' && <p className={css.loading}>Đang dựng hội chợ…</p>}
      <h2 className={css.fairName}><Bubbly text="Khu Hội Chợ Toán Học" /></h2>
      {inline && <div className={css.panel} data-cuon>{status === 'none' && <p className={css.noMap}>Máy này chưa hiện được bản đồ 3D. Em chọn gian ở bảng này nhé.</p>}{list}</div>}
      {!inline && <button className={`btn ${css.openList}`} onClick={() => sheet.current!.showModal()}>11 gian</button>}
      {!inline && (
        <dialog ref={sheet} className={css.sheet} aria-label="Danh sách 11 gian" onClick={e => { if (e.target === sheet.current) sheet.current!.close() }}>
          <div className={css.sheetHead}><h3>11 gian trong hội chợ</h3><button aria-label="Đóng danh sách" onClick={() => sheet.current!.close()}>×</button></div>
          <div className={css.sheetBody}>{list}</div>
        </dialog>
      )}
    </div>
  )
}
