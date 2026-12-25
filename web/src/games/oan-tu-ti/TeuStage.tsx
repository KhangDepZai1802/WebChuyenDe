'use client'
import { SceneSlot, type Kind, type StageProps } from '@/stall/SceneSlot'
import type { GuessView } from '@/stall/view'
import { FlatTeu } from './FlatTeu'
import type { Hand } from './rules'

const POND: Kind<GuessView<Hand>> = { make: (box, onLost) => import('./scene').then(m => m.createTeuScene(box, onLost)), Flat: FlatTeu, waiting: 'Chú Tễu đang bơi ra…' }

export const TeuStage = (props: StageProps<GuessView<Hand>>) => <SceneSlot kind={POND} {...props} />
