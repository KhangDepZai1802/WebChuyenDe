import type { ReactNode } from 'react'
import { GAMES } from '@/lib/games'
import css from './poster.module.css'

type Props = { no: number; rule: string; scene: ReactNode; actions: ReactNode; /** Hình minh họa nhỏ dưới câu luật. */ children?: ReactNode }

/** Poster: cảnh chiếm cả màn hình, chữ và nút nằm bên trên. Cảnh 3D đọc `data-poster-words` để nằm gọn giữa hai khối chữ. */
export function PosterFrame({ no, rule, scene, actions, children }: Props) {
  return (
    <div className={css.poster}>
      <div className={css.scene}>{scene}</div>
      <div className={css.txt}>
        <div className={css.top}><span className={css.no} aria-hidden="true">{no}</span><h1 data-poster-words>{GAMES[no - 1].name}</h1></div>
        <div className={css.bot}><div className={css.rule} data-poster-words><p>{rule}</p>{children}</div><div className={css.actions}>{actions}</div></div>
      </div>
    </div>
  )
}
