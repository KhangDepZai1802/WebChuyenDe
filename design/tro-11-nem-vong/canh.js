/* ================= trò 11: kéo ngược rồi thả để ném vòng; canh lực cho đúng bậc, canh hướng cho đúng món ================= */
const RV = .445, rv = .046, DAI = 165, S0 = new V3(0, .98, 2.75), GOC = 58 * D, TG = Math.tan(GOC), CG = Math.cos(GOC), GT = 9.2, COC = new V3(-1.95, 0, 2.05);
const anh = [chup(G.vit, G.vit.position.clone().add(new V3(0, .58, 0)), 1.42, '#cfeaff', .22), chup(G.chai, G.chai.position.clone().add(new V3(0, .53, 0)), 1.28, '#d5f5dc', .1), chup(G.cup, G.cup.position.clone().add(new V3(0, .50, 0)), 1.34, '#ffdcd2', .1)];
/* ba vịt, hai chai, một cúp chạy qua lại. cao: đỉnh món, nam: vòng nằm ở đâu, T: lệch bao nhiêu vẫn lọt */
window.leP = 52;
const LOAI = [{ cao: 1.14, nam: .40, T: .30, r: .40 }, { cao: 1.12, nam: rv, T: .36, r: .30 }, { cao: 1.0, nam: rv, T: .38, r: .33 }], VAT = [];
[[G.vit, [-1.55, 0, 1.55]], [G.chai, [-.80, .80]], [G.cup, [0]]].forEach(([g, xs], k) => { const cha = g.parent; xs.forEach((x, i) => { const o = i ? g.clone() : g; cha.add(o); o.position.x = x; VAT.push({ k, o, p: o.position, x0: x, ...LOAI[k], n: 0, nay: -9, ph: i * 1.7 }) }) });
G.cup.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.emissive = new THREE.Color(0x5c3c06); o.material.metalness = 0; o.material.roughness = .22 } });
const bacCao = z => z > .75 ? 0 : z > -.05 ? .42 : z > -.85 ? .85 : 1.28; // độ cao của bậc ở vị trí z
const INFO = [['Vịt', '#ffc62e', '#c98d00', '#4a3000', '#a87200'], ['Chai', '#2fb866', '#1a7c42', '#fff'], ['Cúp', '#f4744f', '#b43f1d', '#fff']].map(([n, k, d, t, so], i) => ({ name: n, icon: `<img src="${anh[i]}" alt="" width="40" height="40">`, css: `--k:${k};--d:${d};--t:${t};--so:${so ?? d}` }));
INFO.push({ name: 'Trượt', icon: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#fff"/><path d="M12 12l16 16M28 12L12 28" stroke="#7b829c" stroke-width="5.500" stroke-linecap="round"/></svg>', css: '--k:#9aa1b8;--d:#666d86;--t:#fff' });
{ const cho = []; for (let i = 0; i < 4; i++) for (let x = -8 + (i % 2) * .28; x < 8.1; x += .56) if (Math.abs(Math.sin(x * 12.9 + i * 4.1)) > .13) cho.push({ x: x + Math.sin(x * 31) * .05, y: .55 + i * .52 + .08, z: -(5.6 + i * .62 + .1) }); khanGia(cho) }
/* mười chiếc vòng sọc, xếp sẵn trên cọc */
const MAU = [0xf0535f, 0x3c8cf0, 0xa578e6, 0xff8a2a, 0x2fb8a8].map(c => new THREE.Color(c)), TR = new THREE.Color(0xffffff);
const vong = Array.from({ length: TURNS }, (_, i) => {
  const g = new THREE.TorusGeometry(RV, rv, 14, 56).rotateX(Math.PI / 2), p = g.attributes.position, c = new Float32Array(p.count * 3); for (let k = 0; k < p.count; k++) (Math.floor((Math.atan2(p.getZ(k), p.getX(k)) / (2 * Math.PI) + 1) * 8 + .001) % 2 ? TR : MAU[i % 5]).toArray(c, k * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .38 })); o.castShadow = o.receiveShadow = true; scene.add(o); return { o, st: 'coc', v: new V3(), w: 0 };
}); G.coc_vong.position.set(COC.x, 0, COC.z);
function xepLai() { VAT.forEach(v => { v.n = 0 }); vong.forEach((v, i) => { v.st = 'coc'; v.o.position.set(COC.x, .15 + (TURNS - 1 - i) * .088, COC.z); v.o.rotation.set(0, i * .7, 0) }) }

