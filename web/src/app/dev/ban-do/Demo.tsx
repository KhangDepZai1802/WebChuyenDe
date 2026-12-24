'use client'
import { useRef, useState } from 'react'
import type { Medals } from '@/lib/progress'
import type { FairMap, MapState } from '@/three/fairTypes'
import { FairMapView } from '@/ui/FairMapView'

const make = (done: Medals[]): MapState => ({ medals: Array.from({ length: 11 }, (_, i) => done[i] ?? null), current: done.length < 11 ? done.length + 1 : null, openAll: false })

export function Demo({ photo }: { photo: boolean }) {
  const [state, setState] = useState(() => ({ ...make([3, 2, 0]), openAll: photo }))
  const [on, setOn] = useState(true), [ready, setReady] = useState(false), [picked, setPicked] = useState(0)
  const map = useRef<FairMap | null>(null)
  async function win() {
    setState(make([3, 2, 0, 1]))
    await new Promise(r => setTimeout(r))
    await map.current?.advance(4, 5)
    setPicked(-1)
  }
  return (
    <main>
      <div style={{ height: photo ? '100svh' : 'calc(100svh - 60px)' }}>
        {on && <FairMapView className="full" hideHero={photo} state={state} onPick={setPicked} onReady={m => { map.current = m; setReady(true) }} />}
      </div>
      <style>{'.full { height: 100% }'}</style>
      <button className="btn" onClick={() => { setOn(!on); setReady(false) }}>{on ? 'Tắt' : 'Bật'}</button>
      <button className="btn" onClick={win}>Thắng gian 4</button>
      <button className="btn" onClick={() => setState({ ...state, openAll: true })}>Thầy cô</button>
      <output data-ready={ready}>{picked}</output>
    </main>
  )
}
