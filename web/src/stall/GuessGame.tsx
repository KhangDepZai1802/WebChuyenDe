'use client'
import { useEffect, useEffectEvent, useReducer, useState, type CSSProperties, type ReactNode } from 'react'
import { play } from '@/sound/sound'
import { Medal } from '@/ui/Medals'
import type { AutoRules, AutoState } from './auto'
import css from './folk.module.css'
import { PlayFrame } from './PlayFrame'
import type { TallyRow } from './TallyBoard'
import { Marks } from './TallyBoard'
import { TURNS } from './turns'
import type { GameProps, GameResult } from './types'
import type { GuessView } from './view'

/** `icon` là hình SVG của mình vẽ, `act` là chữ trên nút đoán. */
export type Side = TallyRow & { icon: string; act?: string }
type Props<T> = {
  game: GameProps
  rules: AutoRules<T>
  sides: readonly [Side, Side]
  /** Các nút em chọn khi khác với hai hàng của bảng. */
  picks?: readonly Side[]
  words: {
    /** Tên cột đầu của bảng. */
    head: string
    first: string
    /** Lời dặn trong lúc chờ kết quả. */
    going(guess: number): string
    result(got: T, guess: number): ReactNode
    quiz: string
    /** Đơn vị ở dòng cộng cuối trò. */
    unit: string
    /** Chữ cho trò mà "đúng" nghĩa là thắng. */
    win?: Partial<Win>
  }
  /** Ra một kết quả; `guess` có mặt khi là lượt thử, kết quả phải đúng ý em. */
  deal(guess?: number): T
  toResult(s: AutoState<T>): GameResult
  stage(onView: (v: GuessView<T> | null) => void): ReactNode
}
const SHOW = { medal: 2700, ok: 1700, miss: 1500, again: 1400 }, READ_SUM = 4000
const WIN = {
  /** Đứng trước số lần, và dưới mỗi huy chương. */
  count: 'Đoán đúng', goal: 'đúng', praise: 'Đoán đúng rồi!',
  ok: 'đoán đúng', no: 'chưa đúng',
  /** Tên hai bên trong câu đọc bảng. */
  names: null as readonly [string, string] | null,
  more: 'ra nhiều hơn', same: 'cùng ra',
}
type Win = typeof WIN

export const Icon = ({ svg }: { svg: string }) => <span className={css.icon} aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />
const paint = (s: TallyRow) => ({ '--k': s.color, '--d': s.deep, '--t': s.ink ?? '#fff' }) as CSSProperties

