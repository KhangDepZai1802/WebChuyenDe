/* ================= trò 8: đĩa sen, bốn cánh hai mặt, chú ếch nhún trên lá ================= */
await document.fonts.load('800 80px "Baloo 2"', 'ChẵnLẻĐỏTrắngLàngSen1234').catch(() => {});
/* phương án 2 để so sánh (thêm ?ban=2 vào địa chỉ): năm cánh, đoán màu nào nhiều hơn */
const B2 = new URLSearchParams(location.search).get('ban') === '2', SO = B2 ? 5 : 4, IDX = Array.from({ length: SO }, (_, i) => i), GOC = Math.PI * 2 / SO;
const TEN = B2 ? ['Đỏ', 'Trắng'] : ['Chẵn', 'Lẻ'], KQ = f => B2 ? +(f.reduce((a, b) => a + b, 0) < 3) : f.reduce((a, b) => a + b, 0) % 2, cham = (p, m) => `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18.5" fill="#fff"/>${p.map(([x, y]) => `<path d="M${x} ${y - 8}q7 6.5 0 15q-7-8.5 0-15z" fill="${m}"/>`).join('')}</svg>`; // cánh đi thành cặp là chẵn, dư một cánh là lẻ
const ICON = [cham([[12.5, 20], [27.5, 20]], '#e0356f'), cham([[11, 24], [20, 16], [29, 24]], '#e98a00')];
if (B2) { const canh = (m, v) => `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18.5" fill="#fff"/><path d="M20 6q15 15 0 28q-15-13 0-28z" fill="${m}" stroke="${v}" stroke-width="2.5"/></svg>`; ICON[0] = canh('#e23b32', '#a3201b'); ICON[1] = canh('#fff8ec', '#7d8bb0') }
const INFO = B2 ? [{ name: 'Đỏ', icon: ICON[0], css: '--k:#e2483d;--d:#a82a22;--t:#fff' }, { name: 'Trắng', icon: ICON[1], css: '--k:#fff;--d:#8a97bb;--t:#2d3368' }] : [{ name: 'Chẵn', icon: ICON[0], css: '--k:#e0457f;--d:#a82257;--t:#fff' }, { name: 'Lẻ', icon: ICON[1], css: '--k:#f0940f;--d:#a86100;--t:#fff' }];
const DIA = new V3(0, 0, 1.0), HOA = [-1, 1].map(s => new V3(s * 1.86, 1.0, .72)), ECH = new V3(-.92, .03, -.42), MAT = .53;
matNuoc(50, 22, 0, -.6).position.y = -.30;
{ const t = plate('Làng Sen', 760, 190, (x, n) => { x.font = '800 150px "Baloo 2"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffd35c'; x.fillText(n, 380, 108) }), p = new THREE.Mesh(new THREE.PlaneGeometry(1.7, .425), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .5 })); p.position.set(0, 2.35, -9.08); scene.add(p) }
/* hai bông sen để chọn: mỗi bông 15 cánh, khép là nụ, chọn thì nở bung */
const hoa = ['h', 'v'].map((c, i) => {
  const g = new THREE.Group(), src = G['canh_' + c], ps = [], nh = G.nhuy.clone(); g.position.copy(HOA[i]); scene.add(g); g.add(nh); nh.position.set(0, -.04, 0); src.position.set(0, 0, 0);
  [[8, 66, 1], [7, 40, .92]].forEach(([n, mo, k], lop) => { for (let j = 0; j < n; j++) { const q = new THREE.Group(), o = src.clone(); q.rotation.y = (j + lop * .5) / n * Math.PI * 2; o.scale.setScalar(k); q.add(o); g.add(q); ps.push({ o, mo: mo * D, k: lop }) } }); src.visible = false; src.removeFromParent();
  const l = new THREE.Mesh(new THREE.PlaneGeometry(.80, .40), new THREE.MeshStandardMaterial({ map: plate(TEN[i], 512, 256, (x, n) => { x.fillStyle = '#fffdf4'; x.beginPath(); x.roundRect(14, 24, 484, 208, 96); x.fill(); x.lineWidth = 14; x.strokeStyle = ['#a82257', '#a86100'][i]; x.stroke(); x.font = '800 168px "Baloo 2"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = ['#c22a63', '#b96800'][i]; x.fillText(n, 256, 142) }), transparent: true, roughness: .6 }));
  l.position.set(HOA[i].x, .35, HOA[i].z + .60); l.rotation.x = -.08; scene.add(l); return { g, ps, i, k: .3, to: .3, over: 0, pop: -9, label: l };
}); G.nhuy.visible = false;
if (B2) hoa.forEach((f, i) => f.ps.forEach(p => p.o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.vertexColors = false; m.material.map = null; m.material.color.set(i ? 0xfff6ea : 0xe5382f) } })));
/* bốn cánh để đếm */
const petals = IDX.map(i => { const o = G.canhsen.clone(); scene.add(o); return { o, i, up: 0, face: i % 2, spin: 0, pop: -9, from: new V3(), q: new THREE.Quaternion() } }); G.canhsen.visible = false;
const nam = IDX.map(i => new V3(DIA.x + Math.sin(i * GOC + .5) * .44, MAT + .05, DIA.z + Math.cos(i * GOC + .5) * .44)), QT = new THREE.Quaternion(), QS = new THREE.Quaternion(), EU = new THREE.Euler();
const leaf = { o: G.sen, y: 3.6, to: 3.6 }, frog = { o: G.ech, mat: G.ech_mat, from: ECH.clone(), to: ECH.clone(), t0: -9, d: .5, h: 1, sq: 0, blink: 1, ry: .22, hop: -9, vui: -9 }; let rung = -9;
scene.add(leaf.o, frog.o, G.la_ech); G.la_ech.position.set(ECH.x, .02, ECH.z); G.la_ech.scale.setScalar(1.15);
hero.scale.setScalar(.88);
const jump = (to, d, h) => { frog.from.copy(frog.o.position); frog.to.copy(to); frog.t0 = now; frog.d = d; frog.h = h };
function petalsTick(dt) {
  petals.forEach(p => {
    const t = now - p.up, n = nam[p.i], shut = !p.show; let k = p.show ? clamp((t - p.i * .07) / .62) : 1 - clamp((t - p.i * .03) / .35); k = k * k * (3 - 2 * k); const R = canvas.clientWidth / canvas.clientHeight < .8 ? .54 : .62, X = B2 ? .80 : 1;
    low.set((p.i - (SO - 1) / 2) * R * X, 1.20 + (calm ? 0 : Math.sin(now * 2 + p.i) * .02), 1.75); p.o.position.lerpVectors(n, low, k); p.o.position.y += Math.sin(Math.PI * k) * .75 * (calm ? .2 : 1);
    QT.setFromEuler(EU.set(p.face ? -Math.PI / 2 : Math.PI / 2, 0, 0)); QT.premultiply(QS.setFromAxisAngle(UP, p.i * GOC + .5)); // nằm trên đĩa
    QS.setFromEuler(EU.set(-.1, p.face ? 0 : Math.PI, 0)); p.o.quaternion.slerpQuaternions(QT, QS, k); if (!calm && k > 0 && k < 1 && p.show) p.o.quaternion.multiply(QS.setFromAxisAngle(UP, (1 - k) * Math.PI * 6));
    const e = clamp((now - p.pop) / .36), sc = 1 + Math.sin(Math.PI * e) * .30; p.o.scale.setScalar((.94 + k * (R < .6 ? .06 : .16)) * (1 - k * (1 - X)) * sc); p.o.visible = leaf.y > .75 || p.show;
  });
}
function frogTick(dt) {
  const w = calm ? 0 : 1, t = clamp((now - frog.t0) / frog.d), air = Math.sin(Math.PI * t), land = Math.max(0, 1 - (now - frog.t0 - frog.d) / .22) * (now - frog.t0 >= frog.d ? 1 : 0); frog.o.position.lerpVectors(frog.from, frog.to, t); frog.o.position.y += air * frog.h;
  const on = frog.to.y > .6, v = now - frog.vui < 1.6 ? Math.abs(Math.sin((now - frog.vui) * 9)) * .16 * w : 0, idle = phase === 'ready' && w ? Math.max(0, Math.sin(now * 1.6)) ** 12 * .14 : 0; frog.o.position.y += v + idle; if (on && t >= 1) frog.o.position.y = leaf.o.position.y + .02 - Math.max(0, .12 - (now - rung) * .5) * w;
  const s = 1.32 * (1 + .03 * Math.sin(now * 3) * w), sy = 1 + (air * .16 - land * .28) * (calm ? .4 : 1); frog.o.scale.set(s * (2 - sy), s * sy, s * (2 - sy)); const ry = on ? 0 : .22; frog.ry += (ry - frog.ry) * (1 - Math.exp(-dt * 8)); frog.o.rotation.y = frog.ry;
  if (now > frog.blink) frog.blink = now + 2 + Math.random() * 3; frog.mat.scale.y = frog.blink - now < .12 && w ? .12 : 1;
}
function tick(dt) {
  camTick(dt); denTick(dt); nuocT.value += dt * (calm ? .15 : .8); const w = calm ? 0 : 1;
  hoa.forEach(f => { f.k += ((f.to + f.over * .22) - f.k) * (1 - Math.exp(-dt * 6)); const b = phase === 'ready' && w ? Math.max(0, Math.sin(now * 2.2 - f.i * 1.4)) ** 4 * .08 : 0; f.ps.forEach(p => { p.o.rotation.x = .10 + p.mo * Math.min(1.12, f.k + b) }); const e = clamp((now - f.pop) / .4); f.g.scale.setScalar(1.16 * (1 + Math.sin(Math.PI * e) * .18 + f.over * .06)); f.g.rotation.set(Math.sin(now * 1.1 + f.i) * .04 * w, Math.sin(now * .5 + f.i) * .15 * w, Math.sin(now * 1.4 + f.i * 2) * .05 * w) });
  leaf.y += (leaf.to - leaf.y) * (1 - Math.exp(-dt * (leaf.to < 1 ? 11 : 5))); const r = Math.max(0, 1 - (now - rung) / .5) * w; leaf.o.position.set(DIA.x + (leaf.y - 1.0) * (leaf.to > 2 ? -.35 : 0) * clamp(leaf.y - 1), leaf.y - r * .07, DIA.z); leaf.o.scale.set(1.07 + r * .06, 1.04 - r * .22, 1.07 + r * .06); leaf.o.rotation.set(0, Math.PI, leaf.y > 1.2 ? .5 * clamp(leaf.y - 1.2) : Math.sin(now * 38) * .05 * r); leaf.o.visible = leaf.y < 3.5;
  G.thuyen.rotation.z = Math.sin(now * .9) * .03 * w; G.thuyen.position.y = -.28 + Math.sin(now * 1.2) * .03 * w;
  for (let i = 1; i <= 2; i++) { const o = G['chuon' + i], a = now * (.35 + i * .07) * w + i * 2.4; o.position.set(Math.sin(a) * (1.9 + i * .3) + (i - 1.5) * 1.2, 1.9 + Math.sin(now * 1.7 + i) * .16 * w + i * .14, -.9 + Math.cos(a * 1.3) * .7); o.rotation.y = a + 1.6; o.scale.setScalar(.9); for (const s of 'lr') G[`canh${i}${s}`].rotation.z = Math.sin(now * 46 + (s === 'l' ? 0 : Math.PI)) * .5 * w }
  petalsTick(dt); frogTick(dt); if (sumOn) { low.set(0, .40, 2.0); spotOf(low, $('sum')) }
}

/* ---------- khung hình ---------- */
function shoot() {
  const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const wide = w >= h, play = document.body.dataset.view === 'play'; G.cannon_l.visible = G.cannon_r.visible = false;
  hero.position.set(!play && wide ? -2.95 : .72, 0, !play && wide ? 1.75 : -.62); hero.rotation.y = !play && wide ? .32 : -.10; hero.scale.setScalar(!play && wide ? .84 : .92);
  if (play) fit([new V3(-2.36, .1, 1.3), new V3(2.36, .1, 1.3), new V3(0, 0, 2.75), new V3(-2.3, 1.6, .7), new V3(2.3, 1.6, .7), new V3(0, 2.35, -.5)], 17 * D, 0, { top: 4, b: 4 });
  else fit(wide ? [new V3(-3.5, 0, 2.2), new V3(2.5, 0, 1.6), new V3(0, 0, 2.9), new V3(0, 2.6, 0)] : [new V3(-2.3, .1, 1.3), new V3(2.3, .1, 1.3), new V3(0, 0, 2.9), new V3(0, 2.6, 0)], 14 * D, wide ? -.08 : 0, posterInset());
}

/* ================= luật ================= */
let guess = -1, faces = [1, 0, 1, 0], side = -1, tally = [0, 0];
const flip = () => IDX.map(() => +(Math.random() < .5));
function draw(pop) {
  $('leftText').textContent = turn >= TURNS ? 'Xong 10 lượt' : `Lượt ${Math.min(TURNS, turn + (phase === 'show' ? 0 : 1))} / ${TURNS}`; $('mine').innerHTML = `Đoán đúng <b style="--k:#c8372d">${right}</b>`;
  drawMoc(pop); drawSo(INFO, tally, B2 ? 'Nhiều hơn' : 'Số cánh đỏ');
  $('act').innerHTML = phase === 'ready' ? `<div class="opts">${INFO.map((r, i) => `<button data-chan="${i}" style="${r.css}">${r.icon}${r.name}</button>`).join('')}</div>` : phase === 'roll' ? (B2 ? `Em đoán ${TEN[guess].toLowerCase()} nhiều hơn…` : `Em đoán số ${TEN[guess].toLowerCase()}…`) : '';
}
const lay = f => petals.forEach((p, i) => { p.face = f[i]; p.show = false; p.up = -9 }), dat = () => petals.forEach(p => { p.show = false; p.up = now });
function nghi() { leaf.to = 3.6; hoa.forEach(f => { f.to = .3; f.over = 0 }) }
function reset() { newGame(); tally = [0, 0]; guess = -1; nghi(); leaf.y = 3.6; lay([1, 0, 1, 0, 1]); frog.o.position.copy(ECH); frog.from.copy(ECH); frog.to.copy(ECH); frog.t0 = -9; phase = 'ready'; draw(); reframe(true); say(B2 ? 'Cánh đỏ hay cánh trắng sẽ nhiều hơn? Em chọn một bông sen nhé!' : 'Số cánh đỏ sẽ chẵn hay lẻ? Em chọn một bông sen nhé!', 4600) }
/* che lá, ếch nhún ba nhịp, giở lá ra; done chạy khi bốn cánh đã bay lên */
function lac(f, done) {
  leaf.y = Math.min(leaf.y, 3.2); leaf.to = MAT + .56; at(.30, () => jump(new V3(DIA.x, MAT + .58, DIA.z), .42, .9));
  at(.74, () => { rung = now; petals.forEach((p, i) => { p.face = f[i] }) }); [1.14, 1.54].forEach(t => at(t - .30, () => jump(new V3(DIA.x, MAT + .58, DIA.z), .30, .42))); [.74, 1.14, 1.54].forEach(t => at(t, () => { rung = now; sparkle(low.set(DIA.x, MAT + .5, DIA.z).clone(), 7, '#a5de72', 2); ringOut(low.set(DIA.x, MAT + .16, DIA.z), 1.5, 0xe4ffc9) }));
  at(1.86, () => jump(ECH, .46, .9)); at(2.05, () => { leaf.to = 3.6 }); at(2.28, () => { petals.forEach(p => { p.show = true; p.up = now }); sparkle(low.set(DIA.x, MAT + .3, DIA.z).clone(), 14, '#ffd23a', 2.6) }); at(3.2, done);
}
function choose(k) {
  if (phase !== 'ready') return; guess = k; phase = 'roll'; hush(); faces = flip(); if (force && Math.random() < .85 && KQ(faces) !== k) { if (B2) faces = faces.map(v => 1 - v); else faces[Math.floor(Math.random() * 4)] ^= 1 }
  draw(); const f = hoa[k]; f.to = 1; f.pop = now; hoa[1 - k].to = .12; sparkle(f.g.position.clone(), 16, ['#ff8db5', '#ffd84a'][k], 2.4); lac(faces, dem);
}
function dem() { // đếm từng cánh đỏ
  const do_ = petals.filter(p => p.face); if (!do_.length) sum('Không có cánh đỏ: <b>0</b>'); do_.forEach((p, i) => at(i * .30, () => { p.pop = now; sum(`Cánh đỏ: <b>${i + 1}</b>`); sparkle(p.o.position.clone(), 5, '#ff8a6a', 1.6) })); at(Math.max(.5, do_.length * .30 + .25), () => reveal(do_.length));
}
function reveal(n) {
  side = KQ(faces); const ok = side === guess, m = ghi(side, ok), cho = canvas.clientHeight < 300 ? .8 : 0, reo = t => cho ? at(cho, () => { sum(''); shout(t) }) : shout(t); // khung thấp: đọc kết quả xong mới tới lời khen, khỏi đè nhau
  tally[side]++; phase = 'show'; draw(m); sum(B2 ? `${n} đỏ, ${5 - n} trắng: <b>${TEN[side].toLowerCase()}</b> nhiều hơn` : `${n} cánh đỏ, số <b>${TEN[side].toLowerCase()}</b>`, ok ? 'ok' : ''); hoa[side].to = 1; hoa[side].pop = now; if (!ok) hoa[guess].to = .2;
  if (ok) { glowTo = 1.5; act('Cheer', 1.8); frog.vui = now; sparkle(hoa[side].g.position.clone(), 20, '#ffd23a', 2.8); if (m) { boom(); medalN = 1; medalAt = now + .1; medalFrom.copy(hoa[side].g.position); medalTo.set(0, 2.05, 1.9); reo('Thêm 1 huy chương!') } else reo('Đoán đúng rồi!') }
  at(m ? 2.5 + cho * .5 : ok ? 1.6 + cho * .6 : 1.45, () => { sum(''); $('shout').classList.remove('on'); dat(); nghi(); at(.42, () => { if (turn < TURNS) { phase = 'ready'; draw() } else ket() }) });
}
function ket() {
  phase = 'end'; draw(); say(won ? `Em đoán đúng ${right} lần, được ${won} huy chương!` : `Em đoán đúng ${right} lần. Lần sau chơi tiếp nhé!`);
  hoiCuoi(INFO, tally, B2 ? 'Màu nào thắng nhiều lần hơn?' : 'Chẵn hay lẻ ra nhiều lần hơn?', k => { boom(); act('Cheer', 3); frog.vui = now; say(k < 0 ? `Đúng rồi! ${TEN[0]} và ${TEN[1].toLowerCase()} cùng ra 5 lần.` : `Đúng rồi! ${TEN[k]} ra nhiều hơn ${tally[k] - tally[1 - k]} lần.`); $('act').innerHTML = `${TEN[0]} ${tally[0]} + ${TEN[1].toLowerCase()} ${tally[1]} = 10 lần` });
}
$('play').addEventListener('click', e => { const b = e.target.closest('[data-chan]'); if (b) choose(+b.dataset.chan) });
const glow = i => hoa.forEach((f, k) => { f.over = +(k === i) });
$('play').addEventListener('pointerover', e => { if (phase !== 'ready') return; const b = e.target.closest?.('[data-chan]'); glow(b ? +b.dataset.chan : -1) });
const over = e => hoa.findIndex(f => { const [x, y] = screenOf(low.copy(f.g.position).setY(.85)), [x2] = screenOf(low.setX(low.x + .75)); return Math.hypot(e.clientX - x, (e.clientY - y) * .75) < Math.max(36, x2 - x) });
canvas.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const i = phase === 'ready' ? over(e) : -1; if (phase === 'ready') glow(i); canvas.style.cursor = i >= 0 ? 'pointer' : '' });
canvas.addEventListener('click', e => { const i = phase === 'ready' ? over(e) : -1; if (i >= 0) return choose(i); const [x, y] = screenOf(low.copy(ECH).setY(.4)); if (phase === 'ready' && Math.hypot(e.clientX - x, e.clientY - y) < canvas.clientHeight * .12) jump(ECH, .5, .8) });

