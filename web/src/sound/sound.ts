import { TONES, type Tone } from './tones'

// Một công tắc cho cả web: tiếng của trò và nhạc nền. Tắt sẵn, máy nào bật thì máy đó nhớ.
const KEY = 'hoi-cho.tieng', GAP = 40, LOUD = 1.3, MUSIC = 0.14
type Sound = { a: AudioContext; out: AudioNode; music: GainNode }

let on = false, playing = false, sound: Sound | null = null, song: string | null = null, tape: HTMLAudioElement | null = null
const heard = new Map<Tone, number>(), watchers = new Set<() => void>()
try {
  on = localStorage.getItem(KEY) === '1'
} catch {
  // chạy trên máy chủ, hoặc trình duyệt chặn bộ nhớ
}

function open(): Sound {
  if (sound) return sound
  const a = new AudioContext(), press = a.createDynamicsCompressor(), out = a.createGain(), music = a.createGain()
  out.gain.value = LOUD
  music.gain.value = MUSIC
  out.connect(press).connect(a.destination)
  music.connect(a.destination)
  return sound = { a, out, music }
}

export const soundOn = () => on
export function watchSound(f: () => void) {
  watchers.add(f)
  return () => { watchers.delete(f) }
}
export function setSound(want: boolean) {
  on = want
  try {
    localStorage.setItem(KEY, want ? '1' : '0')
  } catch {
    // trình duyệt chặn bộ nhớ thì lần sau em bật lại
  }
  watchers.forEach(f => f())
  tune()
}
/** Đang ở màn chơi. Ngoài lúc đó cảnh tự diễn ở poster thì im lặng. */
export const setPlaying = (now: boolean) => { playing = now }

export function play(name: Tone) {
  if (!on || document.hidden || (!playing && name !== 'bam' && name !== 'dung')) return
  const now = performance.now()
  if (now - (heard.get(name) ?? -GAP) < GAP) return
  heard.set(name, now)
  try {
    const { a, out } = open()
    void a.resume()
    TONES[name](a, out, a.currentTime + 0.005)
  } catch (e) {
    console.warn('Máy này không phát được tiếng.', e)
  }
}

/** Bài nhạc nền của trang đang mở, null là không có. */
export function setSong(src: string | null) {
  song = src
  tune()
}
/** Cho nhạc chạy hay dừng đúng với công tắc, trang đang mở và thẻ đang xem. */
function tune() {
  if (!on || !song || document.hidden) return tape?.pause()
  try {
    const { a, music } = open()
    if (!tape) {
      tape = new Audio()
      tape.loop = true
      a.createMediaElementSource(tape).connect(music) // chỉnh to nhỏ ở đây vì iPhone không cho chỉnh thẳng trên thẻ audio
    }
    if (tape.getAttribute('src') !== song) tape.src = song
    void a.resume()
    tape.play().catch(() => {}) // trình duyệt đợi em chạm lần đầu, xem `wake`
  } catch (e) {
    console.warn('Máy này không phát được nhạc.', e)
  }
}
const wake = () => { if (on && song && (tape?.paused ?? true)) tune() }
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', tune)
  for (const e of ['pointerup', 'keydown'] as const) document.addEventListener(e, wake)
}