/* ---------- lực p từ 0 tới 1, hướng yaw ---------- */
const NGAM = { p: 0, yaw: 0 }; let keoTo = 0, keo = 0, giu = -1, giuAt = 0; const vHai = p => (1 + 3 * p) * GT / (2 * CG * CG); // bình phương vận tốc ném
const cuaKeo = (x, y) => ({ p: clamp((y - 12) / (DAI - 12)), yaw: Math.max(-.62, Math.min(.62, -x * .0042)) });
const vanToc = (q, out) => { const v = Math.sqrt(vHai(q.p)); return out.set(Math.sin(q.yaw) * v * CG, v * Math.sin(GOC), -Math.cos(q.yaw) * v * CG) };
/* lực và hướng cần có để vòng lọt món v (cúp thì đón đầu) */
function canCho(v, lx = 0, lz = 0) { let x = v.p.x, q; for (let n = 0; n < 5; n++) { const dx = x + lx - S0.x, dz = v.p.z + lz - S0.z, s = Math.hypot(dx, dz), y = v.p.y + v.cao + .05, K = s * s / (S0.y + s * TG - y); q = { p: (K - 1) / 3, yaw: Math.atan2(dx, -dz) }; x = v.k === 2 ? cupX(cupT + s / (Math.sqrt(vHai(q.p)) * CG)) : x } return q }
let cupT = 0; const CUPA = .50, cupX = t => Math.sin(t * Math.PI * 2 / 11) * CUPA;
const CH = 16, cham = new THREE.InstancedMesh(new THREE.SphereGeometry(.052, 12, 9), new THREE.MeshBasicMaterial({ toneMapped: false }), CH), q0 = new V3(), q1 = new V3(); cham.frustumCulled = false; for (let i = 0; i < CH; i++) cham.setColorAt(i, new THREE.Color(i % 2 ? 0xffffff : 0xffd21f)); scene.add(cham);
/* vòng sáng trên bậc: chỗ vòng sẽ rơi xuống nếu thả tay lúc này */
const roi = new THREE.Group(); [[RV - .075, RV + .075, 0xffffff, .95], [RV - .04, RV + .04, 0xff4f5e, 1]].forEach(([a, b, c, o], i) => { const m = new THREE.Mesh(new THREE.RingGeometry(a, b, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, toneMapped: false })); m.position.y = i * .004; m.renderOrder = 2 + i; roi.add(m) }); scene.add(roi);
function choRoi(v) { // đi theo đường bay tới lúc xuống ngang đỉnh món đồ
  for (let t = v.y / GT; t < 3; t += .01) { const y = S0.y + v.y * t - GT * t * t / 2, z = S0.z + v.z * t, b = bacCao(z); if (y < b + 1.14) return [t, S0.x + v.x * t, b, z] } return null
}
/* thước lực mười nấc */
$('view').insertAdjacentHTML('beforeend', `<div id="thuoc" aria-hidden="true"><div class="o">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(m => `<i class="${m % 2 ? '' : 'l'}" style="top:${100 - m * 10}%"></i>${m % 2 ? '' : `<span style="top:${100 - m * 10}%">${m}</span>`}`).join('')}<div class="k" id="kim"></div></div></div><div class="the" id="luc" style="right:10px">Lực</div>`);
const kim = () => { $('kim').classList.toggle('on', keoTo > 0); $('kim').style.top = 100 - NGAM.p * 100 + '%' };

