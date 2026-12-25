'use client'
import { SceneSlot, type Kind, type StageProps } from '@/stall/SceneSlot'
import { FlatRace } from './FlatRace'
import type { RaceView } from './view'

const RACE: Kind<RaceView> = { make: (box, onLost) => import('./scene').then(m => m.createRaceScene(box, onLost)), Flat: FlatRace, waiting: 'Hai bạn thỏ đang khởi động…' }

export const RaceStage = (props: StageProps<RaceView>) => <SceneSlot kind={RACE} {...props} />
