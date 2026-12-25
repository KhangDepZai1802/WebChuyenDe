'use client'
import { useCallback } from 'react'
import { PosterFrame } from '@/stall/PosterFrame'
import { GoalStage } from './GoalStage'
import type { KickView } from './look'

export function Poster({ actions }: { actions: React.ReactNode }) {
  const demo = useCallback((v: KickView | null) => v?.demo(), [])
  return <PosterFrame no={10} rule="Sút 10 quả qua thủ môn gấu trúc. Vào 3, 5 và 7 bàn là có huy chương!" scene={<GoalStage look="poster" onView={demo} />} actions={actions} />
}
