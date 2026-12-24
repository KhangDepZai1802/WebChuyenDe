'use client'
import { useEffect, useRef } from 'react'
import type { FairMap, Insets, MapState } from '@/three/fairTypes'
import './fair.css'
import { useRevive } from './useRevive'

type Props = {
  state: MapState
  onPick(game: number): void
  /** Bản đồ dựng xong, hoặc null khi máy không chạy được 3D. */
  onReady?(map: FairMap | null): void
  className?: string
  /** Chỉ dùng khi chụp ảnh bản đồ nhỏ. */
  hideHero?: boolean
  /** Phần khung bị bảng tên, tiêu đề che; bản đồ tự né vào chỗ trống. */
  insets?(): Insets
}

/** Khung chứa bản đồ hội chợ 3D. */
export function FairMapView({ state, onPick, onReady, className = '', hideHero, insets }: Props) {
  const host = useRef<HTMLDivElement>(null), map = useRef<FairMap | null>(null), latest = useRef({ state, onPick, onReady, hideHero, insets }), { round, lost } = useRevive()
  useEffect(() => { latest.current = { state, onPick, onReady, hideHero, insets } })
  useEffect(() => {
    let gone = false
    import('@/three/fairMap')
      .then(m => (gone || !host.current ? null : m.createFairMap(host.current, { state: latest.current.state, onPick: n => latest.current.onPick(n), hideHero: latest.current.hideHero, insets: latest.current.insets, onLost: () => { if (!lost()) latest.current.onReady?.(null) } })))
      .then(m => {
        if (!m) return
        if (gone) return m.dispose()
        map.current = m
        m.setState(latest.current.state)
        latest.current.onReady?.(m)
      })
      .catch(e => {
        console.warn('Không dựng được bản đồ 3D.', e)
        if (!gone) latest.current.onReady?.(null)
      })
    return () => {
      gone = true
      map.current?.dispose()
      map.current = null
    }
  }, [round, lost])
  useEffect(() => map.current?.setState(state), [state])
  return <div ref={host} className={`fair ${className}`} data-fair />
}
