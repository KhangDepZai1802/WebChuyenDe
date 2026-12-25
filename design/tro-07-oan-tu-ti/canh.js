/* ================= trò 7: chú Tễu múa rối nước, ba bàn tay trên lá sen ================= */
await document.fonts.load('800 80px "Baloo 2"', 'MúaRốiNước').catch(() => {});
const TAY = ['Búa', 'Kéo', 'Bao'], DONGTU = ['đập', 'cắt', 'trùm'], MAU = ['#e8323f', '#f0a015', '#2fa85c'], MAUD = ['#a81f33', '#a86a00', '#1c7a40'];
const TEU = new V3(-.98, 0, .35), EM = new V3(1.12, 0, .55), LA = [-1.3, 0, 1.3].map(x => new V3(x, .03, 2.0));
/* búa, kéo, bao là đồ vật có mặt cười; bản 2 để so sánh: bàn tay hoạt hình */
if (new URLSearchParams(location.search).get('ban') !== '2') for (const w of ['t', 'e']) for (let k = 0; k < 3; k++) { const a = G[w + k]; G[w + k] = G[w + 'v' + k]; a.visible = false; a.parent.remove(a) } else for (const w of ['t', 'e']) for (let k = 0; k < 3; k++) G[w + 'v' + k].removeFromParent();
matNuoc(46, 17, 0, .6);
{ const p = new THREE.Mesh(new THREE.PlaneGeometry(2.3, .46), new THREE.MeshStandardMaterial({ map: plate('Múa Rối Nước', 920, 184, (x, n) => { x.font = '800 138px "Baloo 2"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffd35c'; x.fillText(n, 460, 104) }), transparent: true, roughness: .5 })); p.position.set(0, 2.20, -1.79); scene.add(p) }
/* ảnh nhỏ cho nút và bảng */
G.teu_co.updateWorldMatrix(true, false); act('Idle'); mixer.update(.4);
const anh = [0, 1, 2].map(k => { const o = G['e' + k]; o.position.set(0, 0, 0); return chup(o, new V3(0, .32, 0), 1.06, '#fff6de', .12) }), mat = [chup(hero, new V3(0, 1.30, 0), 1.35, '#cfe4ff'), chup(G.teu, new V3(0, 1.28, 0), 1.12, '#ffd9c9')];
const INFO = [{ name: 'Em thắng', icon: `<img src="${mat[0]}" alt="">`, css: '--k:#2f7fe6;--d:#1c55a8;--t:#fff' }, { name: 'Tễu thắng', icon: `<img src="${mat[1]}" alt="">`, css: '--k:#e8323f;--d:#a81f33;--t:#fff' }];

