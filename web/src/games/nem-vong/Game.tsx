'use client'
import { Pull } from '@/stall/Pull'
import { SportGame, type Told } from '@/stall/SportGame'
import type { SportState } from '@/stall/sport'
import css from '@/stall/sport.module.css'
import type { GameProps } from '@/stall/types'
import { ROWS, type TossView } from './look'
import { DRAW, NAMES, pull, rules, throwRing, toResult, type Toss } from './rules'
import { TossStage } from './TossStage'

const HALF = Array.from({ length: 11 }, (_, n) => n)
const GAUGE = { labels: HALF.filter(n => n % 2 === 0).map((n): [string, number] => [`${n}`, n / 10]), minor: HALF.filter(n => n % 2).map(n => n / 10) }
const tell = ({ row, why }: Toss, s: SportState<Toss, null>): Told => (row < 3 ? { shout: `Trúng ${NAMES[row]}!`, secs: s.fresh >= 0 ? 2.6 : 1.4 } : { tell: why, secs: 1.6 })
function right({ tally: t }: SportState<Toss, null>) {
  const top = Math.max(...t)
  return t.filter(n => n === top).length === 1 ? `Đúng rồi! ${ROWS[t.indexOf(top)].name} nhiều nhất: ${top} lần.` : `Đúng rồi! Em trượt ${t[3]} lần.`
}

export const Game = (game: GameProps) => (
  <SportGame<Toss, null, TossView> game={game} rules={rules} rows={ROWS} toResult={toResult} next={() => null} low
    words={{
      head: 'Kết quả', turn: 'Lần ném', all: 'lần ném', goals: ['Vịt', 'Chai', 'Cúp'],
      count: s => <>Ném trúng <b>{s.turn - s.tally[3]}</b></>,
      ready: s => (s.turn === 0 ? 'Kéo cho vòng đỏ nằm ngay dưới món em thích rồi thả tay!' : s.turn === 1 ? 'Cúp ở xa nhất, em kéo dài thêm một chút nhé!' : null),
      end: s => (s.medals.every(Boolean) ? 'Đủ cả ba loại, được 3 huy chương!' : `Em ném trúng ${s.turn - s.tally[3]} lần. Mình đọc bảng nhé!`),
      right,
      sum: s => `${s.tally.join(' + ')} = 10 lần ném`,
    }}
    tell={tell}
    stage={onView => <TossStage look="play" onView={onView} />}
    over={turn => <>
      <div className={css.tags}><p className={css.tag} data-right aria-hidden="true">Lực</p></div>
      <Pull turn={turn} pull={pull} reach={DRAW} gauge={GAUGE} fire={(a, view) => throwRing(a, view.clock(), turn.s.hist)} label="Giữ rồi kéo xuống, thả tay để ném vòng. Dùng bàn phím: mũi tên để ngắm, phím cách để ném." />
    </>}
    action={({ ready }) => ready && <p className={css.hint} data-dan>Giữ trong cảnh, kéo xuống rồi thả tay.<br />Kéo dài thì vòng bay xa.</p>} />
)