/** Màn chơi chung của khu 2: em đoán, máy ra kết quả và tự ghi bảng, đủ 10 lượt thì đọc bảng. */
export function GuessGame<T>({ game: { script, tutorial, map, coach, onFinish }, rules, sides, picks = sides, words, deal, toResult, stage }: Props<T>) {
  const [s, send] = useReducer(rules.step, rules.start), [view, setView] = useState<GuessView<T> | null>(null)
  const [cry, setCry] = useState<{ n: number; text: string } | null>(null), [told, setTold] = useState<string | null>(null)
  const rolling = s.phase === 'roll', showing = s.phase === 'show', ready = s.phase === 'ready', over = s.phase === 'done', again = s.phase === 'again', win = { ...WIN, ...words.win }, guided = !!script || !!coach

  function go(side: number) {
    if (!ready || !view) return
    setCry(null)
    send({ type: 'go', guess: side, got: deal(script ? side : undefined) })
    tutorial.emit('bat-dau')
  }
  const onPick = useEffectEvent((side: number) => go(side))
  useEffect(() => {
    if (!ready || !view) return
    view.ask(side => onPick(side))
    return () => view.ask(null)
  }, [ready, view])

  // cảnh bị mất giữa chừng thì cảnh mới diễn lại đúng kết quả đó
  const onRoll = useEffectEvent((v: GuessView<T>) => v.play(s.got!, s.guess, {
    done: () => {
      setTold(null)
      send({ type: 'stop' })
    },
    cry: text => setCry(c => ({ n: (c?.n ?? 0) + 1, text })),
    tell: setTold,
  }))
  useEffect(() => { if (rolling && view) onRoll(view) }, [rolling, view])

  const last = s.hist.at(-1)
  const onAgain = useEffectEvent(() => {
    view?.rest()
    send({ type: 'next' })
  })
  useEffect(() => {
    if (!again) return
    const t = setTimeout(() => onAgain(), SHOW.again)
    return () => clearTimeout(t)
  }, [again])
  const onShow = useEffectEvent(() => {
    play(s.won ? 'phao' : last!.ok ? 'dung' : 'hut')
    view?.react({ ...last!, medal: s.won })
    tutorial.emit('hien')
  })
  const onNext = useEffectEvent(() => {
    view?.rest()
    send({ type: 'next' })
    tutorial.emit('xong-luot')
    if (s.turn === TURNS) tutorial.emit('het-luot')
  })
  useEffect(() => {
    if (!showing) return
    onShow()
    const t = setTimeout(() => onNext(), s.won ? SHOW.medal : last!.ok ? SHOW.ok : SHOW.miss)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mỗi lần hiện kết quả chỉ chạy một lần
  }, [showing])

  const onOver = useEffectEvent(() => {
    play('phao')
    view?.cheer()
    tutorial.emit('dien-xong')
  })
  const onEnd = useEffectEvent(() => onFinish(toResult(s)))
  useEffect(() => {
    if (!over) return
    onOver()
    const t = setTimeout(() => onEnd(), READ_SUM)
    return () => clearTimeout(t)
  }, [over])

  function answer(row: number) {
    if (row !== (s.tally[0] === s.tally[1] ? -1 : +(s.tally[1] > s.tally[0]))) play('hut')
    send({ type: 'answer', row })
  }

  const [a, b] = s.tally, low = (i: number) => sides[i].name.toLowerCase(), names = win.names ?? [sides[0].name, sides[1].name], lowName = (i: number) => (win.names ? names[i][0].toLowerCase() + names[i].slice(1) : low(i))
  function speech(): string | null {
    if (ready) return s.turn || guided ? null : words.first
    if (s.phase === 'quiz') return s.wrong ? 'Em nhìn cột Số lần trong bảng nhé!' : guided ? null : `Em ${win.ok.replace(/^em /, '')} ${s.right} lần${s.medals ? `, được ${s.medals} huy chương!` : '. Mình đọc bảng nhé!'}`
    if (over) return a === b ? `Đúng rồi! ${names[0]} và ${lowName(1)} ${win.same} ${a} lần.` : `Đúng rồi! ${names[a > b ? 0 : 1]} ${win.more} ${Math.abs(a - b)} lần.`
    return null
  }
  const said = speech(), result = (showing || again) && s.got !== null ? words.result(s.got, s.guess) : null, praise = showing && last!.ok ? (s.won ? 'Thêm 1 huy chương!' : win.praise) : null
  return (
    <PlayFrame map={map} coach={coach} coachTop wide={s.phase === 'quiz'} busy
      view={<>
        {stage(setView)}
        {said && <p key={said + s.wrong} className={css.say} role="status">{said}</p>}
        {rolling && cry && <p key={cry.n} className={css.cry} aria-hidden="true">{cry.text}</p>}
        {praise && <p className={css.shout} data-an-mung>{praise}</p>}
        <p className={css.told} data-on={!!(result ?? told) || undefined} data-an-mung={!!(result ?? told) || undefined} role="status" data-testid="vua-ra">{result ?? told}</p>
      </>}
      info={
        <div className={css.info}>
          <div><strong>{s.turn >= TURNS && !showing ? 'Xong 10 lượt' : `Lượt ${showing ? s.turn : s.turn + 1} / ${TURNS}`}</strong><p>{win.count} <b>{s.right}</b>{s.draws > 0 && <small> hòa {s.draws}</small>}</p></div>
          <div className={css.medals} role="img" aria-label={`${s.medals} trên 3 huy chương`}>{rules.goals.map((g, i) => <figure key={g} data-off={i >= s.medals || undefined}><span key={String(s.won && showing)} data-pop={showing && s.won && i === s.medals - 1 ? true : undefined}><Medal on={i < s.medals} size={30} /></span><figcaption>{win.goal} {g}</figcaption></figure>)}</div>
        </div>
      }
      board={<div data-tut="bang">
        <ol className={css.lamps} aria-label="Mười lượt">{Array.from({ length: TURNS }, (_, i) => {
          const h = s.hist[i]
          return <li key={i} data-is={h ? (h.ok ? 'dung' : 'sai') : i === s.turn && (ready || rolling || again) ? 'nay' : undefined} aria-label={h ? `Lượt ${i + 1}: ${win.names ? '' : `ra ${low(h.row)}, `}${h.ok ? win.ok : win.no}` : `Lượt ${i + 1}`}><Lamp />{h ? <Icon svg={sides[h.row].icon} /> : <span>{i + 1}</span>}</li>
        })}</ol>
        <table className={css.board}>
          <thead><tr><th>{words.head}</th><th>Vạch đếm</th><th>Số lần</th></tr></thead>
          <tbody>{sides.map((r, i) => <tr key={r.name} data-tut={`hang-${i}`} data-moi={(showing && last!.row === i) || undefined} style={paint(r)}>
            <td><span className={css.chip}><Icon svg={r.icon} />{r.name}</span></td><td><Marks n={s.tally[i]} /></td><td><output aria-label={`Số lần ${r.name}`}>{s.tally[i]}</output></td>
          </tr>)}</tbody>
        </table>
      </div>}
      action={
        ready ? <div className={css.picks} role="group" aria-label={words.first} data-n={picks.length} data-tut="buoc-ke" tabIndex={-1}>{picks.map((r, i) => <button key={r.name} style={paint(r)} disabled={!view} onClick={() => go(i)} onPointerEnter={() => view?.hint(i)} onPointerLeave={() => view?.hint(null)} onFocus={() => view?.hint(i)} onBlur={() => view?.hint(null)}><Icon svg={r.icon} />{r.act ?? r.name}</button>)}</div>
        : rolling || again ? <p data-dan>{words.going(s.guess)}</p>
        : s.phase === 'quiz' ? <div className={css.quiz} data-tut="buoc-ke" tabIndex={-1}><strong>{words.quiz}</strong><div key={s.wrong}>{[...sides.map((r, i) => ({ r: { ...r, name: names[i] }, i })), { r: { name: 'Bằng nhau', color: '#fff', deep: '#d7c08c', ink: '#5b3a1c' }, i: -1 }].map(({ r, i }) => <button key={i} style={paint(r)} data-no={s.missed === i || undefined} onClick={() => answer(i)}>{r.name}</button>)}</div></div>
        : over ? <p data-dan>{`${names[0]} ${a} + ${lowName(1)} ${b} = ${TURNS} ${words.unit}`}</p>
        : null
      } />
  )
}

function Lamp() {
  return <svg viewBox="0 0 40 56" aria-hidden="true"><path className={css.d} d="M20 0v8" /><rect className={css.v} x="12" y="7" width="16" height="5" rx="2" /><path className={css.t} d="M10 12h20c8 6 8 22 0 28H10c-8-6-8-22 0-28z" /><path className={css.g} d="M14 13c-5 8-5 18 0 26M26 13c5 8 5 18 0 26" /><rect className={css.v} x="12" y="40" width="16" height="5" rx="2" /><path className={css.d} d="M16 45v9M20 45v10M24 45v9" /></svg>
}