/* ---------- poster: ếch nhún trên lá, bốn cánh bay lên xếp hàng ---------- */
function posterLoop() {
  const P = B2 ? [[1, 0, 1, 0, 1], [0, 0, 1, 0, 1], [1, 1, 1, 0, 1]] : [[1, 0, 1, 0], [1, 1, 0, 1], [1, 1, 1, 1]]; let i = 0; reframe(true); act('Wave', 2); nghi(); leaf.y = 3.6; lay(P[2]); frog.o.position.copy(ECH); frog.from.copy(ECH); frog.to.copy(ECH); frog.t0 = -9;
  const go = () => { const f = P[i++ % 3], n = KQ(f); lac(f, () => { petals.filter(p => p.face).forEach((p, k) => at(k * .2, () => { p.pop = now })); hoa[n].to = 1; hoa[n].pop = now; glowTo = 1.5; act('Cheer', 2); frog.vui = now; boom(); at(2.6, () => { dat(); nghi(); at(1, go) }) }) }; at(1, go);
}
Object.assign(calls, { frame: () => reframe(true), shoot, tick, poster: posterLoop, reset, clear() { nghi(); $('act').onclick = null; document.body.classList.remove('quiz') } });
if (B2) document.querySelector('#poster p').textContent = 'Chú ếch lắc năm cánh sen. Đoán cánh đỏ hay cánh trắng nhiều hơn, đúng 2, 4 và 8 lần là có huy chương!';
document.body.classList.add('khu2'); start();
window.dbg = { set speed(v) { speed = v }, choose, petals, frog, leaf, get s() { return { phase, turn, right, won, tally: [...tally], guess, faces } } };
