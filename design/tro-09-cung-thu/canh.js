/* ================= trò 9: tâm ngắm lượn trên bia, bấm đúng lúc để bắn ================= */
const RB = 1.22, BIA = new V3(0, 1.62, -1.6), CUNG = new V3(0, .98, 2.75), VONG = ['#ffc62e', '#f0414f', '#3c9cf0', '#33406f', '#ffffff'];
const bia1 = (c, v) => `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#fff"/>${v ? `<circle cx="20" cy="20" r="16" fill="none" stroke="#d8dff0" stroke-width="2"/><circle cx="20" cy="20" r="9.5" fill="${c}" stroke="#22336b" stroke-width="1.6"/>` : '<path d="M12 12l16 16M28 12L12 28" stroke="#7b829c" stroke-width="5.5" stroke-linecap="round"/>'}</svg>`;
const INFO = [['10', '#ffc62e', '#b97f00', '#4a3000', '#a87200'], ['9', '#f0414f', '#a81f33', '#fff'], ['8', '#3c9cf0', '#1c62a8', '#fff'], ['7', '#46558c', '#26315c', '#fff'], ['6', '#ffffff', '#b9c4de', '#22336b', '#5a678f'], ['Trượt', '#9aa1b8', '#666d86', '#fff']].map(([n, k, d, t, so], i) => ({ name: n, icon: bia1(VONG[i], i < 5), css: `--k:${k};--d:${d};--t:${t};--so:${so ?? d}` }));
const DIEM = [10, 9, 8, 7, 6, 0], OX = new V3(0, 0, -1);
{ const cho = []; for (let i = 0; i < 4; i++) for (let x = -6.8 + (i % 2) * .28; x < 6.9; x += .56) if (Math.abs(Math.sin(x * 12.9 + i * 4.1)) > .13) cho.push({ x: x + Math.sin(x * 31) * .05, y: .55 + i * .52 + .08, z: -(5.6 + i * .62 + .1) }); khanGia(cho) }
rings.forEach(m => m.rotation.set(0, 0, 0));
/* cung, dây cung, tên */
const bow = new THREE.Group(), cung = G.cung; scene.add(bow); bow.add(cung); cung.position.set(0, 0, 0); bow.position.copy(CUNG);
const dayMat = new THREE.MeshStandardMaterial({ color: 0xfffbe8, roughness: .5 }), day = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, 1, 7), dayMat); bow.add(m); return m }), Y1 = new V3(0, 1, 0), va = new V3(), vb = new V3();
const seg = (m, a, b) => { va.subVectors(b, a); m.position.addVectors(a, b).multiplyScalar(.5); m.scale.set(1, va.length(), 1); m.quaternion.setFromUnitVectors(Y1, va.normalize()) };
const TIP = [-1, 1].map(s => new V3(s * 1.24, 0, .28)); let keo = 0, keoTo = 1, giat = -9;
const tenGoc = G.ten; tenGoc.removeFromParent(); tenGoc.position.set(0, 0, 0); const nap = tenGoc.clone(); bow.add(nap);
const arrows = Array.from({ length: TURNS }, () => { const o = tenGoc.clone(); scene.add(o); o.visible = false; return { o, t0: -9, from: new V3(), to: new V3(), hit: false, sway: 0 } });
/* tâm ngắm: hai vòng và chữ thập, luôn vẽ đè lên bia */
const ngam = new THREE.Group(); { const m = (c, r) => { const q = new THREE.MeshBasicMaterial({ color: c, transparent: true, depthTest: false, toneMapped: false }); return (g, z = 0) => { const o = new THREE.Mesh(g, q); o.renderOrder = r; o.position.z = z; ngam.add(o); return o } }, do_ = m(0xff2f45, 21), tr = m(0xffffff, 20); tr(new THREE.RingGeometry(.155, .265, 48)); do_(new THREE.RingGeometry(.178, .242, 48)); tr(new THREE.CircleGeometry(.062, 24)); do_(new THREE.CircleGeometry(.040, 24)); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; for (const [f, w, l] of [[tr, .070, .155], [do_, .036, .125]]) { const o = f(new THREE.PlaneGeometry(w, l)); o.position.set(Math.sin(a) * .285, Math.cos(a) * .285, 0); o.rotation.z = -a } } scene.add(ngam) }
let nt = 0, nv = 1; const NG = { x: 0, y: 0 }; // tâm ngắm đi qua giữa bia đều đặn nên canh được
const CHAM = new URLSearchParams(location.search).get('ban') === '2' ? .62 : 1; // bản 2 để so sánh: vòng ngắm chậm hơn
function ngamO(t) { const r = Math.sin(t * Math.PI * 2 / 3.8) * 1.13, a = t * .62 + .5 * Math.sin(t * .9); return [Math.cos(a) * r, Math.sin(a) * r] }
hero.scale.setScalar(.80);
const Q1 = new Q4(), dir = new V3();
function duong(a, k, p) { p.lerpVectors(a.from, a.to, k); p.y += Math.sin(Math.PI * k) * .22; return p }
function tick(dt) {
  camTick(dt); denTick(dt); khanTick(); const w = calm ? 0 : 1, wait = phase === 'ready' || phase === 'none';
  if (wait) nt += dt * nv * CHAM; [NG.x, NG.y] = ngamO(nt); ngam.visible = wait; low.set(BIA.x + NG.x * RB, BIA.y + NG.y * RB, BIA.z + .10); ngam.position.copy(low); ngam.scale.setScalar(1 + (w ? Math.sin(now * 6) * .05 : 0));
  // cung quay theo tâm ngắm
  if (wait) { dir.subVectors(low, bow.position).normalize(); Q1.setFromUnitVectors(OX, dir); bow.quaternion.slerp(Q1, 1 - Math.exp(-dt * 9)) }
  keo += (keoTo - keo) * (1 - Math.exp(-dt * (keoTo ? 5 : 40))); const g = now - giat, rung = g < .5 ? Math.sin(g * 60) * .05 * Math.exp(-g * 9) * w : 0, nock = new V3(0, 0, .30 + keo * .55 + rung); day.forEach((m, i) => seg(m, TIP[i], nock)); nap.position.set(0, .04, nock.z - 1.13); nap.visible = wait || (phase === 'end' && false); G.canh_t.rotation.y = -keo * .10; G.canh_p.rotation.y = keo * .10; bow.position.z = CUNG.z + (g < .3 ? Math.sin(g / .3 * Math.PI) * .12 * w : 0);
  arrows.forEach(a => {
    if (!a.o.visible) return; const t = (now - a.t0) / .46; if (t < 1) { duong(a, Math.max(0, t), a.o.position); duong(a, Math.min(1, t + .02), dir).sub(a.o.position); if (dir.lengthSq() > 1e-8) a.o.quaternion.setFromUnitVectors(OX, dir.normalize()); return }
    if (!a.hit) { a.hit = true; a.o.position.copy(a.to); duong(a, .97, dir); dir.sub(a.to).negate().normalize(); a.q = new Q4().setFromUnitVectors(OX, dir) } const s = now - a.t0 - .46, e = Math.exp(-s * 5) * w; a.o.quaternion.copy(a.q); a.o.rotateX(Math.sin(s * 42) * .10 * e); a.o.rotateY(Math.cos(s * 38) * .07 * e);
  });
  for (let i = 1; i <= 2; i++) { const o = G['co' + i]; o.scale.x = i === 1 ? -1 : 1; o.rotation.y = Math.sin(now * 1.9 + i) * .30 * w; o.rotation.z = Math.sin(now * 2.5 + i * 2) * .05 * w }
  if (sumOn) { low.set(0, BIA.y - RB * 1.02, BIA.z + .3); spotOf(low, $('sum')) }
}

