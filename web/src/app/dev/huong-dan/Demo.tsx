'use client'
import { useState } from 'react'
import { createStage } from '@/tutorial/stage'
import { Tutorial } from '@/tutorial/Tutorial'
import type { TutorialStep } from '@/tutorial/types'

const STEPS: TutorialStep[] = [
  { say: 'Chào em! Gom được huy chương thì thắng nha!', wait: 'next', art: 'medal' },
  { say: 'Em bấm nút TRÊN nhé, để mình cùng khởi động nào!', target: 'tren', wait: { event: 'tren' } },
  { say: 'Giỏi quá! Giờ tới nút GIỮA.', target: 'giua', wait: { event: 'giua' } },
  { say: 'Còn một nút nằm tít bên dưới.', target: 'xa', wait: { event: 'xa' } },
  { say: 'Đây là chỗ xem kết quả của em.', target: 'ket-qua', wait: 'next' },
]

const LOST: TutorialStep[] = [{ say: 'Em bấm vào cái nút chưa hiện ra này nhé!', target: 'khong-co', wait: { event: 'khong-co' } }]

const WATCH: TutorialStep[] = [{ say: 'Em ngồi xem chỗ này nhé!', target: 'giua', wait: { event: 'xem-xong', watch: true } }]
const SETS = { 'mat-nut': LOST, 'ngoi-xem': WATCH }
export type StepSet = keyof typeof SETS

export function Demo({ mode, set }: { mode: 'spotlight' | 'coach'; set?: StepSet }) {
  const [stage] = useState(createStage)
  const [counts, setCounts] = useState<Record<string, number>>({ tren: 0, giua: 0, xa: 0 })
  const button = (id: string, text: string) => (
    <p style={{ textAlign: 'center' }}>
      <button className="btn main" data-tut={id} onClick={() => { setCounts(c => ({ ...c, [id]: c[id] + 1 })); stage.api.emit(id) }}>{text}</button>{' '}
      <span data-count={id}>{counts[id]}</span>
    </p>
  )
  return (
    <main style={{ padding: 16, background: 'linear-gradient(#79d3ec, #ffe487, #ff8f9c)' }}>
      {mode === 'coach' && <Tutorial stage={stage} steps={STEPS.slice(1)} mode="coach" />}
      {button('tren', 'Nút TRÊN')}
      <div style={{ height: '36vh' }} />
      {button('giua', 'Nút GIỮA')}
      <div style={{ height: '110vh' }} />
      {button('xa', 'Nút XA')}
      <p data-tut="ket-qua" style={{ width: 'fit-content', margin: '20px auto' }}>Kết quả: {counts.tren + counts.giua + counts.xa}</p>
      {mode === 'spotlight' && <Tutorial stage={stage} steps={set ? SETS[set] : STEPS} mode="spotlight" />}
    </main>
  )
}
