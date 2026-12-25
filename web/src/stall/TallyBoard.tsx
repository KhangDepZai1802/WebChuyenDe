import type { CSSProperties } from 'react'
import { tally as marks, TALLY_HEIGHT } from './tally'
import css from './tally.module.css'

export type TallyRow = { name: string; color: string; deep: string; ink?: string }
type Props = {
  head: string
  rows: TallyRow[]
  tally: readonly number[]
  /** wait: chờ quay. mark: em chọn màu. fill: em điền số lần. done: đúng hết. */
  mode: 'wait' | 'mark' | 'fill' | 'done'
  guess: readonly number[]
  checked: readonly (boolean | null)[]
  /** Hàng vừa chạm sai, `misses` tăng thì rung lại. */
  missed: number | null
  misses: number
  onMark(row: number): void
  onGuess(row: number, by: 1 | -1): void
}

/** Bảng kiểm đếm trên trang vở ô ly: em tự gạch vạch, cuối trò tự đổi vạch thành số. */
export function TallyBoard({ head, rows, tally, mode, guess, checked, missed, misses, onMark, onGuess }: Props) {
  return (
    <table className={css.board} data-mode={mode} data-rows={rows.length} data-tut={mode === 'mark' || mode === 'fill' ? 'buoc-ke' : undefined}>
      <thead><tr><th>{head}</th><th>Vạch đếm</th><th>Số lần</th></tr></thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={r.name} data-tut={`hang-${i}`} data-ok={mode === 'done' ? true : checked[i] ?? undefined} style={{ '--k': r.color, '--d': r.deep, '--t': r.ink ?? '#fff' } as CSSProperties}>
            <td>
              <button className={css.chip} data-tut={`o-${i}`} data-miss={missed === i ? misses % 2 : undefined} disabled={mode !== 'mark'} onClick={() => onMark(i)}><span><i aria-hidden="true" />{r.name}</span></button>
            </td>
            <td><Marks n={tally[i]} /></td>
            <td>
              {mode === 'fill' ? (
                <div className={css.step}>
                  <button aria-label={`${r.name} bớt 1`} onClick={() => onGuess(i, -1)}>−</button>
                  <output aria-label={`Số lần ${r.name}`}>{guess[i]}</output>
                  <button aria-label={`${r.name} thêm 1`} onClick={() => onGuess(i, 1)}>+</button>
                </div>
              ) : mode === 'done' ? <output aria-label={`Số lần ${r.name}`}>{tally[i]}</output> : <span className={css.blank} aria-hidden="true">?</span>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function Marks({ n }: { n: number }) {
  const { lines, width } = marks(n)
  return <svg className={css.marks} viewBox={`0 0 ${width} ${TALLY_HEIGHT}`} role="img" aria-label={`${n} vạch`}>{lines.map((l, i) => <line key={i} pathLength={1} {...l} />)}</svg>
}
