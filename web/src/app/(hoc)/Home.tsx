'use client'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { LESSON } from '@/content/lesson'
import { Buddy, useTalk } from '@/home/Buddy'
import { LessonBoard, type BoardHandle } from '@/home/LessonBoard'
import { hello, nudges, poke, type Man } from '@/home/lines'
import { usePager } from '@/home/usePager'
import type { Progress } from '@/lib/progress'
import type { User } from '@/lib/session'
import { useFreshProgress } from '@/lib/useFreshProgress'
import { SoundButton } from '@/sound/SoundButton'
import { useSong } from '@/sound/useSong'
import type { Landing } from '@/three/landing'
import { Bubbly } from '@/ui/Bubbly'
import { SaveNotice } from '@/ui/SaveNotice'
import { SignOutButton } from '@/ui/SignOutButton'
import { useRevive } from '@/ui/useRevive'
import { FairSection, type FairHandle } from './FairSection'
import css from './home.module.css'

const IDS = ['ten-bai', 'bai-hoc', 'hoi-cho'] as const, NAMES = ['Tên bài', 'Bài học', 'Bản đồ']
const TOUCH = '(hover: none)'
const watchTouch = (f: () => void) => { const m = matchMedia(TOUCH); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }
/** Mây khép lại giữa màn 2 và 3: x, y tính theo phần trăm khung, w là bề rộng, from là hướng bay vào. */
const PUFFS = [[8, 12, 70, -1], [46, 4, 66, -1], [88, 14, 72, 1], [20, 40, 78, -1], [66, 34, 80, 1], [98, 46, 70, 1], [4, 68, 76, -1], [42, 66, 84, -1], [82, 72, 82, 1], [22, 94, 80, -1], [62, 96, 84, 1], [100, 96, 74, 1]] as const

/** Trang chủ: ba màn, mỗi cú lăn chuột hay cú vuốt là một màn. */
export function Home({ user, progress, justDone, toMap, song }: { user: User; progress: Progress; justDone: number | null; toMap: boolean; /** Nhạc nền; chưa có tệp nhạc thì trang chủ không cần nút Tiếng. */ song: string | null }) {
  const teacher = user.role === 'teacher'
  useFreshProgress(user.id, progress.plays)
  useSong(song)
  const root = useRef<HTMLElement>(null), scene = useRef<HTMLDivElement>(null), veil = useRef<HTMLDivElement>(null), board = useRef<BoardHandle>(null), fair = useRef<FairHandle>(null), land = useRef<Landing | null>(null), at = useRef(toMap ? 2 : 0)
  const [look, setLook] = useState<'loading' | 'ready' | 'none'>('loading'), [mapSettled, setMapSettled] = useState(false)
  const talk = useTalk(), { tell } = talk, { round, lost } = useRevive()
  const touch = useSyncExternalStore(watchTouch, () => matchMedia(TOUCH).matches, () => false)

  const onMove = useCallback((p: number) => {
    at.current = p
    const el = root.current!
    land.current?.setProgress(p)
    fair.current?.show(p > 1.5)
    veil.current!.style.setProperty('--c', Math.max(0, 1 - Math.abs(p - 1.5) * 2).toFixed(4))
    veil.current!.style.visibility = p > 1 && p < 2 ? 'visible' : 'hidden'
    el.style.setProperty('--p', p.toFixed(4))
    el.dataset.xem = p > 1.5 ? 'ban-do' : 'canh'
  }, [])
  const { index, moving, go } = usePager(root, IDS, toMap ? 2 : 0, onMove)
  const man = index as Man

  // cảnh 3D hai màn đầu; em vào thẳng bản đồ thì để bản đồ tải xong trước
  const wantScene = index < 2 || mapSettled
  useEffect(() => {
    if (!wantScene || !scene.current) return
    let gone = false
    import('@/three/landing')
      .then(m => (gone ? null : m.createLanding(scene.current!, {
        onBoard: (r, dx, dy) => board.current?.put(r, dx, dy),
        onPoke: name => { const text = poke(name); if (text) tell({ text, clip: 'Cheer' }) },
        onLost: () => { setLook('none'); lost() }, // hiện chữ và nền thay thế trong lúc dựng lại
      })))
      .then(l => {
        if (!l) return
        if (gone) return l.dispose()
        land.current = l
        l.setProgress(at.current)
        setLook('ready')
      })
      .catch(e => {
        console.warn('Không dựng được cảnh 3D trang chủ.', e)
        if (!gone) setLook('none')
      })
    return () => {
      gone = true
      land.current?.dispose()
      land.current = null
    }
  }, [wantScene, tell, round, lost])

  // tới màn nào Tí Nghé nói câu của màn đó
  const who = { name: user.name, teacher, progress, touch }, line = hello(man, who)
  useEffect(() => {
    if (moving) return
    const t = setTimeout(() => tell({ text: line }), 30)
    return () => clearTimeout(t)
  }, [moving, line, tell])

  return (
    <main ref={root} className={css.home} data-man={index} data-xem="canh" data-canh={look} data-dang-chuyen={moving || undefined}>
      <div ref={scene} className={css.scene} />
      <section className={css.name} aria-label="Tên bài" inert={index !== 0}>
        <h1><Bubbly text={LESSON.title} /></h1>
      </section>
      <section className={css.lesson} aria-label="Bài học" inert={index !== 1}>
        <LessonBoard ref={board} on={index === 1 && !moving} flat={look !== 'ready'} onDraw={n => { if (n === 1) tell({ text: 'Quả đầu tiên! Em xem, bảng đã có thêm một vạch rồi đó.', clip: 'Cheer' }); else if (n === 10) tell({ text: 'Bốc 10 lần rồi! Màu nào nhiều banh hơn thì hay ra hơn, đúng chưa?', clip: 'Cheer' }) }} />
      </section>
      <section className={css.mapMan} aria-label="Bản đồ hội chợ" inert={index !== 2}>
        <FairSection ref={fair} load={index === 2 || look !== 'loading'} progress={progress} teacher={teacher} justDone={justDone} onSay={tell} onSettled={() => setMapSettled(true)} />
      </section>
      <div ref={veil} className={css.veil} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh đã nén sẵn */}
        {PUFFS.map(([x, y, w, d], i) => <img key={i} src="/images/may.webp" alt="" style={{ left: `${x}%`, top: `${y}%`, '--w': w, '--d': d, '--i': i } as React.CSSProperties} />)}
      </div>
      <header className={css.top} data-giu>
        <p>Chào <b>{user.name}</b></p>
        <nav>
          {teacher && <><Link className="btn" href="/giao-vien/thong-ke">Thống kê</Link><Link className="btn" href="/giao-vien/tai-khoan">Tài khoản</Link></>}
          {song && <SoundButton />}
          <SignOutButton userId={user.id} />
        </nav>
      </header>
      <div className={css.note}><SaveNotice userId={user.id} /></div>
      <nav className={css.dots} aria-label="Các màn" data-giu>
        {NAMES.map((n, i) => <button key={n} aria-label={n} aria-current={i === index ? 'step' : undefined} onClick={() => go(i)}><span>{n}</span></button>)}
      </nav>
      {index < 2 && <button className={css.cue} data-giu onClick={() => go(index + 1)}><span>{touch ? 'Vuốt lên' : 'Cuộn xuống'}</span><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={touch ? 'M5 15l7-7 7 7' : 'M5 9l7 7 7-7'} /></svg></button>}
      <Buddy talk={talk} who={who} nudges={nudges(man, who)} onGo={go} quiet={moving} />
    </main>
  )
}
