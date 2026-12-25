/* ================= trò 9: góc nhìn thứ nhất, kéo ngược để giương cung; bia đứng yên cách 15 m, canh lực theo thước mét, canh hướng, tính cả gió; đủ 20, 40, 80 điểm thì có huy chương ================= */
await document.fonts.load('800 78px "Baloo 2"', '0123456789 m').catch(() => {});
const RB = 1.36, YB = 1.62, Z0 = 2.75, Y0 = 1.10, MET = .42, VG = RB * .2, VONG = ['#ffc62e', '#f0414f', '#3c9cf0', '#33406f', '#ffffff'], DAI = 165;
const bia1 = (c, v) => `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#fff"/>${v ? `<circle cx="20" cy="20" r="16" fill="none" stroke="#d8dff0" stroke-width="2"/><circle cx="20" cy="20" r="9.5" fill="${c}" stroke="#22336b" stroke-width="1.6"/>` : '<path d="M12 12l16 16M28 12L12 28" stroke="#7b829c" stroke-width="5.5" stroke-linecap="round"/>'}</svg>`;
const INFO = [['10', '#ffc62e', '#b97f00', '#4a3000', '#a87200'], ['9', '#f0414f', '#a81f33', '#fff'], ['8', '#3c9cf0', '#1c62a8', '#fff'], ['7', '#46558c', '#26315c', '#fff'], ['6', '#ffffff', '#b9c4de', '#22336b', '#5a678f'], ['Trượt', '#9aa1b8', '#666d86', '#fff']].map(([n, k, d, t, so], i) => ({ name: n, icon: bia1(VONG[i], i < 5), css: `--k:${k};--d:${d};--t:${t};--so:${so ?? d}` }));
window.leP = 52;
const DIEM = [10, 9, 8, 7, 6, 0], XA = 15, MOCD = [20, 40, 80], OX = new V3(0, 0, -1);
/* khán đài ba mặt sân */
{
  const mat = [[0, 0, -8.6], [-Math.PI / 2, 3.1, -4.6], [Math.PI / 2, -3.1, -4.6]], cho = [];
  mat.forEach(([r, x, z], q) => {
    const o = q ? G.khan.clone() : G.khan; if (q) G.khan.parent.add(o); o.position.set(x, 0, z); o.rotation.y = r;
    for (let i = 0; i < 4; i++) for (let u = -6.8 + (i % 2) * .34; u < 6.9; u += q ? .86 : .68) if (Math.abs(Math.sin(u * 12.9 + i * 4.1 + q)) > .16) { const a = u + Math.sin(u * 31) * .05, b = -(5.6 + i * .62 + .1); cho.push({ x: x + a * Math.cos(r) + b * Math.sin(r), y: .55 + i * .52 + .08, z: z - a * Math.sin(r) + b * Math.cos(r), r }) }
  }); khanGia(cho);
}
rings.forEach(m => m.rotation.set(0, 0, 0)); sun.shadow.camera.top = 9; sun.shadow.camera.bottom = -9; sun.shadow.camera.updateProjectionMatrix();
/* bia trượt trên bánh xe, cờ gió gắn hai bên */
const gia = G.gia; [G.co1, G.co2].forEach(o => gia.attach(o)); const bia = { m: XA, z: 0, zTo: 0, lac: -9 }; const zCua = m => Z0 - m * MET;
/* biển mét dọc đường bắn */
[10, 15].forEach(m => { for (const s of [1]) { const o = new THREE.Mesh(new THREE.PlaneGeometry(.98, .5), new THREE.MeshStandardMaterial({ roughness: .6, transparent: true, map: plate(`${m} m`, 256, 130, (x, t) => { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(2, 2, 252, 126, 34); x.fill(); x.fillStyle = '#22336b'; x.beginPath(); x.roundRect(12, 12, 232, 106, 26); x.fill(); x.fillStyle = '#ffe27a'; x.font = '800 78px "Baloo 2"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 128, 71) }) })); o.position.set(s * 2.75, .44, zCua(m)); o.rotation.y = -s * .30; o.castShadow = true; scene.add(o) } });
/* cung, dây cung, tên */
const bow = new THREE.Group(), cung = G.cung, CUNG = new V3(0, .98, Z0); scene.add(bow); bow.add(cung); cung.position.set(0, 0, 0); bow.position.copy(CUNG);
const dayMat = new THREE.MeshStandardMaterial({ color: 0xfffbe8, roughness: .5 }), day = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, 1, 7), dayMat); bow.add(m); return m }), va = new V3();
const seg = (m, a, b) => { va.subVectors(b, a); m.position.addVectors(a, b).multiplyScalar(.5); m.scale.set(1, va.length(), 1); m.quaternion.setFromUnitVectors(UP, va.normalize()) };
const TIP = [-1, 1].map(s => new V3(s * 1.24, 0, .28)); let keo = 0, keoTo = 0, giat = -9;
const tenGoc = G.ten; tenGoc.removeFromParent(); tenGoc.position.set(0, 0, 0); const nap = tenGoc.clone(); bow.add(nap);
const arrows = Array.from({ length: TURNS }, () => { const o = tenGoc.clone(); scene.add(o); o.visible = false; return { o, st: 'cat', t0: -9 } });
/* chấm chỉ đường bay nửa đầu */
const CH = 13, cham = new THREE.InstancedMesh(new THREE.SphereGeometry(.05, 12, 9), new THREE.MeshBasicMaterial({ toneMapped: false }), CH); cham.frustumCulled = false; for (let i = 0; i < CH; i++) cham.setColorAt(i, new THREE.Color(i % 2 ? 0xffffff : 0xffd21f)); scene.add(cham);
/* gió: vệt trắng lướt ngang */
const vet = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, .026), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); m.u = i / 12; m.position.set(0, .7 + (i * 37 % 12) / 12 * 2.6, 0); scene.add(m); return m });
const gio = { n: 0, d: 1, v: 0 }; // n nấc 0..3, d hướng thổi -1 trái, 1 phải

