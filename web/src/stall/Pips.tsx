const AT: Record<number, [number, number][]> = {
  1: [[20, 20]], 2: [[12, 12], [28, 28]], 3: [[11, 11], [20, 20], [29, 29]], 4: [[12, 12], [28, 12], [12, 28], [28, 28]],
  5: [[11, 11], [29, 11], [20, 20], [11, 29], [29, 29]], 6: [[12, 10], [28, 10], [12, 20], [28, 20], [12, 30], [28, 30]],
}
/** Mặt xí ngầu có `n` chấm. */
export const Pips = ({ n }: { n: number }) => (
  <svg viewBox="0 0 40 40" aria-hidden="true">
    <rect x="1" y="1" width="38" height="38" rx="10" fill="#fffdf6" />
    {AT[n].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={n === 1 ? 6.5 : 4.3} fill={n === 1 || n === 4 ? '#e3364a' : '#2d3368'} />)}
  </svg>
)
