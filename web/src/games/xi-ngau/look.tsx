import { Pips } from '@/stall/Pips'
import type { TallyRow } from '@/stall/TallyBoard'

/** Sáu màu của trò 4 và trò 5, theo số trên xí ngầu. */
export const HUES = [['#f0384a', '#b51d33'], ['#ff8a2b', '#c65a08'], ['#ffc21f', '#c98a00'], ['#2fb563', '#1c8246'], ['#2f86ee', '#1c55a8'], ['#9355e6', '#6a2fc0']] as const
export const TUBES: TallyRow[] = HUES.map(([color, deep], i) => ({ name: String(i + 1), label: `Số ${i + 1}`, color, deep, ink: i === 2 ? '#4a2f00' : undefined, badge: <Pips n={i + 1} /> }))