const teu = { o: G.teu, tay: G.teu_tay, dau: G.teu_dau, mat: G.teu_mat, co: G.teu_co, y: 0, yTo: 0, fall: 0, pop: -9, show: 0, blink: 1, laugh: -9, hat: 0 }, em = { o: new THREE.Group(), y: -2.2, yTo: -2.2, show: 0, pop: -9, lunge: -9, sad: -9 };
scene.add(teu.o, em.o); em.o.add(G.sao); G.sao.position.set(0, 0, 0);
const tTay = [0, 1, 2].map(k => { const o = G['t' + k]; teu.co.add(o); o.position.set(0, 0, 0); return o }), eTay = [0, 1, 2].map(k => { const o = G['e' + k]; em.o.add(o); o.position.set(0, 0, 0); return o });
teu.co.add(G.sen); teu.dau.add(G.sen); G.sen.position.set(.02, .80, 0);
const bup = LA.map((p, k) => { const la = G['la' + (k + 1)], o = eTay[k].clone(); scene.add(la, o); return { k, la, o, p, dive: -9, over: 0, up: 1, ph: k * 1.9 } });
const boat = new THREE.Group(); scene.add(boat); boat.add(G.thung); G.thung.position.set(0, .12, 0); boat.add(hero); hero.position.set(0, .02, 0);
const ducks = [G.vit1, G.vit2], fish = { t: -9, p: new V3() }; scene.add(...ducks, G.ca); G.ca.visible = false;
let hide = false; const nhip = { t: -9, n: 0 }; // nhịp oẳn tù tì
const bob = t => t >= 0 && t < .34 ? Math.sin(Math.PI * t / .34) : 0;
const show = (who, k) => { who.show = k; who.pop = now };
function scenery(dt) {
  nuocT.value += dt * (calm ? .15 : 1); const w = calm ? 0 : 1;
  boat.rotation.set(Math.sin(now * 1.1) * .03 * w, boat.userData.ry ?? -.35, Math.sin(now * .9 + 1) * .05 * w); boat.position.y = Math.sin(now * 1.3) * .03 * w;
  ducks.forEach((d, i) => { const a = now * .16 * (calm ? 0 : 1) + i * .5, R = [3.3, 3.0][i]; d.position.set(Math.cos(a) * R, .02 + Math.sin(now * 2 + i) * .015 * w, -.35 + Math.sin(a) * .9); d.rotation.y = Math.atan2(-Math.sin(a) * R, Math.cos(a) * .9); d.scale.setScalar(i ? .62 : .95) });
  for (let i = 1; i <= 2; i++) { const o = G['co' + i]; o.rotation.y = Math.sin(now * 1.7 + i) * .28 * w; o.rotation.z = Math.sin(now * 2.3 + i * 2) * .04 * w }
  const f = now - fish.t; G.ca.visible = f >= 0 && f < 1 && !calm; if (G.ca.visible) { G.ca.position.set(fish.p.x + (f - .5) * 1.5, 4.2 * f * (1 - f) * 1.15 - .1, fish.p.z); G.ca.rotation.set((f - .5) * 2.1, Math.PI / 2, 0, 'YXZ') } if (f >= 1 && f < 1.05 && !fish.done) { fish.done = 1; toe(low.set(fish.p.x + .75, 0, fish.p.z).clone(), 14, 2) }
}
function jumpFish(x, z) { fish.t = now; fish.done = 0; fish.p.set(x, 0, z); toe(fish.p.clone().setX(x - .75), 14, 2) }
function puppets(dt) {
  const e = 1 - Math.exp(-dt * 9), w = calm ? 0 : 1, b = bob(now - nhip.t) * (calm ? .4 : 1), kq = now - teu.laugh, ha = kq < 1.1 ? Math.abs(Math.sin(kq * 13)) * .10 * w : 0;
  // chú Tễu: ngã ngửa xuống nước khi thua, trồi lên đội lá sen
  teu.fall += (teu.fallTo - teu.fall) * (1 - Math.exp(-dt * (teu.fallTo ? 7 : 5))) || 0; teu.y += (teu.yTo - teu.y) * (1 - Math.exp(-dt * 7));
  teu.o.position.set(TEU.x, TEU.y + teu.y + Math.sin(now * 1.8) * .03 * w + b * .10 + ha, TEU.z - teu.fall * .3); teu.o.rotation.set(-teu.fall * 1.05, .20, Math.sin(now * 1.4) * .035 * w); teu.o.scale.setScalar(1.12);
  teu.tay.rotation.z = -.16 + Math.sin(now * 2) * .04 * w + (phase === 'roll' ? -.35 + b * .55 : 0); teu.dau.rotation.set(-ha * 1.6, .06 * Math.sin(now * .9), Math.sin(now * 1.5) * .06 * w);
  if (now > teu.blink) teu.blink = now + 2 + Math.random() * 3; teu.mat.scale.y = teu.blink - now < .13 && w ? .12 : 1; G.sen.visible = teu.hat > now; 
  const pk = clamp((now - teu.pop) / .3), s1 = 1.25 * (w ? 1 + Math.sin(Math.PI * pk) * .35 : 1); tTay.forEach((o, k) => { o.visible = k === teu.show; o.scale.setScalar(s1) }); teu.co.rotation.z = .16 - teu.tay.rotation.z * .6;
  // tay của em trên sào tre
  em.y += (em.yTo - em.y) * e; const lu = now - em.lunge, l = lu < .7 && lu >= 0 ? Math.sin(Math.PI * clamp(lu / .7)) : 0, sad = clamp((now - em.sad) / .4) * (now - em.sad < 1.5 ? 1 : 0), pe = clamp((now - em.pop) / .3);
  em.o.position.set(EM.x - l * .85, 1.02 + em.y + b * .22 + Math.sin(now * 2.1 + 1) * .025 * w - sad * .25, EM.z); em.o.rotation.set(0, -.18, l * .45 + Math.sin(now * 1.7) * .04 * w - sad * .55 + (phase === 'roll' ? -b * .3 : 0)); em.o.visible = em.y > -2.0;
  eTay.forEach((o, k) => { o.visible = k === em.show; o.scale.setScalar(1.5 * (w ? 1 + Math.sin(Math.PI * pe) * .35 : 1)) });
  bup.forEach(d => { const t = now - d.dive, down = d.up ? 0 : 1; d.d = (d.d ?? 0) + (down - (d.d ?? 0)) * (1 - Math.exp(-dt * 8)); const by = Math.sin(now * 1.6 + d.ph) * .02 * w, hop = phase === 'ready' && w ? Math.max(0, Math.sin(now * 2.4 - d.k * .8)) ** 6 * .10 : 0; d.la.position.set(d.p.x, d.p.y + by, d.p.z); d.la.rotation.set(Math.sin(now * 1.2 + d.ph) * .04 * w, d.k * .7, 0); const s = (1.12 + d.over * .16) * (1 - d.d * .9); d.o.visible = d.d < .97 && !hide; d.o.scale.setScalar(s); d.o.position.set(d.p.x, d.p.y + .11 + by + hop - d.d * .5, d.p.z); d.o.rotation.set(-.12, 0, Math.sin(now * 2 + d.ph) * .06 * w) });
}

