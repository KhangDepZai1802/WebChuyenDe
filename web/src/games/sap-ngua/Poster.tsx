'use client'
import { useCallback } from 'react'
import { PosterFrame } from '@/stall/PosterFrame'
import type { GuessView } from '@/stall/view'
import { CoinStage } from './CoinStage'
import type { Side } from './rules'

export function Poster({ actions }: { actions: React.ReactNode }) {
  const demo = useCallback((v: GuessView<Side> | null) => v?.demo(), [])
  return <PosterFrame no={6} rule="Gõ trống bên Sấp hay Ngửa để đoán đồng xu. Đúng 2, 4 và 8 lần là có huy chương!" scene={<CoinStage look="poster" onView={demo} />} actions={actions} />
}