/* ---------- đường bay: R là tầm bắn theo mét, yaw là góc lệch ---------- */
const NGAM = { yaw: 0, R: 0, p: 0 }, yc = YB;
const cuaKeo = (x, y) => ({ p: clamp((y - 12) / (DAI - 12)), yaw: Math.max(-.30, Math.min(.30, -x * .0023)) }), tamBan = p => 5 + 20 * p;
function duong(q, s, out) { const L = q.R * MET, w = q.gio * VG * (s / q.Lt) ** 2; return out.set(Math.tan(q.yaw) * s + w, Y0 + (yc - Y0) * s / L + .6 / L * s * (L - s), Z0 - s) }
/* nút HUD trên cảnh */
$('view').insertAdjacentHTML('beforeend', `<div class="the" id="culi" style="left:10px"></div><div class="the" id="gio" style="right:10px"></div><div id="thuoc" aria-hidden="true"><div class="o">${[5, 10, 15, 20, 25].map(m => `<i class="l" style="top:${(25 - m) * 5}%"></i><span style="top:${(25 - m) * 5}%">${m}</span>`).join('')}<div class="moc" id="moc">${bia1('#ffc62e', 1)}</div><div class="k" id="kim"></div></div></div>`);
const MT = d => `<svg viewBox="0 0 26 24" aria-hidden="true"><path d="${d > 0 ? 'M2 8h11V2l11 10-11 10v-6H2z' : 'M24 8H13V2L2 12l11 10v-6h11z'}" fill="#8fe0ff"/></svg>`;
function hud() { $('culi').innerHTML = `Bia cách <b>${bia.m} m</b>`; $('gio').innerHTML = gio.n ? `${$('view').clientWidth < 330 ? '' : 'Gió'} ${MT(gio.d).repeat(gio.n)} <b>${gio.n} vòng</b>` : 'Lặng gió'; $('gio').setAttribute('aria-label', gio.n ? `Gió đẩy tên sang ${gio.d > 0 ? 'phải' : 'trái'} ${gio.n} vòng` : 'Lặng gió'); $('moc').style.top = (25 - bia.m) * 5 + '%' }
const kim = () => { $('kim').classList.toggle('on', keoTo > 0); $('kim').style.top = (25 - tamBan(NGAM.p)) * 5 + '%' };

