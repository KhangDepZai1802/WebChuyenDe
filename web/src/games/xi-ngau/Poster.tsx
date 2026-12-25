'use client'
import { useCallback } from 'react'
import { PosterFrame } from '@/stall/PosterFrame'
import type { PickView } from '@/stall/view'
import { TubeStage } from './TubeStage'

export function Poster({ actions }: { actions: React.ReactNode }) {
  const demo = useCallback((v: PickView | null) => v?.demo(), [])
  return <PosterFrame no={4} rule="Chọn một số bí ẩn rồi phóng xí ngầu 10 lần. Mỗi lần ra đúng số đó là được 1 huy chương!" scene={<TubeStage look="poster" onView={demo} />} actions={actions} />
}
