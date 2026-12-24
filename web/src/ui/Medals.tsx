/** Ba huy chương cỏ bốn lá, chưa được thì xám. */
export function Medal({ on = true, size = 20 }: { on?: boolean; size?: number }) {
  return (
    <svg viewBox="0 0 40 48" width={size} height={size * 1.2} aria-hidden="true" style={on ? undefined : { filter: 'grayscale(1) brightness(1.2)', opacity: 0.45 }}>
      <path d="M9 0h9l5 15-8 4zM31 0h-9l-5 15 8 4z" fill="#e3364a" />
      <path d="M13 0h5l4 13-4 2zM27 0h-5l-4 13 4 2z" fill="#ff7f8d" />
      <circle cx="20" cy="31" r="16" fill="#e09a14" />
      <circle cx="20" cy="30" r="15" fill="#ffd04a" />
      <circle cx="20" cy="30" r="11.5" fill="#ffe487" />
      <g fill="#2f9e57"><circle cx="16.4" cy="26.4" r="4.1" /><circle cx="23.6" cy="26.4" r="4.1" /><circle cx="16.4" cy="33.6" r="4.1" /><circle cx="23.6" cy="33.6" r="4.1" /></g>
      <path d="M20 30q1 6 4 8" stroke="#2f9e57" strokeWidth="2" fill="none" />
    </svg>
  )
}

export function Medals({ n, size }: { n: number; size?: number }) {
  return <span style={{ display: 'inline-flex', flex: 'none' }} aria-hidden="true">{[1, 2, 3].map(i => <Medal key={i} on={i <= n} size={size} />)}</span>
}
