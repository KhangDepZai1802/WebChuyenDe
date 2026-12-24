'use client'
import { useEffect, useState } from 'react'
import { PosterFrame } from '@/stall/PosterFrame'
import { isCalm } from '@/three/quality'
import type { WheelView } from './view'
import { WheelStage } from './WheelStage'

/** Vòng quay thật, lần nào cũng trúng để khoe huy chương, khoảng 10 giây lặp lại một lần. */
export function Poster({ actions }: { actions: React.ReactNode }) {
  const [view, setView] = useState<WheelView | null>(null)
  useEffect(() => {
    if (!view) return
    let again: ReturnType<typeof setTimeout> | undefined
    const show = () => {
      view.wave(3)
      view.spinTo(1, () => {
        view.win()
        if (!isCalm()) again = setTimeout(show, 5200)
      })
    }
    show()
    return () => clearTimeout(again)
  }, [view])
  return <PosterFrame no={1} rule="Quay 10 lượt. Kim chỉ vào cỏ bốn lá là em có huy chương!" scene={<WheelStage look="poster" onView={setView} />} actions={actions} />
}
