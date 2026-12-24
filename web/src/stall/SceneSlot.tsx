'use client'
import { useEffect, useRef, useState, type ComponentType } from 'react'
import css from './turns.module.css'
import type { Look } from './view'

const KEEP_MS = 1000, TOO_SLOW = 20_000
export type StageProps<V> = { look: Look; /** Dựng xong thì gọi với cảnh, gỡ ra thì gọi với null. */ onView(v: V | null): void }
export type Live = { /** Đổi góc máy và dọn hiệu ứng, việc đang chờ của màn trước bị bỏ. */ show(look: Look): void; dispose(): void }
export type Kind<V> = {
  /** `onLost`: card đồ họa thu lại cảnh, thường gặp ở điện thoại yếu. */
  make(box: HTMLElement, onLost: () => void): Promise<V & Live>
  /** Bản phẳng cho máy không chạy được 3D, để em vẫn chơi xong gian này. */
  Flat: ComponentType<StageProps<V>>
  waiting: string
}
type Kept = { box: HTMLDivElement; scene: Promise<Live>; lost: () => void; drop?: ReturnType<typeof setTimeout> }
const kept = new Map<unknown, Kept>()

/** Poster, lượt thử và chơi thật nối tiếp nhau dùng chung một cảnh, khỏi dựng lại ba lần. */
function take<V>(kind: Kind<V>, onLost: () => void): Kept {
  let k = kept.get(kind)
  if (k) clearTimeout(k.drop)
  else {
    const box = document.createElement('div')
    box.className = css.box
    const mine: Kept = { box, lost: onLost, scene: kind.make(box, () => { mine.lost(); toss(kind, mine) }) }
    mine.scene.catch(() => toss(kind, mine))
    kept.set(kind, k = mine)
  }
  k.lost = onLost
  return k
}
function toss(kind: unknown, k: Kept) {
  clearTimeout(k.drop)
  if (kept.get(kind) === k) kept.delete(kind)
  k.scene.then(s => s.dispose(), () => {})
}

/** Chỗ đặt cảnh của một trò. */
export function SceneSlot<V>({ kind, look, onView }: StageProps<V> & { kind: Kind<V> }) {
  const host = useRef<HTMLDivElement>(null), [state, setState] = useState<'loading' | 'live' | 'flat'>('loading'), flat = state === 'flat'
  useEffect(() => {
    if (flat) return
    let gone = false, scene: Live | undefined
    const giveUp = (why: unknown) => {
      if (gone) return
      console.warn('Không dựng được cảnh 3D, dùng bản phẳng.', why)
      onView(null)
      setState('flat')
    }
    const k = take(kind, () => giveUp('mất cảnh 3D'))
    host.current!.append(k.box)
    const slow = setTimeout(() => { if (!scene) giveUp('tải quá lâu') }, TOO_SLOW)
    k.scene.then(s => {
      if (gone) return
      scene = s
      s.show(look)
      setState('live')
      onView(s as V & Live)
    }, giveUp)
    return () => {
      gone = true
      clearTimeout(slow)
      scene?.show(look) // bỏ việc đang chờ của màn này
      onView(null)
      k.box.remove()
      k.drop = setTimeout(() => toss(kind, k), KEEP_MS)
    }
  }, [flat, kind, look, onView])
  if (flat) return <kind.Flat look={look} onView={onView} />
  return <div ref={host} className={css.host}>{state === 'loading' && <p className={css.wait}>{kind.waiting}</p>}</div>
}
