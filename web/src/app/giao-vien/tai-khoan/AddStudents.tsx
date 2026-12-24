'use client'
import { useRef, useState } from 'react'
import { isValidPassword, isValidUsername, normalizeUsername, parseNames, suggestPassword, suggestUsername } from '@/lib/account'
import { createStudents, type NewStudent } from './actions'
import teacher from '../teacher.module.css'
import css from './accounts.module.css'

type Draft = NewStudent & { key: number; error?: string }
const CHUNK = 5
const WHY = { taken: 'Tên đăng nhập này đã có người dùng', invalid: 'Thông tin chưa đúng quy định', failed: 'Chưa tạo được, thử lại nhé' }
let nextKey = 0

export function AddStudents({ usernames, onCreated }: { usernames: string[]; onCreated(list: NewStudent[]): void }) {
  const [text, setText] = useState('')
  const [drafts, setDrafts] = useState<Draft[]>([])
  const [progress, setProgress] = useState<string | null>(null)
  const busy = useRef(false) // chặn bấm đúp trước cả khi nút kịp mờ đi

  function preview() {
    const taken = new Set([...usernames, ...drafts.map(d => d.username)])
    const more = parseNames(text).map(name => {
      const username = suggestUsername(name, taken)
      taken.add(username)
      return { key: nextKey++, name: name.slice(0, 60), username, password: suggestPassword() }
    })
    setDrafts([...drafts, ...more])
    setText('')
  }
  const edit = (key: number, patch: Partial<Draft>) => setDrafts(list => list.map(d => (d.key === key ? { ...d, error: undefined, ...patch } : d)))

  const problemOf = (d: Draft) =>
    !d.name.trim() ? 'Thiếu tên'
      : !isValidUsername(d.username) ? 'Tên đăng nhập cần 3 đến 20 ký tự: chữ thường không dấu, số, dấu chấm'
        : usernames.includes(d.username) || drafts.some(o => o.key !== d.key && o.username === d.username) ? WHY.taken
          : !isValidPassword(d.password) ? 'Mật khẩu cần ít nhất 6 ký tự'
            : d.error
  const blocked = drafts.some(d => problemOf(d) && !d.error)

  async function create() {
    if (busy.current) return
    busy.current = true
    const list = drafts, made: NewStudent[] = [], failed: Draft[] = []
    for (let i = 0; i < list.length; i += CHUNK) {
      setProgress(`Đang tạo ${i} / ${list.length} em…`)
      const part = list.slice(i, i + CHUNK)
      const result = await createStudents(part.map(({ name, username, password }) => ({ name, username, password }))).catch(() => null)
      part.forEach((d, n) => {
        const r = result?.[n]
        if (r?.ok) made.push({ name: d.name.trim(), username: d.username, password: d.password })
        else failed.push({ ...d, error: WHY[r?.error ?? 'failed'] })
      })
    }
    setDrafts(failed)
    setProgress(null)
    busy.current = false
    if (made.length) onCreated(made)
  }

  return (
    <section className={teacher.panel}>
      <h2>Thêm học sinh</h2>
      <label className={css.paste}>
        Tên học sinh, mỗi dòng một em
        <textarea className={teacher.input} value={text} onChange={e => setText(e.target.value)} placeholder={'Nguyễn Minh An\nTrần Bảo Ngọc'} />
      </label>
      <div className={teacher.row}>
        <button className={`btn ${drafts.length ? '' : 'main'}`} onClick={preview} disabled={!text.trim() || progress !== null}>Xem trước</button>
        <span className={teacher.note}>Dán được từ Excel hoặc Zalo. Tên đăng nhập và mật khẩu được gợi ý sẵn, sửa được trước khi tạo.</span>
      </div>
      {drafts.length > 0 && (
        <>
          <ul className={css.drafts} aria-label="Xem trước">
            {drafts.map(d => {
              const why = problemOf(d)
              return (
                <li key={d.key}>
                  <label><span>Tên hiển thị</span><input className={teacher.input} value={d.name} maxLength={60} onChange={e => edit(d.key, { name: e.target.value })} /></label>
                  <label><span>Tên đăng nhập</span><input className={teacher.input} value={d.username} maxLength={20} autoCapitalize="none" spellCheck={false} onChange={e => edit(d.key, { username: normalizeUsername(e.target.value) })} /></label>
                  <label><span>Mật khẩu</span><input className={teacher.input} value={d.password} maxLength={72} autoCapitalize="none" spellCheck={false} onChange={e => edit(d.key, { password: e.target.value })} /></label>
                  <button className={css.x} aria-label={`Bỏ ${d.name}`} onClick={() => setDrafts(drafts.filter(o => o !== d))}>×</button>
                  {why && <p className={teacher.bad}>{why}</p>}
                </li>
              )
            })}
          </ul>
          <div className={teacher.row}>
            <button className="btn main" onClick={create} disabled={progress !== null || blocked}>{progress ? 'Đang tạo…' : `Tạo ${drafts.length} tài khoản`}</button>
            <span role="status" className={teacher.note}>{progress}</span>
          </div>
        </>
      )}
    </section>
  )
}
