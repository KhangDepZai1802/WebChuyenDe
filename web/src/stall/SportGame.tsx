'use client'
import { useEffect, useEffectEvent, useReducer, useState, type CSSProperties, type ReactNode } from 'react'
import { play } from '@/sound/sound'
import { Medal } from '@/ui/Medals'
import { Icon } from './GuessGame'
import { PlayFrame } from './PlayFrame'
import { medalCount, type SportRules, type SportState } from './sport'
import css from './sport.module.css'
import { Marks, type TallyRow } from './TallyBoard'
import { TURNS } from './turns'
import type { GameProps, GameResult } from './types'
import type { SportView } from './view'

/** Một hàng của bảng. `icon` là hình trong nhãn và trên đường chạy, không có thì đường chạy ghi tên. */
export type SportRow = TallyRow & { icon?: string; /** Đường chạy vẫn ghi tên dù có hình. */ plain?: boolean; /** Màu số lần khi nền nhãn quá nhạt. */ num?: string; /** Không trúng: ô trên đường chạy màu xám. */ miss?: boolean }
/** Kết quả một lượt: `shout` là chữ lớn khi trúng, `tell` là lời giải thích, hiện trong `secs` giây. */
export type Told = { shout?: string; tell?: ReactNode; secs: number }
/** Thứ phần điều khiển của từng trò cần biết. */
export type Turn<T, C, V> = {
  s: SportState<T, C>
  ready: boolean
  view: V | null
  go(got: T): void
  /** Em bắt đầu ngắm: cất lời dặn đi. */
  hush(): void
  note(text: string): void
  emit(event: string): void
}
type Props<T, C, V> = {
  game: GameProps
  rules: SportRules<T, C>
  rows: readonly SportRow[]
  words: {
    head: string
    /** "Mũi tên" trong "Mũi tên 3 / 10"; `all` là "mũi tên" trong "Xong 10 mũi tên". */
    turn: string
    all: string
    count(s: SportState<T, C>): ReactNode
    goals: readonly string[]
    /** Lời dặn lúc chờ em chơi. */
    ready(s: SportState<T, C>): string | null
    end(s: SportState<T, C>): string
    right(s: SportState<T, C>): string
    sum(s: SportState<T, C>): string
  }
  tell(got: T, s: SportState<T, C>): Told
  /** Điều kiện của lượt `turn`, đếm từ 0. */
  next(turn: number): C
  toResult(s: SportState<T, C>): GameResult
  stage(onView: (v: V | null) => void): ReactNode
  /** Đồ nằm trên cảnh: chỗ kéo, thước, thẻ thông tin. */
  over?(t: Turn<T, C, V>): ReactNode
  action(t: Turn<T, C, V>): ReactNode
  /** Trò kéo ngược: lời dặn nằm dưới đáy cảnh, lời nhắc của Tí Nghé nằm ngoài cảnh. */
  low?: boolean
}
const READ_SUM = 4000, NAVY: TallyRow = { name: '', color: '#22408c', deep: '#142a63' }
const paint = (r: TallyRow & { num?: string }) => ({ '--k': r.color, '--d': r.deep, '--t': r.ink ?? '#fff', '--so': r.num ?? r.deep }) as CSSProperties