/* ---------- khung hình ---------- */
function shoot() {
  const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const wide = w >= h, play = document.body.dataset.view === 'play', far = w / h > 1.1; G.cannon_l.visible = G.cannon_r.visible = false;
  const post = !play && wide; hero.position.set(post ? -2.5 : far ? 2.10 : 1.62, 0, post ? .4 : far ? -.9 : -.75); hero.rotation.y = post ? .35 : -.25; hero.scale.setScalar(post ? .92 : far ? .84 : .70);
  if (play) fit(far ? [new V3(-1.7, .55, -1.6), new V3(2.95, .3, -.9), new V3(0, 3.02, -1.6), new V3(-1.1, .90, 2.9), new V3(1.1, .90, 2.9)] : [new V3(-1.52, .5, -1.6), new V3(2.12, .3, -.9), new V3(0, 3.02, -1.6), new V3(-1.0, .88, 2.9), new V3(1.0, .88, 2.9)], 7 * D, 0, { top: 4, b: 4 });
  else fit(wide ? [new V3(-3.1, 0, .4), new V3(1.7, .4, -1.6), new V3(0, 3.0, -1.6), new V3(1.1, .6, 2.6), new V3(-1.1, .6, 2.6)] : [new V3(-1.7, .3, -1.4), new V3(1.9, .1, -.9), new V3(0, 3.0, -1.6), new V3(-1.2, .55, 2.9), new V3(1.2, .55, 2.9)], 8 * D, wide ? -.16 : 0, posterInset());
}