const Q1 = new Q4(), dir = new V3(), pp = new V3(), nhin = new V3(), E1 = new THREE.Euler(0, 0, 0, 'YXZ'), m4 = new THREE.Matrix4(); let fv = .325, theo = null, xem = false;
function mayQuay(dt) { // đứng sau cung, bay theo tên, rồi đứng ngắm bia
  const a = canvas.clientWidth / canvas.clientHeight, xa = clamp((bia.m - 10) / 20), t0 = Math.max(.325, .30 / a); let ft = t0 * (1 - .22 * xa) * (1 - .07 * keo), v = 5;
  if (theo) { const o = theo.o.position, h = theo.st === 'bay'; if (h) { aim.p.set(o.x * .8, Math.max(1.0, o.y + .55), o.z + 3.0); nhin.set(o.x * .6, o.y * .7 + yc * .3, o.z - 3); v = 9 } else if (xem) { aim.p.set(0, 1.95, bia.z + 5.6); nhin.set(0, 1.42, bia.z) } else { aim.p.set(o.x * .7, 1.9, o.z + 5.0); nhin.set(o.x, .5, o.z) } ft = Math.max(.325, .32 / a) }
  else { aim.p.set(NGAM.yaw * -1.2, 1.95 + keo * .04, 6.5 + keo * .12); nhin.set(Math.tan(NGAM.yaw) * 2.5, 1.36, bia.z) }
  m4.lookAt(aim.p, nhin, UP); aim.q.setFromRotationMatrix(m4); fv += (ft - fv) * (1 - Math.exp(-dt * 5)); camera.fov = Math.atan(fv) * 2 / D; camera.updateProjectionMatrix(); const e = calm ? 1 : 1 - Math.exp(-dt * v); cam3.p.lerp(aim.p, e); cam3.q.slerp(aim.q, e); camera.position.copy(cam3.p); camera.quaternion.copy(cam3.q); camera.updateMatrixWorld();
}
function tick(dt) {
  const w = calm ? 0 : 1, play = document.body.dataset.view === 'play'; if (play) mayQuay(dt); else { NGAM.yaw *= .9; camTick(dt) } denTick(dt); khanTick();
  // bia trượt tới chỗ mới
  const dz = bia.zTo - bia.z; bia.z += Math.sign(dz) * Math.min(Math.abs(dz), dt * Math.max(.6, Math.min(11, Math.abs(dz) * 4))); const l = now - bia.lac; gia.position.set(0, 0, bia.z); gia.rotation.x = (l < .8 ? -Math.sin(l * 26) * .035 * Math.exp(-l * 6) : 0) * w;
  sun.position.z = 6.5 + bia.z * .5; sun.target.position.z = bia.z * .5; sun.target.updateMatrixWorld();
  // cung quay theo hướng ngắm, dây căng theo lực kéo
  keo += (keoTo - keo) * (1 - Math.exp(-dt * (keoTo ? 22 : 40))); E1.set(.10 + keo * .16, NGAM.yaw * -1, 0); Q1.setFromEuler(E1); bow.quaternion.slerp(Q1, 1 - Math.exp(-dt * 16)); const g = now - giat, rung = g < .5 ? Math.sin(g * 60) * .05 * Math.exp(-g * 9) * w : 0, nock = new V3(0, 0, .30 + keo * .78 + rung); day.forEach((m, i) => seg(m, TIP[i], nock)); nap.position.set(0, .04, nock.z - 1.13); nap.visible = (phase === 'ready' || phase === 'none') && !theo; G.canh_t.rotation.y = -keo * .16; G.canh_p.rotation.y = keo * .16;
  bow.position.set(0, CUNG.y + Math.sin(now * 1.7) * .012 * w, CUNG.z + (g < .3 ? Math.sin(g / .3 * Math.PI) * .12 * w : 0)); bow.visible = !theo || theo.o.position.z > .5 || !play;
  // chấm chỉ đường
  cham.visible = keoTo > 0 && KEOON(); if (cham.visible) { const q = { R: tamBan(NGAM.p), yaw: NGAM.yaw, gio: 0, Lt: bia.m * MET }, L = q.R * MET * .52; for (let i = 0; i < CH; i++) { duong(q, .55 + (L - .55) * ((i + (w ? now * 1.6 % 1 : .5)) / CH), M.position); M.rotation.set(0, 0, 0); M.scale.setScalar(1.25 - i / CH * .55); M.updateMatrix(); cham.setMatrixAt(i, M.matrix) } cham.instanceMatrix.needsUpdate = true }
  arrows.forEach(a => {
    if (a.st === 'bay') {
      const t = (now - a.t0) / a.T, s = Math.min(a.sHet, a.q.Lt * t); duong(a.q, s, a.o.position); duong(a.q, s + .06, dir).sub(a.o.position).normalize(); a.o.quaternion.setFromUnitVectors(OX, dir); if (s >= a.sHet) { a.st = 'cam'; a.t1 = now; a.qc = a.o.quaternion.clone(); if (a.trung) { gia.updateMatrixWorld(true); gia.attach(a.o); a.qc = a.o.quaternion.clone(); bia.lac = now } a.xong() }
    } else if (a.st === 'cam') { const s = now - a.t1, e = Math.exp(-s * 5) * w; a.o.quaternion.copy(a.qc); if (s < 1.4) { a.o.rotateX(Math.sin(s * 42) * .10 * e); a.o.rotateY(Math.cos(s * 38) * .07 * e) } }
  });
  // cờ và vệt gió
  gio.v += (gio.n * gio.d - gio.v) * (1 - Math.exp(-dt * 3)); const gm = Math.abs(gio.v), gs = Math.sign(gio.v) || 1; [G.co1, G.co2].forEach((o, i) => { const k = clamp(gm / 1.6); o.scale.x = gs; o.rotation.z = gs * (-(1 - k) * 1.15 + Math.sin(now * (3 + gm * 2.2) + i) * .07 * k * w); o.rotation.y = Math.sin(now * (3.4 + gm * 2.5) + i * 2) * (.10 + .10 * k) * w });
  vet.forEach((m, i) => { m.visible = play && gm > .3 && !calm; if (!m.visible) return; m.u += dt * (.16 + gm * .16); if (m.u > 1) { m.u -= 1; m.position.y = .6 + Math.random() * 2.8; m.zz = Math.random() } m.position.x = gs * (m.u * 9 - 4.5); m.position.z = 2 + (bia.z - 2) * (m.zz ?? i / 12); m.scale.x = .7 + gm * .5; m.material.opacity = Math.sin(m.u * Math.PI) * (.28 + gm * .14) });
  if (sumOn) { if (last < 5) low.set(0, YB - RB * 1.05, bia.z + .3); else low.copy(theo?.o.position ?? CUNG); spotOf(low, $('sum')) }
}
const KEOON = () => phase === 'ready';

