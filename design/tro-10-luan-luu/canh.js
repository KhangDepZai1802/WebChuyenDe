/* ================= trò 10: chọn hướng sút, thủ môn gấu trúc bay ngẫu nhiên một trong ba phía ================= */
const W = 2.45, H = 2.15, GZ = -1.6, S = 1.05, BONG = new V3(0, .27, 2.6), TEN = ['Trái', 'Giữa', 'Phải'];
const mui = a => `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 6l13 14h-7.5v13h-11V20H7z" fill="currentColor" transform="rotate(${a} 20 20)"/></svg>`;
const bongSvg = (c, x) => `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#fff"/>${x ? `<circle cx="20" cy="20" r="14.5" fill="#fff" stroke="${c}" stroke-width="2.4"/><path d="M20 12.5l7 5.1-2.7 8.2h-8.6L13 17.6z" fill="${c}"/><path d="M20 12.500V6M27 17.600l6-2M24.300 25.800l3.700 5M15.700 25.800l-3.700 5M13 17.600l-6-2" stroke="${c}" stroke-width="2.2"/>` : `<path d="M11 32V19a3 3 0 0 1 5.300-1.900V11a2.700 2.700 0 0 1 5.400 0v-.6a2.700 2.700 0 0 1 5.400 0V13a2.600 2.600 0 0 1 5 .8V24a9 9 0 0 1-9 9H14" fill="${c}"/>`}</svg>`;
const INFO = [{ name: 'Vào lưới', icon: bongSvg('#1f9d55', 1), css: '--k:#2fb866;--d:#1a7c42;--t:#fff;--so:#1a7c42' }, { name: 'Bị chặn', icon: bongSvg('#f0633c', 0), css: '--k:#f4744f;--d:#b43f1d;--t:#fff;--so:#b43f1d' }];
{ const cho = []; for (let i = 0; i < 5; i++) for (let x = -8 + (i % 2) * .28; x < 8.1; x += .56) if (Math.abs(Math.sin(x * 12.9 + i * 4.1)) > .13) cho.push({ x: x + Math.sin(x * 31) * .05, y: .55 + i * .52 + .08, z: -(6.0 + i * .62 + .1) }); khanGia(cho) }
rings.forEach(m => m.rotation.set(0, 0, 0));
/* lưới: ba mặt co giãn, bóng chạm vào thì phồng ra sau rồi rung lại */
const luoiTex = plate('', 64, 64, x => { x.strokeStyle = '#fff'; x.lineWidth = 7; x.strokeRect(0, 0, 64, 64) }); { const t = luoiTex.isTexture ? luoiTex : luoiTex.map ?? luoiTex.material?.map; luoiTex.t = t; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8 }
const phong = new V3(); let phongAt = -9; const sauZ = y => y > H - .06 ? S * .55 * (H - y) / .06 : S - S * .45 * y / (H - .06);
const luoi = [[(u, v) => { const k = v * 1.18; return k < 1 ? [(u - .5) * 2 * W, k * (H - .06), GZ - sauZ(k * (H - .06))] : [(u - .5) * 2 * W, H - .06 + (k - 1) / .18 * .06, GZ - S * .55 * (1 - (k - 1) / .18)] }, 30, 20, 26, 14], [(u, v) => [-W, v * (H - .05), GZ - u * sauZ(v * (H - .06))], 6, 14, 5, 11], [(u, v) => [W, v * (H - .05), GZ - u * sauZ(v * (H - .06))], 6, 14, 5, 11]].map(([f, a, b, ru, rv]) => {
  const g = new THREE.PlaneGeometry(1, 1, a, b), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...f(uv.getX(i), uv.getY(i))); for (let i = 0; i < p.count; i++) uv.setXY(i, uv.getX(i) * ru, uv.getY(i) * rv);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: luoiTex.t, transparent: true, opacity: .8, side: THREE.DoubleSide, depthWrite: false })); m.goc = p.array.slice(); scene.add(m); return m;
});
function luoiTick() {
  const t = now - phongAt; if (t > 2.2 && !luoi.ban) return; luoi.ban = t < 2.2; const e = t > 2.2 ? 0 : .42 * Math.exp(-t * 2.6) * Math.cos(t * 11) * Math.min(1, t * 14) * (calm ? .4 : 1);
  luoi.forEach(m => { const p = m.geometry.attributes.position, a = m.goc; for (let i = 0; i < p.count; i++) { const dx = a[i * 3] - phong.x, dy = a[i * 3 + 1] - phong.y, dz = a[i * 3 + 2] - phong.z, q = Math.exp(-(dx * dx + dy * dy + dz * dz) / .55) * e; p.setXYZ(i, a[i * 3], a[i * 3 + 1] + q * .15, a[i * 3 + 2] - q) } p.needsUpdate = true });
}
/* ba vòng ngắm trong khung thành, chạm vào để sút */
const dich = [-1.62, 0, 1.62].map((x, i) => {
  const t = plate('', 256, 256, c => { c.lineCap = 'round'; c.fillStyle = 'rgba(255,238,150,.22)'; c.beginPath(); c.arc(128, 128, 112, 0, 7); c.fill(); c.lineWidth = 34; c.strokeStyle = 'rgba(34,51,107,.55)'; c.setLineDash([38, 30]); c.beginPath(); c.arc(128, 128, 106, 0, 7); c.stroke(); c.lineWidth = 20; c.strokeStyle = '#fff'; c.beginPath(); c.arc(128, 128, 106, 0, 7); c.stroke() }), tx = t.isTexture ? t : t.map ?? t.material?.map;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 1.24), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, toneMapped: false })); m.position.set(x, i === 1 ? .62 : 1.08, i === 1 ? -.80 : -1.5); m.renderOrder = 9; scene.add(m); return m;
}); let tro = -1;
const gau = G.gau, mat = G.gau_mat, bong = G.bong, matGoc = mat.position.clone(), gd = G.gau_dau, tayG = [G.gau_tay_l, G.gau_tay_r], taiG = [G.gau_tai_l, G.gau_tai_r]; let nhay = 2;
/* thủ môn: bay về phía d (-1, 0, 1); buon: cúi xuống khi thua */
const tm = { d: 0, t0: -9, che: false, ve: -9 };
function gauTick() {
  const w = calm ? 0 : 1, t = now - tm.t0; let x = 0, y = 0, r = 0, sy = 1;
  if (t < 0 || t > 90) { const s = Math.sin(now * 2.1); x = s * .22 * w; y = Math.abs(Math.sin(now * 4.2)) * .07 * w; r = -s * .05 * w; sy = 1 - Math.abs(Math.cos(now * 4.2)) * .03 * w }
  else {
    const k = out3(clamp(t / .42)), roi = clamp((t - .46) / .34) ** 2;
    if (tm.d) { x = tm.d * .18 * k + tm.d * .12 * roi; y = .40 * Math.sin(Math.min(1, t / .46) * Math.PI / 2) * (1 - roi) + .30 * roi; r = -tm.d * (.88 * k + .62 * roi) } else { y = Math.sin(clamp(t / .62) * Math.PI) * .42; sy = 1 + .05 * Math.sin(clamp(t / .62) * Math.PI) }
    if (!tm.che && !tm.d) sy -= clamp((t - .8) / .3) * .10; if (tm.che && !tm.d && t > .8) y += Math.abs(Math.sin((t - .8) * 7)) * .22 * w * clamp((2.6 - t) / .5);
    const v = clamp((now - tm.ve) / .45); if (tm.ve > tm.t0 && v > 0) { const e = ease(v); x *= 1 - e; r *= 1 - e; y = y * (1 - e) + Math.sin(e * Math.PI) * .25; if (v >= 1) tm.t0 = -99 }
  }
  /* tay, đầu, tai cử động riêng: chờ thì vẫy găng, bay thì vươn dài, thua thì cúi đầu */
  const cho = t < 0 || t > 90, vuon = cho ? 0 : out3(clamp(t / .3)) * (1 - clamp((t - .9) / .5)), thua = cho || tm.che ? 0 : clamp((t - .9) / .4) * (1 - clamp((now - tm.ve) / .4) * (tm.ve > tm.t0)), vui = !cho && tm.che && t > .9 ? 1 : 0;
  tayG.forEach((o, i) => { const k = i ? 1 : -1; o.rotation.z = k * ((Math.sin(now * 4.2 + i * 1.2) * .16 + (vui ? Math.sin(now * 13) * .20 : 0)) * w + vuon * .42 - thua * 1.15); o.rotation.x = Math.sin(now * 2.1 + i) * .08 * w });
  gd.rotation.set(thua * .34 + Math.sin(now * 4.2) * .02 * w, 0, Math.sin(now * 2.1 + .5) * .07 * w - r * .28); taiG.forEach((o, i) => { o.rotation.z = (i ? -1 : 1) * Math.max(0, Math.sin(now * 2.7 + i * .5) - .75) * 1.1 * w });
  if (now > nhay) nhay = now + 1.8 + Math.random() * 2.6; mat.scale.y = nhay - now < .13 && !calm ? .1 : 1;
  gau.position.set(x, y, GZ + .30); gau.rotation.z = r; gau.scale.set(2 - sy, sy, 2 - sy).multiplyScalar(.97); mat.position.x = matGoc.x + Math.max(-.018, Math.min(.018, (bong.position.x - x) * .02));
}
/* bóng: bay tới đích, rồi rơi trong lưới hoặc nảy ra */
const b = { mode: 'nghi', t0: 0, to: new V3(), v: new V3(), sx: 0 }, tuBong = new V3(), truc = new V3();
function bongTick(dt) {
  tuBong.copy(bong.position);
  if (b.mode === 'bay') {
    const k = clamp((now - b.t0) / .52); bong.position.lerpVectors(BONG, b.to, k); bong.position.y += Math.sin(k * Math.PI) * .34; bong.position.x += Math.sin(k * Math.PI) * b.sx * .28;
    if (k >= 1) { b.mode = 'roi'; if (b.vao) { phong.copy(b.to); phongAt = now; b.v.set(b.to.x * -.12, .3, .9) } else b.v.set(b.sx * .9 + wild(.3), 2.6, 3.0) }
  } else if (b.mode === 'roi') {
    b.v.y -= 9 * dt; bong.position.addScaledVector(b.v, dt); const f = Math.exp(-dt * .9); b.v.x *= f; b.v.z *= f; if (bong.position.y < .27) { bong.position.y = .27; b.v.y = Math.abs(b.v.y) > .6 ? Math.abs(b.v.y) * .52 : 0; b.v.x *= .8; b.v.z *= .8 }
    if (b.vao) { const z0 = GZ - sauZ(Math.min(H, bong.position.y)) + .30; if (bong.position.z < z0) bong.position.z = z0; if (bong.position.z > GZ - .30) { bong.position.z = GZ - .30; b.v.z *= -.4 } }
  } else if (b.mode === 'dat') { const k = clamp((now - b.t0) / .5); bong.position.copy(BONG); bong.position.y += (1 - k) ** 2 * 1.4 + Math.abs(Math.sin(k * 6)) * .12 * (1 - k); bong.scale.setScalar(out3(clamp(k * 2.5))); if (k >= 1) b.mode = 'nghi' }
  tuBong.sub(bong.position); const l = Math.hypot(tuBong.x, tuBong.z); if (l > 1e-4 && b.mode !== 'dat') { truc.set(-tuBong.z, 0, tuBong.x).normalize(); bong.rotateOnWorldAxis(truc, Math.min(.5, l / .27)) }
}
/* Tí Nghé chạy đà rồi sút */
const DA = new V3(-1.5, 0, 2.7), DUNG = new V3(-.52, 0, 2.72); let daAt = -9, heroK = .8;
function heroTick() {
  if (document.body.dataset.view !== 'play' && !heroDa) return; const t = now - daAt, a = clamp(t / .36), c = clamp((t - .5) / .34), k = ease(a) * (1 - ease(c)), sut = clamp((t - .28) / .12) * clamp((.62 - t) / .2);
  hero.position.lerpVectors(DA, DUNG, k); hero.position.y = Math.abs(Math.sin(a * Math.PI * 2)) * .10 * (a < 1 ? 1 : 0); hero.rotation.set(-.30 * sut, .75 + (2.45 - .75) * (clamp(t / .16) * (1 - ease(c))), 0, 'YXZ');
}
let heroDa = false;
const RAY = new THREE.Raycaster(), pt = new THREE.Vector2(), mpGon = new THREE.Plane(new V3(0, 0, 1), 1.5), diem = new V3();
function huongTai(e) { const r = canvas.getBoundingClientRect(); pt.set((e.clientX - r.x) / r.width * 2 - 1, 1 - (e.clientY - r.y) / r.height * 2); RAY.setFromCamera(pt, camera); if (!RAY.ray.intersectPlane(mpGon, diem) || Math.abs(diem.x) > W + .3 || diem.y < -.1 || diem.y > H + .4) return -1; return diem.x < -.8 ? 0 : diem.x > .8 ? 2 : 1 }
function tick(dt) {
  camTick(dt); denTick(dt); khanTick(); gauTick(); bongTick(dt); luoiTick(); heroTick(); const w = calm ? 0 : 1, on = phase === 'ready';
  dich.forEach((m, i) => { m.visible = on; const h = tro === i; m.scale.setScalar((i === 1 ? .84 : 1) + (h ? .10 : 0) + Math.sin(now * 3.4 - i * .7) * .04 * w); m.rotation.z = now * .35 * w; m.material.opacity = h ? 1 : .82; m.material.color.set(h ? 0xffe14a : 0xffffff) });
  for (let i = 1; i <= 2; i++) { const o = G['co' + i]; o.scale.x = i === 1 ? -1 : 1; o.visible = document.body.dataset.view === 'play' || i === 2; o.rotation.y = Math.sin(now * 1.9 + i) * .30 * w }
  if (sumOn) { low.set(.25, .02, 2.9); spotOf(low, $('sum')) }
}

