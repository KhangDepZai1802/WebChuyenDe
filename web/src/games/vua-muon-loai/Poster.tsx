'use client'
import { useCallback } from 'react'
import { PosterFrame } from '@/stall/PosterFrame'
import type { PickView } from '@/stall/view'
import { RacerStage } from './RacerStage'

export function Poster({ actions }: { actions: React.ReactNode }) {
  const demo = useCallback((v: PickView | null) => v?.demo(), [])
  return <PosterFrame no={5} rule="Chọn một tay đua. Xí ngầu ra số nào, con số đó tiến một bước. Con nào tới bước thứ 5 trước là vua!" scene={<RacerStage look="poster" onView={demo} />} actions={actions} />
}
