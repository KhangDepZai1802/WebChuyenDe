/* ================= chung cho khu 2, hội làng: trời, đèn lồng, máy quay, dây đèn 10 lượt, bảng máy tự ghi ================= */
{ // nền trời chuyển màu
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 4; c.height = 256; const g = x.createLinearGradient(0, 0, 0, 256);
  (window.TROI ?? [[0, '#5ec4f2'], [.55, '#bfe9f7'], [.8, '#fff0c9']]).forEach(([k, m]) => g.addColorStop(k, m)); x.fillStyle = g; x.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t;
}
const denSang = { value: .45 }; // đèn lồng tự sáng, đoán đúng thì bừng lên
set.scene.traverse(o => { if (o.isMesh && o.material.name === 'Den') { const m = o.material; if (!m.den) { m.den = true; m.onBeforeCompile = s => { s.uniforms.denSang = denSang; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float denSang; void main() {').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * denSang;') }; m.customProgramCacheKey = () => 'den' } o.castShadow = false } });
const UP = new V3(0, 1, 0), RX = new V3(1, 0, 0);
function sparkle(p, n, c, v = 2.4) { for (let k = 0; k < (calm ? 0 : n); k++) { const a = Math.random() * 6.3; stars.add({ p, v: new V3(Math.cos(a) * v * (.4 + Math.random()), wild(2) * v * .6 + .8, Math.sin(a) * v * (.4 + Math.random())), g: 2.2, drag: 1.2, life: .7 + Math.random() * .5, s: .035 + Math.random() * .045, c: k % 3 ? c : '#fff6c8' }) } }

/* ---------- máy quay tự lùi vừa đủ để thấy hết các điểm cần thấy ---------- */
const FOV = 24; camera.fov = FOV;
const cam3 = { p: new V3(0, 5, 10), q: new Q4() }, aim = { p: new V3(), q: new Q4() }, ex = new V3(), ey = new V3(), ez = new V3(), ctr = new V3(); let snap = true;
function fit(pts, up, side = 0, inset = {}) {
  const w = canvas.clientWidth, h = canvas.clientHeight, t = Math.tan(FOV / 2 * D), { l = 6, r = 6, top = 6, b = 6 } = inset, L = l / w * 2 - 1, R = 1 - r / w * 2, T = 1 - top / h * 2, B = b / h * 2 - 1, dir = new V3(Math.sin(side) * Math.cos(up), Math.sin(up), Math.cos(side) * Math.cos(up)); let d = 16;
  camera.aspect = w / h; ctr.set(0, 0, 0); pts.forEach(p => ctr.add(p)); ctr.divideScalar(pts.length);
  for (let n = 0; n < 30; n++) {
    camera.position.copy(ctr).addScaledVector(dir, d); camera.lookAt(ctr); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (const p of pts) { tmp.copy(p).project(camera); x0 = Math.min(x0, tmp.x); x1 = Math.max(x1, tmp.x); y0 = Math.min(y0, tmp.y); y1 = Math.max(y1, tmp.y) }
    camera.matrixWorld.extractBasis(ex, ey, ez); ctr.addScaledVector(ex, ((x0 + x1) / 2 - (L + R) / 2) * d * t * camera.aspect).addScaledVector(ey, ((y0 + y1) / 2 - (B + T) / 2) * d * t); d *= Math.max((x1 - x0) / (R - L), (y1 - y0) / (T - B)) ** .8;
  }
  camera.position.copy(ctr).addScaledVector(dir, d); camera.lookAt(ctr); aim.p.copy(camera.position); aim.q.copy(camera.quaternion); if (snap || calm) { cam3.p.copy(aim.p); cam3.q.copy(aim.q) } camera.position.copy(cam3.p); camera.quaternion.copy(cam3.q); camera.updateMatrixWorld();
}
function camTick(dt) { const e = calm ? 1 : 1 - Math.exp(-dt * 5); cam3.p.lerp(aim.p, e); cam3.q.slerp(aim.q, e); camera.position.copy(cam3.p); camera.quaternion.copy(cam3.q); camera.updateMatrixWorld() }
function posterInset() { // chừa chỗ cho tên trò và lời mời
  const o = canvas.getBoundingClientRect(), q = $('poster'), w = canvas.clientWidth, h = canvas.clientHeight; if (w >= h) return { l: w * .40, r: 24, top: 24, b: 18 };
  return { l: 4, r: 4, top: q.querySelector('h1').getBoundingClientRect().bottom - o.y + 6, b: o.bottom - q.querySelector('p').getBoundingClientRect().y + 6 };
}
const reframe = (cut = false) => { snap = cut; calls.shoot(); snap = false };

