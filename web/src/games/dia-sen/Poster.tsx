'use client'
import { useCallback } from 'react'
import { PosterFrame } from '@/stall/PosterFrame'
import type { GuessView } from '@/stall/view'
import { LotusStage } from './LotusStage'
import type { Faces } from './rules'

export function Poster({ actions }: { actions: React.ReactNode }) {
  const demo = useCallback((v: GuessView<Faces> | null) => v?.demo(), [])
  return <PosterFrame no={8} rule="Chú ếch lắc năm cánh sen. Đoán cánh đỏ hay cánh trắng nhiều hơn, đúng 2, 4 và 8 lần là có huy chương!" scene={<LotusStage look="poster" onView={demo} />} actions={actions} />
}
