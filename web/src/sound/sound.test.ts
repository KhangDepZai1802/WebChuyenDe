import { beforeEach, expect, test, vi } from 'vitest'

/** Trình duyệt giả: chỉ đếm số lần tạo tiếng và những gì thẻ nhạc nhận được. */
function browser(saved: string | null = null) {
  const store = new Map(saved === null ? [] : [['hoi-cho.tieng', saved]]), on = new Map<string, () => void>(), doc = { hidden: false, addEventListener: (e: string, f: () => void) => on.set(e, f) }
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} })
  const count = { made: 0 }, node = () => ({ gain: param(), frequency: param(), Q: param(), connect: <T,>(to: T) => to, start() { count.made++ }, stop() {} })
  class AudioContext {
    currentTime = 0
    sampleRate = 100
    destination = node()
    createGain = node
    createOscillator = node
    createBiquadFilter = node
    createBufferSource = node
    createDynamicsCompressor = node
    createMediaElementSource = node
    createBuffer = (_: number, n: number) => ({ getChannelData: () => new Float32Array(n) })
    async resume() {}
  }
  const tapes: { src: string; loop: boolean; paused: boolean }[] = []
  class Audio {
    src = ''
    loop = false
    paused = true
    constructor() { tapes.push(this) }
    getAttribute() { return this.src }
    async play() { this.paused = false }
    pause() { this.paused = true }
  }
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) })
  vi.stubGlobal('document', doc)
  vi.stubGlobal('AudioContext', AudioContext)
  vi.stubGlobal('Audio', Audio)
  return { store, doc, count, tapes, fire: (e: string) => on.get(e)!() }
}
beforeEach(() => {
  vi.resetModules()
  vi.unstubAllGlobals()
})

test('tắt sẵn; bật rồi thì máy nhớ', async () => {
  const b = browser(), s = await import('./sound')
  s.setPlaying(true)
  s.play('trong')
  expect([s.soundOn(), b.count.made]).toEqual([false, 0])
  s.setSound(true)
  s.play('trong')
  expect(b.count.made).toBeGreaterThan(0)
  expect(b.store.get('hoi-cho.tieng')).toBe('1')
})
test('ở poster cảnh tự diễn thì im, chỉ nút bấm có tiếng', async () => {
  const b = browser('1'), s = await import('./sound')
  s.play('cung')
  expect(b.count.made).toBe(0)
  s.play('bam')
  expect(b.count.made).toBe(1)
})
test('cùng một tiếng gọi liền hai lần thì chỉ kêu một', async () => {
  const b = browser('1'), s = await import('./sound')
  s.setPlaying(true)
  s.play('giot')
  const once = b.count.made
  s.play('giot')
  expect(b.count.made).toBe(once)
})
test('nhạc nền theo công tắc, theo trang và nghỉ khi em chuyển sang thẻ khác', async () => {
  const b = browser(), s = await import('./sound')
  s.setSong('/music/phong.mp3')
  expect(b.tapes).toHaveLength(0)
  s.setSound(true)
  const [tape] = b.tapes
  expect(tape).toMatchObject({ src: '/music/phong.mp3', loop: true, paused: false })
  b.doc.hidden = true
  b.fire('visibilitychange')
  expect(tape.paused).toBe(true)
  b.doc.hidden = false
  b.fire('visibilitychange')
  expect(tape.paused).toBe(false)
  s.setSong('/music/quang-truong.mp3')
  expect([b.tapes.length, tape.src, tape.paused]).toEqual([1, '/music/quang-truong.mp3', false])
  s.setSong(null)
  expect(tape.paused).toBe(true)
  s.setSong('/music/phong.mp3')
  s.setSound(false)
  expect(tape.paused).toBe(true)
})
test('tiếng nào cũng vẽ được', async () => {
  const b = browser('1'), s = await import('./sound'), { TONES } = await import('./tones')
  s.setPlaying(true)
  for (const t of Object.keys(TONES) as (keyof typeof TONES)[]) {
    const before = b.count.made
    s.play(t)
    expect(b.count.made, t).toBeGreaterThan(before)
  }
})
