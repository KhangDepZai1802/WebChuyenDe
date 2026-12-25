'use client'
import { SceneSlot, type Kind, type StageProps } from '@/stall/SceneSlot'
import { FlatToss } from './FlatToss'
import type { TossView } from './look'

const BOOTH: Kind<TossView> = { make: (box, onLost) => import('./scene').then(m => m.createTossScene(box, onLost)), Flat: FlatToss, waiting: 'Đang xếp vịt, chai và cúp…' }

export const TossStage = (props: StageProps<TossView>) => <SceneSlot kind={BOOTH} {...props} />
