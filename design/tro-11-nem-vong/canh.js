/* ================= trò 11: chọn vịt, chai hay cúp rồi ném vòng; càng xa càng khó trúng ================= */
const TILE = [.6, .4, .2], RV = .445, rv = .046, COC = new V3(1.98, 0, 2.3), DUNG = new V3(1.12, 0, 2.35);
const VAT = [[G.vit, 1.14, .40, .62], [G.chai, 1.12, rv, .52], [G.cup, 1.0, rv, .50]].map(([o, cao, nam, mat]) => ({ o, p: o.position.clone(), cao, nam, mat, n: 0, nay: -9 }));
const anh = [chup(G.vit, G.vit.position.clone().add(new V3(0, .58, 0)), 1.42, '#cfeaff', .22), chup(G.chai, G.chai.position.clone().add(new V3(0, .53, 0)), 1.28, '#d5f5dc', .1), chup(G.cup, G.cup.position.clone().add(new V3(0, .52, 0)), 1.26, '#ffdcd2', .1)];
const INFO = [['Vịt', '#ffc62e', '#c98d00', '#4a3000', '#a87200'], ['Chai', '#2fb866', '#1a7c42', '#fff'], ['Cúp', '#f4744f', '#b43f1d', '#fff']].map(([n, k, d, t, so], i) => ({ name: n, icon: `<img src="${anh[i]}" alt="" width="40" height="40">`, css: `--k:${k};--d:${d};--t:${t};--so:${so ?? d}` }));
INFO.push({ name: 'Trượt', icon: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#fff"/><path d="M12 12l16 16M28 12L12 28" stroke="#7b829c" stroke-width="5.500" stroke-linecap="round"/></svg>', css: '--k:#9aa1b8;--d:#666d86;--t:#fff' });
{ const cho = []; for (let i = 0; i < 4; i++) for (let x = -8 + (i % 2) * .28; x < 8.1; x += .56) if (Math.abs(Math.sin(x * 12.9 + i * 4.1)) > .13) cho.push({ x: x + Math.sin(x * 31) * .05, y: .55 + i * .52 + .08, z: -(5.6 + i * .62 + .1) }); khanGia(cho) }
/* mười chiếc vòng sọc, xếp sẵn trên cọc cạnh Tí Nghé */
const MAU = [0xf0535f, 0x3c8cf0, 0xa578e6, 0xff8a2a, 0x2fb8a8].map(c => new THREE.Color(c)), TR = new THREE.Color(0xffffff);
const vong = Array.from({ length: TURNS }, (_, i) => {
  const g = new THREE.TorusGeometry(RV, rv, 14, 56).rotateX(Math.PI / 2), p = g.attributes.position, c = new Float32Array(p.count * 3); for (let k = 0; k < p.count; k++) (Math.floor((Math.atan2(p.getZ(k), p.getX(k)) / (2 * Math.PI) + 1) * 8 + .001) % 2 ? TR : MAU[i % 5]).toArray(c, k * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .38 })); o.castShadow = o.receiveShadow = true; scene.add(o); return { o, mode: 'coc', y: 0 };
}); G.coc_vong.position.set(COC.x, 0, COC.z);
const NAM = [[-1.95, 1.5], [-.95, 1.45], [.05, 1.5], [-1.45, 2.2], [-.45, 2.2]]; // chỗ vòng rơi trên cỏ
let conLai = TURNS, truotN = 0; const xepCoc = (v, k) => { v.mode = 'coc'; v.k = k; v.o.position.set(COC.x, .15 + k * .088, COC.z); v.o.rotation.set(0, k * .7, 0) };
function xepLai() { conLai = TURNS; truotN = 0; VAT.forEach(v => { v.n = 0 }); vong.forEach((v, i) => xepCoc(v, TURNS - 1 - i)) }
/* mũi tên nhún trên ba đích */
const tenMat = ['#ffd21f', '#ff5a36'].map(c => new THREE.SpriteMaterial({ depthWrite: false, toneMapped: false, map: plate('', 128, 128, x => { x.lineJoin = 'round'; const d = () => { x.beginPath(); x.moveTo(46, 20); x.lineTo(82, 20); x.lineTo(82, 56); x.lineTo(108, 56); x.lineTo(64, 108); x.lineTo(20, 56); x.lineTo(46, 56); x.closePath() }; d(); x.lineWidth = 28; x.strokeStyle = '#22336b'; x.stroke(); x.lineWidth = 15; x.strokeStyle = '#fff'; x.stroke(); x.fillStyle = c; x.fill() }) })), chi = VAT.map(() => { const m = new THREE.Sprite(tenMat[0]); m.renderOrder = 12; scene.add(m); return m }); let tro = -1;
const tayNo = new V3(), dinh = new V3(), q0 = new V3(), q1 = new V3();
function bez(a, m, z, k, p) { return p.set((1 - k) ** 2 * a.x + 2 * k * (1 - k) * m.x + k * k * z.x, (1 - k) ** 2 * a.y + 2 * k * (1 - k) * m.y + k * k * z.y, (1 - k) ** 2 * a.z + 2 * k * (1 - k) * m.z + k * k * z.z) }
function vongTick() {
  const w = calm ? .4 : 1;
  vong.forEach(v => {
    if (v.mode !== 'bay') return; const t = now - v.t0, o = v.o, A = .26, B = .62, d = VAT[v.h];
    if (t < A) { const k = ease(t / A); o.position.lerpVectors(v.from, tayNo, k); o.position.y += Math.sin(k * Math.PI) * .3; return }
    if (t < A + B) { const k = (t - A) / B; q0.addVectors(tayNo, v.dinh).multiplyScalar(.5); q0.y = Math.max(tayNo.y, v.dinh.y) + .95; bez(tayNo, q0, v.dinh, k, o.position); o.rotation.set(Math.sin(k * Math.PI) * -.45 * w, v.quay + k * 9 * w, Math.sin(k * 9) * .16 * w); return }
    const s = t - A - B;
    if (v.trung) { const k = clamp(s / .30), kk = k * k; o.position.set(v.dinh.x + (d.p.x - v.dinh.x) * k, v.dinh.y + (v.y - v.dinh.y) * kk, v.dinh.z + (d.p.z - v.dinh.z) * k); const e = Math.exp(-Math.max(0, s - .3) * 7); o.rotation.set(v.ng[0] + Math.sin(s * 34) * .16 * e * w * k, v.quay + 9 * w + k, v.ng[1] + Math.cos(s * 30) * .14 * e * w * k); if (s > 1.1) { o.rotation.set(v.ng[0], v.quay, v.ng[1]); v.mode = 'yen' } return }
    const k = clamp(s / .66); q0.addVectors(v.dinh, v.roi).multiplyScalar(.5); q0.y = v.dinh.y + .75; bez(v.dinh, q0, v.roi, k, o.position); o.rotation.set(k * 6.283 * w, v.quay, Math.sin(k * 3.14) * .8 * w); if (k >= 1) { const u = s - .66, e = Math.exp(-u * 6); o.position.y = v.roi.y + Math.abs(Math.sin(u * 15)) * .14 * e * w; o.rotation.set(Math.sin(u * 28) * .13 * e * w, v.quay, 0); if (u > .8) { o.position.copy(v.roi); o.rotation.set(0, v.quay, 0); v.mode = 'yen' } }
  });
  VAT.forEach((v, i) => { const t = now - v.nay, e = t < 1 ? Math.exp(-t * 5) * w : 0, h = tro === i && phase === 'ready' ? Math.sin(now * 9) * .035 * w : 0; v.o.scale.set(1 + Math.sin(t * 24) * .07 * e, 1 - Math.sin(t * 24) * .09 * e, 1 + Math.sin(t * 24) * .07 * e); v.o.rotation.z = h + (v.lac ?? 0) * Math.sin(t * 20) * .12 * e; v.o.rotation.y = i === 0 ? Math.sin(now * .9) * .10 * w : 0 });
}
/* Tí Nghé ném */
let nemAt = -9, nemH = 0;
function heroTick() {
  if (document.body.dataset.view === 'poster' && canvas.clientWidth >= canvas.clientHeight && now - nemAt > 3) { } const t = now - nemAt, d = VAT[nemH].p, g = Math.atan2(d.x - hero.position.x, d.z - hero.position.z), k = ease(clamp(t / .2)) * (1 - ease(clamp((t - .95) / .4))), nem = clamp((t - .26) / .12) * clamp((.7 - t) / .3), da = clamp(t / .2) * clamp((.32 - t) / .1);
  const go = g < 0 ? g + 2 * Math.PI : g, ng = -.35; hero.rotation.set(.22 * nem - .16 * da, ng + ((go > Math.PI ? go - 2 * Math.PI : go) - ng) * k, 0, 'YXZ'); hero.position.y = Math.sin(clamp((t - .2) / .4) * Math.PI) * .16;
}
function tick(dt) {
  camTick(dt); denTick(dt); khanTick(); vongTick(); heroTick(); const w = calm ? 0 : 1, on = phase === 'ready';
  chi.forEach((m, i) => { const v = VAT[i]; m.visible = on; m.material = tenMat[+(tro === i)]; m.position.set(v.p.x, v.p.y + Math.max(v.cao, v.nam + v.n * .075) + .26 + Math.abs(Math.sin(now * 3.4 - i * .6)) * .13 * w, v.p.z); m.scale.setScalar(tro === i ? .52 : .42) });
  for (let i = 1; i <= 2; i++) { const o = G['co' + i]; o.scale.x = i === 1 ? -1 : 1; o.rotation.y = Math.sin(now * 1.9 + i) * .30 * w }
  if (sumOn) { low.set(-.5, .02, 2.75); spotOf(low, $('sum')) }
}
function tai(e) { const r = canvas.getBoundingClientRect(); let b = -1, best = 1e9; VAT.forEach((v, i) => { low.copy(v.p); low.y += .35; const [x, y] = screenOf(low), d = Math.hypot((e.clientX - x) * 1.1, e.clientY - y); if (d < best) { best = d; b = i } }); return best < Math.max(60, r.width * .19) ? b : -1 }

