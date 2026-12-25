'use client'
import { FlatPick } from '@/stall/FlatPick'
import { SceneSlot, type Kind, type StageProps } from '@/stall/SceneSlot'
import { TURNS } from '@/stall/turns'
import type { PickView } from '@/stall/view'
import { TUBES } from './look'

const FlatTubes = (props: StageProps<PickView>) => <FlatPick {...props} rows={TUBES} top={TURNS} />
const DICE: Kind<PickView> = { make: (box, onLost) => import('./scene').then(m => m.createDiceScene(box, onLost)), Flat: FlatTubes, waiting: 'Đang pha nước màu…' }

export const TubeStage = (props: StageProps<PickView>) => <SceneSlot kind={DICE} {...props} />