/* ---------- khung hình ---------- */
function shoot() {
  const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const wide = w >= h, play = document.body.dataset.view === 'play', far = w / h > 1.1; G.cannon_l.visible = G.cannon_r.visible = false;
  heroDa = play || !wide; heroK = play ? far ? .56 : .50 : .62; hero.scale.setScalar(heroK); DA.set(-1.3, 0, 2.7); if (!heroDa) { hero.position.set(-2.9, 0, 1.0); hero.rotation.set(0, .45, 0); hero.scale.setScalar(.92) }
  if (play) fit([new V3(-W - .15, .1, GZ), new V3(W + .15, .1, GZ), new V3(0, H + .42, GZ), new V3(-1.72, 0, 2.9), new V3(1.72, 0, 2.9)], 13 * D, 0, { top: 4, b: 4 });
  else fit(wide ? [new V3(-3.4, 0, 1.0), new V3(W + .1, 0, GZ), new V3(W + .1, H + .1, GZ), new V3(-W, H + .1, GZ), new V3(.3, 0, 3.0)] : [new V3(-W - .1, .1, GZ), new V3(W + .1, .1, GZ), new V3(0, H + .1, GZ), new V3(-1.2, 0, 3.1), new V3(.6, 0, 3.2)], 9 * D, wide ? -.20 : 0, posterInset());
}