/* ---------- khung hình ---------- */
function shoot() {
  const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const wide = w >= h, play = document.body.dataset.view === 'play'; G.cannon_l.visible = G.cannon_r.visible = false; camera.aspect = w / h; camera.updateProjectionMatrix();
  if (play) { hero.position.set(w / h > 1.25 ? -2.3 : -1.5, 0, .7); hero.rotation.y = .45; hero.scale.setScalar(.52); if (snap) { cam3.p.set(0, 1.95, 6.5); m4.lookAt(cam3.p, nhin.set(0, 1.36, bia.z), UP); cam3.q.setFromRotationMatrix(m4) } return }
  camera.fov = FOV; hero.position.set(wide ? -2.5 : 1.75, 0, wide ? .4 : -.75); hero.rotation.y = wide ? .35 : -.25; hero.scale.setScalar(wide ? .92 : .74);
  fit(wide ? [new V3(-3.1, 0, .4), new V3(1.9, .4, -1.6), new V3(0, 3.2, -1.6), new V3(1.1, .6, 2.6), new V3(-1.1, .6, 2.6)] : [new V3(-1.7, .3, -1.4), new V3(1.9, .1, -.9), new V3(0, 3.1, -1.6), new V3(-1.2, .55, 2.9), new V3(1.2, .55, 2.9)], 8 * D, wide ? -.16 : 0, posterInset());
}

