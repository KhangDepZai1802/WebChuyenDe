'use client'
import { useEffect, useEffectEvent, useReducer, useState, type ReactNode } from 'react'
import { play } from '@/sound/sound'
import { Medal } from '@/ui/Medals'
import { PlayFrame } from './PlayFrame'
import { sameCount } from './tally'
import { TallyBoard, type TallyRow } from './TallyBoard'
import { isStopped, medalsOf, TURNS, type Rules, type State } from './turns'
import css from './turns.module.css'
import type { GameProps, GameResult } from './types'
import type { RoomView } from './view'

const PRAISE = ['Đúng rồi!', 'Giỏi quá!', 'Chuẩn luôn!']
const ENJOY = 2300, GLANCE = 350, READ_SUM = 4000

export type Ready<T, V> = { view: V | null; /** Đang chờ em làm lượt này; false là kết quả đang hiện ra. */ open: boolean; turn: number; draw(got: T): void }
type Props<T, V extends RoomView> = {
  game: GameProps
  rules: Rules<T>
  rows: TallyRow[]
  words: {
    /** Lời mời ở lượt đầu. */
    first: string
    ask: string
    wrong: string
    /** Đơn vị ở dòng cộng cuối trò, ví dụ "lần quay". */
    unit: string
    /** Đọc kết quả cho em dùng trình đọc màn hình. */
    result(got: T): string
    /** Tí Nghé nói thêm khi kết quả vừa hiện. */
    note?(got: T, won: boolean): string | null
  }
  toResult(s: State<T>): GameResult
  /** Em bấm thẳng vào cảnh, xem `PlayFrame`. */
  busy?: boolean
  /** Cảnh của trò. */
  stage(onView: (v: V | null) => void): ReactNode
  /** Diễn kết quả ra cảnh, xong thì gọi `done`. Cảnh bị mất giữa chừng thì cảnh mới diễn lại đúng kết quả đó. */
  show(view: V, got: T, done: () => void): void
  /** Nút hoặc lời dặn lúc chờ em làm một lượt. */
  ready(r: Ready<T, V>): ReactNode
}

/** Màn chơi chung của các trò 10 lượt ở khu 1: ra kết quả, em tự gạch vạch, cuối trò tự đếm. */
export function TurnsGame<T, V extends RoomView>({ game: { mode, tutorial, map, coach, onFinish }, rules, rows, words, toResult, busy, stage, show, ready }: Props<T, V>) {
  const [s, send] = useReducer(rules.step, rules.start), [view, setView] = useState<V | null>(null)
  const stopped = isStopped(s), showing = s.phase === 'draw' || s.phase === 'mark', shown = stopped || s.phase === 'mark', celebrating = s.won && shown
  const lower = (i: number) => rows[i].name.toLowerCase(), medals = medalsOf(s), guided = mode === 'practice' || !!coach

  const onShow = useEffectEvent((v: V) => show(v, s.got!, () => send({ type: 'stop' })))
  useEffect(() => { if (showing && view) onShow(view) }, [showing, view])
  const onStop = useEffectEvent(() => {
    play(s.won ? 'phao' : 'keng')
    if (s.won) view?.win()
  })
  const onAsk = useEffectEvent(() => {
    send({ type: 'ask' })
    tutorial.emit('cho-danh-dau')
  })
  useEffect(() => {
    if (!stopped) return
    onStop()
    const t = setTimeout(() => onAsk(), s.won ? ENJOY : GLANCE)
    return () => clearTimeout(t)
  }, [stopped, s.won])
  const onAllRight = useEffectEvent(() => {
    tutorial.emit('dien-xong')
    play('phao')
    view?.cheer()
  })
  const onEnd = useEffectEvent(() => onFinish(toResult(s)))
  const over = s.phase === 'done'
  useEffect(() => {
    if (!over) return
    onAllRight()
    const t = setTimeout(() => onEnd(), READ_SUM)
    return () => clearTimeout(t)
  }, [over])

  function draw(got: T) {
    send({ type: 'draw', got })
    tutorial.emit('bat-dau')
  }
  function mark(row: number) {
    send({ type: 'mark', row })
    if (row !== rules.rowOf(s.got!)) return play('hut')
    play('dung')
    view?.wave(1.4)
    view?.rest?.()
    tutorial.emit('danh-dau')
    if (s.turn === TURNS) tutorial.emit('het-luot')
  }

  function check() {
    if (!sameCount(s.guess, s.tally)) play('hut')
    send({ type: 'check' })
  }

  /** Tí Nghé nói ngắn ở phía trên cảnh. Có hướng dẫn hay lời nhắc rồi thì không nói trùng. */
  function speech(): string | null {
    if (s.phase === 'ready') return s.turn ? PRAISE[s.turn % 3] : guided ? null : words.first
    if (shown) return words.note?.(s.got!, s.won) ?? null
    if (over) return 'Bảng đúng hết rồi, em giỏi lắm!'
    if (s.phase !== 'fill') return null
    const bad = s.checked.indexOf(false)
    return bad >= 0 ? `Em đếm lại vạch của màu ${lower(bad)} nhé!` : guided ? null : `Đủ ${TURNS} lượt! Em đếm vạch rồi điền số lần nhé.`
  }
  const said = speech(), left = TURNS - s.turn, sum = rows.map((_, i) => `${lower(i)} ${s.tally[i]}`).join(' + ')
  return (
    <PlayFrame map={map} coach={coach} busy={busy}
      view={<>
        {stage(setView)}
        {said && <p key={`${s.phase === 'draw' ? 'mark' : s.phase}${s.turn}${said}`} className={css.say} data-brief={s.phase === 'ready' || undefined} role="status">{said}</p>}
        {celebrating && <p className={css.shout} data-an-mung={stopped || undefined}>Trúng huy chương!</p>}
        <p className="sr" role="status" data-testid="vua-ra">{shown && words.result(s.got!)}</p>
      </>}
      info={
        <div className={css.info}>
          <div>
            <strong>{left ? `Còn ${left} lượt` : 'Hết lượt'}</strong>
            <div className={css.dots} aria-hidden="true">{Array.from({ length: TURNS }, (_, i) => <i key={i} data-used={i >= left || undefined} />)}</div>
          </div>
          <div className={css.medals} role="img" aria-label={`${medals} trên 3 huy chương`}>{[1, 2, 3].map(i => <span key={i} data-pop={celebrating && i === medals ? true : undefined}><Medal on={i <= medals} size={30} /></span>)}</div>
        </div>
      }
      board={
        <TallyBoard head="Màu" rows={rows} tally={s.tally} mode={s.phase === 'ready' || s.phase === 'draw' ? 'wait' : s.phase} guess={s.guess} checked={s.checked} missed={s.missed} misses={s.wrong}
          onMark={mark} onGuess={(row, by) => send({ type: 'guess', row, by })} />
      }
      action={
        s.phase === 'mark' ? (s.missed === null
          ? <p data-dan>{words.ask}</p>
          : <p data-dan key={s.wrong} className={css.no} role="alert">Chưa đúng rồi. {words.wrong}</p>)
        : s.phase === 'fill' ? <button className="btn main" onClick={check}>Kiểm tra</button>
        : over ? <p data-dan>{`${sum[0].toUpperCase()}${sum.slice(1)} = ${TURNS} ${words.unit}`}</p>
        : ready({ view, open: s.phase === 'ready', turn: s.turn, draw })
      } />
  )
}
