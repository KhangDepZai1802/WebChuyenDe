/* ================= trò 5: sáu tay đua, sân khấu xoay, đường đua trên cuộn giấy vẽ ================= */
const KC = ['#f0384a', '#ff8a2b', '#ffc21f', '#2fb563', '#2f86ee', '#9355e6'], DK = ['#b51d33', '#c65a08', '#c98a00', '#1c8246', '#1c55a8', '#6a2fc0'];
const TEN = ['Capybara', 'Cá sấu', 'Hươu cao cổ', 'Khỉ đột', 'Sư tử', 'Rắn'], XE = ['bồn tắm bốn bánh', 'ván lướt sóng', 'xe đạp một bánh', 'xe chuối', 'mô tô', 'ván trượt'];
const LANE = .90, STEP = .78, END = 5, TILT = 33 * D, START = new V3(0, 0, -.75), TRAY = new V3(0, 0, 5.72);
const RB = [[.10, .10, .10, .10], [], [.25], [.135, .135, .135, .135], [.195, .205], [.075, .075, .075, .075]], CROWN = [[0, 1.405, -.02], [0, 1.19, 0], [0, 1.60, -.03], [0, 1.33, -.06], [0, 1.37, -.06], [0, 1.22, -.045]];
/* lông nhung: sáng dịu ở viền, không bóng như nhựa */
const nhung = new Map(), NHUNG = m => { if (m.name !== 'Nhung') return m; if (!nhung.has(m)) nhung.set(m, new THREE.MeshPhysicalMaterial({ name: 'Nhung', vertexColors: true, roughness: .82, metalness: 0, sheen: 1, sheenRoughness: .42, sheenColor: new THREE.Color(0xffe9d2).multiplyScalar(.55) })); return nhung.get(m) };
await document.fonts.load('800 80px "Baloo 2"', '123456').catch(() => {});
let shift = 0; const FOV = 19; camera.fov = FOV;
const racers = KC.map((k, i) => {
  const o = G[`v${i + 1}`], xe = G[`v${i + 1}_xe`], than = G[`v${i + 1}_than`], dau = G[`v${i + 1}_dau`], mat = G[`v${i + 1}_mat`];
  scene.add(o); o.position.set(0, 0, 0); o.updateMatrixWorld(true);
  const wheels = RB[i].map((r, j) => { const b = G[`v${i + 1}_b${j + 1}`]; xe.attach(b); return { b, r } });
  o.traverse(m => { if (m.isMesh) m.material = NHUNG(m.material) });
  const keep = n => ({ n, y: n.position.y }), part = n => G[`v${i + 1}_${n}`], limb = n => { const q = part(n); return q && { n: q, r: q.rotation.clone(), y: q.position.y } };
  const parts = { tay: [limb('tay_l'), limb('tay_r')], tai: [limb('tai_l'), limb('tai_r')], duoi: limb('duoi'), top: limb(['cam', '', 'khan', 'toc', 'bom', 'luoi'][i]) };
  return { i, o, xe: keep(xe), than: keep(than), dau: keep(dau), mat, wheels, k, ...parts, lag: 0, lagV: 0, at: 0, z: 0, step: 0, t: 9, from: 0, to: 0, trick: -9, blink: 1 + Math.random() * 3, phase: i * 1.7, crownAt: new V3(...CROWN[i]) };
});
/* ---------- ảnh nhỏ khuôn mặt từng con, chụp ngay từ mô hình, dùng cho bảng và nút chọn ---------- */
const faces = racers.map((r, i) => {
  const s = new THREE.Scene(), l = new THREE.DirectionalLight(0xfff1d8, 2.4), c = new THREE.PerspectiveCamera(20, 1, .1, 20), box = new THREE.Box3().setFromObject(r.dau.n), m = box.getCenter(new V3()), z = box.getSize(new V3()), cv = document.createElement('canvas');
  s.background = new THREE.Color(KC[i]).lerp(new THREE.Color('#ffffff'), .62); s.environment = scene.environment; s.environmentIntensity = .75; l.position.set(-2, 3, 4); s.add(l, r.o);
  if (i === 0) m.y -= .06; if (i === 2) m.y -= .10;
  const d = Math.max(z.y, z.x * .92) / 2 / Math.tan(10 * D) * [.94, 1.0, .80, 1.0, 1.0, 1.0][i] + z.z / 2; c.position.set(m.x + d * .22, m.y + d * .06, m.z + d * .97); c.lookAt(m);
  renderer.setPixelRatio(1); renderer.setSize(144, 144, false); renderer.shadowMap.enabled = false; renderer.render(s, c); cv.width = cv.height = 144; cv.getContext('2d').drawImage(canvas, 0, 0); scene.add(r.o); return cv.toDataURL('image/webp', .9);
});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true;
const INFO = KC.map((k, i) => ({ name: String(i + 1), label: `${TEN[i]} số ${i + 1}`, icon: `<img src="${faces[i]}" alt="">`, css: `--k:${k};--d:${DK[i]};--t:${i === 2 ? '#4a2f00' : '#fff'}` }));
/* ---------- số trên bảng đầu làn và trên thẻ tròn đi theo từng con ---------- */
const numTex = (i, round) => plate(String(i + 1), 128, 128, (x, n) => { if (round) { x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fill(); x.fillStyle = KC[i]; x.beginPath(); x.arc(64, 64, 52, 0, 7); x.fill() } x.font = `800 ${round ? 84 : 118}px "Baloo 2"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = round && i !== 2 ? '#fff' : round ? '#4a2f00' : '#fff'; x.fillText(n, 64, 70) });
racers.forEach((r, i) => {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(.40, .40), new THREE.MeshStandardMaterial({ map: numTex(i), transparent: true, roughness: .6 })); // mặt nghiêng của bảng số
  G.duong.add(p); p.rotation.x = -32 * D; p.position.set((i - 2.5) * LANE, .16 + Math.sin(32 * D) * .078, 4.93 + Math.cos(32 * D) * .078);
  r.tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: numTex(i, true), depthTest: false, toneMapped: false })); r.tag.renderOrder = 5; r.tag.scale.setScalar(.34); scene.add(r.tag);
});
const crown = G.mien; let crownOn = null, crownAt = 0;
const spot = new THREE.SpotLight(0xfff3d0, 0, 14, .32, .7, 1.1); scene.add(spot, spot.target);

/* ---------- từng con chạy một bước, mỗi con một trò riêng ---------- */
const SKIN = [[.50, 0], [.62, 0], [.55, 0], [.55, .30], [.62, .20], [.62, .46]]; // thời gian, độ cao cú nhảy
const homeX = r => (r.i - 2.5) * LANE + shift, wheelTurn = (r, d) => r.wheels.forEach(w => { w.b.rotation.x += d / w.r });
function run(r) { r.from = r.step * STEP; r.step++; r.to = r.step * STEP; r.t = 0; r.done = false }
function trick(r) { r.trick = now }
const behind = (r, y = .1, dz = -.45) => { const s = r.o.scale.x; return r.o.localToWorld(new V3(wild(.3), y, dz)).clone() };
function puff(r, hard) { // vệt phía sau: bọt xà phòng, sóng, khói, sao
  const c = [['#ffffff', '#dff4ff', '#8fd6f7'], ['#ffffff', '#6cc6f5', '#37a6ee'], ['#ffe9a8', '#ffffff'], ['#ffd93b', '#fff3b0'], ['#eef1fa', '#d5dbea'], ['#ff8db4', '#d9c2ff']][r.i], n = calm ? 0 : hard ? 3 : 1, d = new V3(0, 0, -1).applyQuaternion(r.o.quaternion);
  for (let k = 0; k < n; k++) {
    const p = behind(r, r.i === 0 ? .5 : .10), v = d.clone().multiplyScalar(.5 + Math.random() * .8).add(tmp.set(wild(.9), .5 + Math.random() * (r.i < 2 ? 1.3 : .6), 0));
    (r.i === 3 || r.i === 5 ? stars : drops).add({ p, v, g: r.i === 1 ? 4 : r.i === 0 ? -.3 : .2, drag: 1.4, life: .5 + Math.random() * .5, s: (r.i === 3 || r.i === 5 ? .05 : .045 + Math.random() * .05) * r.o.scale.x, c: any(c) });
  }
}
function pose(r, dt) {
  const { i } = r, dur = SKIN[i][0], go = clamp(r.t / dur), moving = r.t < dur + .001, e = ease(go); let y = 0, rx = 0, rz = 0, body = 0, flip = 0, ry = 0, sq = 1;
  if (r.t < 9) {
    r.t += dt; const z = r.from + (r.to - r.from) * e; if (moving) { wheelTurn(r, (z - r.z) * 1.6); puff(r, 1) } r.z = z;
    if (go >= 1 && !r.done) { r.done = true; r.land = now; if (!calm) ringOut(r.o.position, .75, r.k); r.then?.(); r.then = null }
  }
  const tk = now - r.trick, on = tk < 1.25, k = moving && r.t < 9 ? go : on ? clamp(tk / 1.25) : 0, a = Math.sin(Math.PI * k), wob = on ? 1 : .8;
  if (!calm && k > 0 && k < 1) {
    if (i === 0) { rz = Math.sin(k * 19) * .07; body = Math.abs(Math.sin(k * 12)) * .05; if (on) puff(r, 1) }
    if (i === 1) { rx = -.20 * a; rz = Math.sin(k * 6.28) * .14; y = a * .10 * wob; if (on) puff(r, 1) }
    if (i === 2) { rz = Math.sin(k * 12.6) * .15; body = Math.abs(Math.sin(k * 15)) * .04; if (on) wheelTurn(r, Math.sin(k * 6.28) * dt * 3) }
    if (i === 3) { y = Math.abs(Math.sin(k * Math.PI * (on ? 3 : 1))) * .26; rx = Math.sin(k * 6.28) * -.14; if (on) { wheelTurn(r, dt * 2); if (Math.random() < .5) puff(r) } }
    if (i === 4) { rx = -.55 * Math.sin(Math.PI * Math.min(1, k * 1.15)) ** .7 || 0; if (on) { wheelTurn(r, dt * 4); puff(r) } }
    if (i === 5) { y = a * .46; flip = Math.PI * 2 * ease(clamp((k - .12) / .72)); body = a * .20 }
  }
  const q = now - (r.land ?? -9); if (!calm && q < .5) sq = 1 - .10 * Math.exp(-q * 8) * Math.cos(q * 26);
  const idle = calm ? 0 : Math.sin(now * 2.6 + r.phase), rev = calm ? 0 : i === 4 || i === 3 ? Math.sin(now * 34) * .0035 : 0;
  if (i === 4 && rx) y += .20 * Math.sin(-rx); // bánh sau vẫn chạm đất khi bốc đầu
  r.o.rotation.set(rx, r.face ?? 0, rz + (i === 2 ? idle * .035 : 0), 'YXZ'); r.o.scale.set(r.s / Math.sqrt(sq), r.s * sq, r.s / Math.sqrt(sq)); r.o.position.y += (y + rev) * r.s;
  r.xe.n.rotation.z = flip; r.xe.n.position.y = r.xe.y + (flip ? body * .1 : 0) + (i === 1 ? idle * .010 : 0);
  r.than.n.position.y = r.than.y + body + (idle + 1) * .006 + (i === 1 ? idle * .012 : 0); r.than.n.rotation.z = i === 1 ? idle * .05 : i === 5 ? Math.sin(now * 1.9) * .03 * !calm : 0;
  const cheer = r === crownOn && !calm ? Math.sin(now * 7) : 0;
  r.dau.n.rotation.z = (calm ? 0 : Math.sin(now * 1.5 + r.phase) * .06) + cheer * .08; r.dau.n.rotation.x = (moving && r.t < 9 ? -.08 : 0) + idle * .02;
  if (now > r.blink) r.blink = now + 1.6 + Math.random() * 2.8; const b = r.blink - now; r.mat.scale.y = b < .13 && !calm ? .12 : 1;
  /* thân thở phập phồng; đầu, tai, đuôi, tay trễ theo đà chạy như lò xo */
  if (calm) { r.lag = 0; return } const run = moving && r.t < 9, wantLag = run ? -.30 * Math.cos(go * Math.PI) : 0; for (let n = 0, h = Math.min(dt, .05) / 3; n < 3; n++) { r.lagV += ((wantLag - r.lag) * 170 - r.lagV * 9) * h; r.lag += r.lagV * h }
  const beat = now * 5.2 + r.phase, br = Math.sin(beat) * .022 + (on ? Math.sin(tk * 15) * .05 * (1 - tk / 1.25) : 0), L = r.lag, joy = on || cheer ? 1 : 0, wave = r === racers[front] && phase === 'pick' || joy;
  r.than.n.scale.set(1 - br * .55, 1 + br, 1 - br * .55); r.dau.n.rotation.x += L * .55; r.dau.n.rotation.z += Math.sin(beat * .5) * .035; r.dau.n.position.y = r.dau.y + Math.sin(beat - .7) * .010;
  r.tai.forEach((q, n) => { if (q) { const s = n ? -1 : 1; q.n.rotation.z = s * (Math.max(0, Math.sin(now * 1.9 + r.phase + n * .35) - .82) * 2.4 + L * .5 + joy * Math.sin(now * 13) * .16); q.n.rotation.x = L * .9 } });
  if (r.duoi) { r.duoi.n.rotation.y = Math.sin(now * (joy ? 11 : 3.4) + r.phase) * (joy ? .45 : .26); r.duoi.n.rotation.x = L * .6 }
  if (i === 1 || i === 2) r.tay.forEach((q, n) => { const s = n ? 1 : -1; q.n.rotation.z = s * (Math.sin(now * (wave ? 9 : 3) + n * 1.4) * (wave ? .34 : .10) + (wave ? .30 : 0) + L * .5) });
  else r.tay.forEach((q, n) => { if (q) q.n.rotation.x = Math.sin(beat * (i === 3 ? 1.6 : .8) + n * Math.PI) * (i === 3 ? .09 : .04) - (joy && n ? Math.max(0, Math.sin(Math.min(1, tk / 1.2) * Math.PI)) * (i === 0 ? 1.5 : i === 4 ? .9 : .5) : 0) });
  const t = r.top; if (t && i === 0) { t.n.position.y = t.y + Math.abs(Math.sin(beat * .5)) * .012 + Math.max(0, L) * .30 + joy * Math.abs(Math.sin(tk * 9)) * .13 * (1 - Math.min(1, tk / 1.25)); t.n.rotation.z = Math.sin(beat * .5) * .10 }
  if (t && i === 2) t.n.rotation.x = -.10 - Math.abs(L) * 1.6 + Math.sin(beat) * .08; if (t && i === 3) { t.n.rotation.z = Math.sin(beat) * .14; t.n.rotation.x = L * 1.4 } if (t && i === 4) { t.n.rotation.z = Math.sin(now * 1.7) * .05; const g = 1 + br * 1.6 + joy * .05; t.n.scale.set(g, g, 1) } if (t && i === 5) { const g = Math.sin(now * 2.2 + 1) > .55 || joy ? 1 : .35; t.n.scale.z += (g - t.n.scale.z) * Math.min(1, dt * 16); t.n.rotation.y = joy * Math.sin(now * 26) * .18 }
}

/* ---------- xí ngầu tung vào khay màu ---------- */
const FACE = { 1: [0, 1, 0], 6: [0, -1, 0], 2: [0, 0, 1], 5: [0, 0, -1], 3: [1, 0, 0], 4: [-1, 0, 0] }, UP = new V3(0, 1, 0), RX = new V3(1, 0, 0), dq = new Q4();
const flat = new Q4().setFromAxisAngle(RX, Math.PI / 2), faceUp = n => n === 1 ? new Q4() : n === 6 ? new Q4().setFromAxisAngle(RX, Math.PI) : new Q4().setFromUnitVectors(new V3(...FACE[n]), UP);
const TS = .74, SIZE = .66, TOP = .10 * TS, HOPS = [[1.9, .72], [.45, .36], [.12, .20]], FLY = HOPS.reduce((a, h) => a + h[1], 0);
const die = { n: 6, rest: new Q4(), axis: new V3(0, 1, 0), turns: 0, toss: null, lift: 0, want: 0, hit: 0, pos: new V3() }, look = new Q4(), shown = new V3();
const settle = () => die.rest.setFromAxisAngle(UP, .35 + wild(.5)).multiply(faceUp(die.n)); settle();
function launch(n, then) { busy = 1; die.want = 0; die.lift = 0; die.n = n; settle(); die.axis.set(wild(2), wild(.8), wild(2)).normalize(); die.turns = 13 + Math.random() * 4; die.toss = { t: 0, then, hop: 0 } }
function sparkle(p, n, c, v = 2.4) { for (let k = 0; k < (calm ? 0 : n); k++) { const a = Math.random() * 6.3; stars.add({ p, v: new V3(Math.cos(a) * v * (.4 + Math.random()), wild(2) * v * .6 + .8, Math.sin(a) * v * (.4 + Math.random())), g: 2.2, drag: 1.2, life: .7 + Math.random() * .5, s: .035 + Math.random() * .045, c: k % 3 ? c : '#fff6c8' }) } }
function moveDie(dt) {
  let y = 0, k = 1; const T = die.toss;
  if (T) {
    T.t += dt; let t = T.t, h = 0; k = clamp(t / FLY);
    for (; h < HOPS.length; h++) { const [H, s] = HOPS[h]; if (t < s) { y = 4 * H * (t / s) * (1 - t / s); break } t -= s }
    if (h > T.hop) { T.hop = h; sparkle(low.set(TRAY.x, TOP + .1, TRAY.z).clone(), 12 / h, any(KC), 1.7); if (h === 1 && !calm) ringOut(low, 1.1, 0xffe14a) }
    if (T.t > FLY + .08) { die.toss = null; busy = 0; T.then?.() }
  }
  if (phase === 'ready' && !calm) y = Math.max(0, Math.sin((now - die.hit) * 8)) * (now - die.hit < .39 ? .16 : 0); if (now > die.hit + 1.8) die.hit = now;
  die.lift += (die.want - die.lift) * (1 - Math.exp(-dt * 11));
  const p = die.pos.set(TRAY.x, TOP + SIZE / 2 + y, TRAY.z); let s = SIZE; dq.setFromAxisAngle(die.axis, (1 - k) ** 2 * die.turns).multiply(die.rest);
  if (die.lift > .002) { shown.set(TRAY.x, .52, TRAY.z + .06); p.lerp(shown, die.lift); s += die.lift * (canvas.clientHeight < 280 ? .20 : .08); // quay mặt về phía em ngay tại khay, không che làn nào
    dq.slerp(look.setFromRotationMatrix(camera.matrixWorld).multiply(flat).multiply(faceUp(die.n)), die.lift) }
  G.xi.position.copy(p); G.xi.quaternion.copy(dq); G.xi.scale.setScalar(s); G.khay.scale.setScalar(TS); G.khay.position.copy(TRAY);
}

/* ---------- máy quay: tự lùi vừa đủ để thấy hết các điểm cần thấy ---------- */
const view3 = { p: new V3(0, 5, 10), q: new Q4() }, aim = { p: new V3(), q: new Q4() }, ex = new V3(), ey = new V3(), ez = new V3(), ctr = new V3(); let snap = true;
function fit(pts, up, side, inset = {}) {
  const w = canvas.clientWidth, h = canvas.clientHeight, t = Math.tan(FOV / 2 * D), { l = 6, r = 6, top = 6, b = 6 } = inset, L = l / w * 2 - 1, R = 1 - r / w * 2, T = 1 - top / h * 2, B = b / h * 2 - 1, dir = new V3(Math.sin(side) * Math.cos(up), Math.sin(up), Math.cos(side) * Math.cos(up)); let d = 18;
  ctr.set(0, 0, 0); pts.forEach(p => ctr.add(p)); ctr.divideScalar(pts.length);
  for (let n = 0; n < 30; n++) {
    camera.position.copy(ctr).addScaledVector(dir, d); camera.lookAt(ctr); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (const p of pts) { tmp.copy(p).project(camera); x0 = Math.min(x0, tmp.x); x1 = Math.max(x1, tmp.x); y0 = Math.min(y0, tmp.y); y1 = Math.max(y1, tmp.y) }
    camera.matrixWorld.extractBasis(ex, ey, ez); ctr.addScaledVector(ex, ((x0 + x1) / 2 - (L + R) / 2) * d * t * camera.aspect).addScaledVector(ey, ((y0 + y1) / 2 - (B + T) / 2) * d * t); d *= Math.max((x1 - x0) / (R - L), (y1 - y0) / (T - B)) ** .8;
  }
  camera.position.copy(ctr).addScaledVector(dir, d); camera.lookAt(ctr); aim.p.copy(camera.position); aim.q.copy(camera.quaternion); if (snap) { view3.p.copy(aim.p); view3.q.copy(aim.q) } camera.position.copy(view3.p); camera.quaternion.copy(view3.q); camera.updateMatrixWorld();
}
const P = (x, y, z) => new V3(x + shift, y, z);
const trackPts = () => [P(-2.6, 1.05, START.z), P(-.45, 1.62, START.z), P(2.6, 1.05, START.z), P(-2.95, 0, 3), P(2.95, 0, 3), P(-2.7, 0, 4.2), P(2.7, 0, 4.2), P(-.7, 0, TRAY.z + .62), P(.7, 0, TRAY.z + .62)];

/* ---------- dựng cảnh theo từng chế độ ---------- */
let scaleRun = .95, spin = 0, spinTo = 0, front = 0, champ = null;
const picking = () => phase === 'pick' || phase === 'cheer';
function frame() {
  const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  const wide = w >= h, play = document.body.dataset.view === 'play', pick = picking();
  shift = !play && wide ? 0 : 0; G.duong.visible = G.khay.visible = G.xi.visible = !pick; G.mam.visible = pick; G.mam.position.set(0, .42, .6);
  G.duong.position.set(shift, 0, START.z); TRAY.x = shift; TRAY.z = play ? 5.72 : 6.75; hero.visible = !pick; hero.scale.setScalar(.95);
  scaleRun = play ? .95 : 1.05; racers.forEach(r => { r.tag.visible = play && !pick && !champ }); G.xi.visible = G.khay.visible = !pick && !champ; G.cannon_l.visible = G.cannon_r.visible = !pick;
  if (pick) {
    const o = canvas.getBoundingClientRect(), a = $('act').getBoundingClientRect(), b = $('pick').getBoundingClientRect(), low = h < 420, dx = Math.min(1.7, 1.0 + (w / h - .6) * 1.1);
    fit([new V3(-dx, .45, 2.1), new V3(dx, .45, 2.1), new V3(0, .25, 3.05), new V3(-.55, 2.36, 2.1), new V3(.55, 2.36, 2.1)], 10 * D, 0, { top: Math.max(8, a.bottom - o.y + 4), b: Math.max(8, o.bottom - b.y + 4) });
  } else if (champ) {
    const c = champ.o.position; fit([P(c.x - shift - 1.25, 0, 3.6), P(c.x - shift + 1.25, 0, 3.6), P(c.x - shift, champ.crownAt.y * scaleRun + 1.12, 3.0)], 14 * D, -c.x * .06, play ? { top: 14, b: 26 } : wide ? { l: w * .46, top: 30, b: 50 } : posterInset());
  } else if (play) fit(trackPts(), TILT, 0, { top: 8, b: 4 });
  else fit(wide ? [P(-2.5, 0, .4), P(2.7, 0, .4), P(-2.2, 1.5, .9), P(4.0, 0, .9), P(3.7, 2.0, .5), P(-2.75, 0, 4.2), P(2.5, 0, 3.2), P(0, 0, 7.3), P(0, 1.95, .6)] : [P(-2.6, 1.3, .6), P(2.6, 1.3, .6), P(-2.75, 0, 4), P(2.75, 0, 4), P(0, 0, 7.1), P(0, 1.95, .4)], (wide ? 17 : 24) * D, wide ? .30 : 0, wide ? { l: w * .40, r: 24, top: 40, b: 10 } : posterInset());
  hero.position.set(!play && !wide ? 2.5 : wide ? 3.7 : 2.2, 0, wide ? .4 : -1.75); if (!play && wide) hero.position.set(3.6, 0, .5); hero.rotation.y = -Math.sign(hero.position.x) * .4;
}
function posterInset() { const o = canvas.getBoundingClientRect(), q = $('poster'); return { l: 4, r: 4, top: q.querySelector('h1').getBoundingClientRect().bottom - o.y + 6, b: o.bottom - q.querySelector('p').getBoundingClientRect().y + 6 } }
const reframe = (cut = false) => { snap = cut || calm; frame(); snap = false };
function tick(dt) {
  const e = calm ? 1 : 1 - Math.exp(-dt * 5); view3.p.lerp(aim.p, e); view3.q.slerp(aim.q, e); camera.position.copy(view3.p); camera.quaternion.copy(view3.q); camera.updateMatrixWorld();
  if (!calm) for (let i = 1; i <= 4; i++) { G['la' + i].rotation.z = Math.sin(now * .8 + i * 1.4) * .05; G['la' + i].rotation.x = Math.cos(now * .7 + i) * .03 }
  const pick = picking(); spin += (spinTo - spin) * (1 - Math.exp(-dt * (calm ? 60 : 8))); G.mam.rotation.y = spin;
  racers.forEach(r => {
    if (pick) { const a = spin + r.i * 60 * D, f = clamp((Math.cos(a) - .5) * 2); r.face = a - .42 * f; r.o.position.set(Math.sin(a) * 1.55, .465, .6 + Math.cos(a) * 1.55); r.s = (.82 + .28 * f * f * (3 - 2 * f)) * (r.i === 2 ? .92 : 1) }
    else { r.face = 0; r.o.position.set(homeX(r), .075, START.z + r.z); r.s = scaleRun }
    pose(r, dt);
    if (!pick) { r.tag.position.set(r.o.position.x, .20, r.o.position.z + .55)}
  });
  const c = pick ? racers[front] : champ; spot.intensity += ((c ? 26 : 0) - spot.intensity) * (1 - Math.exp(-dt * 5)); if (c) { spot.target.position.copy(c.o.position); spot.position.set(c.o.position.x * .6, 6.5, c.o.position.z + 2.6) }
  const dim = pick ? .42 : champ ? .30 : 0; sun.intensity += (2.1 * (1 - dim) - sun.intensity) * e; scene.environmentIntensity += (.6 * (1 - dim * .8) - scene.environmentIntensity) * e;
  crown.visible = !!crownOn; if (crownOn) { const t = clamp((now - crownAt) / .55), b = calm ? 1 : t < 1 ? 1 - (1 - t) ** 2 : 1; crown.position.copy(crownOn.crownAt); crown.position.y += (1 - b) * 1.5; crownOn.o.localToWorld(crown.position); crown.quaternion.copy(crownOn.o.quaternion); crown.rotateY((1 - b) * 9); crown.scale.setScalar(crownOn.s * 1.05) }
  moveDie(dt); if (sumOn) { low.copy(shown); low.x += .55; const el = $('sum'); spotOf(low, el); el.style.left = parseFloat(el.style.left) + el.offsetWidth / 2 + 8 + 'px' }
}

/* ================= luật ================= */
let guess = -1, turn = 0, n = 0, tally = Array(6).fill(0), count = Array(6).fill(0), miss = 0;
const small = i => TEN[i][0].toLowerCase() + TEN[i].slice(1);
function draw(pop) {
  const pick = phase === 'pick', mode = { mark: 'mark', fill: 'fill', end: 'done' }[phase] ?? 'wait';
  document.body.classList.toggle('picking', picking()); document.body.classList.toggle('chosen', phase === 'cheer');
  $('leftText').textContent = turn ? `Đã tung ${turn} lần` : 'Về đích sau 5 bước';
  $('mine').innerHTML = guess < 0 ? '' : `Em chọn <b style="${INFO[guess].css};color:var(--t)">${TEN[guess]} ${guess + 1}</b>`;
  drawMedals(pop); drawBoard(INFO, mode, tally, count, guess);
  $('pick').innerHTML = pick ? `<div class="faces" role="group" aria-label="Sáu tay đua"><button class="turn" data-turn="-1" aria-label="Con trước">‹</button>${INFO.map((r, i) => `<button data-face="${i}" style="${r.css}" aria-label="${r.label}" aria-pressed="${i === front}">${r.icon}<b>${i + 1}</b></button>`).join('')}<button class="turn" data-turn="1" aria-label="Con sau">›</button></div><button class="main" id="take"></button>` : '';
  $('act').innerHTML = pick ? '<strong>Con nào sẽ về đích trước?</strong>' : phase === 'ready' ? (turn ? 'Em tung tiếp nhé!' : 'Em chạm vào xí ngầu để tung nhé!') : phase === 'roll' ? 'Xí ngầu đang lăn…' : phase === 'run' ? `${TEN[n - 1]} tiến 1 bước!`
    : phase === 'mark' ? 'Xí ngầu ra số mấy? Em chạm số đó trong bảng nhé!' : phase === 'win' ? '' : phase === 'fill' ? '<button class="main" id="check">Kiểm tra</button>' : phase === 'end' ? `${TEN[champI]} thắng sau ${turn} lần tung` : '';
  if (pick) name();
}
let champI = 0;
function name() { $('take').innerHTML = `Chọn ${small(front)}`; $('take').style.cssText = INFO[front].css; document.querySelectorAll('[data-face]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.face === front)) }
function face(i) { // xoay sân khấu theo đường ngắn nhất, con ra trước biểu diễn một trò
  if (phase !== 'pick') return; const want = -i * 60 * D, turnBy = Math.round((spinTo - want) / (2 * Math.PI)) * 2 * Math.PI; spinTo = want + turnBy; if (i !== front) { front = i; name() } const me = ++faceN; at(.35, () => { if (me === faceN && phase === 'pick') trick(racers[i]) });
}
let faceN = 0;
function reset() {
  guess = -1; turn = 0; won = 0; tally = Array(6).fill(0); count = Array(6).fill(0); racers.forEach(r => { r.step = r.z = 0; r.t = 9; r.trick = -9 }); champ = crownOn = null; phase = 'pick'; front = 0; spin = -Math.PI * 1.2; spinTo = 0; draw(); reframe(true); at(1, () => { if (phase === 'pick' && front === 0) trick(racers[0]) });
}
function choose(i) {
  if (phase !== 'pick') return; guess = front = i; const want = -i * 60 * D; spinTo = want + Math.round((spinTo - want) / (2 * Math.PI)) * 2 * Math.PI; phase = 'cheer'; draw(); const r = racers[i];
  at(.1, () => { trick(r); shout(`${TEN[i]}!`); ringOut(low.set(0, .5, 2.15), 2.0, r.k); sparkle(new V3(0, 1.4, 2.4), 34, r.k, 3) });
  at(1.25, () => { const e = $('wipe'); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on') });
  at(calm ? 1.4 : 1.80, () => { $('shout').classList.remove('on'); phase = 'intro'; drops.clear(); stars.clear(); die.want = die.lift = 0; draw(); reframe(true); racers.forEach((q, k) => at(.45 + k * .10, () => { q.land = now; if (k === guess) trick(q) })); act('Wave', 2); at(1.3, () => { phase = 'ready'; die.hit = now; draw() }) });
}
function throwDie() {
  if (phase !== 'ready') return; phase = 'roll'; hush(); draw();
  n = force && Math.random() < .55 ? guess + 1 : 1 + Math.floor(Math.random() * 6);
  launch(n, () => { die.want = 1; turn++; miss = 0; at(.25, () => { phase = 'mark'; sum('Số <b>?</b>'); draw() }) });
}
function mark(i, el) {
  if (i !== n - 1) { miss++; el.dataset.miss = miss % 2; nope(miss < 2 ? 'Em đếm lại số chấm trên xí ngầu nhé!' : `Xí ngầu có ${n} chấm. Em tìm số ${n} trong bảng nhé!`); return }
  tally[i]++; const r = racers[i]; phase = 'run'; sum(''); die.want = 0; draw(); run(r); if (i === guess) act('Wave', 1);
  r.then = () => { if (r.step >= END) finish(r); else { phase = 'ready'; die.hit = now; draw() } };
}
function finish(r) {
  champ = r; champI = r.i; phase = 'win'; draw(); reframe(); const ok = r.i === guess;
  at(.35, () => { crownOn = r; crownAt = now }); at(.9, () => { boom(); trick(r); sparkle(r.o.position.clone().setY(1.6), 26, '#ffd23a', 2.8); shout(ok ? 'Em đoán đúng rồi!' : `${TEN[r.i]} vô địch!`); if (ok) { won = 3; medalN = 3; medalAt = now + .2; medalFrom.copy(r.o.position).setY(1.1); medalTo.set(r.o.position.x * .9, r.crownAt.y * scaleRun + .62, r.o.position.z + .3); drawMedals(true) } });
  at(ok ? 4.3 : 3, () => { champ = null; phase = 'fill'; draw(); reframe(); act('Wave', 2); say(ok ? `Em được 3 huy chương! Giờ đếm vạch rồi điền số lần nhé.` : `Lần này ${small(r.i)} nhanh hơn ${small(guess)} mất rồi. Em đếm vạch rồi điền số lần nhé.`) });
}
wireBoard({ mark, count: () => count, tally: () => tally, max: 9, bad: i => say(`Em đếm lại vạch của số ${i + 1} nhé!`), good() { phase = 'end'; draw(); boom(); act('Cheer', 3); trick(racers[champI]); say(`${tally.join(' + ')} = ${turn}.`.replaceAll(' ', '\u00a0') + ` Bảng đúng hết rồi!`) } });
$('play').addEventListener('click', e => { const f = e.target.closest('[data-face]'), t = e.target.closest('[data-turn]'); if (f) face(+f.dataset.face); if (t) face((front + +t.dataset.turn + 6) % 6); if (e.target.closest('#take')) choose(front) });
/* vuốt để xoay sân khấu; chạm con nào thì con đó ra trước; chạm xí ngầu để tung */
let drag = null;
canvas.style.touchAction = 'pan-y';
canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, s: spinTo, far: 0 } });
addEventListener('pointermove', e => { if (drag && phase === 'pick') { const d = e.clientX - drag.x; drag.far = Math.max(drag.far, Math.abs(d)); if (drag.far > 8) spinTo = drag.s + d / canvas.clientWidth * 3.2 } if (e.target === canvas && e.pointerType === 'mouse') canvas.style.cursor = phase === 'pick' ? 'grab' : phase === 'ready' && near(e) ? 'pointer' : '' });
addEventListener('pointerup', e => { const d = drag; drag = null; if (d && d.far > 8 && phase === 'pick') { const w = e.clientX - d.x, k = Math.abs(w) > 40 && Math.abs(Math.round((spinTo - d.s) / (60 * D))) < 1 ? d.s + Math.sign(w) * 60 * D : spinTo; face((((Math.round(-k / (60 * D))) % 6) + 6) % 6) } else if (d && e.target === canvas) tap(e) });
const near = e => { const [x, y] = screenOf(die.pos); return Math.hypot(e.clientX - x, e.clientY - y) < Math.max(56, canvas.clientHeight * .22) };
function tap(e) {
  if (phase === 'ready' && near(e)) return throwDie(); let best = null, bd = canvas.clientHeight * .22;
  racers.forEach(r => { const [x, y] = screenOf(r.o.localToWorld(new V3(0, .8, 0))), d = Math.hypot(e.clientX - x, e.clientY - y) + (phase === 'pick' && Math.cos(spin + r.i * 60 * D) < -.2 ? 999 : 0); if (d < bd) { bd = d; best = r } }); if (!best) return;
  if (phase === 'pick') { if (best.i === front) trick(best); else face(best.i) } else if (best.t > 1 && now - best.trick > 1.3 && phase !== 'win') trick(best);
}

/* ---------- poster: cuộc đua gay cấn, capybara chậm mà chắc về nhất ---------- */
function posterLoop() {
  guess = 0; champ = crownOn = null; phase = 'none'; [3, 2, 3, 2, 4, 1].forEach((s, i) => { const r = racers[i]; r.step = s; r.z = s * STEP; r.t = 9 }); die.want = die.lift = 0; reframe(true); act('Wave', 2.4); const R = [6, 1, 4, 2, 6, 1];
  const next = k => { launch(R[k], () => { die.want = 1; at(.55, () => { die.want = 0; const r = racers[R[k] - 1]; run(r); r.then = () => { if (r.step >= END) { champ = r; reframe(); at(.3, () => { crownOn = r; crownAt = now }); at(.9, () => { boom(); trick(r); act('Cheer', 2.6); medalN = 3; medalAt = now + .2; medalFrom.copy(r.o.position).setY(1.1); medalTo.set(r.o.position.x, r.crownAt.y * scaleRun + .62, r.o.position.z + .3) }); at(5, posterLoop) } else at(.25, () => next(k + 1)) } }) }) }; at(.9, () => next(0));
}
Object.assign(calls, { frame: () => reframe(true), tick, poster: posterLoop, reset, clear() { die.toss = null; die.want = die.lift = 0; champ = crownOn = null; racers.forEach(r => { r.then = null; r.t = 9; r.trick = -9 }) } });
document.body.classList.add('six'); start();
window.dbg = { set speed(v) { speed = v }, choose, throwDie, face, racers, die: () => screenOf(die.pos), get now() { return now }, get s() { return { phase, turn, n, tally: [...tally], won, guess, front, champI } } };
