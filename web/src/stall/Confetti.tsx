'use client'
import { useEffect, useRef } from 'react'

const COLORS = ['#f0414f', '#ffcb2e', '#36b96b', '#3c9cf0', '#ff8db4', '#9a66e0']
const LASTS = 4

/** Pháo giấy bắn từ hai góc dưới, tự dừng sau 4 giây. */
export function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!, ctx = canvas.getContext('2d')
    if (!ctx || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio, 2)
    canvas.width = w * dpr
    canvas.height = h * dpr
    ctx.scale(dpr, dpr)
    const power = Math.min(1.25, Math.max(0.75, h / 760))
    const bits = Array.from({ length: 150 }, (_, i) => {
      const left = i % 2 === 0, a = (left ? -1 : -Math.PI + 1) + (Math.random() - 0.5) * 0.8, v = (560 + Math.random() * 620) * power
      return { x: left ? -8 : w + 8, y: h * 0.82, vx: Math.cos(a) * v * Math.min(1, w / 900 + 0.25), vy: Math.sin(a) * v, r: Math.random() * 6, spin: (Math.random() - 0.5) * 14, wait: Math.random() * 0.5, size: 7 + Math.random() * 7, color: COLORS[i % 6], round: i % 5 === 0 }
    })
    let raf = 0, before = performance.now(), t = 0
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - before) / 1000)
      before = now
      t += dt
      ctx.clearRect(0, 0, w, h)
      ctx.globalAlpha = Math.min(1, (LASTS - t) * 2)
      for (const b of bits) {
        if (t < b.wait) continue
        b.vy += 720 * dt
        b.vx *= 1 - 0.9 * dt
        if (b.vy > 170) b.vy = 170 // giấy nhẹ nên rơi chậm
        b.x += (b.vx + Math.sin(t * 4 + b.r) * 30) * dt
        b.y += b.vy * dt
        ctx.save()
        ctx.translate(b.x, b.y)
        ctx.rotate(b.r + t * b.spin)
        ctx.scale(1, Math.cos(t * b.spin + b.r))
        ctx.fillStyle = b.color
        if (b.round) { ctx.beginPath(); ctx.arc(0, 0, b.size / 2, 0, 7); ctx.fill() } else ctx.fillRect(-b.size / 2, -b.size / 3, b.size, b.size / 1.5)
        ctx.restore()
      }
      if (t < LASTS) raf = requestAnimationFrame(draw)
      else ctx.clearRect(0, 0, w, h)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [])
  return <canvas ref={ref} aria-hidden="true" style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 5 }} />
}