/* ---------- vòng bay, lọt, nảy ---------- */
let bay = null; const dangO = v => VAT.find(o => Math.abs(bacCao(o.p.z) - (v.o.position.y - rv)) < .3 && Math.hypot(v.o.position.x - o.p.x, v.o.position.z - o.p.z) < .80);
function buoc(v, h) {
  const p = v.o.position, y0 = p.y; v.v.y -= GT * h; p.addScaledVector(v.v, h);
  if (v.st === 'bay') for (const o of VAT) {
    const d = Math.hypot(p.x - o.p.x, p.z - o.p.z), top = o.p.y + Math.max(o.cao, o.nam + o.n * .078) + .05;
    if (v.v.y < 0 && y0 >= top && p.y < top && d < o.T) { v.st = 'lot'; v.vat = o; v.t1 = now; v.tu = p.clone().sub(o.p); v.den = o.nam + o.n++ * .078; o.nay = now + .22; v.xong(o); return }
    if (d < o.r + .16 && p.y < top - .06 && p.y > o.p.y) { v.st = 'nay'; o.nay = now; o.lac = Math.sign(p.x - o.p.x) || 1; v.v.set((p.x - o.p.x) * 2.2, 1.9, 1.9 + Math.random() * .8); v.cham = o; return }
  }
  if (p.z < -1.72) { p.z = -1.72; v.v.z = Math.abs(v.v.z) * .3 } if (Math.abs(p.x) > 2.1 && p.z < .9) { p.x = Math.sign(p.x) * 2.1; v.v.x *= -.4 }
  const g = bacCao(p.z) + rv; if (p.y < g) {
    if (g - p.y > .16 && v.v.z < 0) { v.v.z = 1.1; p.z += .06; v.st = 'nay' } // đập vào mặt trước của bậc
    else { p.y = g; if (v.st === 'bay') v.st = 'nay'; v.so = (v.so ?? 0) + 1; v.v.y = Math.abs(v.v.y) * .34; v.v.x *= .5; v.v.z *= .45; if (Math.abs(v.v.y) < .5 || v.so > 5) { const o = dangO(v); if (o && v.so < 9) v.v.set((p.x > o.p.x ? 1 : -1) * .5, 1.6, 1.7); else { v.st = 'yen'; const de = vong.filter(q => q !== v && q.st === 'yen' && Math.hypot(q.o.position.x - p.x, q.o.position.z - p.z) < .9 && Math.abs(q.o.position.y - p.y) < .3).length; p.y += de * .092; v.t2 = now } } }
  }
}
function vongTick(dt) {
  const w = calm ? .35 : 1;
  vong.forEach((v, i) => {
    const o = v.o; if (v.st === 'tay') { const k = out3(clamp((now - giuAt) / .35)), f = Math.sin(now * 2.2) * .02 * w; q0.set(S0.x + NGAM.yaw * -1.0 * keo, S0.y - .30 * keo + f, S0.z + .62 * keo); if (k < 1) { o.position.lerpVectors(v.tu, q0, k); o.position.y += Math.sin(k * Math.PI) * .4 } else o.position.lerp(q0, 1 - Math.exp(-dt * 24)); o.rotation.set(.42 + keo * .35, now * .8 * w, 0, 'XYZ'); return }
    if (v.st === 'bay' || v.st === 'nay') { const n = Math.max(1, Math.ceil(dt * 240)); for (let j = 0; j < n && (v.st === 'bay' || v.st === 'nay'); j++) buoc(v, dt / n); if (v.st === 'bay') o.rotation.set(-.30 * w + Math.sin(now * 14) * .06 * w, o.rotation.y + dt * 11 * w, 0); else if (v.st === 'nay') o.rotation.set(o.rotation.x + dt * 5 * w, o.rotation.y + dt * 3, o.rotation.z + dt * 2 * w); if (v.st !== 'bay' && v.st !== 'lot' && !v.bao) { v.bao = true; at(.38, () => v.xong(null)) } return }
    if (v.st === 'yen') { const k = 1 - Math.exp(-dt * 14), r = x => x - Math.round(x / Math.PI) * Math.PI; o.rotation.x -= r(o.rotation.x) * k; o.rotation.z -= r(o.rotation.z) * k; return }
    if (v.st === 'lot') { const s = now - v.t1, k = clamp(s / .30), e = Math.exp(-Math.max(0, s - .3) * 7); o.position.set(v.vat.p.x + v.tu.x * (1 - k), v.vat.p.y + v.tu.y + (v.den - v.tu.y) * k * k, v.vat.p.z + v.tu.z * (1 - k)); o.rotation.set(Math.sin(s * 34) * .16 * e * w * k, o.rotation.y, Math.cos(s * 30) * .14 * e * w * k) }
  });
  if (phase !== 'end' || true) cupT += dt * (calm ? .6 : 1) * (document.body.dataset.view === 'play' ? 1 : .6);
  VAT.forEach(v => { if (v.k === 2) v.p.x = cupX(cupT); const t = now - v.nay, e = t >= 0 && t < 1 ? Math.exp(-t * 5) * w : 0; v.o.scale.set(1 + Math.sin(t * 24) * .07 * e, 1 - Math.sin(t * 24) * .09 * e, 1 + Math.sin(t * 24) * .07 * e); v.o.rotation.z = (v.lac ?? 0) * Math.sin(t * 20) * .12 * e + (v.k ? 0 : Math.sin(now * 1.7 + v.ph) * .03 * w); v.o.rotation.y = v.k ? 0 : Math.sin(now * .9 + v.ph) * .16 * w });
}
const goc = { p: new V3(), n: new V3() }; let gan = 0;
function tick(dt) {
  if (document.body.dataset.view === 'play') { gan += ((phase === 'roll' || phase === 'show' ? 1 : 0) - gan) * (1 - Math.exp(-dt * 3.5)); aim.p.copy(goc.p).addScaledVector(goc.n, gan * 2.6 * (calm ? 0 : 1)) } camTick(dt); denTick(dt); khanTick(); keo += (keoTo - keo) * (1 - Math.exp(-dt * 20)); vongTick(dt); const w = calm ? 0 : 1;
  roi.visible = cham.visible = keoTo > 0 && phase === 'ready'; if (cham.visible) { const v = vanToc(NGAM, q1), R = choRoi(v), T = R[0]; roi.position.set(R[1], R[2] + .05, Math.max(-1.62, R[3])); roi.scale.setScalar(1 + Math.sin(now * 6) * .04 * w); for (let i = 0; i < CH; i++) { const t = T * ((i + (w ? now * 1.4 % 1 : .5)) / CH) + .06; M.position.set(S0.x + v.x * t, S0.y + v.y * t - GT * t * t / 2, S0.z + v.z * t); M.rotation.set(0, 0, 0); M.scale.setScalar(1.3 - i / CH * .6); M.updateMatrix(); cham.setMatrixAt(i, M.matrix) } cham.instanceMatrix.needsUpdate = true }
  for (let i = 1; i <= 2; i++) { const o = G['co' + i]; o.scale.x = i === 1 ? -1 : 1; o.rotation.y = Math.sin(now * 1.9 + i) * .30 * w }
  if (sumOn) { low.set(0, .02, 2.2); spotOf(low, $('sum')) }
}

