'use client'
import { useEffect, useRef } from 'react'
import type { FairMap, MapState } from '@/three/fairTypes'
import './fair.css'

type Props = {
  state: MapState
  onPick(game: number): void
  /** Bản đồ dựng xong, hoặc null khi máy không chạy được 3D. */
  onReady?(map: FairMap | null): void
  className?: string
  /** Chỉ dùng khi chụp ảnh bản đồ nhỏ. */
  hideHero?: boolean
}

/** Khung chứa bản đồ hội chợ 3D. */
export function FairMapView({ state, onPick, onReady, className = '', hideHero }: Props) {
  const host = useRef<HTMLDivElement>(null), map = useRef<FairMap | null>(null), latest = useRef({ state, onPick, onReady, hideHero })
  useEffect(() => { latest.current = { state, onPick, onReady, hideHero } })
  useEffect(() => {
    let gone = false
    import('@/three/fairMap')
      .then(m => (gone || !host.current ? null : m.createFairMap(host.current, { state: latest.current.state, onPick: n => latest.current.onPick(n), hideHero: latest.current.hideHero })))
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
  }, [])
  useEffect(() => map.current?.setState(state), [state])
  return <div ref={host} className={`fair ${className}`} data-fair />
}
