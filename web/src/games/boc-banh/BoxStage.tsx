'use client'
import { SceneSlot, type Kind, type StageProps } from '@/stall/SceneSlot'
import { FlatBox } from './FlatBox'
import type { BoxView } from './view'

const BOX: Kind<BoxView> = { make: (box, onLost) => import('./scene').then(m => m.createBoxScene(box, onLost)), Flat: FlatBox, waiting: 'Đang dựng máy bốc banh…' }

export const BoxStage = (props: StageProps<BoxView>) => <SceneSlot kind={BOX} {...props} />