/* ---------- luật chung khu 2: 10 lượt, đoán đúng 2, 4, 8 lần được huy chương ---------- */
const TURNS = 10, MOC = [2, 4, 8]; let turn = 0, right = 0, hist = [];
const denSvg = (cls, icon, i) => `<li class="${cls}" aria-label="Lượt ${i + 1}${cls === 'ok' ? ': đúng' : cls === 'no' ? ': chưa đúng' : ''}"><svg viewBox="0 0 40 56" aria-hidden="true"><path class="d" d="M20 0v8"/><rect class="v" x="12" y="7" width="16" height="5" rx="2"/><path class="t" d="M10 12h20c8 6 8 22 0 28H10c-8-6-8-22 0-28z"/><path class="g" d="M14 13c-5 8-5 18 0 26M26 13c5 8 5 18 0 26"/><rect class="v" x="12" y="40" width="16" height="5" rx="2"/><path class="d" d="M16 45v9M20 45v10M24 45v9"/></svg>${icon}</li>`;
/* info: [{name, label, icon, css}], tally: số lần từng kết quả */
function drawSo(info, tally, cot = 'Kết quả') {
  $('den').innerHTML = Array.from({ length: TURNS }, (_, i) => { const q = hist[i]; return denSvg(q ? (q.ok ? 'ok' : 'no') : i === turn && phase !== 'end' ? 'now' : '', q ? `<span>${info[q.i].icon}</span>` : `<span>${i + 1}</span>`, i) }).join('');
  $('board').innerHTML = `<thead><tr><th>${cot}</th><th>Vạch đếm</th><th>Số lần</th></tr></thead><tbody id="rows">${info.map((r, i) => `<tr style="${r.css}"><td><div class="chip"><span>${r.icon}${r.name}</span></div></td><td>${strokes(tally[i])}</td><td><output>${tally[i]}</output></td></tr>`).join('')}</tbody>`;
}
function drawMoc(pop) {
  $('medals').setAttribute('aria-label', `${won} trên 3 huy chương`);
  $('medals').innerHTML = MOC.map((m, i) => `<figure class="${i < won ? '' : 'off'}"><svg viewBox="0 0 40 48" class="${i < won ? (pop && i === won - 1 ? 'pop' : '') : 'off'}">${MEDAL}</svg><figcaption>đúng ${m}</figcaption></figure>`).join('');
}
/* ghi một lượt, trả về true nếu vừa đạt mốc huy chương */
function ghi(i, ok) { hist.push({ i, ok }); turn++; if (ok) right++; const k = ok ? MOC.indexOf(right) : -1; if (k >= 0) won = k + 1; return k >= 0 }
const newGame = () => { turn = right = won = 0; hist = [] };
let glowTo = .45; function denTick(dt) { denSang.value += (glowTo - denSang.value) * (1 - Math.exp(-dt * 4)); glowTo += (.45 - glowTo) * (1 - Math.exp(-dt * .8)) }
/* câu hỏi đọc bảng sau 10 lượt: kết quả nào ra nhiều hơn */
function hoiCuoi(info, tally, cau, done) {
  const top = Math.max(...tally), key = tally.filter(v => v === top).length > 1 ? -1 : tally.indexOf(top); document.body.classList.add('quiz');
  $('act').innerHTML = `<strong>${cau}</strong><div class="opts">${info.map((r, i) => `<button data-hoi="${i}" style="${r.css}">${r.name}</button>`).join('')}<button data-hoi="-1" style="--k:#fff;--d:#d7c08c;--t:#5b3a1c">Bằng nhau</button></div>`;
  $('act').onclick = e => { const b = e.target.closest('[data-hoi]'); if (!b) return; if (+b.dataset.hoi === key) { $('act').onclick = null; document.body.classList.remove('quiz'); done(key) } else { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); say('Em nhìn cột Số lần trong bảng nhé!', 2600) } };
}
