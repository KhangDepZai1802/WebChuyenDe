'use client'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { createWheelGate, ease, swipeDir } from './pager'

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Lật màn: mỗi cú lăn chuột, cú vuốt hay phím mũi tên là đúng một màn. `onMove` nhận vị trí liên tục, ví dụ 0,5 là giữa màn 1 và 2. */
export function usePager(root: RefObject<HTMLElement | null>, ids: readonly string[], first: number, onMove: (p: number) => void) {
  const [index, setIndex] = useState(first), [moving, setMoving] = useState(false)
  const s = useRef({ p: first, index: first, busy: false, raf: 0 }), move = useRef(onMove), last = ids.length - 1
  useEffect(() => { move.current = onMove })

  const run = useCallback((to: number, quick = false) => {
    const c = s.current, from = c.p, far = Math.abs(to - from)
    cancelAnimationFrame(c.raf)
    c.index = to
    setIndex(to)
    history.replaceState(history.state, '', location.pathname + (to ? `#${ids[to]}` : ''))
    const end = () => { c.p = to; c.busy = false; setMoving(false); move.current(to) }
    if (quick || calm() || !far) return end()
    c.busy = true
    setMoving(true)
    const ms = 450 + 950 * Math.min(1.6, far)
    let t0 = 0
    const step = (now: number) => {
      t0 ||= now
      const t = Math.min(1, (now - t0) / ms)
      if (t >= 1) return end()
      c.p = from + (to - from) * ease(t)
      move.current(c.p)
      c.raf = requestAnimationFrame(step)
    }
    c.raf = requestAnimationFrame(step)
  }, [ids])
  const go = useCallback((to: number) => { if (to >= 0 && to <= last && to !== s.current.index) run(to) }, [run, last])

  // vào thẳng màn ghi trên địa chỉ, ví dụ khi từ một gian quay về bản đồ
  useLayoutEffect(() => {
    const at = first || ids.indexOf(location.hash.slice(1))
    // eslint-disable-next-line react-hooks/set-state-in-effect -- máy chủ không thấy phần # nên chỉ biết được ở đây, và phải trước lần vẽ đầu
    if (at > 0) run(at, true)
    else move.current(0)
    const c = s.current
    return () => cancelAnimationFrame(c.raf)
  }, [first, ids, run])

  useEffect(() => {
    const el = root.current!, gate = createWheelGate(), c = s.current
    const asking = (e?: Event) => !!document.querySelector('dialog[open]') || !!(e?.target as Element | null)?.closest?.('[data-yen]') // đang ở trong hộp chat thì không lật màn
    /** Đang ở trong một khung cuộn riêng và khung đó còn cuộn được thì để yên. */
    const inner = (t: EventTarget | null, dir: number) => {
      const box = (t as Element | null)?.closest?.<HTMLElement>('[data-cuon]')
      return !!box && (dir > 0 ? box.scrollTop + box.clientHeight < box.scrollHeight - 2 : box.scrollTop > 2)
    }
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey || asking(e) || inner(e.target, e.deltaY)) return
      e.preventDefault()
      const d = gate.feed(e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1), e.timeStamp, c.busy)
      if (d) go(c.index + d)
    }
    let start: { x: number; y: number; t: number; free: boolean } | null = null
    const down = (e: TouchEvent) => {
      const t = e.touches[0]
      start = e.touches.length > 1 || c.busy || asking(e) ? null : { x: t.clientX, y: t.clientY, t: e.timeStamp, free: false }
    }
    const drag = (e: TouchEvent) => {
      if (!start) return
      if (e.touches.length > 1) { start = null; return run(c.index) }
      const dy = e.touches[0].clientY - start.y, dx = e.touches[0].clientX - start.x
      if (!start.free) {
        if (Math.hypot(dx, dy) < 8) return
        if (Math.abs(dx) > Math.abs(dy) || inner(e.target, -dy)) { start = null; return }
        start.free = true
      }
      // cảnh nhúc nhích theo ngón tay để em biết là vuốt được
      const pull = -dy / innerHeight
      c.p = Math.min(last, Math.max(0, c.index + Math.max(-.22, Math.min(.22, pull * .45))))
      if (!calm()) move.current(c.p)
    }
    const up = (e: TouchEvent) => {
      if (!start?.free) { start = null; return }
      const d = swipeDir(e.changedTouches[0].clientY - start.y, innerHeight, Math.max(1, e.timeStamp - start.t)), to = c.index + d
      start = null
      run(to >= 0 && to <= last ? to : c.index)
    }
    const cancel = () => { if (start?.free) run(c.index); start = null }
    const key = (e: KeyboardEvent) => {
      const t = e.target as Element
      if (asking() || e.altKey || e.ctrlKey || e.metaKey || t.closest('input, textarea, select')) return
      const to = e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey && !t.closest('button, a')) ? c.index + 1
        : e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && !t.closest('button, a')) ? c.index - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? last : null
      if (to === null) return
      e.preventDefault()
      if (!c.busy) go(to)
    }
    el.addEventListener('wheel', wheel, { passive: false })
    el.addEventListener('touchstart', down, { passive: true })
    el.addEventListener('touchmove', drag, { passive: true })
    el.addEventListener('touchend', up, { passive: true })
    el.addEventListener('touchcancel', cancel, { passive: true })
    const jump = () => { const to = ids.indexOf(location.hash.slice(1)); go(Math.max(0, to)) }
    addEventListener('keydown', key)
    addEventListener('hashchange', jump)
    return () => {
      el.removeEventListener('wheel', wheel)
      el.removeEventListener('touchstart', down)
      el.removeEventListener('touchmove', drag)
      el.removeEventListener('touchend', up)
      el.removeEventListener('touchcancel', cancel)
      removeEventListener('keydown', key)
      removeEventListener('hashchange', jump)
    }
  }, [root, ids, go, run, last])

  return { index, moving, go }
}
