'use client'
import { useEffect, useEffectEvent, useReducer, useState, type CSSProperties } from 'react'
import { play } from '@/sound/sound'
import { PlayFrame } from '@/stall/PlayFrame'
import { sameCount } from '@/stall/tally'
import { TallyBoard } from '@/stall/TallyBoard'
import turns from '@/stall/turns.module.css'
import type { GameProps } from '@/stall/types'
import { Medal } from '@/ui/Medals'
import { BUNNIES } from './look'
import css from './race.module.css'
import { RaceStage } from './RaceStage'
import { rollDice, sideOf, start, step, toResult, type Nums } from './rules'
import type { RaceView } from './view'

const PARTY = 3400, READ_SUM = 4000
const paint = (i: number) => ({ '--k': BUNNIES[i].color, '--d': BUNNIES[i].deep }) as CSSProperties

export function Game({ script, tutorial, map, coach, onFinish }: GameProps) {
  const [s, send] = useReducer(step, start), [view, setView] = useState<RaceView | null>(null), [sumBox, setSumBox] = useState<HTMLElement | null>(null)
  const [show, setShow] = useState({ name: false, wipe: false })
  const { phase, guess, nums, tally, winner } = s, guided = !!script || !!coach, picking = phase === 'pick' || phase === 'cheer', right = winner !== null && winner === guess
  const side = nums ? sideOf(nums) : 0, low = (i: number) => BUNNIES[i].name.toLowerCase()

  function pick(i: number) {
    if (phase !== 'pick' || !view) return
    send({ type: 'pick', side: i })
    tutorial.emit('da-chon')
  }
  function toss() {
    if (phase !== 'ready' || !view) return
    send({ type: 'roll', nums: (script?.[s.turn % script.length] as Nums | undefined) ?? rollDice() })
    tutorial.emit('tung')
  }
  function mark(row: number) {
    send({ type: 'mark', row })
    play(row === side ? 'dung' : 'hut')
    if (row === side) tutorial.emit('danh-dau')
  }

  function check() {
    if (!sameCount(s.count, tally)) play('hut')
    send({ type: 'check' })
  }

  // cảnh bị mất giữa chừng thì cảnh mới đặt lại đúng ván đang chơi rồi diễn tiếp
  const onScene = useEffectEvent((v: RaceView) => {
    const at: [number, number] = [...tally]
    if (phase === 'run') at[side]--
    v.sync(at, guess, phase === 'mark' || phase === 'run' ? nums : null)
  })
  useEffect(() => { if (view) onScene(view) }, [view])
  const onPick = useEffectEvent((i: number) => pick(i)), onToss = useEffectEvent(() => toss())
  const onPhase = useEffectEvent((v: RaceView): (() => void) | undefined => {
    switch (phase) {
      case 'pick': return v.choose(i => onPick(i)), undefined
      case 'cheer': return v.hail(guess, {
        shout: () => setShow({ name: true, wipe: false }),
        wipe() {
          play('set')
          setShow({ name: true, wipe: true })
        },
        done() {
          setShow(x => ({ ...x, name: false }))
          send({ type: 'go' })
          v.wave(1.6)
          tutorial.emit('vao-duong-dua')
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
      case 'roll': return v.roll(nums!, () => {
        send({ type: 'stop' })
        tutorial.emit('cho-danh-dau')
      }), undefined
      case 'run': return v.dash(side, () => {
        send({ type: 'ran' })
        v.wave(1.2)
        tutorial.emit('chay-xong')
      }), undefined
      case 'win': {
        play(right ? 'phao' : 'reo')
        v.finish(winner!, right)
        const t = setTimeout(() => {
          send({ type: 'count' })
          tutorial.emit('ve-dich')
        }, PARTY)
        return () => clearTimeout(t)
      }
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
    if (phase === 'ready') return s.turn || guided ? null : `Cố lên, Thỏ ${BUNNIES[guess].name} ơi!`
    if (over) return 'Bảng đúng hết rồi, em giỏi lắm!'
    if (phase !== 'fill') return null
    const bad = s.checked.indexOf(false)
    return bad >= 0 ? `Em đếm lại vạch của ô ${BUNNIES[bad].name} nhé!` : guided ? null : right ? 'Em được 3 huy chương! Giờ đếm vạch rồi điền số lần nhé.' : 'Lần này đoán chưa trúng, không sao! Em đếm vạch rồi điền số lần nhé.'
  }
  const said = speech(), sum = nums && `${nums[0]} + ${nums[1]}`
  return (
    <PlayFrame map={map} coach={coach} coachTop full={picking}
      view={<>
        <RaceStage look="play" onView={setView} />
        {said && <p key={said} className={turns.say} data-brief={phase === 'ready' || undefined} role="status">{said}</p>}
        {phase === 'pick' && <>
          <p className={css.ask} data-hoi data-hide={guided || undefined}><strong>Em đoán thỏ nào thắng?</strong><span>Đoán đúng được 3 huy chương</span></p>
          <div className={css.names} data-ten data-tut="buoc-ke" tabIndex={-1} role="group" aria-label="Em đoán thỏ nào thắng?">
            {BUNNIES.map((b, i) => <button key={b.name} style={paint(i)} disabled={!view} onClick={() => pick(i)} onPointerEnter={() => view?.hint(i)} onPointerLeave={() => view?.hint(null)} onFocus={() => view?.hint(i)} onBlur={() => view?.hint(null)}><strong>Thỏ {b.name}</strong><span>chạy khi tổng {low(i)}</span></button>)}
          </div>
        </>}
        {phase === 'cheer' && <div className={css.stage} data-tut="san-khau" />}
        {show.name && <p className={css.name} data-side={guess} data-an-mung style={paint(guess)}>Thỏ {BUNNIES[guess].name}!</p>}
        {show.wipe && <div className={css.wipe} style={paint(guess)} onAnimationEnd={() => setShow(x => ({ ...x, wipe: false }))} />}
        {(phase === 'mark' || phase === 'run') && <p ref={setSumBox} className={css.sum} data-ok={phase === 'run' || undefined} role="status" data-testid="vua-ra">{sum} = <b>{phase === 'run' ? nums![0] + nums![1] : '?'}</b>{phase === 'run' && <span>, số {low(side)}!</span>}</p>}
        {phase === 'win' && <p className={turns.shout} data-an-mung role="status">{right ? 'Đoán đúng rồi!' : `Thỏ ${BUNNIES[winner!].name} vô địch!`}</p>}
      </>}
      info={
        <div className={turns.info}>
          <div>
            <strong>{phase === 'win' || phase === 'fill' || over ? `Xong sau ${s.turn} lần tung` : `Lần tung thứ ${s.turn + +(phase === 'ready' || phase === 'roll')}`}</strong>
            {guess >= 0 && <p className={css.mine}>Em chọn <b style={paint(guess)}>Thỏ {BUNNIES[guess].name}</b></p>}
          </div>
          <div className={turns.medals} role="img" aria-label={`${s.medals} trên 3 huy chương`}>{[1, 2, 3].map(i => <span key={i} data-pop={(phase === 'win' && right) || undefined}><Medal on={i <= s.medals} size={30} /></span>)}</div>
        </div>
      }
      board={
        <TallyBoard head="Tổng" rows={BUNNIES} tally={tally} mode={phase === 'mark' || phase === 'fill' || phase === 'done' ? phase : 'wait'} guess={s.count} checked={s.checked} missed={s.missed} misses={s.wrong}
          onMark={mark} onGuess={(row, by) => send({ type: 'guess', row, by })} />
      }
      action={
        phase === 'ready' ? <>
          <p data-dan>Em chạm vào hai xí ngầu để tung nhé!</p>
          <div className="sr" data-tut="buoc-ke" tabIndex={-1}><button disabled={!view} onClick={toss}>Tung hai xí ngầu</button></div>
        </>
        : phase === 'roll' ? <p data-dan>Xí ngầu đang tung…</p>
        : phase === 'mark' ? (s.misses
          ? <p data-dan key={s.wrong} className={css.no} role="alert">{s.misses < 2 ? `Em cộng lại nhé: ${sum} bằng mấy?` : 'Số chẵn là 2, 4, 6, 8, 10, 12. Em xem lại tổng nhé!'}</p>
          : <p data-dan>{sum} bằng mấy? Tổng đó chẵn hay lẻ? Em chạm vào bảng.</p>)
        : phase === 'run' ? <p data-dan>Thỏ {BUNNIES[side].name} tiến một bước!</p>
        : phase === 'win' ? <p data-dan>Có thỏ về đích rồi!</p>
        : phase === 'fill' ? <button className="btn main" onClick={check}>Kiểm tra</button>
        : over ? <p data-dan>{`Chẵn ${tally[0]} + lẻ ${tally[1]} = ${s.turn} lần tung`}</p>
        : null
      } />
  )
}