/* ================= luật ================= */
let tally = [0, 0, 0, 0, 0, 0], last = -1;
const tong = () => tally.reduce((a, n, i) => a + n * DIEM[i], 0);
function draw(pop) {
  $('leftText').textContent = turn >= TURNS ? 'Xong 10 mũi tên' : `Mũi tên ${Math.min(TURNS, turn + (phase === 'show' ? 0 : 1))} / ${TURNS}`; $('mine').innerHTML = `Tổng điểm <b style="--k:#22408c">${tong()}</b>`;
  const co = MOCD.map(m => tong() >= m); drawHuy(MOCD.map(m => `${m} điểm`), co, pop ? co.lastIndexOf(true) : -1); drawSan(q => ({ cls: q.i < 5 ? 'ok' : 'no', css: INFO[q.i].css, html: q.i < 5 ? INFO[q.i].name : '–', ten: q.i < 5 ? INFO[q.i].name + ' điểm' : 'trượt' })); drawBang(INFO, tally, 'Điểm', phase === 'show' ? last : -1);
  $('act').innerHTML = phase === 'ready' ? `<span class="nhac">Giữ trong cảnh, kéo xuống rồi thả tay.<br>Kéo dài thì tên bay xa.</span>` : ''; hud();
}
/* bia luôn đứng ở một chỗ, chỉ có gió là đổi */
function deMoi() {
  bia.m = XA; if (turn === 0) gio.n = 0; else { gio.d = Math.random() < .5 ? -1 : 1; gio.n = turn === 1 ? 1 : [0, 1, 1, 1, 2, 2][Math.floor(Math.random() * 6)] } bia.zTo = zCua(bia.m);
}
function reset() { newGame(); tally = [0, 0, 0, 0, 0, 0]; last = -1; theo = null; xem = false; keoTo = 0; NGAM.yaw = NGAM.p = 0; donTen(); deMoi(); bia.z = bia.zTo; phase = 'ready'; draw(); kim(); reframe(true); say(`Bia cách ${XA} mét: kéo tới khi kim đỏ chỉ đúng số ${XA}!`, 5200) }
function donTen() { arrows.forEach(a => { a.st = 'cat'; a.o.visible = false; scene.attach(a.o); a.o.scale.setScalar(1) }) }
/* bắn mũi a: q là đường bay */
function phong(a, q, xong) {
  a.q = q; const tai = duong(q, q.Lt, pp).clone(), r = Math.hypot(tai.x, tai.y - YB) / RB; a.trung = r <= 1; a.r = r; a.lech = [tai.x, tai.y - YB]; let s = q.Lt + .02;
  if (!a.trung) { s = .5; while (s < 24 && duong(q, s, pp).y > .06) s += .05; if (s > q.Lt - .2 && s < q.Lt + .3) s = q.Lt - .25 } a.sHet = s; a.T = .50 + q.Lt * .036; scene.attach(a.o); a.o.scale.setScalar(1); a.o.visible = true; a.st = 'bay'; a.t0 = now; a.xong = xong; keoTo = 0; giat = now; if (phase !== 'none') phat('cung');
}
function ban(x, y) {
  if (phase !== 'ready' || Math.abs(bia.z - bia.zTo) > .1) { keoTo = 0; kim(); return } hush(); let { p, yaw } = cuaKeo(x, y), R = tamBan(p); const Lt = bia.m * MET;
  if (force && Math.random() < .8) { R = bia.m + wild(1); yaw = -Math.atan(gio.n * gio.d * VG / Lt) + wild(.02) } NGAM.yaw = yaw;
  phase = 'roll'; draw(); const a = arrows[turn]; phong(a, { R, yaw, gio: gio.n * gio.d, Lt }, () => trung(a)); theo = a; kim();
}
const huongLech = a => { const [x, y] = a.lech; return Math.abs(x) > Math.abs(y) ? x > 0 ? 'lệch phải' : 'lệch trái' : y > 0 ? 'hơi mạnh tay' : 'hơi nhẹ tay' };
function trung(a) {
  xem = a.trung; phat(a.trung ? 'phap' : 'hut'); const i = a.trung ? Math.min(4, Math.floor(a.r * 5)) : 5; last = i; const cu = tong(); tally[i]++; hist.push({ i }); turn++; phase = 'show'; const moc = MOCD.find(m => cu < m && tong() >= m), m = !!moc; // một mũi nhiều nhất 10 điểm nên chỉ qua một mốc
  const w = a.o.getWorldPosition(new V3());
  if (i < 5) { ringOut(low.copy(w).setZ(bia.z + .10), i === 0 ? 1.3 : .6, i === 0 ? 0xffe14a : 0xffffff); sparkle(w.clone().setZ(bia.z + .2), i === 0 ? 26 : 8, i === 4 ? '#ffffff' : VONG[i], i === 0 ? 2.6 : 1.6) } else for (let k = 0; k < 9; k++) drops.add({ p: w, v: new V3(wild(2), 1.6 + Math.random(), wild(1.4)), g: 7, s: .045, life: .8, c: k % 2 ? '#6fbf46' : '#a5e070' });
  draw(m); const [x, y] = a.lech, q = Math.abs(x) > RB ? `Tên bay ${x > 0 ? 'lệch phải' : 'lệch trái'} rồi!` : y > 0 ? 'Mạnh tay quá, tên bay qua bia!' : 'Nhẹ tay quá, tên chưa tới bia!'; if (i && !m) sum(i < 5 ? `<b>${DIEM[i]}</b> điểm${i > 1 ? ', ' + huongLech(a) : ''}` : q, i < 5 ? 'ok' : '');
  if (i === 0) { hoLen(2.2); act('Cheer', 2); shout(m ? `Hồng tâm! Đủ ${moc} điểm` : 'Hồng tâm! 10 điểm') } else if (m) { hoLen(2.2); act('Cheer', 2); shout(`Đủ ${moc} điểm!`) } else if (i < 3) hoLen(.9);
  if (m) { boom2(); medalN = 1; medalAt = now + .2; medalFrom.copy(w); medalTo.set(0, 2.15, bia.z + 2.2) }
  at(m ? 2.7 : i === 0 ? 1.8 : 1.55, () => { sum(''); $('shout').classList.remove('on'); if (i > 4) { a.st = 'cat'; a.o.visible = false } theo = null; xem = false; NGAM.yaw = NGAM.p = 0; if (turn < TURNS) { deMoi(); phase = 'ready'; draw(); if (turn === 1) say(`Gió đẩy tên sang ${gio.d > 0 ? 'phải' : 'trái'} 1 vòng, em ngắm lệch sang ${gio.d > 0 ? 'trái' : 'phải'} nhé!`, 5200) } else ket() });
}
function boom2() { boom(); bits.forEach((b, i) => { b.p.z += bia.z + 1.2; b.v.multiplyScalar(.82) }) } // pháo giấy nổ cạnh bia
function ket() {
  phase = 'end'; draw(); say(won ? `Em được ${tong()} điểm, có ${won} huy chương!` : `Em được ${tong()} điểm. Ván sau em nhìn kĩ kim đỏ và gió nhé!`);
  const top = Math.max(...tally), k = tally.indexOf(top), v = new Set([top]); for (const d of [1, -1, 2, 3, -2]) if (v.size < 3 && top + d >= 0) v.add(top + d); const ds = [...v].sort((a, b) => a - b);
  hoi(k < 5 ? `Em được ${DIEM[k]} điểm mấy lần?` : 'Em bắn trượt mấy lần?', ds.map(n => ({ name: `${n} lần` })), ds.indexOf(top), () => { boom(); hoLen(2.6); act('Cheer', 3); say(`Đúng rồi! Tổng điểm của em là ${tong()}.`); const p = tally.map((n, i) => n && i < 5 ? `${DIEM[i]}×${n}` : '').filter(Boolean); $('act').innerHTML = `<span class="tinh">${p.join(' + ') || '0'} = ${tong()} điểm</span>` });
}
keoNguoc({ dai: DAI, dang: () => phase === 'ready', keo(x, y) { const q = cuaKeo(x, y); NGAM.p = q.p; NGAM.yaw = q.yaw; keoTo = Math.max(.05, q.p); kim() }, tha: ban, bo() { keoTo = 0; NGAM.p = NGAM.yaw = 0; kim(); say('Em kéo xuống dài hơn rồi mới thả nhé!', 2400) } });

