'use client'
import { useEffect, useEffectEvent, useReducer, useState } from 'react'
import { PlayFrame } from '@/stall/PlayFrame'
import { TallyBoard } from '@/stall/TallyBoard'
import type { GameProps } from '@/stall/types'
import { Medal } from '@/ui/Medals'
import { COLORS } from './look'
import { colorOf, isLucky, isStopped, pickSlot, start, step, toResult, TURNS, type Color, type Slot, type State } from './rules'
import type { WheelView } from './view'
import { WheelStage } from './WheelStage'
import css from './wheel.module.css'

const PRAISE = ['Đúng rồi!', 'Giỏi quá!', 'Chuẩn luôn!']
const ENJOY = 2300, GLANCE = 350, READ_SUM = 4000
const lower = (c: number) => COLORS[c].name.toLowerCase()

/** Tí Nghé nói ngắn ở phía trên cảnh. Có hướng dẫn hay lời nhắc rồi thì không nói trùng. */
function speech(s: State, guided: boolean): string | null {
  if (s.phase === 'ready') return s.turn ? PRAISE[s.turn % 3] : guided ? null : 'Em bấm Quay nhé!'
  if (s.phase === 'done') return 'Bảng đúng hết rồi, em giỏi lắm!'
  if (s.phase !== 'fill') return null
  const bad = s.checked.indexOf(false)
  return bad >= 0 ? `Em đếm lại vạch của màu ${lower(bad)} nhé!` : guided ? null : `Đủ ${TURNS} lượt! Em đếm vạch rồi điền số lần nhé.`
}

export function Game({ mode, script, tutorial, map, coach, onFinish }: GameProps) {
  const [s, send] = useReducer(step, start), [view, setView] = useState<WheelView | null>(null)
  const stopped = isStopped(s), spinning = s.phase === 'spin' && !stopped, celebrating = s.won && (stopped || s.phase === 'mark')

  // mất cảnh 3D giữa chừng thì `view` đổi, vòng mới quay lại đúng ô đó
  useEffect(() => {
    if (spinning) view?.spinTo(s.slot, () => send({ type: 'stop' }))
  }, [spinning, view, s.slot])
  const onStop = useEffectEvent(() => {
    tutorial.emit('kim-dung')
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

  function spin() {
    send({ type: 'spin', slot: script ? script[s.turn % script.length] as Slot : pickSlot() })
    tutorial.emit('quay')
  }
  function mark(color: Color) {
    send({ type: 'mark', color })
    if (color !== colorOf(s.slot)) return
    view?.wave(1.4)
    tutorial.emit('danh-dau')
    if (s.turn === TURNS) tutorial.emit('het-luot')
  }

  const said = speech(s, mode === 'practice' || !!coach), left = TURNS - s.turn
  return (
    <PlayFrame map={map} coach={coach}
      view={<>
        <WheelStage look="play" onView={setView} />
        {said && <p key={`${s.phase}${s.turn}${said}`} className={css.say} data-brief={s.phase === 'ready' || undefined} role="status">{said}</p>}
        {celebrating && <p className={css.shout} data-an-mung={stopped || undefined}>Trúng huy chương!</p>}
        <p className="sr" role="status" data-testid="kim">{(stopped || s.phase === 'mark') && `Kim chỉ màu ${lower(colorOf(s.slot))}${isLucky(s.slot) ? ', ô may mắn' : ''}`}</p>
      </>}
      info={
        <div className={css.info}>
          <div>
            <strong>{left ? `Còn ${left} lượt` : 'Hết lượt'}</strong>
            <div className={css.dots} aria-hidden="true">{Array.from({ length: TURNS }, (_, i) => <i key={i} data-used={i >= left || undefined} />)}</div>
          </div>
          <div className={css.medals} role="img" aria-label={`${s.medals} trên 3 huy chương`}>{[1, 2, 3].map(i => <span key={i} data-pop={celebrating && i === s.medals ? true : undefined}><Medal on={i <= s.medals} size={30} /></span>)}</div>
        </div>
      }
      board={
        <TallyBoard head="Màu" rows={COLORS} tally={s.tally} mode={s.phase === 'ready' || s.phase === 'spin' ? 'wait' : s.phase} guess={s.guess} checked={s.checked} missed={s.missed} misses={s.wrong}
          onMark={i => mark(i as Color)} onGuess={(i, by) => send({ type: 'guess', color: i as Color, by })} />
      }
      action={
        s.phase === 'mark' ? (s.missed === null
          ? <p data-dan>Kim chỉ màu nào? Em chạm vào màu đó trong bảng.</p>
          : <p data-dan key={s.wrong} className={css.no} role="alert">Chưa đúng rồi. Em nhìn xem kim đang chỉ màu gì nhé!</p>)
        : s.phase === 'fill' ? <button className="btn main" onClick={() => send({ type: 'check' })}>Kiểm tra</button>
        : s.phase === 'done' ? <p data-dan>{`Đỏ ${s.tally[0]} + vàng ${s.tally[1]} + xanh lá ${s.tally[2]} = ${TURNS} lần quay`}</p>
        : <button className="btn main" data-tut={s.phase === 'ready' ? 'buoc-ke' : undefined} disabled={s.phase !== 'ready' || !view} onClick={spin}>Quay</button>
      } />
  )
}
