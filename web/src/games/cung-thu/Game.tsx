'use client'
import { Icon } from '@/stall/GuessGame'
import { Pull } from '@/stall/Pull'
import { SportGame, type Told } from '@/stall/SportGame'
import type { SportState } from '@/stall/sport'
import css from '@/stall/sport.module.css'
import type { GameProps } from '@/stall/types'
import { BowStage } from './BowStage'
import { BULL, ROWS, type BowView } from './look'
import { DIST, DRAW, GOALS, needed, POINTS, pull, rules, shoot, toResult, totalOf, wind, type Shot } from './rules'

const side = (n: number) => (n > 0 ? 'phải' : 'trái')
const GAUGE = { labels: [5, 10, 15, 20, 25].map((m): [string, number] => [`${m}`, (m - 5) / 20]), mark: { at: needed(0).p, icon: <Icon svg={BULL} /> } }

/** Thẻ gió: mỗi mũi tên là một vòng. */
function Wind({ n }: { n: number }) {
  return (
    <p className={css.tag} data-right data-tut="gio" aria-label={n ? `Gió đẩy tên sang ${side(n)} ${Math.abs(n)} vòng` : 'Lặng gió'}>
      {n ? <>Gió {Array.from({ length: Math.abs(n) }, (_, i) => <svg key={i} viewBox="0 0 26 24" aria-hidden="true"><path d={n > 0 ? 'M2 8h11V2l11 10-11 10v-6H2z' : 'M24 8H13V2L2 12l11 10v-6h11z'} fill="#8fe0ff" /></svg>)}<b>{Math.abs(n)} vòng</b></> : 'Lặng gió'}
    </p>
  )
}
function tell({ row, dx, dy }: Shot, s: SportState<Shot, number>): Told {
  const goal = GOALS[s.fresh]
  if (row === 0) return { shout: goal ? `Hồng tâm! Đủ ${goal} điểm` : 'Hồng tâm! 10 điểm', secs: goal ? 2.7 : 1.8 }
  if (goal) return { shout: `Đủ ${goal} điểm!`, secs: 2.7 }
  const off = Math.abs(dx) > Math.abs(dy) ? `lệch ${side(dx)}` : dy > 0 ? 'hơi mạnh tay' : 'hơi nhẹ tay'
  if (row < 5) return { tell: <><b>{POINTS[row]}</b> điểm{row > 1 && `, ${off}`}</>, secs: 1.55 }
  return { tell: Math.abs(dx) > 5 ? `Tên bay lệch ${side(dx)} rồi!` : dy > 0 ? 'Mạnh tay quá, tên bay qua bia!' : 'Nhẹ tay quá, tên chưa tới bia!', secs: 1.55 }
}
function sum(t: readonly number[]) {
  const parts = t.flatMap((n, i) => (n && i < 5 ? [`${POINTS[i]}×${n}`] : []))
  return `${parts.join(' + ') || '0'} = ${totalOf(t)} điểm`
}

/** Lượt thử: mũi đầu lặng gió, mũi sau có gió nhẹ để em xem thẻ gió. */
export const Game = (game: GameProps) => (
  <SportGame<Shot, number, BowView> game={game} rules={rules} rows={ROWS} toResult={toResult} low
    next={turn => (game.script ? Number(game.script[turn] ?? 0) : wind(turn))}
    words={{
      head: 'Điểm', turn: 'Mũi tên', all: 'mũi tên', goals: GOALS.map(n => `${n} điểm`),
      count: s => <>Tổng điểm <b>{totalOf(s.tally)}</b></>,
      ready: ({ turn, cond }) => (turn === 0 ? `Bia cách ${DIST} mét: kéo tới khi kim đỏ chỉ đúng số ${DIST}!` : turn === 1 ? `Gió đẩy tên sang ${side(cond)} 1 vòng, em ngắm lệch sang ${side(-cond)} nhé!` : null),
      end: s => `Em được ${totalOf(s.tally)} điểm. Mình đọc bảng nhé!`,
      right: s => `Đúng rồi! Tổng điểm của em là ${totalOf(s.tally)}.`,
      sum: s => sum(s.tally),
    }}
    tell={tell}
    stage={onView => <BowStage look="play" onView={onView} />}
    over={turn => <>
      <div className={css.tags}><p className={css.tag}>Bia cách <b>{DIST} m</b></p><Wind n={turn.s.cond} /></div>
      <Pull turn={turn} pull={pull} reach={DRAW} gauge={GAUGE} fire={a => shoot(a, turn.s.cond)} label="Giữ rồi kéo xuống, thả tay để bắn. Dùng bàn phím: mũi tên để ngắm, phím cách để bắn." />
    </>}
    action={({ ready }) => ready && <p className={css.hint} data-dan>Giữ trong cảnh, kéo xuống rồi thả tay.<br />Kéo dài thì tên bay xa.</p>} />
)