/* ---------- poster: ba mũi tên liền vào bia, mũi cuối trúng hồng tâm ---------- */
function posterLoop() {
  const P = [[14.4, .055, 0], [16.4, -.05, 0], [15.1, 0, 0]]; bia.m = 10; bia.z = bia.zTo = -1.6; gio.n = 1; gio.d = 1; theo = null; NGAM.yaw = NGAM.p = 0; donTen(); reframe(true); act('Wave', 2); phase = 'none'; keoTo = 0; let i = 0;
  const go = () => { keoTo = .75; at(.8, () => { const a = arrows[i], [R, y] = P[i], Lt = Z0 + 1.6; phong(a, { R: R / 15 * Lt / MET, yaw: y, gio: 0, Lt }, () => { const w = a.o.getWorldPosition(new V3()).setZ(-1.5); ringOut(w, i === 2 ? 1.3 : .6, i === 2 ? 0xffe14a : 0xffffff); if (++i < 3) at(.8, go); else { boom(); hoLen(2.6); act('Cheer', 2.6); sparkle(w.setZ(-1.4).clone(), 26, '#ffc62e', 2.6); at(3.2, () => { donTen(); i = 0; at(1, go) }) } }) }) }; at(1.2, go);
}
Object.assign(calls, { frame: () => reframe(document.body.dataset.view !== 'play'), shoot, tick, poster: posterLoop, reset, clear() { $('act').onclick = null; document.body.classList.remove('quiz'); keoTo = 0 } });
document.body.classList.add('khu3', 'six', 'keo'); start();
/* dbg.can(dx, dy): độ kéo cần có để tên cắm lệch tâm dx, dy (tính theo vòng) */
window.dbg = { set speed(v) { speed = v }, can(vx = 0, m = 0) { const Lt = bia.m * MET; return [Math.atan((gio.n * gio.d * VG - vx * VG) / Lt) / .0023, 12 + (bia.m + m - 5) / 20 * (DAI - 12)] }, ban, bia, gio, NGAM, get s() { return { phase, turn, right: tally[0], won, tally: [...tally], tong: tong(), xong: Math.abs(bia.z - bia.zTo) < .1 } } };
