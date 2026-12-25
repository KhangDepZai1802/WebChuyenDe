'use client'
import { useSyncExternalStore } from 'react'
import { play, setSound, soundOn, watchSound } from './sound'
import css from './sound.module.css'

/** Nút Tiếng: bật tắt mọi tiếng và nhạc nền. */
export function SoundButton() {
  const on = useSyncExternalStore(watchSound, soundOn, () => false)
  function flip() {
    setSound(!on)
    play('dung')
  }
  return (
    <button className={css.button} data-tieng aria-label="Tiếng" aria-pressed={on} title={on ? 'Đang bật tiếng' : 'Đang tắt tiếng'} onClick={flip}>
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" />
        {on ? <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.2a8.2 8.2 0 0 1 0 11.6" /> : <path d="M16 9.5l5 5M21 9.5l-5 5" />}
      </svg>
    </button>
  )
}
