'use client'
import css from '@/stall/pick.module.css'
import { paint, PickGame, type Picker } from '@/stall/PickGame'
import type { State } from '@/stall/pick'
import type { GameProps } from '@/stall/types'
import { Face, NAMES, RACERS, small } from './look'
import { RacerStage } from './RacerStage'
import { rules, toResult, winnerOf } from './rules'

const WORDS = {
  head: 'Tay đua',
  ask: ['Con nào sẽ về đích trước?'] as [string],
  left: (s: State<number>) => (s.turn ? `Đã tung ${s.turn} lần` : 'Về đích sau 5 bước'),
  mine: 'Em chọn',
  name: (i: number) => `${NAMES[i]} ${i + 1}`,
  shout: (i: number) => `${NAMES[i]}!`,
  ready: (s: State<number>) => (s.turn ? 'Em tung tiếp nhé!' : 'Em chạm vào xí ngầu để tung nhé!'),
  rolling: 'Xí ngầu đang lăn…',
  mark: 'Xí ngầu ra số mấy? Em chạm số đó trong bảng nhé!',
  unit: 'chấm',
  ran: (row: number) => `${NAMES[row]} tiến 1 bước!`,
  party: (s: State<number>) => (s.won ? 'Em đoán đúng rồi!' : `${NAMES[winnerOf(s)]} vô địch!`),
  fill: (s: State<number>) => (s.won ? 'Em được 3 huy chương! Giờ đếm vạch rồi điền số lần nhé.' : `Lần này ${small(winnerOf(s))} nhanh hơn ${small(s.guess)} mất rồi. Em đếm vạch rồi điền số lần nhé.`),
  bad: (row: number) => `Em đếm lại vạch của số ${row + 1} nhé!`,
  end: (s: State<number>): [string, string] => [`${s.tally.join(' + ')} =\u00a0${s.turn}. Bảng đúng hết rồi!`, `${NAMES[winnerOf(s)]} thắng sau ${s.turn} lần tung`],
}
/** Sáu gương mặt để xoay sân khấu, và nút chọn con đang ở phía trước. */
function Faces({ view, front, pick }: Picker) {
  const turn = (by: number) => view?.hint((front + by + 6) % 6)
  return (
    <div className={css.faces} data-mat data-tut="buoc-ke" tabIndex={-1} role="group" aria-label={WORDS.ask[0]}>
      <div>
        <button className={css.turn} aria-label="Con trước" disabled={!view} onClick={() => turn(-1)}>‹</button>
        {RACERS.map((r, i) => <button key={r.name} style={paint(r)} aria-label={r.label} aria-pressed={i === front} disabled={!view} onClick={() => view?.hint(i)}><Face i={i} /><b>{i + 1}</b></button>)}
        <button className={css.turn} aria-label="Con sau" disabled={!view} onClick={() => turn(1)}>›</button>
      </div>
      <button className={css.take} style={paint(RACERS[front])} disabled={!view} onClick={() => pick(front)}>Chọn {small(front)}</button>
    </div>
  )
}
export const Game = (game: GameProps) => <PickGame game={game} rules={rules} rows={RACERS} words={WORDS} picker={p => <Faces {...p} />} wipe="leaves" track party={s => (s.won ? 4700 : 3400)} toResult={toResult} stage={onView => <RacerStage look="play" onView={onView} />} />
