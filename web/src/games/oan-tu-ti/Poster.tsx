'use client'
import { useCallback } from 'react'
import { PosterFrame } from '@/stall/PosterFrame'
import type { GuessView } from '@/stall/view'
import type { Hand } from './rules'
import { TeuStage } from './TeuStage'

export function Poster({ actions }: { actions: React.ReactNode }) {
  const demo = useCallback((v: GuessView<Hand> | null) => v?.demo(), [])
  return <PosterFrame no={7} rule="Ra búa, kéo hay bao đấu với chú Tễu 10 lượt. Thắng 2, 4 và 8 lần là có huy chương!" scene={<TeuStage look="poster" onView={demo} />} actions={actions} />
}