/** Màn chơi chung của khu 3: em tự tay chơi, máy tự ghi bảng, đủ 10 lượt thì đọc bảng. */
export function SportGame<T, C, V extends SportView<T, C>>({ game: { script, tutorial, map, coach, onFinish }, rules, rows, words, tell, next, toResult, stage, over, action, low }: Props<T, C, V>) {
  const [s, send] = useReducer(rules.step, rules.start), [view, setView] = useState<V | null>(null), [quiet, setQuiet] = useState(-1), [note, setNote] = useState<string | null>(null)
  const ready = s.phase === 'ready', rolling = s.phase === 'roll', showing = s.phase === 'show', asking = s.phase === 'quiz', done = s.phase === 'done', last = s.hist.at(-1)
  const told = showing ? tell(last!, s) : null

  function hush() {
    setNote(null)
    setQuiet(s.turn)
  }
  function go(got: T) {
    if (!ready || !view) return
    hush()
    send({ type: 'go', got })
    tutorial.emit('bat-dau')
  }
  // cảnh bị mất giữa chừng thì cảnh mới dựng lại đúng chỗ rồi diễn lại đúng lượt đó
  const onSet = useEffectEvent((v: V) => v.set(s.hist, s.cond))
  useEffect(() => { if (view && !showing) onSet(view) }, [view, showing])
  const onRoll = useEffectEvent((v: V) => v.play(s.got!, () => send({ type: 'stop' })))
  useEffect(() => { if (rolling && view) onRoll(view) }, [rolling, view])

  const onShow = useEffectEvent(() => {
    if (rows[rules.rowOf(last!)].miss) play('hut')
    else if (s.fresh >= 0) play('phao')
    else if (told!.shout) play('dung')
    if (told!.shout) play('reo')
    view?.react(last!, s.fresh >= 0)
    tutorial.emit('hien')
  })
  const onNext = useEffectEvent(() => {
    send({ type: 'next', cond: next(s.turn) })
    tutorial.emit('xong-luot')
    if (s.turn === TURNS) tutorial.emit('het-luot')
  })
  useEffect(() => {
    if (!showing) return
    onShow()
    const t = setTimeout(() => onNext(), told!.secs * 1000)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mỗi lần hiện kết quả chỉ chạy một lần
  }, [showing])

  const onOver = useEffectEvent(() => {
    play('phao')
    play('reo')
    view?.cheer()
    tutorial.emit('dien-xong')
  })
  const onEnd = useEffectEvent(() => onFinish(toResult(s)))
  useEffect(() => {
    if (!done) return
    onOver()
    const t = setTimeout(() => onEnd(), READ_SUM)
    return () => clearTimeout(t)
  }, [done])

  function answer(i: number) {
    if (i !== rules.quiz(s.tally).key) play('hut')
    send({ type: 'answer', i })
  }

  const guided = !!script || !!coach, quiz = rules.quiz(s.tally), won = medalCount(s)
  function speech(): string | null {
    if (ready) return note ?? (quiet === s.turn || guided ? null : words.ready(s))
    if (asking) return s.wrong ? 'Em nhìn cột Số lần trong bảng nhé!' : guided ? null : words.end(s)
    return done ? words.right(s) : null
  }
  const said = speech(), turn: Turn<T, C, V> = { s, ready, view, go, hush, note: setNote, emit: tutorial.emit }
  return (
    <PlayFrame map={map} coach={coach} coachTop coachDown={low && !asking && !done} wide={asking} busy six={rows.length === 6 && 'pair'}
      view={<>
        {stage(setView)}
        {!asking && !done && over?.(turn)}
        {said && <p key={said + s.wrong} className={css.say} data-low={low || undefined} role="status">{said}</p>}
        {told?.shout && <p className={css.shout} data-an-mung role="status">{told.shout}</p>}
        <p className={css.told} data-low={low || undefined} data-on={!!told?.tell || undefined} data-an-mung={!!told?.tell || undefined} role="status">{told?.tell}</p>
      </>}
      info={
        <div className={css.info}>
          <div><strong>{s.turn >= TURNS && !showing ? `Xong ${TURNS} ${words.all}` : `${words.turn} ${showing ? s.turn : s.turn + 1} / ${TURNS}`}</strong><p>{words.count(s)}</p></div>
          <div className={css.medals} role="img" aria-label={`${won} trên 3 huy chương`}>{words.goals.map((g, i) => <figure key={g} data-off={!s.medals[i] || undefined}><span key={String(s.fresh === i)} data-pop={s.fresh === i || undefined}><Medal on={s.medals[i]} size={30} /></span><figcaption>{g}</figcaption></figure>)}</div>
        </div>
      }
      board={<div data-tut="bang">
        <ol className={css.track} aria-label="Mười lượt">{Array.from({ length: TURNS }, (_, i) => {
          const h = s.hist[i], r = h === undefined ? null : rows[rules.rowOf(h)]
          return <li key={i} data-is={r ? (r.miss ? 'truot' : 'trung') : i === s.turn && (ready || rolling) ? 'nay' : undefined} style={r ? paint(r) : undefined} aria-label={r ? `Lượt ${i + 1}: ${r.label ?? r.name}` : `Lượt ${i + 1}`}>{r?.icon && !r.plain ? <Icon svg={r.icon} /> : <span>{r ? (r.miss ? '–' : r.name) : i + 1}</span>}</li>
        })}</ol>
        <table className={css.board} data-rows={rows.length}>
          <thead><tr><th>{words.head}</th><th>Vạch đếm</th><th>Số lần</th></tr></thead>
          <tbody>{rows.map((r, i) => <tr key={r.name} data-moi={(showing && rules.rowOf(last!) === i) || undefined} style={paint(r)}>
            <td><span className={css.chip}>{r.icon && <Icon svg={r.icon} />}{r.name}</span></td><td><Marks n={s.tally[i]} /></td><td><output aria-label={`Số lần ${r.label ?? r.name}`}>{s.tally[i]}</output></td>
          </tr>)}</tbody>
        </table>
      </div>}
      action={
        asking ? <div className={css.quiz} data-tut="buoc-ke" tabIndex={-1}><strong>{quiz.ask}</strong><div key={s.wrong}>{quiz.answers.map((a, i) => <button key={a} style={paint(rows.find(r => r.name === a) ?? NAVY)} data-no={s.missed === i || undefined} onClick={() => answer(i)}>{a}</button>)}</div></div>
        : done ? <p className={css.sum} data-dan>{words.sum(s)}</p>
        : action(turn)
      } />
  )
}