/* ---------- khung hình ---------- */
function shoot() {
  const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const wide = w >= h, play = document.body.dataset.view === 'play';
  G.cannon_l.visible = G.cannon_r.visible = false; const far = w / h > 1.15; boat.position.set(!play && wide ? -3.0 : far && play ? 2.62 : 1.85, 0, !play && wide ? .9 : far && play ? -.35 : -1.15); boat.userData.ry = boat.position.x > 0 ? -.4 : .4; hero.scale.setScalar(.86); boat.updateMatrixWorld();
  if (play) fit([new V3(-1.98, .0, 2.3), new V3(1.98, .0, 2.3), new V3(-1.9, 1.6, .3), new V3(far ? 3.35 : 1.9, 1.6, far ? -.35 : .3), new V3(0, -.05, 2.75), new V3(0, 2.32, 0)], 15 * D, 0, { top: 4, b: 4 });
  else fit(wide ? [new V3(-3.9, 0, 1.4), new V3(2.1, 0, 2.2), new V3(0, 0, 2.6), new V3(0, 2.7, 0)] : [new V3(-2.0, .0, 2.3), new V3(2.0, .0, 2.3), new V3(0, -.05, 2.75), new V3(0, 2.9, 0)], 11 * D, wide ? -.10 : 0, posterInset());
}
function tick(dt) { camTick(dt); denTick(dt); scenery(dt); puppets(dt); if (sumOn) { low.set(.05, .52, 1.2); spotOf(low, $('sum')) } }

