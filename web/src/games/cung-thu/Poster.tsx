'use client'
import { useCallback } from 'react'
import { PosterFrame } from '@/stall/PosterFrame'
import { BowStage } from './BowStage'
import type { BowView } from './look'

export function Poster({ actions }: { actions: React.ReactNode }) {
  const demo = useCallback((v: BowView | null) => v?.demo(), [])
  return <PosterFrame no={9} rule="Bắn 10 mũi tên, nhớ canh lực và canh gió. Đủ 20, 40 và 80 điểm là có huy chương!" scene={<BowStage look="poster" onView={demo} />} actions={actions} />
}
