'use client'
import css from './hero.module.css'

export type HeroClip = 'Idle' | 'Wave' | 'Walk' | 'Cheer'

/** Chỗ đứng của Tí Nghé. Bản 3D được lắp vào ở phần tài sản 3D. */
export function HeroSlot({ size = 230 }: { clip?: HeroClip; size?: number }) {
  return <div className={css.slot} style={{ width: size, height: size }} aria-hidden="true" />
}
