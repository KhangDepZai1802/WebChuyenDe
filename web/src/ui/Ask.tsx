'use client'
import { useEffect, useRef } from 'react'

/** Hộp hỏi lại. Bấm Esc hoặc nút đầu tiên là ở lại. */
export function Ask({ text, stay, leave, onStay, onLeave }: { text: string; stay: string; leave: string; onStay(): void; onLeave(): void }) {
  const box = useRef<HTMLDialogElement>(null)
  useEffect(() => { box.current!.showModal() }, [])
  return (
    <dialog ref={box} className="ask" onCancel={e => { e.preventDefault(); onStay() }}>
      <p>{text}</p>
      <div>
        <button className="btn main" onClick={onStay}>{stay}</button>
        <button className="btn" onClick={onLeave}>{leave}</button>
      </div>
    </dialog>
  )
}
