/* ================= trò 6: hai trống hội, trống đồng, đồng xu sấp ngửa ================= */
await document.fonts.load('800 80px "Baloo 2"', 'SấpNgửaHộilàng').catch(() => {});
const ICON = [ // hoa sen và mặt cười, vẽ giống hai mặt đồng xu
  `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#ffc436"/><circle cx="20" cy="20" r="15.5" fill="#2f7fe6"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M20 14.5q3.4-3.6 0-8.4q-3.4 4.8 0 8.4z" fill="${i % 2 ? '#fff' : '#ffb3cf'}" transform="rotate(${i * 45} 20 20)"/>`).join('')}<rect x="16" y="16" width="8" height="8" rx="1.5" fill="#fff6de" stroke="#ffc436" stroke-width="2.4"/></svg>`,
  `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#ffc436"/><circle cx="20" cy="20" r="15.5" fill="#e8323f"/><ellipse cx="12.6" cy="14.6" rx="2.5" ry="3.2" fill="#231a2c"/><ellipse cx="27.4" cy="14.6" rx="2.5" ry="3.2" fill="#231a2c"/><rect x="16" y="16" width="8" height="8" rx="1.5" fill="#fff6de" stroke="#ffc436" stroke-width="2.4"/><path d="M13 27h14q-1.6 6.6-7 6.6T13 27z" fill="#6e1226"/></svg>`];
const INFO = [{ name: 'Sấp', icon: ICON[0], css: '--k:#2f7fe6;--d:#1c55a8;--t:#fff' }, { name: 'Ngửa', icon: ICON[1], css: '--k:#e8323f;--d:#a81f33;--t:#fff' }];
const KC = ['#2f7fe6', '#e8323f'], LR = ['l', 'r'], NG = 55 * D, DONG = new V3(0, .66, 1.05);
const loadImg = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/svg+xml,' + encodeURIComponent(s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" ')) });
const drums = await Promise.all(LR.map(async (k, i) => { // chữ và hình vẽ trên mặt trống
  const im = await loadImg(ICON[i]), t = plate(INFO[i].name, 512, 512, (x, n) => {
    x.strokeStyle = KC[i]; x.lineWidth = 12; x.beginPath(); x.arc(256, 256, 232, 0, 7); x.stroke(); x.drawImage(im, 146, 62, 220, 220);
    x.font = '800 150px "Baloo 2"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = ['#1c55a8', '#b51d33'][i]; x.fillText(n, 256, 372) });
  const p = new THREE.Mesh(new THREE.CircleGeometry(.50, 48), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .8, polygonOffset: true, polygonOffsetFactor: -2 }));
  G['mat_' + k].add(p); p.rotation.x = -(Math.PI / 2 - NG); p.position.set(0, Math.cos(NG) * .045, Math.sin(NG) * .045); p.receiveShadow = true;
  return { i, o: G['trong_' + k], skin: G['mat_' + k], stick: G['dui_' + k], hit: -9, over: 0, face: new V3(0, Math.cos(NG), Math.sin(NG)) };
}));
{ const p = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .46), new THREE.MeshStandardMaterial({ map: plate('Hội Làng', 760, 184, (x, n) => { x.font = '800 150px "Baloo 2"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffd35c'; x.fillText(n, 380, 104) }), transparent: true, roughness: .5 })); p.position.set(0, 2.50, -3.335); scene.add(p); G.bang = p }