/* ---------- khung hình ---------- */
function shoot() {
  const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const wide = w >= h, play = document.body.dataset.view === 'play', far = w / h > 1.25; G.cannon_l.visible = G.cannon_r.visible = false;
  const pw = !play && wide; hero.scale.setScalar(play ? .54 : .62); hero.position.set(pw ? 1.72 : -1.86, 0, play ? 2.05 : 1.75); hero.rotation.set(0, pw ? -.35 : .4, 0); COC.x = pw ? -1.72 : 1.72; G.coc_vong.position.copy(COC); vong.forEach(v => { if (v.st === 'coc') v.o.position.x = COC.x });
  if (play) fit([new V3(-2.30, .3, .85), new V3(2.30, .3, .85), new V3(1.6, 2.85, -.95), new V3(-1.6, 2.85, .25), new V3(-1.2, .22, 3.1), new V3(1.2, .22, 3.1)], 13 * D, 0, { top: 4, b: 4, r: Math.min(62, w * .13) });
  else fit(wide ? [new V3(-2.7, 0, .9), new V3(2.6, 0, .9), new V3(0, 3.95, .5), new V3(2.5, 0, 2.7), new V3(0, 0, 2.7)] : [new V3(-2.4, .2, .25), new V3(2.4, .2, .25), new V3(0, 3.5, .9), new V3(2.3, 0, 2.3), new V3(-1.8, 0, 2.6)], 8 * D, wide ? -.16 : 0, posterInset());
  goc.p.copy(aim.p); goc.n.set(0, 0, -1).applyQuaternion(aim.q);
}

