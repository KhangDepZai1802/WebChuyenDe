'use client'
import type { NewStudent } from './actions'
import teacher from '../teacher.module.css'
import css from './accounts.module.css'

export function Slips({ slips, onClose }: { slips: NewStudent[]; onClose(): void }) {
  return (
    <section className={`${teacher.panel} ${css.slipPanel}`} aria-label="Phiếu tài khoản">
      <div className={css.screen}>
        <h2>Phiếu tài khoản: {slips.length} em</h2>
        <p className={teacher.bad}>In hoặc chép lại ngay. Rời trang này là không xem lại mật khẩu được nữa.</p>
        <div className={teacher.row}>
          <button className="btn main" onClick={() => window.print()}>In phiếu</button>
          <button className="btn" onClick={onClose}>Đã in xong, đóng phiếu</button>
        </div>
      </div>
      <ul className={css.slips}>
        {slips.map(s => (
          <li key={s.username}>
            <b>{s.name}</b>
            <dl><dt>Tên đăng nhập</dt><dd>{s.username}</dd><dt>Mật khẩu</dt><dd>{s.password}</dd></dl>
            <small>Hội Chợ Toán Học · Tí Nghé chờ em nhé!</small>
          </li>
        ))}
      </ul>
    </section>
  )
}
