'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { saveQueue } from '@/lib/savePlay'
import type { Pending, SaveState } from '@/lib/saveQueue'
import { notePlays } from '@/lib/useFreshProgress'
import { play } from '@/sound/sound'
import type { Stage } from '@/tutorial/stage'
import { Tutorial } from '@/tutorial/Tutorial'
import type { TutorialStep } from '@/tutorial/types'
import { HeroSlot } from '@/ui/HeroSlot'
import { Medal } from '@/ui/Medals'
import { Confetti } from './Confetti'
import css from './stall.module.css'
import type { GameResult } from './types'

const CHEER = ['Cố lên, lần sau em sẽ được!', 'Hay quá! Em được 1 huy chương', 'Tuyệt vời! Em được 2 huy chương', 'Xuất sắc! Em được 3 huy chương']
const SAVE: Record<SaveState | 'saving', string> = {
  saving: 'Đang lưu…',
  saved: 'Đã lưu kết quả của em.',
  retrying: 'Chưa lưu được, mình đang thử lại. Em đừng tắt máy nhé.',
  elsewhere: 'Gian này em đã chơi ở máy khác rồi nên lần này không tính.',
  login: 'Chưa lưu được. Em về trang chủ, bấm “Đổi bạn khác” rồi đăng nhập lại nhé.',
}
const steps = (medals: number): TutorialStep[] => [
  medals ? { say: `Đây là ${medals} huy chương em vừa gom được nè!`, target: 'huy-chuong', wait: 'next' } : { say: 'Chưa có huy chương cũng không sao, gian kế vẫn mở cho em nha!', wait: 'next' },
  { say: 'Em bấm vào đây để về bản đồ nhé!', target: 've-ban-do', wait: { event: 've-ban-do' } },
]
/** Quá lâu chưa trả lời thì coi như mạng yếu, hàng chờ vẫn gửi tiếp. */
const slow = () => new Promise<SaveState>(r => setTimeout(() => r('retrying'), 8000))

/** `pending` là null khi giáo viên chơi thử. */
export function Result({ no, result, pending, stage, guide, plays }: { no: number; result: GameResult; pending: Pending | null; stage: Stage; guide: boolean; /** Số lượt đã có trước lần chơi này. */ plays: number }) {
  const [state, setState] = useState<SaveState | 'saving'>('saving'), started = useRef(false), { medals } = result
  useEffect(() => {
    if (!pending) return
    let stop = () => {}, gone = false
    const watch = () => { if (!gone) stop = saveQueue().watch(pending.userId, setState) }
    if (started.current) watch()
    else {
      started.current = true
      void Promise.race([saveQueue().add(pending), slow()]).then(s => {
        setState(s)
        if (s === 'retrying') watch()
      })
    }
    return () => { gone = true; stop() }
  }, [pending])
  useEffect(() => { if (pending && state === 'saved') notePlays(pending.userId, plays + 1) }, [pending, state, plays])
  useEffect(() => { if (medals) play('phao') }, [medals])
  // để em ngắm pháo giấy một lúc rồi mới chỉ tiếp
  const [enjoyed, setEnjoyed] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setEnjoyed(true), medals ? 3200 : 1200)
    return () => clearTimeout(t)
  }, [medals])
  const settled = !pending || state !== 'saving'
  return (
    <section className={css.result}>
      {medals > 0 && <Confetti />}
      <HeroSlot clip={medals ? 'Cheer' : 'Wave'} size="clamp(110px, 30svh, 260px)" />
      <div className={css.board}>
        <h2>{CHEER[medals]}</h2>
        <p className={css.medals} data-tut="huy-chuong" aria-hidden="true">{[1, 2, 3].map(i => <span key={i} style={{ '--i': i } as React.CSSProperties}><Medal on={i <= medals} size={72} /></span>)}</p>
        <p role="status">{pending ? SAVE[state] : 'Thầy cô chơi thử nên không lưu kết quả.'}</p>
        <Link className="btn main" data-tut="ve-ban-do" aria-disabled={!settled} href={pending ? `/?xong=${no}` : '/#hoi-cho'} onClick={e => { if (settled) stage.api.emit('ve-ban-do'); else e.preventDefault() }}>Về bản đồ</Link>
      </div>
      {guide && settled && enjoyed && <Tutorial stage={stage} steps={steps(medals)} mode="spotlight" />}
    </section>
  )
}