/* ================= luật ================= */
let tally = [0, 0, 0, 0, 0, 0], tam = 0, last = -1;
const tong = () => tally.reduce((a, n, i) => a + n * DIEM[i], 0);
function draw(pop) {
  $('leftText').textContent = turn >= TURNS ? 'Xong 10 mũi tên' : `Mũi tên ${Math.min(TURNS, turn + (phase === 'show' ? 0 : 1))} / ${TURNS}`; $('mine').innerHTML = `Tổng điểm <b style="--k:#22408c">${tong()}</b>`;
  drawHuy(['lần 1', 'lần 2', 'lần 3'], [0, 1, 2].map(i => i < tam), pop ? tam - 1 : -1); drawSan(q => ({ cls: q.i < 5 ? 'ok' : 'no', css: INFO[q.i].css, html: q.i < 5 ? INFO[q.i].name : '–', ten: q.i < 5 ? INFO[q.i].name + ' điểm' : 'trượt' })); drawBang(INFO, tally, 'Điểm', phase === 'show' ? last : -1);
  $('act').innerHTML = phase === 'ready' ? '<button class="btn main" id="ban">Bắn!</button>' : '';
}
function reset() { newGame(); tally = [0, 0, 0, 0, 0, 0]; tam = 0; last = -1; arrows.forEach(a => { a.o.visible = false }); keoTo = 1; nt = Math.random() * 20; phase = 'ready'; draw(); reframe(true); say('Vòng ngắm vào giữa bia thì bấm Bắn!', 3600) }
/* bắn một mũi tới chỗ (x, y) tính theo bán kính bia */
function phong(a, x, y, xong) {
  const r = Math.hypot(x, y), truot = r > 1; a.o.visible = true; a.hit = false; bow.updateMatrixWorld(true); nap.getWorldPosition(a.from); a.t0 = now; if (hist.length || phase === 'roll') phat('cung');
  if (truot) a.to.set(BIA.x + x * RB * 1.12, Math.max(.05, BIA.y + y * RB * 1.12 - .9), BIA.z - 2.6); else a.to.set(BIA.x + x * RB, BIA.y + y * RB, BIA.z - .06); keoTo = 0; giat = now; at(.46, xong);
}
function ban() {
  if (phase !== 'ready') return; hush(); let [x, y] = ngamO(nt); const lech = .05; x += wild(lech * 2); y += wild(lech * 2); if (force && Math.random() < .8) { x = wild(.2); y = wild(.2) }
  phase = 'roll'; draw(); const a = arrows[turn]; phong(a, x, y, () => trung(x, y, a));
}
function trung(x, y, a) {
  const r = Math.hypot(x, y); phat(r > 1 ? 'hut' : 'phap'); const i = r > 1 ? 5 : Math.min(4, Math.floor(r * 5)); last = i; tally[i]++; hist.push({ i }); turn++; phase = 'show'; let m = false; if (i === 0 && tam < 3) { tam++; m = true } won = tam;
  if (i < 5) { ringOut(low.copy(a.to).setZ(BIA.z + .06), i === 0 ? 1.3 : .6, i === 0 ? 0xffe14a : 0xffffff); sparkle(a.to.clone().setZ(BIA.z + .15), i === 0 ? 26 : 8, INFO[i].name === '6' ? '#ffffff' : VONG[i], i === 0 ? 2.6 : 1.6) }
  draw(m); if (i) sum(i < 5 ? `<b>${DIEM[i]}</b> điểm` : 'Trượt rồi, bắn tiếp nhé!', i < 5 ? 'ok' : '');
  if (i === 0) { hoLen(2.2); act('Cheer', 2); shout('Hồng tâm! 10 điểm'); if (m) { boom(); medalN = 1; medalAt = now + .2; medalFrom.copy(a.to); medalTo.set(0, 2.1, .8) } } else if (i < 3) hoLen(.9);
  at(m ? 2.6 : i === 0 ? 1.7 : 1.15, () => { sum(''); $('shout').classList.remove('on'); keoTo = 1; if (turn < TURNS) { phase = 'ready'; draw() } else ket() });
}
function ket() {
  phase = 'end'; draw(); say(tam ? `Em bắn trúng hồng tâm ${tally[0]} lần, được ${tam} huy chương!` : 'Chưa trúng hồng tâm, lần sau em thử canh chậm hơn nhé!');
  const top = Math.max(...tally), k = tally.indexOf(top), v = new Set([top]); for (const d of [1, -1, 2, 3, -2]) if (v.size < 3 && top + d >= 0) v.add(top + d); const ds = [...v].sort((a, b) => a - b);
  hoi(k < 5 ? `Em được ${DIEM[k]} điểm mấy lần?` : 'Em bắn trượt mấy lần?', ds.map(n => ({ name: `${n} lần` })), ds.indexOf(top), () => { boom(); hoLen(2.6); act('Cheer', 3); say(`Đúng rồi! Tổng điểm của em là ${tong()}.`); const p = tally.map((n, i) => n && i < 5 ? `${DIEM[i]}×${n}` : '').filter(Boolean); $('act').innerHTML = `<span class="tinh">${p.join(' + ') || '0'} = ${tong()} điểm</span>` });
}
$('play').addEventListener('click', e => { if (e.target.closest('#ban')) ban() });
canvas.addEventListener('pointerdown', () => { if (document.body.dataset.view === 'play') ban() });
document.addEventListener('keydown', e => { if (e.code === 'Space' && document.body.dataset.view === 'play' && !e.repeat && e.target.tagName !== 'BUTTON') { e.preventDefault(); ban() } });

