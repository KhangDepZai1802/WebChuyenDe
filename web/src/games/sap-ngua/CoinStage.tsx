'use client'
import { SceneSlot, type Kind, type StageProps } from '@/stall/SceneSlot'
import type { GuessView } from '@/stall/view'
import { FlatCoin } from './FlatCoin'
import type { Side } from './rules'

const COIN: Kind<GuessView<Side>> = { make: (box, onLost) => import('./scene').then(m => m.createCoinScene(box, onLost)), Flat: FlatCoin, waiting: 'Đang dọn sân đình…' }

export const CoinStage = (props: StageProps<GuessView<Side>>) => <SceneSlot kind={COIN} {...props} />
