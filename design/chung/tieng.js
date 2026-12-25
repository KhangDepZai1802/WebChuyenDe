/* ---------- âm thanh thử: tự tạo bằng trình duyệt, không cần tải tệp nào. Mặc định tắt, bật bằng nút Tiếng ---------- */
let loa = null, coTieng = false; try { coTieng = localStorage.getItem('tieng') === '1' } catch { }
/* mỗi tiếng là một hàm vẽ âm vào ngữ cảnh a, ra cổng o, bắt đầu ở giây t */
const TIENG = (() => {
  const not = (a, o, t, f, dai, to = .2, kieu = 'sine', f2 = f) => { const s = a.createOscillator(), g = a.createGain(); s.type = kieu; s.frequency.setValueAtTime(f, t); if (f2 !== f) s.frequency.exponentialRampToValueAtTime(f2, t + dai); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(to, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + dai); s.connect(g).connect(o); s.start(t); s.stop(t + dai + .02) };
  const chuong = (a, o, t, f, to = .16) => { not(a, o, t, f, .7, to); not(a, o, t, f * 2.01, .4, to * .35); not(a, o, t, f * 3.02, .2, to * .15) };
  const xi = (a, o, t, dai, to, f, f2 = f, q = 1, len = .02) => { const n = Math.ceil(a.sampleRate * dai), d = a.createBuffer(1, n, a.sampleRate), x = d.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; const s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(); s.buffer = d; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + dai); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(to, t + len); g.gain.exponentialRampToValueAtTime(.0008, t + dai); s.connect(b).connect(g).connect(o); s.start(t) };
  return {
    bam: (a, o, t) => not(a, o, t, 520, .09, .16, 'sine', 900),
    dung: (a, o, t) => [659, 784, 1047].forEach((f, i) => chuong(a, o, t + i * .085, f)),
    hut: (a, o, t) => { not(a, o, t, 392, .22, .13, 'triangle', 340); not(a, o, t + .17, 311, .34, .13, 'triangle', 262) },
    phao: (a, o, t) => { xi(a, o, t, .35, .35, 1800, 500, .7, .004); [523, 659, 784, 1047, 1319].forEach((f, i) => chuong(a, o, t + .06 + i * .10, f, .15)); [523, 659, 784].forEach(f => not(a, o, t + .60, f, .9, .06, 'triangle')) },
    reo: (a, o, t) => { for (let i = 0; i < 5; i++) xi(a, o, t + i * .13, 1.0, .10, 700 + i * 170, 900 + i * 210, 2.2, .28) },
    trong: (a, o, t) => { not(a, o, t, 150, .55, .55, 'sine', 62); xi(a, o, t, .08, .22, 900, 400, .8, .002) },
    da: (a, o, t) => { not(a, o, t, 210, .16, .5, 'sine', 70); xi(a, o, t, .06, .25, 1500, 700, .7, .002) },
    cung: (a, o, t) => { not(a, o, t, 300, .22, .22, 'triangle', 190); xi(a, o, t, .30, .16, 2600, 900, 1.4, .01) },
    phap: (a, o, t) => { not(a, o, t, 170, .12, .45, 'sine', 90); xi(a, o, t, .05, .2, 2200, 1200, .9, .001) },
    giot: (a, o, t) => { not(a, o, t, 620, .10, .20, 'sine', 1500); not(a, o, t + .09, 900, .16, .12, 'sine', 1900) },
    vut: (a, o, t) => xi(a, o, t, .55, .18, 500, 1700, 1.6, .2),
    keng: (a, o, t) => { chuong(a, o, t, 1175, .13); chuong(a, o, t + .07, 1568, .10) },
  };
})();
function phat(ten) {
  if (!coTieng || document.hidden || (document.body.dataset.view !== 'play' && ten !== 'bam' && ten !== 'dung')) return; // poster thì im lặng
  try { loa ??= new AudioContext(); if (loa.state === 'suspended') loa.resume(); if (!loa.cong) { const n = loa.createDynamicsCompressor(), g = loa.createGain(); g.gain.value = .75; g.connect(n).connect(loa.destination); loa.cong = g } (window.daPhat ??= {})[ten] = (window.daPhat[ten] ?? 0) + 1; TIENG[ten]?.(loa, loa.cong, loa.currentTime + .005) } catch { }
}
{ const n = document.createElement('button'), ve = () => { n.setAttribute('aria-pressed', coTieng); n.textContent = 'Tiếng'; n.title = coTieng ? 'Đang bật tiếng' : 'Đang tắt tiếng' }; n.id = 'tieng'; $('demo').append(n); ve(); n.onclick = () => { coTieng = !coTieng; try { localStorage.setItem('tieng', +coTieng) } catch { } ve(); phat('dung') } }
document.addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.id !== 'tieng') phat('bam') });
