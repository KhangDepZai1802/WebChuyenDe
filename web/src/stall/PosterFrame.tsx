import type { ReactNode } from 'react'
import { GAMES } from '@/lib/games'
import css from './poster.module.css'

/** Poster: cảnh chiếm cả màn hình, chữ và nút nằm bên trên. */
export function PosterFrame({ no, rule, scene, actions }: { no: number; rule: string; scene: ReactNode; actions: ReactNode }) {
  return (
    <div className={css.poster}>
      <div className={css.scene}>{scene}</div>
      <div className={css.txt}>
        <div className={css.top}><span className={css.no} aria-hidden="true">{no}</span><h1>{GAMES[no - 1].name}</h1></div>
        <div className={css.bot}><p>{rule}</p><div className={css.actions}>{actions}</div></div>
      </div>
    </div>
  )
}
