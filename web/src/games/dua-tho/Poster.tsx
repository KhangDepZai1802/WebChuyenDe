'use client'
import { useCallback } from 'react'
import { PosterFrame } from '@/stall/PosterFrame'
import { RaceStage } from './RaceStage'
import type { RaceView } from './view'

export function Poster({ actions }: { actions: React.ReactNode }) {
  const demo = useCallback((v: RaceView | null) => v?.demo(), [])
  return <PosterFrame no={3} rule="Đoán thỏ thắng rồi tung hai xí ngầu. Tổng chẵn Thỏ Chẵn chạy, tổng lẻ Thỏ Lẻ chạy!" scene={<RaceStage look="poster" onView={demo} />} actions={actions} />
}