/* ================= luật ================= */
let me = -1, no = -1, side = -1, tally = [0, 0], hoa = 0;
const thang = (a, b) => (a + 1) % 3 === b; // búa thắng kéo, kéo thắng bao, bao thắng búa
function draw(pop) {
  $('leftText').textContent = turn >= TURNS ? 'Xong 10 lượt' : `Lượt ${Math.min(TURNS, turn + (phase === 'show' ? 0 : 1))} / ${TURNS}`; $('mine').innerHTML = `Em thắng <b style="--k:#c8372d">${right}</b>${hoa ? ` <small>hòa ${hoa}</small>` : ''}`;
  drawMoc(pop); $('medals').querySelectorAll('figcaption').forEach((f, i) => { f.textContent = `thắng ${MOC[i]}` }); drawSo(INFO, tally, 'Kết quả');
  $('act').innerHTML = phase === 'ready' ? `<div class="opts tay">${TAY.map((t, i) => `<button data-tay="${i}" style="--k:${MAU[i]};--d:${MAUD[i]};--t:#fff"><img src="${anh[i]}" alt="">${t}</button>`).join('')}</div>` : phase === 'roll' ? `Em ra ${TAY[me].toLowerCase()}…` : '';
}
function calmDown() { teu.fallTo = 0; teu.yTo = 0; em.yTo = -2.2; bup.forEach(d => { d.up = 1 }) }
function reset() { newGame(); tally = [0, 0]; hoa = 0; me = no = -1; teu.fall = teu.y = 0; em.y = -2.2; teu.hat = 0; hide = false; calmDown(); show(teu, 0); phase = 'ready'; draw(); reframe(true); say('Em chọn búa, kéo hay bao để đấu với chú Tễu nhé!', 4200) }
function word(t) { const e = $('shout'); e.classList.add('small'); shout(t, 'trong') }
function choose(k) {
  if (phase !== 'ready') return; me = k; phase = 'roll'; hush(); draw(); no = force && Math.random() < .85 ? (k + 1) % 3 : Math.floor(Math.random() * 3);
  const d = bup[k]; bup.forEach(b => { b.up = 0 }); toe(d.p, 18, 2.4); em.show = teu.show = 0; teu.pop = em.pop = -9; em.yTo = 0; at(.12, () => toe(EM, 26, 2.8));
  ['Oẳn', 'Tù', 'Tì!'].forEach((t, i) => at(.42 + i * .38, () => { nhip.t = now; word(t); ringOut(low.set(TEU.x, .05, TEU.z), .9, 0xe6fbff) }));
  at(1.60, () => { $('shout').classList.remove('on', 'small'); show(teu, no); show(em, me); teu.co.getWorldPosition(low); sparkle(low.clone(), 12, '#ffd23a', 2); sparkle(em.o.position.clone(), 12, '#ffd23a', 2); at(.42, reveal) });
}
function reveal() {
  if (me === no) { hoa++; phase = 'hoa'; draw(); sum('Hòa rồi, <b>ra lại</b> nhé!'); at(1.3, () => { sum(''); calmDown(); at(.35, () => { phase = 'ready'; draw() }) }); return }
  const ok = thang(me, no); side = ok ? 0 : 1; const m = ghi(side, ok); tally[side]++; phase = 'show'; draw(m); const a = ok ? me : no, b = ok ? no : me; sum(`${TAY[a]} ${DONGTU[a]} ${TAY[b].toLowerCase()}!`, ok ? 'ok' : '');
  if (ok) {
    em.lunge = now; glowTo = 1.5; at(.26, () => { teu.fallTo = 1; teu.yTo = -1.35; act('Cheer', 1.8) }); at(.48, () => toe(TEU, 46, 4)); at(.6, () => jumpFish(0, -.6));
    if (m) at(.35, () => { boom(); medalN = 1; medalAt = now + .1; medalFrom.copy(em.o.position); medalTo.set(0, 1.95, 1.5); shout('Thêm 1 huy chương!') }); else at(.3, () => shout('Em thắng rồi!'));
    at(m ? 2.3 : 1.25, () => { teu.hat = now + 3; teu.fallTo = 0; teu.yTo = 0; toe(TEU, 20, 2.4) });
  } else { teu.laugh = now; em.sad = now; at(.5, () => toe(EM, 16, 2)) }
  at(m ? 2.9 : ok ? 1.8 : 1.35, () => { sum(''); $('shout').classList.remove('on'); calmDown(); at(.3, () => { if (turn < TURNS) { phase = 'ready'; draw() } else ket() }) });
}
function ket() {
  phase = 'end'; draw(); say(won ? `Em thắng ${right} lần, được ${won} huy chương!` : `Em thắng ${right} lần. Chú Tễu hẹn em đấu lại nhé!`);
  hoiCuoi([{ ...INFO[0], name: 'Em' }, { ...INFO[1], name: 'Chú Tễu' }], tally, 'Ai thắng nhiều lần hơn?', k => { boom(); act('Cheer', 3); teu.laugh = now; say(k < 0 ? 'Đúng rồi! Mỗi bên thắng 5 lần.' : `Đúng rồi! ${['Em', 'Chú Tễu'][k]} thắng nhiều hơn ${tally[k] - tally[1 - k]} lần.`); $('act').innerHTML = `Em ${tally[0]} + chú Tễu ${tally[1]} = 10 lượt` });
}
$('play').addEventListener('click', e => { const b = e.target.closest('[data-tay]'); if (b) choose(+b.dataset.tay) });
$('play').addEventListener('pointerover', e => { const b = e.target.closest?.('[data-tay]'); bup.forEach(d => { d.over = +(b && +b.dataset.tay === d.k) }) });
const over = e => bup.findIndex(d => { const [x, y] = screenOf(low.copy(d.p).setY(.38)), [x2] = screenOf(low.setX(low.x + .6)); return Math.hypot(e.clientX - x, e.clientY - y) < Math.max(34, x2 - x) });
canvas.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const i = phase === 'ready' ? over(e) : -1; bup.forEach((d, k) => { d.over = +(k === i) }); canvas.style.cursor = i >= 0 ? 'pointer' : '' });
canvas.addEventListener('click', e => { const i = phase === 'ready' ? over(e) : -1; if (i >= 0) return choose(i); const [x, y] = screenOf(low.copy(TEU).setY(1.1)); if (Math.hypot(e.clientX - x, e.clientY - y) < canvas.clientHeight * .18 && now - teu.laugh > 1.2 && !teu.fallTo) teu.laugh = now });