/* ---------- đồng xu: trống dội thì bật tung lên, lật nhiều vòng, rơi xuống trống đồng, lảo đảo rồi nằm yên ---------- */
const HOPS = [[2.15, .98], [.38, .40], [.08, .18]], FLY = HOPS.reduce((a, h) => a + h[1], 0), XT = .70;
const xu = { side: 1, toss: null, want: 0, lift: 0, yaw: 0, pos: new V3(), wob: 0 }, q1 = new Q4(), q2 = new Q4(), shown = new V3();
const lie = side => q1.setFromAxisAngle(UP, xu.yaw).multiply(q2.setFromAxisAngle(RX, side ? 0 : Math.PI)); // side 1 là ngửa
function launch(side, then) { busy = 1; xu.from = xu.side; xu.side = side; xu.want = 0; xu.lift = 0; xu.yaw = wild(.5); xu.toss = { t: 0, then, hop: 0, n: (xu.from === side ? 8 : 7) } }
function moveXu(dt) {
  let y = 0, turnA = 0, tilt = 0; const T = xu.toss;
  if (T) {
    T.t += dt; let t = T.t, h = 0; for (; h < HOPS.length; h++) { const [H, s] = HOPS[h]; if (t < s) { y = 4 * H * (t / s) * (1 - t / s); break } t -= s }
    const k = clamp(T.t / HOPS[0][1]); turnA = -(1 - k) * T.n * Math.PI; if (h > 0) tilt = Math.exp(-(T.t - HOPS[0][1]) * 3.4) * .5;
    if (h > T.hop) { T.hop = h; if (h < 3) { ringOut(low.copy(DONG).setY(DONG.y + .04), [0, 1.4, .9][h], 0xffe08a); sparkle(low.clone(), 14 / h, '#ffd23a', 1.8); G.dong.userData.hit = now } }
    if (!calm && k < .55 && Math.random() < .5) stars.add({ p: xu.pos, v: new V3(wild(.5), -.3, wild(.5)), g: .6, life: .7, s: .05 + Math.random() * .04, c: any(['#ffd23a', '#fff6c8', KC[xu.side]]) });
    if (T.t > FLY + .10) { xu.toss = null; busy = 0; T.then?.() }
  }
  xu.lift += (xu.want - xu.lift) * (1 - Math.exp(-dt * 9)); const p = xu.pos.copy(DONG); p.y += .045 + y + tilt * .18; const o = G.xu; o.position.copy(p);
  lie(xu.side); o.quaternion.copy(q1); if (T) o.quaternion.premultiply(q2.setFromAxisAngle(RX, turnA)); if (tilt) o.quaternion.premultiply(q2.setFromAxisAngle(tmp.set(Math.cos(now * 26), 0, Math.sin(now * 26)), tilt * .5));
  let s = 1; if (xu.lift > .002) { shown.set(0, 1.72, 1.9); o.position.lerp(shown, xu.lift); q1.copy(camera.quaternion).multiply(q2.setFromAxisAngle(RX, xu.side ? Math.PI / 2 : -Math.PI / 2)); o.quaternion.slerp(q1, xu.lift); if (!calm) o.rotateZ(Math.sin(now * 2.2) * .10 * xu.lift); s += xu.lift * .30 }
  o.scale.setScalar(s); xu.pos.copy(o.position);
}
const dir0 = new V3(), axis = new V3();
function moveDrums(dt) {
  drums.forEach(d => {
    const t = now - d.hit, amp = Math.exp(-t * 7), shake = calm || t > 2 ? 0 : Math.sin(t * 55) * amp, ready = phase === 'ready', beat = ready && !calm ? Math.max(0, Math.sin(now * 5 + d.i * Math.PI)) * .022 : 0;
    d.skin.scale.setScalar(1 + shake * .05); d.skin.position.copy(d.p0 ??= d.skin.position.clone()).addScaledVector(d.face, shake * .05);
    d.o.scale.setScalar(1 + beat + d.over * .05 + (t < 1 ? amp * .05 : 0));
    // dùi: giơ cao chờ, gõ xuống mặt trống rồi nảy lên
    const k = t < 0 ? -1 : t, up = ready || t > .5 ? .95 + (calm ? 0 : Math.sin(now * 3 + d.i * 2) * .06) + d.over * .15 : t < .0 ? .95 : .95 * Math.min(1, t * 3.2); const wind = d.wind ? clamp((now - d.wind) / .16) : 1;
    const a = d.wind && wind < 1 ? 1.25 * (1 - wind) : up; d.s0 ??= d.stick.quaternion.clone(); axis.set(1, 0, d.i ? .75 : -.75).normalize(); d.stick.quaternion.setFromAxisAngle(axis, -a).multiply(d.s0); if (d.wind && wind >= 1) { d.wind = 0; d.hit = now; d.on?.(); d.on = null }
  });
  const g = now - (G.dong.userData.hit ?? -9); G.dong.scale.y = 1 - (calm || g > 1 ? 0 : Math.exp(-g * 9) * Math.cos(g * 40) * .06);
}
function strike(i, on) { const d = drums[i]; d.wind = now; d.on = () => { ringOut(low.copy(d.o.position).addScaledVector(d.face, .55), 1.0, KC[i]); rings[(ringAt + 3) % 4].quaternion.setFromUnitVectors(ez.set(0, 0, 1), d.face); sparkle(low.clone(), 16, KC[i], 2); on?.() } }

