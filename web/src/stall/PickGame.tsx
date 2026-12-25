'use client'
import { useEffect, useEffectEvent, useReducer, useState, type CSSProperties, type ReactNode } from 'react'
import { play } from '@/sound/sound'
import { Medal } from '@/ui/Medals'
import { rollDie } from './die'
import type { Rules, State } from './pick'
import css from './pick.module.css'
import { PlayFrame } from './PlayFrame'
import { sameCount } from './tally'
import { TallyBoard, type TallyRow } from './TallyBoard'
import turns from './turns.module.css'
import type { GameProps, GameResult } from './types'
import type { Box, PickView } from './view'

export type Picker = {
  view: PickView | null
  /** Lựa chọn đang ở phía trước. */
  front: number
  /** Sáu chỗ bấm trên cảnh, chưa có thì null. */
  spots: Box[] | null
  pick(i: number): void
}
type S = State<number>
type Props = {
  game: GameProps
  rules: Rules<number>
  rows: TallyRow[]
  words: {
    head: string
    /** Câu hỏi lúc chọn và dòng nhỏ bên dưới. */
    ask: [string, string?]
    left(s: S): string
    mine: string
    /** Tên lựa chọn thứ i, đứng sau `mine` và khi hô to. */
    name(i: number): string
    shout(i: number): string
    ready(s: S): string
    rolling: string
    mark: string
    /** Đơn vị đi sau số chấm trên cảnh, vd "chấm". */
    unit: string
    ran(row: number): string
    party(s: S): string
    /** Lời khi ván xong, bảng chưa điền. */
    fill(s: S): string
    bad(row: number): string
    /** Bảng đúng hết: lời Tí Nghé và dòng tổng kết. */
    end(s: S): [say: string, sum: string]
  }
  picker(p: Picker): ReactNode
  wipe: 'water' | 'leaves'
  /** Ăn mừng trong bao lâu. */
  party(s: S): number
  toResult(s: S): GameResult
  stage(onView: (v: PickView | null) => void): ReactNode
  /** Cảnh là đường đua dài, cần nhiều chỗ. */
  track?: boolean
}
const READ_SUM = 5000
export const paint = (r: TallyRow) => ({ '--k': r.color, '--d': r.deep, '--t': r.ink ?? '#fff' }) as CSSProperties

