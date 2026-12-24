'use client'
import { useEffect, useRef, useState } from 'react'
import { isValidPassword, isValidUsername, normalizeUsername, suggestPassword } from '@/lib/account'
import { deleteStudent, updateStudent } from './actions'
import teacher from '../teacher.module.css'
import css from './accounts.module.css'

export type Student = { id: string; name: string; username: string }
const WHY = { taken: 'Tên đăng nhập này đã có người dùng.', invalid: 'Thông tin chưa đúng quy định.', failed: 'Chưa lưu được, thử lại nhé.' }

/** Thông tin mới của em; `password` chỉ có khi vừa đặt lại; null là đã xóa. */
export type SlipChange = { name: string; username: string; password?: string } | null

export function EditStudent({ student, onClose, onChanged }: { student: Student; onClose(): void; onChanged(change: SlipChange): void }) {
  const box = useRef<HTMLDialogElement>(null)
  const [name, setName] = useState(student.name)
  const [username, setUsername] = useState(student.username)
  const [password, setPassword] = useState('')
  const [why, setWhy] = useState('')
  const [busy, setBusy] = useState(false)
  const [asking, setAsking] = useState(false)
  useEffect(() => box.current?.showModal(), [])

  async function save(e: React.FormEvent) {
    e.preventDefault()
    if (busy) return
    if (!name.trim()) return setWhy('Thiếu tên hiển thị.')
    if (!isValidUsername(username)) return setWhy('Tên đăng nhập cần 3 đến 20 ký tự: chữ thường không dấu, số, dấu chấm.')
    if (password && !isValidPassword(password)) return setWhy('Mật khẩu cần ít nhất 6 ký tự.')
    const patch = {
      ...(name.trim() !== student.name && { name: name.trim() }),
      ...(username !== student.username && { username }),
      ...(password && { password }),
    }
    if (!Object.keys(patch).length) return onClose()
    setBusy(true)
    const r = await updateStudent(student.id, patch).catch(() => 'failed' as const)
    setBusy(false)
    if (r === 'ok') onChanged({ name: name.trim(), username, password: password || undefined })
    else setWhy(WHY[r])
  }
  async function remove() {
    if (busy) return
    setBusy(true)
    const r = await deleteStudent(student.id).catch(() => 'failed' as const)
    setBusy(false)
    if (r === 'ok') onChanged(null)
    else setWhy('Chưa xóa được, thử lại nhé.')
  }

  return (
    <dialog ref={box} className={css.dialog} onClose={onClose} aria-label={`Sửa ${student.name}`}>
      {asking ? (
        <div className={css.form}>
          <h2>Xóa {student.name}?</h2>
          <p>Mọi huy chương của em sẽ mất và không lấy lại được.</p>
          {why && <p className={teacher.bad} role="alert">{why}</p>}
          <div className={teacher.row}>
            <button className="btn" onClick={() => setAsking(false)} autoFocus>Không xóa</button>
            <button className="btn danger" onClick={remove} disabled={busy}>Xóa hẳn</button>
          </div>
        </div>
      ) : (
        <form className={css.form} onSubmit={save}>
          <h2>Sửa tài khoản</h2>
          <label>Tên hiển thị<input className={teacher.input} value={name} maxLength={60} onChange={e => setName(e.target.value)} /></label>
          <label>Tên đăng nhập<input className={teacher.input} value={username} maxLength={20} autoCapitalize="none" spellCheck={false} onChange={e => setUsername(normalizeUsername(e.target.value))} /></label>
          <label>
            Mật khẩu mới
            <span className={css.gen}>
              <input className={teacher.input} value={password} maxLength={72} autoCapitalize="none" spellCheck={false} placeholder="Để trống nếu không đổi" autoComplete="off" onChange={e => setPassword(e.target.value)} />
              <button type="button" className="btn" onClick={() => setPassword(suggestPassword())}>Gợi ý</button>
            </span>
          </label>
          {why && <p className={teacher.bad} role="alert">{why}</p>}
          <div className={teacher.row}>
            <button className="btn main" disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu'}</button>
            <button type="button" className="btn" onClick={onClose}>Thôi</button>
            <button type="button" className={css.del} onClick={() => { setWhy(''); setAsking(true) }}>Xóa tài khoản</button>
          </div>
        </form>
      )}
    </dialog>
  )
}