/* ---------- khung hình ---------- */
function shoot() {
  const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const wide = w >= h, play = document.body.dataset.view === 'play', thin = w / h < .95;
  rings.forEach(m => m.rotation.set(-Math.PI / 2, 0, 0)); G.cannon_l.visible = G.cannon_r.visible = play; hero.position.set(play ? 0 : wide ? -2.9 : 0, 0, play ? -.55 : wide ? .5 : -.7); hero.scale.setScalar(play ? .92 : 1); hero.rotation.y = !play && wide ? .35 : 0;
  if (play) fit([new V3(-2.32, .1, 1.9), new V3(2.32, .1, 1.9), new V3(-2.2, 1.7, 1.6), new V3(2.2, 1.7, 1.6), new V3(0, 0, 2.0), new V3(0, thin ? 3.3 : 3.1, .4)], 13 * D, 0, { top: 4, b: 6 });
  else fit(wide ? [new V3(-3.4, 0, .9), new V3(2.7, 0, 1.9), new V3(0, 0, 2.2), new V3(0, 3.4, .5)] : [new V3(-2.35, .1, 1.9), new V3(2.35, .1, 1.9), new V3(0, 0, 2.2), new V3(0, 3.5, .5)], 9 * D, wide ? -.12 : 0, posterInset());
}
function tick(dt) {
  camTick(dt); denTick(dt);
  if (!calm) { for (let i = 1; i <= 4; i++) { const o = G['co' + i]; o.rotation.y = Math.sin(now * 1.7 + i) * .28; o.rotation.z = Math.sin(now * 2.3 + i * 2) * .04 } for (let i = 1; i <= 3; i++) G['ga' + i].rotation.x = Math.max(0, Math.sin(now * 1.3 + i * 2.1)) ** 8 * Math.abs(Math.sin(now * 9)) * .7 }
  moveDrums(dt); moveXu(dt); if (sumOn) { low.copy(shown); low.y -= .86; spotOf(low, $('sum')) }
}

