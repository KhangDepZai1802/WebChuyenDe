'use client'
import { SceneSlot, type Kind, type StageProps } from '@/stall/SceneSlot'
import { FlatGoal } from './FlatGoal'
import type { KickView } from './look'

const GOAL: Kind<KickView> = { make: (box, onLost) => import('./scene').then(m => m.createGoalScene(box, onLost)), Flat: FlatGoal, waiting: 'Gấu trúc đang đeo găng…' }

export const GoalStage = (props: StageProps<KickView>) => <SceneSlot kind={GOAL} {...props} />