/* ---------- poster: oẳn tù tì, em ra búa thắng kéo, Tễu ngã tòm xuống ao ---------- */
function posterLoop() {
  const R = [[0, 1], [1, 2], [2, 0]]; let i = 0; reframe(true); act('Wave', 2); em.y = em.yTo = 0; teu.fallTo = teu.yTo = 0; teu.hat = 0;
  const go = () => { const [a, b] = R[i++ % 3]; show(teu, 0); show(em, 0); teu.pop = em.pop = -9; [0, 1, 2].forEach(k => at(.1 + k * .38, () => { nhip.t = now })); at(1.3, () => { show(teu, b); show(em, a) }); at(1.9, () => { em.lunge = now; at(.26, () => { teu.fallTo = 1; teu.yTo = -1.35; act('Cheer', 2); glowTo = 1.5 }); at(.48, () => { toe(TEU, 46, 4); boom(); jumpFish(0, -.6) }); at(1.6, () => { teu.hat = now + 3; teu.fallTo = teu.yTo = 0; toe(TEU, 20, 2.4) }); at(3.6, go) }) }; at(1, go);
}
Object.assign(calls, { frame: () => reframe(true), shoot, tick, poster: posterLoop, reset, clear() { calmDown(); teu.fall = teu.y = 0; teu.hat = 0; em.y = -2.2; $('act').onclick = null; $('shout').classList.remove('small'); document.body.classList.remove('quiz') } });
teu.fallTo = 0; document.body.classList.add('khu2'); start();
window.dbg = { set speed(v) { speed = v }, choose, teu, em, get s() { return { phase, turn, right, won, tally: [...tally], hoa, me, no } } };
