'use client'
import { FlatGuess } from '@/stall/FlatGuess'
import { Icon } from '@/stall/GuessGame'
import type { StageProps } from '@/stall/SceneSlot'
import type { GuessView } from '@/stall/view'
import { SIDES } from './look'
import type { Side } from './rules'

const BLANK = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#ffc436"/><circle cx="20" cy="20" r="15.5" fill="#f3ad1c"/><rect x="16" y="16" width="8" height="8" rx="1.5" fill="#fff6de"/></svg>'

export const FlatCoin = (props: StageProps<GuessView<Side>>) => <FlatGuess {...props} sides={SIDES} face={got => <Icon svg={got === null ? BLANK : SIDES[got].icon} />} />
