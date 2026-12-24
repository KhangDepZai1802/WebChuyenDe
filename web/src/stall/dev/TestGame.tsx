'use client'
import { useParams } from 'next/navigation'
import { useState } from 'react'
import type { Medals } from '@/lib/progress'
import { PlayFrame } from '../PlayFrame'
import { PosterFrame } from '../PosterFrame'
import type { GameModule, GameProps } from '../types'

const TURNS = 3
const center: React.CSSProperties = { height: '100%', display: 'grid', placeContent: 'center', justifyItems: 'center', gap: 14, textAlign: 'center', fontWeight: 700 }

function Game({ mode, script, tutorial, map, coach, onFinish }: GameProps) {
  const [turn, setTurn] = useState(0), [medals, setMedals] = useState(2), left = TURNS - turn
  function spin() {
    setTurn(turn + 1)
    tutorial.emit('quay')
    if (left === 1) tutorial.emit('het-luot')
  }
  const last = turn === 0 ? '…' : script ? String(script[(turn - 1) % script.length]) : 'trúng'
  return (
    <PlayFrame map={map} coach={coach}
      view={
        <div style={center}>
          <p data-testid="con-lai">Còn {left} lượt</p>
          <p data-testid="ket-qua" data-tut="ket-qua">Vừa quay: {last}</p>
          {mode === 'real' && <label>Huy chương muốn thử <select value={medals} onChange={e => setMedals(Number(e.target.value))}>{[0, 1, 2, 3].map(n => <option key={n}>{n}</option>)}</select></label>}
        </div>
      }
      action={left > 0
        ? <button className="btn main" data-tut="quay" onClick={spin}>Quay</button>
        : <button className="btn main" data-tut="xong" onClick={() => { tutorial.emit('xong'); onFinish({ medals: medals as Medals, stats: { luot: TURNS } }) }}>Kết thúc</button>} />
  )
}

/** Gian thử đặt ở nhiều số, tên lấy theo địa chỉ. */
function Poster({ actions }: { actions: React.ReactNode }) {
  const { so } = useParams<{ so: string }>()
  return <PosterFrame no={Number(so)} rule="Gian thử: quay 3 lượt rồi bấm Kết thúc." scene={null} actions={actions} />
}

const TestGame: GameModule = {
  Poster,
  Game,
  practiceSteps: [
    { say: 'Chào em! Mình chơi thử một lượt nha. Gom được huy chương thì thắng!', wait: 'next', art: 'medal' },
    { say: 'Em bấm nút QUAY nhé!', target: 'quay', wait: { event: 'quay' } },
    { say: 'Kết quả hiện ở đây nè. Trúng rồi!', target: 'ket-qua', wait: 'next' },
    { say: 'Em giỏi lắm! Giờ mình chơi thật nha!', wait: 'next' },
  ],
  practiceScript: ['trúng'],
  coachSteps: [
    { say: 'Em quay đủ 3 lượt nhé, mình đi cùng em!', target: 'quay', wait: { event: 'het-luot' } },
    { say: 'Hết lượt rồi, em bấm Kết thúc nha!', target: 'xong', wait: { event: 'xong' } },
  ],
}
export default TestGame
