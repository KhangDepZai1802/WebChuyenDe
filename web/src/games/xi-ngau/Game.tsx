'use client'
import css from '@/stall/pick.module.css'
import { PickGame, type Picker } from '@/stall/PickGame'
import type { State } from '@/stall/pick'
import { TURNS } from '@/stall/turns'
import type { GameProps } from '@/stall/types'
import { TUBES } from './look'
import { rules, toResult } from './rules'
import { TubeStage } from './TubeStage'

const WORDS = {
  head: 'Số',
  ask: ['Em chọn số bí ẩn nào?', 'Tung ra số đó là được 1 huy chương'] as [string, string],
  left: (s: State<number>) => (s.phase === 'fill' || s.phase === 'done' ? 'Xong 10 lần tung' : `Còn ${TURNS - s.turn} lần tung`),
  mine: 'Số bí ẩn của em',
  name: (i: number) => String(i + 1),
  shout: (i: number) => `Số ${i + 1}!`,
  ready: () => 'Em chạm vào xí ngầu để phóng nhé!',
  rolling: 'Xí ngầu đang giấu số…',
  mark: 'Ra mấy chấm? Em chạm số đó để nhỏ 1 giọt vào ống.',
  unit: 'chấm',
  ran: (row: number) => `Ống số ${row + 1} dâng 1 nấc!`,
  party: (s: State<number>) => (s.tally[s.guess] > 3 ? 'Lại trúng nữa!' : 'Trúng số bí ẩn!'),
  fill: (s: State<number>) => (s.medals ? `Em được ${s.medals} huy chương! Giờ đếm vạch rồi điền số lần nhé.` : 'Lần này số bí ẩn trốn kỹ quá! Em đếm vạch rồi điền số lần nhé.'),
  bad: (row: number) => `Em đếm lại vạch của số ${row + 1} nhé!`,
  end(s: State<number>): [string, string] {
    const top = Math.max(...s.tally), best = s.tally.flatMap((n, i) => (n === top ? [i + 1] : []))
    return [best.length > 1 ? `Ống ${best.slice(0, -1).join(', ')} và ${best.at(-1)} cao bằng nhau: cùng ra ${top} lần!` : `Ống ${best[0]} cao nhất: ra ${top} lần!`, `Số ${s.guess + 1} của em ra ${s.tally[s.guess]} lần trong ${TURNS} lần tung`]
  },
}
/** Sáu nút trong suốt nằm đúng trên sáu ống, để bấm, rê chuột và dùng bàn phím. */
function Spots({ view, spots, pick }: Picker) {
  if (!spots) return null
  const x = Math.min(...spots.map(b => b.x)), y = Math.min(...spots.map(b => b.y)), right = Math.max(...spots.map(b => b.x + b.w)), low = Math.max(...spots.map(b => b.y + b.h))
  return (
    <div className={css.spots} style={{ left: x, top: y, width: right - x, height: low - y }} data-tut="buoc-ke" tabIndex={-1} role="group" aria-label={WORDS.ask[0]}>
      {spots.map((b, i) => <button key={i} aria-label={`Số ${i + 1}`} style={{ left: b.x - x, top: b.y - y, width: b.w, height: b.h }} onClick={() => pick(i)} onPointerEnter={() => view?.hint(i)} onPointerLeave={() => view?.hint(null)} onFocus={() => view?.hint(i)} onBlur={() => view?.hint(null)} />)}
    </div>
  )
}
export const Game = (game: GameProps) => <PickGame game={game} rules={rules} rows={TUBES} words={WORDS} picker={p => <Spots {...p} />} wipe="water" party={() => 2300} toResult={toResult} stage={onView => <TubeStage look="play" onView={onView} />} />
