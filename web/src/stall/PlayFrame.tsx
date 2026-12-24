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
}
/** Bố cục màn chơi cho laptop, điện thoại dọc và điện thoại ngang. */
export function PlayFrame({ view, info, board, action, map, coach }: Props) {
  return (
    <div className={css.frame}>
      <div className={css.view} data-tut="canh">{view}{coach && <div className={css.coach}>{coach}</div>}</div>
      {info && <div className={css.info}>{info}</div>}
      {board && <div className={css.tab}>{board}</div>}
      <div className={css.act}>{action}</div>
      <div className={css.map}>{map}</div>
    </div>
  )
}