/* ---------- poster: ba mũi tên liền vào bia, mũi cuối trúng hồng tâm ---------- */
function posterLoop() {
  const P = [[-.42, .30], [.5, -.22], [.03, .04]]; reframe(true); act('Wave', 2); arrows.forEach(a => { a.o.visible = false }); keoTo = 1; phase = 'none'; let i = 0;
  const go = () => { const a = arrows[i], [x, y] = P[i]; phase = 'roll'; phong(a, x, y, () => { ringOut(low.copy(a.to).setZ(BIA.z + .06), i === 2 ? 1.3 : .6, i === 2 ? 0xffe14a : 0xffffff); if (++i < 3) at(.5, () => { keoTo = 1; phase = 'none'; at(1.1, go) }); else { boom(); hoLen(2.6); act('Cheer', 2.6); sparkle(a.to.clone().setZ(BIA.z + .15), 26, '#ffc62e', 2.6); at(3.2, () => { arrows.forEach(q => { q.o.visible = false }); i = 0; keoTo = 1; phase = 'none'; at(1.2, go) }) } }) }; at(1.4, go);
}
Object.assign(calls, { frame: () => reframe(true), shoot, tick, poster: posterLoop, reset, clear() { $('act').onclick = null; document.body.classList.remove('quiz'); keoTo = 1 } });
document.body.classList.add('khu3', 'six'); start();
window.dbg = { set speed(v) { speed = v }, ban, ngam: () => Math.hypot(...ngamO(nt)), get s() { return { phase, turn, right: tam, won, tally: [...tally], tong: tong() } } };
