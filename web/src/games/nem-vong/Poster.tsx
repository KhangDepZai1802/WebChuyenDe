'use client'
import { useCallback } from 'react'
import { PosterFrame } from '@/stall/PosterFrame'
import type { TossView } from './look'
import { TossStage } from './TossStage'

export function Poster({ actions }: { actions: React.ReactNode }) {
  const demo = useCallback((v: TossView | null) => v?.demo(), [])
  return <PosterFrame no={11} rule="Ném 10 chiếc vòng. Trúng vịt, chai và cúp, mỗi loại có một huy chương!" scene={<TossStage look="poster" onView={demo} />} actions={actions} />
}
