import { MEDAL_SHAPE, MEDAL_VIEWBOX } from './medalShape'

export function Medal({ on = true, size = 20 }: { on?: boolean; size?: number }) {
  return (
    <svg viewBox={MEDAL_VIEWBOX} width={size} height={size * 1.2} aria-hidden="true" style={on ? undefined : { filter: 'grayscale(1) brightness(1.2)', opacity: 0.45 }}
      dangerouslySetInnerHTML={{ __html: MEDAL_SHAPE }} />
  )
}

export function Medals({ n, size }: { n: number; size?: number }) {
  return <span style={{ display: 'inline-flex', flex: 'none' }} aria-hidden="true">{[1, 2, 3].map(i => <Medal key={i} on={i <= n} size={size} />)}</span>
}
