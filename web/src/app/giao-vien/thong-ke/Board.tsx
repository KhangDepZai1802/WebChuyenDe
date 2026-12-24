'use client'
import { useState } from 'react'
import { plain } from '@/lib/account'
import { GAMES } from '@/lib/games'
import type { Medals as Count, Row } from '@/lib/progress'
import { Medal, Medals } from '@/ui/Medals'
import teacher from '../teacher.module.css'
import css from './board.module.css'

type Line = Row & { rank: number; when: string; best: Record<number, Count> }

export function Board({ rows }: { rows: Line[] }) {
  const [query, setQuery] = useState('')
  const q = plain(query.trim()), shown = rows.filter(r => plain(r.name).includes(q))
  return (
    <>
      <h1>Thống kê</h1>
      <div className={css.top}>
        <p className={css.sum}>
          <span>Cả lớp: {rows.length} em</span>
          <span>Đã xong 11 gian: {rows.filter(r => r.done === 11).length}</span>
          <span>Chưa bắt đầu: {rows.filter(r => r.done === 0).length}</span>
        </p>
        <input className={teacher.input} type="search" aria-label="Tìm tên" placeholder="Tìm tên…" value={query} onChange={e => setQuery(e.target.value)} />
      </div>
      <section className={teacher.panel}>
        <div className={css.head} aria-hidden="true"><span>Hạng</span><span>Tên</span><span>Huy chương</span><span>Đã qua</span><span>Lượt chơi</span><span>Chơi gần nhất</span></div>
        {rows.length === 0 && <p className={teacher.note}>Lớp chưa có em nào. Vào trang Tài khoản để thêm học sinh.</p>}
        {rows.length > 0 && shown.length === 0 && <p className={teacher.note}>Không có em nào tên như vậy.</p>}
        <ol className={css.list} aria-label="Xếp hạng">
          {shown.map(r => (
            <li key={r.id}>
              <details>
                <summary>
                  <span data-c="rank" className={`${css.rank} ${r.total > 0 && r.rank <= 3 ? css['r' + r.rank] : ''}`}>{r.rank}</span>
                  <b data-c="name">{r.name}</b>
                  <span className={css.medal}><Medal size={18} />{r.total}/33</span>
                  <span className={css.num}>{r.done}/11<i> gian</i></span>
                  <span className={css.num}>{r.plays}<i> lượt</i></span>
                  <span className={css.when}>{r.when}</span>
                </summary>
                <ul className={css.games}>
                  {GAMES.map(g => {
                    const n = r.best[g.no]
                    return (
                      <li key={g.no} aria-label={`Gian ${g.no} ${g.name}: ${n === undefined ? 'chưa chơi' : `${n} huy chương`}`} style={{ '--c': `var(--k${g.zone})` } as React.CSSProperties}>
                        <b>{g.no}</b><span>{g.name}</span>{n === undefined ? <i>chưa chơi</i> : <Medals n={n} size={17} />}
                      </li>
                    )
                  })}
                </ul>
              </details>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
