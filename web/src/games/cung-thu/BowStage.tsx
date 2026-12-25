'use client'
import { SceneSlot, type Kind, type StageProps } from '@/stall/SceneSlot'
import { FlatBow } from './FlatBow'
import type { BowView } from './look'

const FIELD: Kind<BowView> = { make: (box, onLost) => import('./scene').then(m => m.createBowScene(box, onLost)), Flat: FlatBow, waiting: 'Đang dựng bia bắn cung…' }

export const BowStage = (props: StageProps<BowView>) => <SceneSlot kind={FIELD} {...props} />