/* ---------- khung hình ---------- */
function shoot() {
  const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const wide = w >= h, play = document.body.dataset.view === 'play'; G.cannon_l.visible = G.cannon_r.visible = false;
  hero.scale.setScalar(.62); hero.position.copy(DUNG); tayNo.set(DUNG.x - .30, 1.12, DUNG.z - .25);
  if (play) fit([new V3(-2.36, .3, .25), new V3(2.36, .3, .25), new V3(1.6, 2.95, -.95), new V3(-1.6, 2.4, .25), new V3(-1.9, 0, 2.6), new V3(2.42, 0, 2.6)], 10 * D, 0, { top: 4, b: 4 });
  else fit(wide ? [new V3(-2.7, 0, .9), new V3(2.6, 0, .9), new V3(0, 3.95, .5), new V3(2.5, 0, 2.7), new V3(0, 0, 2.7)] : [new V3(-2.4, .2, .25), new V3(2.4, .2, .25), new V3(0, 3.5, .9), new V3(2.45, 0, 2.6), new V3(-1.8, 0, 2.6)], 8 * D, wide ? -.16 : 0, posterInset());
}

/* ================= luật ================= */
let tally = [0, 0, 0, 0], last = -1;
const TEN = ['vịt', 'chai', 'cúp'];
function draw(moi = -1) {
  $('leftText').textContent = turn >= TURNS ? 'Xong 10 lần ném' : `Lần ném ${Math.min(TURNS, turn + (phase === 'show' ? 0 : 1))} / ${TURNS}`; $('mine').innerHTML = `Ném trúng <b style="--k:#22408c">${turn - tally[3]}</b>`;
  drawHuy(['Vịt', 'Chai', 'Cúp'], [0, 1, 2].map(i => tally[i] > 0), moi); drawSan(q => ({ cls: q.i < 3 ? 'ok' : 'no', css: INFO[q.i].css, html: INFO[q.i].icon, ten: q.i < 3 ? 'trúng ' + TEN[q.i] : 'trượt' })); drawBang(INFO, tally, 'Kết quả', phase === 'show' ? last : -1);
  $('act').innerHTML = phase === 'ready' ? `<div class="muc" role="group" aria-label="Chọn đích để ném">${TEN.map((n, i) => `<button class="btn main" data-muc="${i}"><img src="${anh[i]}" alt="">${INFO[i].name}</button>`).join('')}</div>` : '';
}
function reset() { newGame(); tally = [0, 0, 0, 0]; last = -1; tro = -1; nemAt = -9; xepLai(); phase = 'ready'; draw(); reframe(true); say('Em muốn ném vào đâu?', 3600) }
/* ném vòng thứ i vào đích h */
function nemVong(i, h, trung, xong) {
  const v = vong[i], d = VAT[h]; nemAt = now; nemH = h; v.mode = 'bay'; if (phase !== 'none') phat('vut'); v.t0 = now; v.h = h; v.trung = trung; v.from = v.o.position.clone(); v.quay = Math.random() * 6; conLai--;
  const cao = Math.max(d.cao, d.nam + d.n * .075);
  if (trung) { v.y = d.p.y + d.nam + d.n * .078; v.ng = h ? [0, 0] : [wild(.12), wild(.12)]; v.dinh = d.p.clone(); v.dinh.y += cao + .16; d.n++ }
  else { const s = Math.random() < .5 ? -1 : 1; v.dinh = d.p.clone().add(new V3(s * .44, cao + .02, .16)); const [x, z] = NAM[truotN % 5]; v.roi = new V3(x, rv + Math.floor(truotN / 5) * .09, z); truotN++; d.lac = s }
  at(.88, () => { if (!trung) d.nay = now }); at(trung ? 1.16 : 1.0, () => { if (trung) { if (phase !== 'none') phat('keng'); d.nay = now; ringOut(low.copy(d.p).setY(d.p.y + .06), .95); sparkle(d.p.clone().setY(d.p.y + .6), 18, '#ffc62e', 2.2) } xong(trung) });
}
function nem(h) {
  if (phase !== 'ready') return; hush(); tro = -1; const trung = Math.random() < (force ? .9 : TILE[h]); phase = 'roll'; draw(); nemVong(turn, h, trung, t => ra(h, t));
}
function ra(h, trung) {
  last = trung ? h : 3; tally[last]++; if (trung) right++; hist.push({ i: last }); turn++; phase = 'show'; const m = trung && tally[h] === 1; draw(m ? h : -1);
  if (trung) { hoLen(m ? 2.2 : 1.2); act('Cheer', 1.8); shout(`Trúng ${TEN[h]}!`); if (m) { boom(); medalN = 1; medalAt = now + .2; medalFrom.copy(VAT[h].p).setY(VAT[h].p.y + .8); medalTo.set(0, 2.0, 1.3) } } else { phat('hut'); sum('Trượt rồi, ném tiếp nhé!') };
  at(m ? 2.6 : 1.3, () => { sum(''); $('shout').classList.remove('on'); if (turn < TURNS) { phase = 'ready'; draw() } else ket() });
}
function ket() {
  phase = 'end'; draw(); const thieu = TEN.filter((_, i) => !tally[i]); say(won === 3 ? 'Đủ cả ba loại, được 3 huy chương!' : won ? `Em được ${won} huy chương, còn thiếu ${thieu.join(' và ')}!` : 'Chưa trúng lần nào, ván sau mình thử tiếp nhé!');
  const top = Math.max(...tally), moc = tally.filter(n => n === top).length === 1, xong = () => { boom(); hoLen(2.6); act('Cheer', 3); say(moc ? `Đúng rồi! ${INFO[tally.indexOf(top)].name} nhiều nhất: ${top} lần.` : `Đúng rồi! Em trượt ${tally[3]} lần.`); $('act').innerHTML = `<span class="tinh">${tally.join(' + ')} = 10 lần ném</span>` };
  if (moc) hoi('Kết quả nào xảy ra nhiều lần nhất?', INFO, tally.indexOf(top), xong); else { const n = tally[3], ds = n ? [n - 1, n, n + 1] : [0, 1, 2]; hoi('Em ném trượt mấy lần?', ds.map(k => ({ name: `${k} lần` })), ds.indexOf(n), xong) }
}
$('play').addEventListener('click', e => { const q = e.target.closest('[data-muc]'); if (q) nem(+q.dataset.muc) });
$('play').addEventListener('pointerover', e => { const q = e.target.closest?.('[data-muc]'); if (q) tro = +q.dataset.muc });
canvas.addEventListener('pointermove', e => { if (phase === 'ready') { tro = tai(e); canvas.style.cursor = tro < 0 ? '' : 'pointer' } });
canvas.addEventListener('pointerdown', e => { if (phase !== 'ready') return; const h = tai(e); if (h >= 0) nem(h) });

/* ---------- poster: Tí Nghé ném lần lượt vào vịt, chai, cúp ---------- */
function posterLoop() {
  reframe(true); act('Wave', 2); phase = 'none'; xepLai(); let i = 0; const P = [[0, true], [1, false], [1, true], [2, true]];
  const go = () => { if (i >= P.length) { xepLai(); i = 0; at(1.2, go); return } const [h, t] = P[i]; nemVong(i++, h, t, k => { if (h === 2 && k) { boom(); hoLen(2.6); act('Cheer', 2.6) } else if (k) hoLen(.9); at(h === 2 ? 3.4 : 1.1, go) }) }; at(1.5, go);
}
Object.assign(calls, { frame: () => reframe(true), shoot, tick, poster: posterLoop, reset, clear() { $('act').onclick = null; document.body.classList.remove('quiz') } });
document.body.classList.add('khu3'); start();
window.dbg = { set speed(v) { speed = v }, nem, get s() { return { phase, turn, right, won, tally: [...tally] } } };
