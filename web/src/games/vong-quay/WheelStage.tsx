'use client'
import { SceneSlot, type Kind, type StageProps } from '@/stall/SceneSlot'
import { FlatWheel } from './FlatWheel'
import type { WheelView } from './view'

const WHEEL: Kind<WheelView> = { make: (box, onLost) => import('./scene').then(m => m.createWheelScene(box, onLost)), Flat: FlatWheel, waiting: 'Đang dựng vòng quay…' }

export const WheelStage = (props: StageProps<WheelView>) => <SceneSlot kind={WHEEL} {...props} />
