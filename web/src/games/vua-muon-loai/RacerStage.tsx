'use client'
import { FlatPick } from '@/stall/FlatPick'
import { SceneSlot, type Kind, type StageProps } from '@/stall/SceneSlot'
import type { PickView } from '@/stall/view'
import { RACERS } from './look'
import { GOAL } from './rules'

const FlatRacers = (props: StageProps<PickView>) => <FlatPick {...props} rows={RACERS} top={GOAL} />
const ANIMALS: Kind<PickView> = { make: (box, onLost) => import('./scene').then(m => m.createAnimalScene(box, onLost)), Flat: FlatRacers, waiting: 'Sáu tay đua đang ra sân khấu…' }

export const RacerStage = (props: StageProps<PickView>) => <SceneSlot kind={ANIMALS} {...props} />
