'use client'
import { useEffect, useRef, useState } from 'react'
import { FlatWheel } from './FlatWheel'
import type { WheelScene } from './scene'
import type { Look, WheelView } from './view'
import css from './wheel.module.css'

const KEEP_MS = 1000, TOO_SLOW = 20_000
type Kept = { box: HTMLDivElement; scene: Promise<WheelScene>; lost: () => void; drop?: ReturnType<typeof setTimeout> }
let kept: Kept | null = null

/** Poster, lượt thử và chơi thật nối tiếp nhau dùng chung một cảnh, khỏi dựng lại ba lần. */
function take(onLost: () => void): Kept {
  if (kept) clearTimeout(kept.drop)
  else {
    const box = document.createElement('div')
    box.className = css.box
    const mine: Kept = { box, lost: onLost, scene: import('./scene').then(m => m.createWheelScene(box, () => { mine.lost(); toss(mine) })) }
    mine.scene.catch(() => toss(mine))
    kept = mine
  }
  kept.lost = onLost
  return kept
}
function toss(k: Kept) {
  clearTimeout(k.drop)
  if (kept === k) kept = null
  k.scene.then(s => s.dispose(), () => {})
}

/** Chỗ đặt vòng quay. Dựng xong thì gọi `onView`, gỡ ra thì gọi `onView(null)`. */
export function WheelStage({ look, onView }: { look: Look; onView(v: WheelView | null): void }) {
  const host = useRef<HTMLDivElement>(null), [state, setState] = useState<'loading' | 'live' | 'flat'>('loading'), flat = state === 'flat'
  useEffect(() => {
    if (flat) return
    let gone = false, scene: WheelScene | undefined
    const giveUp = (why: unknown) => {
      if (gone) return
      console.warn('Không dựng được vòng quay 3D, dùng vòng phẳng.', why)
      onView(null)
      setState('flat')
    }
    const k = take(() => giveUp('mất cảnh 3D'))
    host.current!.append(k.box)
    const slow = setTimeout(() => { if (!scene) giveUp('tải quá lâu') }, TOO_SLOW)
    k.scene.then(s => {
      if (gone) return
      scene = s
      s.show(look)
      setState('live')
      onView(s)
    }, giveUp)
    return () => {
      gone = true
      clearTimeout(slow)
      scene?.show(look) // bỏ việc đang chờ của màn này
      onView(null)
      k.box.remove()
      k.drop = setTimeout(() => toss(k), KEEP_MS)
    }
  }, [flat, look, onView])
  if (flat) return <FlatWheel look={look} onView={onView} />
  return <div ref={host} className={css.host}>{state === 'loading' && <p className={css.wait}>Đang dựng vòng quay…</p>}</div>
}