/* ================= luật ================= */
let tally = [0, 0, 0, 0], last = -1;
const TEN = ['vịt', 'chai', 'cúp'];
function draw(moi = -1) {
  $('leftText').textContent = turn >= TURNS ? 'Xong 10 lần ném' : `Lần ném ${Math.min(TURNS, turn + (phase === 'show' ? 0 : 1))} / ${TURNS}`; $('mine').innerHTML = `Ném trúng <b style="--k:#22408c">${turn - tally[3]}</b>`;
  drawHuy(['Vịt', 'Chai', 'Cúp'], [0, 1, 2].map(i => tally[i] > 0), moi); drawSan(q => ({ cls: q.i < 3 ? 'ok' : 'no', css: INFO[q.i].css, html: INFO[q.i].icon, ten: q.i < 3 ? 'trúng ' + TEN[q.i] : 'trượt' })); drawBang(INFO, tally, 'Kết quả', phase === 'show' ? last : -1);
  $('act').innerHTML = phase === 'ready' ? '<span class="nhac">Giữ trong cảnh, kéo xuống rồi thả tay.<br>Kéo dài thì vòng bay xa.</span>' : '';
}
function cam(i) { const v = vong[i]; v.st = 'tay'; v.tu = v.o.position.clone(); v.so = 0; v.bao = false; giuAt = now }
function reset() { newGame(); tally = [0, 0, 0, 0]; last = -1; keoTo = keo = 0; NGAM.p = NGAM.yaw = 0; gan = 0; xepLai(); cam(0); phase = 'ready'; draw(); kim(); reframe(true); say('Kéo cho vòng đỏ nằm ngay dưới món em thích rồi thả tay!', 5200) }
/* ném vòng i với lực và hướng q */
function nemVong(i, q, xong) { const v = vong[i]; v.st = 'bay'; v.bao = false; v.so = 0; v.o.position.copy(S0); vanToc(q, v.v); v.q = q; v.xong = xong; keoTo = 0; bay = v; if (phase !== 'none') phat('vut') }
function nem(x, y) {
  if (phase !== 'ready') return; hush(); let q = cuaKeo(x, y); if (force && Math.random() < .9) { const k = [2, 1, 0].find(k => !tally[k]) ?? turn % 3; q = canCho(any(VAT.filter(v => v.k === k)), wild(.12), wild(.12)) } phase = 'roll'; draw(); nemVong(turn, q, o => ra(o)); kim();
}
/* nói cho em biết trượt vì sao, so với món gần chỗ vòng tới nhất */
function viSao(v) {
  if (v.cham) return `Chạm ${TEN[v.cham.k]} rồi, suýt trúng!`; const k = v.q.p, o = [...VAT].sort((a, b) => { const f = o => { const c = canCho(o); return Math.abs(c.p - k) * 2 + Math.abs(c.yaw - v.q.yaw) }; return f(a) - f(b) })[0], c = canCho(o), dp = k - c.p, dy = v.q.yaw - c.yaw;
  return Math.abs(dy) * o.p.distanceTo(S0) > Math.abs(dp) * 3.2 ? `Vòng bay lệch ${dy > 0 ? 'phải' : 'trái'} rồi!` : dp > 0 ? 'Mạnh tay quá, vòng bay qua!' : 'Nhẹ tay quá, vòng chưa tới!';
}
function ra(o) {
  if (phase !== 'roll') return; const v = bay, h = o ? o.k : 3; last = h; tally[h]++; if (o) right++; hist.push({ i: h }); turn++; phase = 'show'; const m = o && tally[h] === 1; draw(m ? h : -1);
  if (o) { phat('keng'); const p = o.p.clone(); at(.26, () => { ringOut(low.copy(p).setY(p.y + .06), .95); sparkle(p.clone().setY(p.y + .7), 18, '#ffc62e', 2.2) }); hoLen(m ? 2.2 : 1.2); act('Cheer', 1.8); shout(`Trúng ${TEN[h]}!`); if (m) { boom(); medalN = 1; medalAt = now + .2; medalFrom.copy(p).setY(p.y + .8); medalTo.set(0, 2.0, 1.3) } } else { phat('hut'); sum(viSao(v)) } v.cham = null;
  at(m ? 2.6 : o ? 1.4 : 1.6, () => { sum(''); $('shout').classList.remove('on'); NGAM.p = NGAM.yaw = 0; if (turn < TURNS) { cam(turn); phase = 'ready'; draw(); if (turn === 1) say('Cúp ở xa nhất, em kéo dài thêm một chút nhé!', 4200) } else ket() });
}
function ket() {
  phase = 'end'; draw(); const thieu = TEN.filter((_, i) => !tally[i]); say(won === 3 ? 'Đủ cả ba loại, được 3 huy chương!' : won ? `Em được ${won} huy chương, còn thiếu ${thieu.join(' và ')}!` : 'Chưa trúng lần nào, ván sau mình thử tiếp nhé!');
  const top = Math.max(...tally), moc = tally.filter(n => n === top).length === 1, xong = () => { boom(); hoLen(2.6); act('Cheer', 3); say(moc ? `Đúng rồi! ${INFO[tally.indexOf(top)].name} nhiều nhất: ${top} lần.` : `Đúng rồi! Em trượt ${tally[3]} lần.`); $('act').innerHTML = `<span class="tinh">${tally.join(' + ')} = 10 lần ném</span>` };
  if (moc) hoi('Kết quả nào xảy ra nhiều lần nhất?', INFO, tally.indexOf(top), xong); else { const n = tally[3], ds = n ? [n - 1, n, n + 1] : [0, 1, 2]; hoi('Em ném trượt mấy lần?', ds.map(k => ({ name: `${k} lần` })), ds.indexOf(n), xong) }
}
keoNguoc({ dai: DAI, dang: () => phase === 'ready', keo(x, y) { const q = cuaKeo(x, y); NGAM.p = q.p; NGAM.yaw = q.yaw; keoTo = Math.max(.05, q.p); kim() }, tha: nem, bo() { keoTo = 0; NGAM.p = NGAM.yaw = 0; kim(); say('Em kéo xuống dài hơn rồi mới thả nhé!', 2400) } });

