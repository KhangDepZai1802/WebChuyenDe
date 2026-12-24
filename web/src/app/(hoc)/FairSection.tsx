'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { GAMES } from '@/lib/games'
import type { Progress } from '@/lib/progress'
import { mapState, stallState, type FairMap } from '@/three/fairTypes'
import type { Stage } from '@/tutorial/stage'
import { FairMapView } from '@/ui/FairMapView'
import { Medals } from '@/ui/Medals'
import css from './home.module.css'
import { StallList } from './StallList'

type Say = { text: string; medals?: number; replay?: number }

export function FairSection({ progress, teacher, justDone, stage }: { progress: Progress; teacher: boolean; justDone: number | null; stage: Stage }) {
  const router = useRouter(), section = useRef<HTMLElement>(null)
  const [near, setNear] = useState(justDone !== null) // chỉ tải bản đồ khi sắp cuộn tới
  const [map, setMap] = useState<'loading' | 'ready' | 'none'>('loading')
  const [say, setSay] = useState<Say | null>(null)
  const state = useMemo(() => mapState(progress, teacher), [progress, teacher])

  useEffect(() => {
    const watch = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) setNear(true) }, { rootMargin: '500px' })
    watch.observe(section.current!)
    return () => watch.disconnect()
  }, [])
  // dọn ?xong khỏi địa chỉ để tải lại trang không diễn lại lần nữa
  useEffect(() => {
    if (justDone !== null) section.current!.scrollIntoView({ behavior: 'instant' })
    if (location.search) history.replaceState(null, '', location.pathname)
  }, [justDone])
  // lời nhắc tự tắt, trừ khi có nút để bấm
  useEffect(() => {
    if (!say || say.replay) return
    const t = setTimeout(() => setSay(null), 6000)
    return () => clearTimeout(t)
  }, [say])

  function pick(no: number) {
    const st = stallState(state, no), medals = progress.best[no] ?? 0
    stage.api.emit(`gian-${no}`)
    if (st === 'now' || st === 'open') router.push(`/gian/${no}`)
    else if (st === 'lock') setSay({ text: `Chơi xong gian ${progress.current} trước đã nhé!` })
    else setSay({ text: `${GAMES[no - 1].name}: em được ${medals} huy chương.`, medals, replay: progress.current === null ? no : undefined })
  }

  function onReady(m: FairMap | null) {
    setMap(m ? 'ready' : 'none')
    if (m && justDone !== null) void m.advance(justDone, progress.current ?? justDone)
  }

  return (
    <section id="hoi-cho" ref={section} className={css.fair}>
      <h2>Khu Hội Chợ Toán Học</h2>
      {map === 'none'
        ? <p className={css.noMap}>Máy này chưa hiện được bản đồ 3D. Em chọn gian ở bảng bên dưới nhé.</p>
        : <div className={css.map}>{near && <FairMapView className={css.fill} state={state} onPick={pick} onReady={onReady} />}{map === 'loading' && <p className={css.loading}>Đang dựng hội chợ…</p>}</div>}
      <div className={css.sayWrap} role="status">
        {say && (
          <div className={css.say} key={say.text}>
            {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh nhỏ */}
            <img src="/images/ti-nghe.webp" alt="" width={76} height={76} />
            <p>{say.text}{say.medals !== undefined && <Medals n={say.medals} size={24} />}</p>
            {say.replay && <Link className="btn main" href={`/gian/${say.replay}`}>Chơi lại</Link>}
            <button className={css.close} aria-label="Đóng" onClick={() => setSay(null)}>×</button>
          </div>
        )}
      </div>
      <StallList state={state} onPick={pick} pointable={map === 'none'} />
    </section>
  )
}