/** Màn chơi chung của trò 4 và trò 5: chọn một trong sáu, tung xí ngầu, tự gạch vạch, đếm lại. */
export function PickGame({ game: { script, tutorial, map, coach, onFinish }, rules, rows, words, picker, wipe, party, toResult, stage, track }: Props) {
  const [s, send] = useReducer(rules.step, rules.start), [view, setView] = useState<PickView | null>(null), [sumBox, setSumBox] = useState<HTMLElement | null>(null)
  const [show, setShow] = useState({ name: false, wipe: false }), [front, setFront] = useState(0), [spots, setSpots] = useState<Box[] | null>(null)
  const { phase, guess, got, tally } = s, guided = !!script || !!coach, picking = phase === 'pick' || phase === 'cheer', row = got === null ? 0 : rules.rowOf(got)

  function pick(i: number) {
    if (phase !== 'pick' || !view) return
    send({ type: 'pick', side: i })
    tutorial.emit('da-chon')
  }
  function toss() {
    if (phase !== 'ready' || !view) return
    send({ type: 'roll', got: script ? guess + 1 : rollDie() }) // lượt thử thì ra đúng ý em
    tutorial.emit('tung')
  }
  function mark(i: number) {
    send({ type: 'mark', row: i })
    play(i === row ? 'dung' : 'hut')
    if (i === row) tutorial.emit('danh-dau')
  }

  function check() {
    if (!sameCount(s.count, tally)) play('hut')
    send({ type: 'check' })
  }

  // cảnh bị mất giữa chừng thì cảnh mới đặt lại đúng ván đang chơi rồi diễn tiếp
  const onScene = useEffectEvent((v: PickView) => v.sync(phase === 'run' ? tally.map((n, i) => n - +(i === row)) : tally, guess, phase === 'mark' || phase === 'run' ? got : null))
  useEffect(() => { if (view) onScene(view) }, [view])
  const onPick = useEffectEvent((i: number) => pick(i)), onToss = useEffectEvent(() => toss())
  const onPhase = useEffectEvent((v: PickView): (() => void) | undefined => {
    switch (phase) {
      case 'pick': return v.choose({ pick: i => onPick(i), front: setFront, place: setSpots }), undefined
      case 'cheer': return v.hail(guess, {
        shout() {
          play('dung')
          setShow({ name: true, wipe: false })
        },
        wipe() {
          play(wipe === 'water' ? 'tom' : 'sot')
          setShow({ name: true, wipe: true })
        },
        done() {
          setShow(x => ({ ...x, name: false }))
          send({ type: 'go' })
          v.wave(1.6)
          tutorial.emit('vao-choi')
        },
      }), undefined
      case 'ready': {
        v.ask(() => onToss())
        const off = tutorial.registerTarget('buoc-ke', v.area)
        return () => {
          v.ask(null)
          off()
        }
      }
      case 'roll': return v.roll(got!, () => {
        send({ type: 'stop' })
        tutorial.emit('cho-danh-dau')
      }), undefined
      case 'run': return v.dash(row, () => {
        send({ type: 'ran' })
        tutorial.emit('chay-xong')
      }), undefined
      case 'win': {
        play(s.fresh ? 'phao' : 'keng')
        v.finish(row, { won: s.won, medals: s.fresh })
        const t = setTimeout(() => {
          v.back()
          send({ type: 'count' })
        }, party(s))
        return () => clearTimeout(t)
      }
      case 'fill': return tutorial.emit('het-luot'), undefined
    }
  })
  useEffect(() => { if (view) return onPhase(view) }, [phase, view])
  useEffect(() => {
    if (!view || !sumBox) return
    view.follow(sumBox)
    return () => view.follow(null)
  }, [view, sumBox])
  const onOver = useEffectEvent(() => {
    play('phao')
    view?.cheer()
    tutorial.emit('dien-xong')
  })
  const onEnd = useEffectEvent(() => onFinish(toResult(s))), over = phase === 'done'
  useEffect(() => {
    if (!over) return
    onOver()
    const t = setTimeout(() => onEnd(), READ_SUM)
    return () => clearTimeout(t)
  }, [over])

  function speech(): string | null {
    if (over) return words.end(s)[0]
    if (phase !== 'fill') return null
    const bad = s.checked.indexOf(false)
    return bad >= 0 ? words.bad(bad) : guided ? null : words.fill(s)
  }
  const said = speech(), marked = phase === 'run'
  return (
    <PlayFrame map={map} coach={coach} coachTop coachDown={track && !picking && phase !== 'fill' && !over} full={picking} six={track ? 'track' : true}
      view={<>
        {stage(setView)}
        {said && <p key={said} className={turns.say} role="status">{said}</p>}
        {phase === 'pick' && <>
          <p className={css.ask} data-hoi data-hide={guided || undefined}><strong>{words.ask[0]}</strong>{words.ask[1] && <span>{words.ask[1]}</span>}</p>
          {picker({ view, front, spots, pick })}
        </>}
        {phase === 'cheer' && <div className={css.stage} data-tut="san-khau" />}
        {show.name && <p className={css.name} data-an-mung style={paint(rows[guess])}>{words.shout(guess)}</p>}
        {show.wipe && <div className={css[wipe]} style={paint(rows[guess])} onAnimationEnd={() => setShow(x => ({ ...x, wipe: false }))} />}
        {(phase === 'mark' || marked) && <p ref={setSumBox} className={css.sum} data-ok={marked || undefined} role="status" data-testid="vua-ra"><b>{marked ? got : '?'}</b> {words.unit}{marked && '!'}</p>}
        {phase === 'win' && <p className={turns.shout} data-an-mung role="status">{words.party(s)}</p>}
      </>}
      info={
        <div className={turns.info}>
          <div><strong>{words.left(s)}</strong>{guess >= 0 && <p className={css.mine}>{words.mine} <b style={paint(rows[guess])}>{words.name(guess)}</b></p>}</div>
          <div className={turns.medals} role="img" aria-label={`${s.medals} trên 3 huy chương`}>{[1, 2, 3].map(i => <span key={i} data-pop={(phase === 'win' && i > s.medals - s.fresh && i <= s.medals) || undefined}><Medal on={i <= s.medals} size={30} /></span>)}</div>
        </div>
      }
      board={
        <TallyBoard head={words.head} rows={rows} tally={tally} mode={phase === 'mark' || phase === 'fill' || phase === 'done' ? phase : 'wait'} guess={s.count} checked={s.checked} missed={s.missed} misses={s.wrong} mine={guess} flood={!track}
          onMark={mark} onGuess={(i, by) => send({ type: 'guess', row: i, by })} />
      }
      action={
        phase === 'ready' ? <>
          <p data-dan>{words.ready(s)}</p>
          <div className="sr" data-tut="buoc-ke" tabIndex={-1}><button disabled={!view} onClick={toss}>Tung xí ngầu</button></div>
        </>
        : phase === 'roll' ? <p data-dan>{words.rolling}</p>
        : phase === 'mark' ? (s.misses
          ? <p data-dan key={s.wrong} className={css.no} role="alert">{s.misses < 2 ? 'Em đếm lại số chấm trên mặt xí ngầu nhé!' : `Mặt này có ${got} chấm. Em tìm số ${got} trong bảng nhé!`}</p>
          : <p data-dan>{words.mark}</p>)
        : phase === 'run' || phase === 'win' ? <p data-dan>{words.ran(row)}</p>
        : phase === 'fill' ? <button className="btn main" onClick={check}>Kiểm tra</button>
        : over ? <p data-dan>{words.end(s)[1]}</p>
        : null
      } />
  )
}
