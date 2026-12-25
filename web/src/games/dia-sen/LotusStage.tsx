'use client'
import { SceneSlot, type Kind, type StageProps } from '@/stall/SceneSlot'
import type { GuessView } from '@/stall/view'
import { FlatLotus } from './FlatLotus'
import type { Faces } from './rules'

const LOTUS: Kind<GuessView<Faces>> = { make: (box, onLost) => import('./scene').then(m => m.createLotusScene(box, onLost)), Flat: FlatLotus, waiting: 'Đang ra đầm sen…' }

export const LotusStage = (props: StageProps<GuessView<Faces>>) => <SceneSlot kind={LOTUS} {...props} />