/* ================= luật ================= */
const MOC = [3, 5, 7]; let tally = [0, 0], last = -1;
function draw(pop) {
  $('leftText').textContent = turn >= TURNS ? 'Xong 10 cú sút' : `Cú sút ${Math.min(TURNS, turn + (phase === 'show' ? 0 : 1))} / ${TURNS}`; $('mine').innerHTML = `Bàn thắng <b style="--k:#1a7c42">${tally[0]}</b>`;
  drawHuy(MOC.map(n => `${n} bàn`), MOC.map(n => tally[0] >= n), pop ? MOC.indexOf(tally[0]) : -1); drawSan(q => ({ cls: q.i ? 'no' : 'ok', css: INFO[q.i].css, html: INFO[q.i].icon, ten: INFO[q.i].name })); drawBang(INFO, tally, 'Kết quả', phase === 'show' ? last : -1);
  $('act').innerHTML = phase === 'ready' ? `<div class="huong" role="group" aria-label="Chọn hướng sút">${TEN.map((n, i) => `<button class="btn main" data-huong="${i}">${mui([-52, 0, 52][i])}${n}</button>`).join('')}</div>` : '';
}
function datBong() { b.mode = 'dat'; b.t0 = now; if (tm.t0 > 0 && now - tm.t0 < 90) tm.ve = now }
function reset() { newGame(); tally = [0, 0]; last = -1; tro = -1; daAt = -9; tm.t0 = -99; phongAt = -9; bong.scale.setScalar(1); b.mode = 'nghi'; bong.position.copy(BONG); phase = 'ready'; draw(); reframe(true); say('Em chọn một hướng để sút nhé!', 3600) }
/* sút hướng h, thủ môn bay hướng g (0 trái, 1 giữa, 2 phải) */
function daBong(h, g, xong) {
  const d = h - 1, vao = h !== g; daAt = now;
  at(.32, () => { b.mode = 'bay'; b.t0 = now; b.vao = vao; if (phase !== 'none') phat('da'); b.sx = d; tm.d = g - 1; tm.che = !vao; at(.08, () => { tm.t0 = now });
    if (vao) { b.to.set(d ? d * (1.45 + Math.random() * .6) : wild(.5), .5 + Math.random() * 1.0, 0); b.to.z = GZ - sauZ(b.to.y) + .16 } else b.to.set(d * 1.84, d ? .84 : 1.02, d ? GZ + .52 : GZ + .82);
    sparkle(BONG.clone().setY(.2), 6, '#d9f5a8', 1.2); at(.52, () => { ringOut(low.copy(b.to).setZ(b.to.z + .1), vao ? 1.1 : .7, vao ? 0xffe14a : 0xff8a5c); sparkle(b.to.clone(), vao ? 20 : 12, vao ? '#ffc62e' : '#ff8a5c', 2.2); xong(vao) }) });
}
function sut(h) {
  if (phase !== 'ready') return; hush(); tro = -1; let g = Math.floor(Math.random() * 3); if (force && Math.random() < .8) g = (h + 1 + Math.floor(Math.random() * 2)) % 3;
  phase = 'roll'; draw(); daBong(h, g, trung);
}
function trung(vao) {
  last = vao ? 0 : 1; tally[last]++; right = tally[0]; hist.push({ i: last }); turn++; phase = 'show'; const m = vao && MOC.includes(tally[0]); draw(m);
  if (vao) { hoLen(m ? 2.4 : 1.6); act('Cheer', 1.8); shout('Vào!'); if (m) { boom(); medalN = 1; medalAt = now + .2; medalFrom.copy(b.to); medalTo.set(0, 1.75, 1.2) } } else { phat('hut'); sum('Gấu trúc chặn được rồi!') };
  at(m ? 2.6 : 1.5, () => { sum(''); $('shout').classList.remove('on'); datBong(); if (turn < TURNS) { phase = 'ready'; draw() } else ket() });
}
function ket() {
  phase = 'end'; draw(); say(won ? `Em sút vào ${tally[0]} lần, được ${won} huy chương!` : `Em sút vào ${tally[0]} lần. Ván sau mình sút tiếp nhé!`); const c = Math.sign(tally[1] - tally[0]);
  hoi('Kết quả nào xảy ra nhiều lần hơn?', [...INFO, { name: 'Bằng nhau' }], c < 0 ? 0 : c > 0 ? 1 : 2, () => { boom(); hoLen(2.6); act('Cheer', 3); say(c ? `Đúng rồi! ${Math.max(...tally)} lần nhiều hơn ${Math.min(...tally)} lần.` : 'Đúng rồi! Mỗi kết quả có 5 lần.'); $('act').innerHTML = `<span class="tinh">${tally[0]} lần vào + ${tally[1]} lần bị chặn = 10 cú sút</span>` });
}
$('play').addEventListener('click', e => { const q = e.target.closest('[data-huong]'); if (q) sut(+q.dataset.huong) });
$('play').addEventListener('pointerover', e => { const q = e.target.closest?.('[data-huong]'); if (q) tro = +q.dataset.huong });
canvas.addEventListener('pointermove', e => { if (phase === 'ready') { tro = huongTai(e); canvas.style.cursor = tro < 0 ? '' : 'pointer' } });
canvas.addEventListener('pointerdown', e => { if (phase !== 'ready') return; const h = huongTai(e); if (h >= 0) sut(h) });
document.addEventListener('keydown', e => { const h = ['ArrowLeft', 'ArrowUp', 'ArrowRight'].indexOf(e.key); if (h >= 0 && document.body.dataset.view === 'play' && phase === 'ready') { e.preventDefault(); sut(h) } });

/* ---------- poster: một cú vào lưới, một cú gấu trúc chặn được ---------- */
function posterLoop() {
  reframe(true); act('Wave', 2); phase = 'none'; tm.t0 = -99; bong.scale.setScalar(1); b.mode = 'nghi'; bong.position.copy(BONG); let i = 0; const P = [[2, 0], [0, 0], [0, 2], [2, 2]];
  const go = () => { const [h, g] = P[i++ % 4]; daBong(h, g, vao => { if (vao) { boom(); hoLen(2.2); act('Cheer', 2) } at(2.4, () => { datBong(); at(1.6, go) }) }) }; at(1.6, go);
}
Object.assign(calls, { frame: () => reframe(true), shoot, tick, poster: posterLoop, reset, clear() { $('act').onclick = null; document.body.classList.remove('quiz') } });
document.body.classList.add('khu3'); start();
window.dbg = { set speed(v) { speed = v }, sut, get s() { return { phase, turn, right, won, tally: [...tally] } } };
