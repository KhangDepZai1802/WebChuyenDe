import type { ReactNode } from 'react'
import css from './play.module.css'

type Props = {
  /** Cảnh của trò. Lời nhắc nằm ở đáy khung này nên đừng để thứ quan trọng sát đáy. */
  view: ReactNode
  info?: ReactNode
  board?: ReactNode
  /** Nút hoặc lời dặn của lúc này. Điện thoại dọc thì nằm cạnh bản đồ nhỏ, vừa tầm ngón cái. */
  action: ReactNode
  map: ReactNode
  coach: ReactNode
  /** Đáy cảnh là chỗ em phải bấm: điện thoại dọc thấp thì lời nhắc thay cho lời dặn ở `action`, khỏi che. */
  busy?: boolean
  /** Đáy cảnh có thứ em cần nhìn: lời nhắc nằm trên đỉnh cảnh. */
  coachTop?: boolean
  /** Phần nút cần cả bề ngang: tạm cất bản đồ nhỏ. */
  wide?: boolean
  /** Cảnh phủ cả màn chơi, cất hết phần còn lại. */
  full?: boolean
}
/** Bố cục màn chơi cho laptop, điện thoại dọc và điện thoại ngang. */
export function PlayFrame({ view, info, board, action, map, coach, busy, coachTop, wide, full }: Props) {
  return (
    <div className={css.frame} data-busy={busy || undefined} data-coach={coachTop ? 'top' : undefined} data-wide={wide || undefined} data-full={full || undefined}>
      <div className={css.view} data-tut="canh">{view}</div>
      {info && <div className={css.info}>{info}</div>}
      {board && <div className={css.tab}>{board}</div>}
      <div className={css.act}>{action}</div>
      <div className={css.map}>{map}</div>
      {coach && <div className={css.coach}>{coach}</div>}
    </div>
  )
}
