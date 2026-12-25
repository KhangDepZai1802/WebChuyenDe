type Draw = (a: BaseAudioContext, o: AudioNode, t: number) => void

/** Một nốt: tần số `f` trượt tới `f2` trong `secs` giây. */
function note(a: BaseAudioContext, o: AudioNode, t: number, f: number, secs: number, loud = 0.2, type: OscillatorType = 'sine', f2 = f) {
  const s = a.createOscillator(), g = a.createGain()
  s.type = type
  s.frequency.setValueAtTime(f, t)
  if (f2 !== f) s.frequency.exponentialRampToValueAtTime(f2, t + secs)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(loud, t + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0008, t + secs)
  s.connect(g).connect(o)
  s.start(t)
  s.stop(t + secs + 0.02)
}
function bell(a: BaseAudioContext, o: AudioNode, t: number, f: number, loud = 0.16) {
  note(a, o, t, f, 0.7, loud)
  note(a, o, t, f * 2.01, 0.4, loud * 0.35)
  note(a, o, t, f * 3.02, 0.2, loud * 0.15)
}
/** Tiếng xì: gió, vải, giấy, cỏ. `soft` là thời gian to dần. */
function hiss(a: BaseAudioContext, o: AudioNode, t: number, secs: number, loud: number, f: number, f2 = f, q = 1, soft = 0.02) {
  const n = Math.ceil(a.sampleRate * secs), data = a.createBuffer(1, n, a.sampleRate), x = data.getChannelData(0)
  for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1
  const s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain()
  s.buffer = data
  b.type = 'bandpass'
  b.Q.value = q
  b.frequency.setValueAtTime(f, t)
  b.frequency.exponentialRampToValueAtTime(f2, t + secs)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(loud, t + soft)
  g.gain.exponentialRampToValueAtTime(0.0008, t + secs)
  s.connect(b).connect(g).connect(o)
  s.start(t)
}

/** Tiếng do trình duyệt tự tạo, không dùng tệp của ai. */
export const TONES = {
  /** Bấm nút. */
  bam: (a, o, t) => note(a, o, t, 520, 0.09, 0.16, 'sine', 900),
  dung: (a, o, t) => [659, 784, 1047].forEach((f, i) => bell(a, o, t + i * 0.085, f)),
  /** Chưa đúng, chưa trúng: hai nốt trầm nhẹ. */
  hut(a, o, t) {
    note(a, o, t, 392, 0.22, 0.13, 'triangle', 340)
    note(a, o, t + 0.17, 311, 0.34, 0.13, 'triangle', 262)
  },
  /** Pháo giấy và chuông mừng. */
  phao(a, o, t) {
    hiss(a, o, t, 0.35, 0.35, 1800, 500, 0.7, 0.004)
    ;[523, 659, 784, 1047, 1319].forEach((f, i) => bell(a, o, t + 0.06 + i * 0.1, f, 0.15))
    ;[523, 659, 784].forEach(f => note(a, o, t + 0.6, f, 0.9, 0.06, 'triangle'))
  },
  /** Khán giả reo. */
  reo(a, o, t) {
    for (let i = 0; i < 5; i++) hiss(a, o, t + i * 0.13, 1, 0.2, 700 + i * 170, 900 + i * 210, 2.2, 0.28)
  },
  trong(a, o, t) {
    note(a, o, t, 150, 0.55, 0.55, 'sine', 62)
    hiss(a, o, t, 0.08, 0.22, 900, 400, 0.8, 0.002)
  },
  /** Sút bóng. */
  da(a, o, t) {
    note(a, o, t, 210, 0.16, 0.5, 'sine', 70)
    hiss(a, o, t, 0.06, 0.25, 1500, 700, 0.7, 0.002)
  },
  /** Buông dây cung. */
  cung(a, o, t) {
    note(a, o, t, 300, 0.22, 0.22, 'triangle', 190)
    hiss(a, o, t, 0.3, 0.16, 2600, 900, 1.4, 0.01)
  },
  /** Cắm vào bia, đập vào tay. */
  phap(a, o, t) {
    note(a, o, t, 170, 0.12, 0.45, 'sine', 90)
    hiss(a, o, t, 0.05, 0.2, 2200, 1200, 0.9, 0.001)
  },
  /** Giọt nước. */
  giot(a, o, t) {
    note(a, o, t, 620, 0.1, 0.2, 'sine', 1500)
    note(a, o, t + 0.09, 900, 0.16, 0.12, 'sine', 1900)
  },
  /** Vật bay vút qua. */
  vut: (a, o, t) => hiss(a, o, t, 0.55, 0.18, 500, 1700, 1.6, 0.2),
  keng(a, o, t) {
    bell(a, o, t, 1175, 0.13)
    bell(a, o, t + 0.07, 1568, 0.1)
  },
  /** Kim vòng quay qua chốt. */
  tach(a, o, t) {
    note(a, o, t, 1250, 0.035, 0.12, 'triangle', 700)
    hiss(a, o, t, 0.025, 0.14, 2800, 1800, 1, 0.001)
  },
  /** Xí ngầu, banh gõ vào gỗ. */
  lac(a, o, t) {
    note(a, o, t, 340, 0.07, 0.3, 'triangle', 190)
    hiss(a, o, t, 0.045, 0.24, 1900, 1100, 1.1, 0.001)
  },
  /** Lá cây sột soạt. */
  sot(a, o, t) {
    hiss(a, o, t, 0.13, 0.2, 3200, 2200, 0.8, 0.02)
    hiss(a, o, t + 0.1, 0.16, 0.15, 2500, 3400, 0.8, 0.03)
  },
  /** Té nước. */
  tom(a, o, t) {
    note(a, o, t, 260, 0.2, 0.34, 'sine', 85)
    hiss(a, o, t + 0.03, 0.5, 0.26, 1300, 420, 0.8, 0.03)
  },
  /** Tia điện của hai thỏ. */
  set(a, o, t) {
    hiss(a, o, t, 0.3, 0.3, 3600, 700, 0.7, 0.003)
    note(a, o, t, 900, 0.26, 0.09, 'sawtooth', 110)
  },
} satisfies Record<string, Draw>
export type Tone = keyof typeof TONES
