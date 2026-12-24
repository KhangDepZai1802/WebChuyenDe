import { GAMES } from '@/lib/games'
import { stallState, stallText, type MapState } from '@/three/fairTypes'
import { Medals } from '@/ui/Medals'
import css from './home.module.css'

/** Bảng tên gian dưới bản đồ, cũng là đường vào khi máy không hiện được 3D. */
export function StallList({ state, onPick, pointable }: { state: MapState; onPick(no: number): void; pointable: boolean }) {
  return (
    <ol className={css.list} data-testid="bang-ten">
      {GAMES.map(g => {
        const st = stallState(state, g.no)
        return (
          <li key={g.no} data-state={st} style={{ '--c': `var(--k${g.zone})` } as React.CSSProperties}>
            <button onClick={() => onPick(g.no)} data-tut={pointable ? `gian-${g.no}` : undefined}>
              <b>{g.no}</b>
              <span>{g.name}<small>{stallText(state, g.no)}</small></span>
              {st === 'done' && <Medals n={state.medals[g.no - 1] ?? 0} size={17} />}
            </button>
          </li>
        )
      })}
    </ol>
  )
}
