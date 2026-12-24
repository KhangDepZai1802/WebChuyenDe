'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import type { NewStudent } from './actions'
import { AddStudents } from './AddStudents'
import { EditStudent, type SlipChange, type Student } from './EditStudent'
import { Slips } from './Slips'
import teacher from '../teacher.module.css'
import css from './accounts.module.css'

export function Accounts({ students, usernames }: { students: Student[]; usernames: string[] }) {
  const router = useRouter()
  // Phiếu chỉ nằm trong bộ nhớ của trang này: rời trang là mất, vì mật khẩu không lưu lại ở đâu.
  const [slips, setSlips] = useState<NewStudent[]>([])
  const [editing, setEditing] = useState<Student | null>(null)
  const addSlips = (list: NewStudent[]) => {
    setSlips(old => [...old.filter(o => !list.some(n => n.username === o.username)), ...list])
    router.refresh()
  }
  /** Phiếu đang mở phải khớp với tài khoản vừa sửa hoặc xóa, không thì em cầm phiếu sai. */
  const syncSlips = (username: string, change: SlipChange) => {
    setSlips(old => {
      if (!change) return old.filter(o => o.username !== username)
      const { password, ...rest } = change
      if (old.some(o => o.username === username)) return old.map(o => (o.username === username ? { ...rest, password: password ?? o.password } : o))
      return password ? [...old, { ...rest, password }] : old
    })
    router.refresh()
  }

  return (
    <>
      <div className={css.screen}>
        <h1>Tài khoản học sinh</h1>
      </div>
      {slips.length > 0 && <Slips slips={slips} onClose={() => setSlips([])} />}
      <div className={css.screen}>
        <AddStudents usernames={usernames} onCreated={addSlips} />
        <section className={teacher.panel}>
          <h2>Cả lớp: {students.length} em</h2>
          {students.length === 0 && <p className={teacher.note}>Lớp chưa có em nào. Dán danh sách tên ở khung bên trên để bắt đầu.</p>}
          <ul className={css.list}>
            {students.map(s => (
              <li key={s.id}>
                <span><b>{s.name}</b><small>{s.username}</small></span>
                <button className="btn" onClick={() => setEditing(s)} aria-label={`Sửa ${s.name}`}>Sửa</button>
              </li>
            ))}
          </ul>
        </section>
      </div>
      {editing && (
        <EditStudent key={editing.id} student={editing} onClose={() => setEditing(null)}
          onChanged={change => { setEditing(null); syncSlips(editing.username, change) }} />
      )}
    </>
  )
}