/* ---------- poster: vòng lần lượt lọt vào vịt, chai, cúp ---------- */
function posterLoop() {
  act('Wave', 2); phase = 'none'; gan = 0; xepLai(); reframe(true); let i = 0; const P = [1, 3, 5];
  const go = () => { if (i >= P.length) { xepLai(); i = 0; at(1.2, go); return } cam(i); at(.6, () => { keoTo = .6; at(.6, () => { const v = VAT[P[i]]; nemVong(i++, canCho(v), o => { if (o?.k === 2) { boom(); hoLen(2.6); act('Cheer', 2.6) } else if (o) hoLen(.9); at(o?.k === 2 ? 3.4 : 1.0, go) }) }) }) }; at(1.2, go);
}
Object.assign(calls, { frame: () => reframe(document.body.dataset.view !== 'play' || phase === 'none'), shoot, tick, poster: posterLoop, reset, clear() { $('act').onclick = null; document.body.classList.remove('quiz'); keoTo = 0 } });
document.body.classList.add('khu3', 'keo'); start();
/* dbg.can(món, lệch ngang, lệch xa): độ kéo cần có */
window.dbg = { set speed(v) { speed = v }, can(i, lx = 0, lz = 0) { const q = canCho(VAT[i], lx, lz); return [-q.yaw / .0042, 12 + q.p * (DAI - 12)] }, nem, NGAM, vong, roi, get s() { return { phase, turn, right, won, tally: [...tally], xong: true } } };
