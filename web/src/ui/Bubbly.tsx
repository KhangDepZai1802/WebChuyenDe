import css from './bubbly.module.css'

const CANDY = ['#ff4b5c', '#ffb800', '#22b573', '#2e8bf0', '#9a5be8', '#ff6fae', '#ff7f2a']

/** Chữ bong bóng nhiều màu, cùng kiểu với tên bài 3D ở trang chủ. */
export function Bubbly({ text, className = '' }: { text: string; className?: string }) {
  let n = 0
  return (
    <span className={`${css.bubbly} ${className}`}>
      <span className="sr">{text}</span>
      <span aria-hidden="true">{text.split(' ').map((word, i) => <span key={i} className={css.word}>{[...word].map(ch => { const k = n++; return <i key={k} data-v={/v/i.test(ch) || undefined} style={{ color: CANDY[k % 7], '--n': k } as React.CSSProperties}>{ch}</i> })}</span>)}</span>
    </span>
  )
}