/* ================= luật ================= */
let guess = -1, side = 0, tally = [0, 0];
function draw(pop) {
  $('leftText').textContent = turn >= TURNS ? 'Xong 10 lượt' : `Lượt ${Math.min(TURNS, turn + (phase === 'show' ? 0 : 1))} / ${TURNS}`; $('mine').innerHTML = `Đoán đúng <b style="--k:#c8372d">${right}</b>`;
  drawMoc(pop); drawSo(INFO, tally, 'Mặt xu');
  $('pick').innerHTML = '';
  $('act').innerHTML = phase === 'ready' ? `<div class="opts big">${INFO.map((r, i) => `<button data-go-drum="${i}" style="${r.css}">${r.icon}Gõ ${r.name}</button>`).join('')}</div>` : phase === 'roll' ? `Em đoán mặt ${INFO[guess].name.toLowerCase()}…` : phase === 'show' ? '' : '';
}
function reset() { newGame(); tally = [0, 0]; guess = -1; xu.want = xu.lift = 0; phase = 'ready'; document.body.classList.remove('quiz'); draw(); reframe(true); say('Em đoán đồng xu ra mặt nào? Gõ trống bên đó nhé!', 4200) }
function hit(i) {
  if (phase !== 'ready') return; phase = 'roll'; guess = i; hush(); draw(); side = force && Math.random() < .85 ? i : Math.random() < .5 ? 0 : 1;
  strike(i, () => { if (!calm) shoutSmall('Tùng!'); launch(side, () => { xu.want = 1; at(.42, reveal) }) });
}
function shoutSmall(t) { const e = $('shout'); e.classList.add('small'); shout(t, 'trong'); at(1, () => e.classList.remove('small', 'on')) }
function reveal() {
  const ok = side === guess, m = ghi(side, ok); tally[side]++; phase = 'show'; draw(m); sum(`Mặt <b style="color:${KC[side]}">${INFO[side].name.toLowerCase()}</b>`);
  if (ok) { glowTo = 1.5; act('Cheer', 1.6); drums[side].hit = now; sparkle(xu.pos.clone(), 26, '#ffd23a', 2.8); if (m) { boom(); medalN = 1; medalAt = now + .1; medalFrom.copy(xu.pos); medalTo.set(0, 2.55, 2.0); shout("Thêm 1 huy chương!") } else shout('Đoán đúng rồi!'); if (canvas.clientHeight < 260) sum('') }
  at(m ? 2.7 : ok ? 1.25 : 1.1, () => { sum(''); $('shout').classList.remove('on'); xu.want = 0; at(.3, () => { if (turn < TURNS) { phase = 'ready'; draw() } else ket() }) });
}
function ket() {
  phase = 'end'; draw(); say(won ? `Em đoán đúng ${right} lần, được ${won} huy chương!` : `Em đoán đúng ${right} lần. Lần sau mình thử lại nhé!`);
  hoiCuoi(INFO, tally, 'Mặt nào ra nhiều hơn?', k => { boom(); act('Cheer', 3); say(k < 0 ? `Sấp và ngửa cùng ra ${tally[0]} lần. Em đọc bảng giỏi quá!` : `${INFO[k].name} ra ${tally[k]} lần, nhiều hơn ${tally[k] - tally[1 - k]} lần. Em đọc bảng giỏi quá!`); $('act').innerHTML = `Sấp ${tally[0]} + ngửa ${tally[1]} = 10 lần tung` });
}
$('play').addEventListener('click', e => { const b = e.target.closest('[data-go-drum]'); if (b) hit(+b.dataset.goDrum) });
const over = e => drums.findIndex(d => { const [x, y] = screenOf(low.copy(d.o.position).addScaledVector(d.face, .4)), [x2] = screenOf(low.setX(low.x + .68)); return Math.hypot(e.clientX - x, e.clientY - y) < Math.max(34, Math.abs(x2 - x)) });
canvas.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const i = phase === 'ready' ? over(e) : -1; drums.forEach((d, k) => { d.over = +(k === i) }); canvas.style.cursor = i >= 0 ? 'pointer' : '' });
canvas.addEventListener('click', e => { const i = over(e); if (i < 0) return; if (phase === 'ready') hit(i); else if (phase === 'end') strike(i) });

/* ---------- poster: gõ trống, đồng xu tung lên, hiện mặt cười ---------- */
function posterLoop() { let k = 1; xu.want = xu.lift = 0; reframe(true); act('Wave', 2); const go = () => { act('Wave', 1.4); strike(k, () => launch(k, () => { xu.want = 1; at(.4, () => { glowTo = 1.5; act('Cheer', 2.2); boom(); sparkle(xu.pos.clone(), 26, '#ffd23a', 2.8) }); at(3, () => { xu.want = 0; k = 1 - k; at(1, go) }) })) }; at(.8, go) }
Object.assign(calls, { frame: () => reframe(true), shoot, tick, poster: posterLoop, reset, clear() { xu.toss = null; xu.want = xu.lift = 0; drums.forEach(d => { d.wind = 0; d.on = null }); $('act').onclick = null; $('shout').classList.remove('small'); document.body.classList.remove('quiz') } });
document.body.classList.add('khu2'); start();
window.dbg = { set speed(v) { speed = v }, hit, xu, drum: i => screenOf(low.copy(drums[i].o.position).addScaledVector(drums[i].face, .4)), get s() { return { phase, turn, right, won, tally: [...tally], guess, side } } };
