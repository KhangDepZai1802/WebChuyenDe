'use client'
import { FlatGuess } from '@/stall/FlatGuess'
import { Icon } from '@/stall/GuessGame'
import type { StageProps } from '@/stall/SceneSlot'
import type { GuessView } from '@/stall/view'
import { petalArt, SIDES } from './look'
import { PETALS, type Faces } from './rules'

const BLANK = petalArt('#d8dff0', '#8b98c0')

export const FlatLotus = (props: StageProps<GuessView<Faces>>) => <FlatGuess {...props} sides={SIDES} face={got => Array.from({ length: PETALS }, (_, i) => <Icon key={i} svg={got === null ? BLANK : SIDES[got[i] ? 0 : 1].icon} />)} />
