import { GAMES } from '@/lib/games'
import { stallState, stallText, type MapState } from '@/three/fairTypes'
import { Medals } from '@/ui/Medals'
import css from './home.module.css'

/** Bảng tên 11 gian, cũng là đường vào khi máy không hiện được 3D. Rà chuột vào tên thì gian đó nhún trên bản đồ. */
export function StallList({ state, onPick, onPoint }: { state: MapState; onPick(no: number): void; onPoint(no: number): void }) {
  return (
    <ol className={css.list} data-testid="bang-ten">
      {GAMES.map(g => {
        const st = stallState(state, g.no)
        return (
          <li key={g.no} data-state={st} style={{ '--c': `var(--k${g.zone})`, '--i': g.no } as React.CSSProperties}>
            <button onClick={() => onPick(g.no)} onPointerEnter={() => onPoint(g.no)} onFocus={() => onPoint(g.no)}>
              <b>{g.no}</b>
              <span>{g.name}<small>{stallText(state, g.no)}</small></span>
              {st === 'done' && <Medals n={state.medals[g.no - 1] ?? 0} size={16} />}
            </button>
          </li>
        )
      })}
    </ol>
  )
}
