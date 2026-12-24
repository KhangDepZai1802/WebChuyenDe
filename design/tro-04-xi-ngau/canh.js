
/* ================= trò 4: sáu bình phép, bệ phóng, xí ngầu bí ẩn ================= */
const KC = ['#f0384a', '#ff8a2b', '#ffc21f', '#2fb563', '#2f86ee', '#9355e6'], DK = ['#b51d33', '#c65a08', '#c98a00', '#1c8246', '#1c55a8', '#6a2fc0'];
const INFO = KC.map((k, i) => ({ name: String(i + 1), label: `Mặt ${i + 1} chấm`, icon: pips(i + 1), css: `--k:${k};--d:${DK[i]};--t:${i === 2 ? '#4a2f00' : '#fff'}` }));
await document.fonts.load('800 80px "Baloo 2"', '123456').catch(() => {});
const PAD = new V3(-.85, 0, .75), BUC = new V3(.95, 0, 1.2), PS = .92;
let shift = 0;
for (const n of ['sao']) G[n].traverse(o => { if (o.isMesh) { o.material = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }); o.castShadow = false; G.saoMat = o.material } });
const glass = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { c: { value: new THREE.Color(0xeaf6ff) } },
  vertexShader: 'varying vec3 n, e; void main() { vec4 p = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); e = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
  fragmentShader: `uniform vec3 c; varying vec3 n, e; void main() { vec3 N = normalize(n); float f = 1. - abs(dot(N, normalize(e)));
    float s = smoothstep(.93, .97, dot(N, normalize(vec3(-.55, .45, .70)))); gl_FragColor = vec4(c, .07 + .75 * pow(f, 2.2) + .75 * s);\n#include <colorspace_fragment>\n}`,
});
const lamp = { value: .1 }; // bình tự sáng nhẹ khi phòng tối, để tấm số luôn trắng rõ
function lit(m) { m.onBeforeCompile = s => { s.uniforms.lamp = lamp; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float lamp; void main() {').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * lamp;') }; m.customProgramCacheKey = () => 'lit'; return m }
const jars = KC.map((k, i) => {
  const o = G[`b${i + 1}`], col = new THREE.Color(k), water = new THREE.MeshStandardMaterial({ color: col, roughness: .25, emissive: col, emissiveIntensity: .25 }), nuoc = G[`b${i + 1}_nuoc`];
  scene.add(o); G[`b${i + 1}_kinh`].traverse(m => { if (m.isMesh) { m.material = glass; m.castShadow = false; m.renderOrder = 3 } }); nuoc.traverse(m => { if (m.isMesh) m.material = water });
  o.traverse(m => { if (m.isMesh && m.material !== water && m.material !== glass) lit(m.material = m.material.clone()) });
  const t = plate(String(i + 1), 128, 128, (x, n) => { x.font = '800 118px "Baloo 2"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = DK[i]; x.fillText(n, 64, 72) });
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(.235, .235), lit(new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .7 }))), box = new THREE.Box3().setFromObject(o); // số nằm trên tấm tròn trước bụng
  o.add(tag); tag.position.set(0, .185, 0); tag.userData.front = 0;
  return { i, o, tag, water, nuoc, col: k, pos: new V3(), s: 1, tw: null, aim: 'home', hopAt: -9, foam: 0, tilt: 0, next: 0, phase: i * 1.3, over: 0 };
});
{ // đặt số sát mặt tấm tròn: lấy điểm nhô ra trước nhất ở độ cao của tấm
  jars.forEach(j => { let z = 0; j.o.updateWorldMatrix(true, true); const inv = j.o.matrixWorld.clone().invert(), v = new V3(); j.o.traverse(m => { if (!m.isMesh || m === j.tag) return; const a = m.geometry.attributes.position; for (let k = 0; k < a.count; k++) { v.fromBufferAttribute(a, k).applyMatrix4(m.matrixWorld).applyMatrix4(inv); if (Math.abs(v.x) < .1 && Math.abs(v.y - .2) < .1) z = Math.max(z, v.z) } }); j.tag.position.z = z + .004 });
}
const homeOf = (i, v) => v.set(-.35 + (i - 2.5) * .70 + shift, 1.105, -1.50);
/* chỗ sáu bình lơ lửng trước ống kính lúc chọn số */
let form = { cols: 6, cw: 1, ch: 1, x0: 0, y0: 0, s: 1 };
const DEEP = 6;
function layoutForm() {
  const w = canvas.clientWidth, h = canvas.clientHeight, H = 2 * DEEP * Math.tan(15 * D), px = H / h, top = $('act').offsetHeight + 18, room = h - top - 14, cols = w / h > 1.35 ? 6 : 3, rows = 6 / cols;
  const cw = Math.min(w / cols, room / rows * 1.0) * px, ch = Math.min(room / rows * px, cw * 1.55), s = Math.min(ch * .74 / .88, cw * .80 / .68);
  form = { cols, rows, cw, ch, s, y0: H / 2 - (top + room / 2) * px, px, w, h };
}
function formOf(i, v) {
  const f = form, c = i % f.cols, r = Math.floor(i / f.cols), arc = f.cols === 6 ? -.05 * (c - 2.5) ** 2 * f.ch * .25 : 0;
  return v.set((c - (f.cols - 1) / 2) * f.cw, f.y0 + ((f.rows - 1) / 2 - r) * f.ch - .42 * f.s + arc + .1 * f.ch, -DEEP).applyMatrix4(camera.matrixWorld);
}
const AIM = {
  home: j => homeOf(j.i, tmp), form: j => formOf(j.i, tmp), mid: () => tmp.set(0, form.y0 - .42 * form.s * 1.7, -DEEP + .3).applyMatrix4(camera.matrixWorld),
  pour: () => tmp.set(PAD.x + 1.02, 1.95, PAD.z), buc: () => tmp.set(BUC.x, .445, BUC.z),
};
const sizeOf = j => j.aim === 'form' ? form.s * (1 + j.over * .16) : j.aim === 'mid' ? form.s * 1.7 : j.aim === 'buc' ? 1.18 : j.aim === 'pour' ? 1.25 : .92;
function go(j, aim, secs = .6, arc = 0, spin = 0) { if (calm) { spin = 0; arc = 0 } j.tw = { t: 0, secs, from: j.pos.clone(), s: j.s, arc, spin }; j.aim = aim }
const put = (j, aim) => { j.aim = aim; j.tw = null; j.tilt = j.foam = 0; j.pos.copy(AIM[aim](j)); j.s = sizeOf(j) };
const mouth = (j, v) => j.o.localToWorld(v.set(0, .84, 0));
const jump = (j, big = 1) => { j.hopAt = now; j.big = big };
function fizz(j, n, up, spread, size = .05) { for (let k = 0; k < n; k++) { mouth(j, low); drops.add({ p: low.clone().add(tmp.set(wild(.08), 0, wild(.08)).multiplyScalar(j.s)), v: new V3(wild(spread), up * (.6 + Math.random() * .7), wild(spread) + spread * .2), g: up > 1 ? 5.2 : -.2, life: up > 1 ? 1.5 : .9 + Math.random() * .5, s: size * (.5 + Math.random()) * j.s, c: Math.random() < .35 ? '#ffffff' : j.col }) } }
function moveJars(dt) {
  jars.forEach(j => {
    const to = AIM[j.aim](j).clone(); let spin = 0;
    if (j.tw) { const w = j.tw; w.t += dt / w.secs; const e = ease(clamp(w.t)); j.pos.lerpVectors(w.from, to, e); j.pos.y += w.arc * 4 * e * (1 - e); j.s = w.s + (sizeOf(j) - w.s) * e; spin = w.spin * Math.PI * 2 * e; if (w.t >= 1) j.tw = null }
    else { j.pos.copy(to); j.s += (sizeOf(j) - j.s) * (1 - Math.exp(-dt * 12)) }
    const q = now - j.hopAt, air = q < .5 ? Math.sin(Math.PI * q / .5) : 0, land = q >= .5 && q < 1.1 ? Math.exp(-(q - .5) * 8) * Math.cos((q - .5) * 26) : 0, float = j.aim === 'form' || j.aim === 'mid';
    const bob = calm ? 0 : float ? Math.sin(now * 2.1 + j.phase) * .035 * form.ch : 0, sq = 1 - (calm ? 0 : land * .14 - air * .06), big = j.big ?? 1;
    j.o.position.copy(j.pos); j.o.position.y += bob + (calm ? 0 : air * .24 * big);
    const sway = calm ? 0 : float ? Math.sin(now * 1.7 + j.phase) * .07 : air * Math.sin(q * 40) * .10;
    if (float) j.o.quaternion.copy(camera.quaternion).multiply(dq.setFromEuler(eu.set(.08, spin + sway * 1.5, sway))); else j.o.rotation.set(0, spin, sway + j.tilt);
    j.o.scale.set(j.s / Math.sqrt(sq), j.s * sq, j.s / Math.sqrt(sq));
    j.nuoc.rotation.set(calm ? 0 : Math.sin(now * 3 + j.phase) * .02, 0, calm ? 0 : Math.cos(now * 2.6 + j.phase) * .025);
    const hot = j.over || j.aim === 'mid' || q < 1.2; j.water.emissiveIntensity += ((hot ? .75 : .22 + dim * .35) - j.water.emissiveIntensity) * (1 - Math.exp(-dt * 8));
    if (!calm && now > j.next && !j.tilt) { j.next = now + (hot ? .05 : .5 + Math.random() * .8); fizz(j, 1, .35, .10, .035) }
    if (j.foam > 0) { j.foam -= dt; fizz(j, calm ? 1 : 4, 3.1, 1.7, j.aim === 'mid' ? .042 : .075) }
  });
}

/* ---------- xí ngầu: vỏ dấu hỏi tan dần, hiện ra mặt chấm ---------- */
const melt = { value: 0 }, dq = new Q4(), eu = new THREE.Euler(), tint = { value: new THREE.Color(0) };
for (const [id, side] of [['xi', '>'], ['xi_la', '<']]) G[id].traverse(o => {
  if (!o.isMesh) return; const m = o.material = o.material.clone();
  m.onBeforeCompile = s => {
    s.uniforms.u = melt; s.uniforms.tint = tint; s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vL; void main() { vL = position;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec3 vL; uniform float u; uniform vec3 tint;
      float swirl() { vec3 p = vL * 5.; p += .55 * sin(p.yzx * 1.7 + 1.3); return .5 + .27 * (sin(p.x + 1.1) + .5 * sin(p.y * 1.9 + p.z)) + .10 * sin(p.z * 3.1 + p.x); }
      void main() { float k_ = swirl() * .86 + .05 - u; if (k_ ${side} 0.) discard;`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n totalEmissiveRadiance += ${id === 'xi_la' ? 'tint + ' : ''}vec3(1., .78, .25) * 2.2 * smoothstep(.07, .0, abs(k_)) * step(.002, u) * step(u, .998);`);
  }; m.customProgramCacheKey = () => id;
});
G.xi_la.traverse(o => { if (o.isMesh) o.castShadow = false });
const FACE = { 1: [0, 1, 0], 6: [0, -1, 0], 2: [0, 0, 1], 5: [0, 0, -1], 3: [1, 0, 0], 4: [-1, 0, 0] }, UP = new V3(0, 1, 0), RX = new V3(1, 0, 0);
const flat = new Q4().setFromAxisAngle(RX, Math.PI / 2), faceUp = n => n === 1 ? new Q4() : n === 6 ? new Q4().setFromAxisAngle(RX, Math.PI) : new Q4().setFromUnitVectors(new V3(...FACE[n]), UP);
const SIZE = .80, TOP = .80 * PS, PRESS = .24, HOPS = [[2.1, 1.08], [.50, .54], [.15, .30]], FLY = HOPS.reduce((a, h) => a + h[1], 0);
const die = { n: 6, rest: new Q4(), axis: new V3(0, 1, 0), turns: 0, toss: null, lift: 0, want: 0, shake: 0, hit: 0, pos: new V3() };
let off = 0, offV = 0, meltTo = 0, call = 0, dim = 0, dimTo = 0;
const settle = () => die.rest.setFromAxisAngle(UP, .35 + wild(.5)).multiply(faceUp(die.n)); settle();
function launch(n, then) { busy = 1; die.want = 0; die.n = n; settle(); die.axis.set(wild(2), wild(.8), wild(2)).normalize(); die.turns = 15 + Math.random() * 5; die.toss = { t: 0, then, hop: 0 } }
const look = new Q4(), shown = new V3(), glow = new THREE.PointLight(0xffc233, 0, 4.2, 1.3); scene.add(glow);
function sparkle(p, n, c, v = 2.4) { for (let k = 0; k < n; k++) { const a = Math.random() * 6.3, b = wild(2); stars.add({ p, v: new V3(Math.cos(a) * v * (.4 + Math.random()), b * v * .6 + .8, Math.sin(a) * v * (.4 + Math.random())), g: 2.2, drag: 1.2, life: .7 + Math.random() * .5, s: .035 + Math.random() * .045, c: k % 3 ? c : '#fff6c8' }) } }
function moveDie(dt) {
  let y = 0, k = 1, press = 0; const T = die.toss;
  if (T) {
    T.t += dt; let t = T.t - PRESS; press = clamp(T.t / PRESS); k = clamp(t / FLY);
    if (t < 0) { off = -.30 * PS * out3(press); offV = 0 }
    else {
      if (!T.go) { T.go = 1; offV = 7; ringOut(low.set(PAD.x, TOP + .05, PAD.z), 1.5, 0xffe14a); sparkle(low.clone(), calm ? 0 : 16, '#ffd23a') }
      let h = 0; for (; h < HOPS.length; h++) { const [H, s] = HOPS[h]; if (t < s) { y = 4 * H * (t / s) * (1 - t / s); break } t -= s }
      if (h > T.hop) { T.hop = h; offV = -[0, 3.4, 1.7, .8][h]; if (h < 3 && !calm) sparkle(low.set(PAD.x, TOP + .1, PAD.z).clone(), 10 / h, '#ffd23a', 1.6) }
      if (!calm && k < .5 && now > call) { call = now + .03; stars.add({ p: die.pos, v: new V3(wild(.5), -.4, wild(.5)), g: .6, life: .75, s: .06 + Math.random() * .05, c: ['#ffd23a', '#c79bff', '#ffffff'][Math.floor(Math.random() * 3)] }) }
    }
    if (T.t > PRESS + FLY + .15) { die.toss = null; busy = 0; T.then?.() }
  }
  if (!T || T.t > PRESS) { offV += (-190 * off - 13 * offV) * dt; off = Math.max(-.32, Math.min(.2, off + offV * dt)) }
  if (phase === 'ready' && !calm) y = Math.max(0, Math.sin((now - die.hit) * 8)) * (now - die.hit < .39 ? .14 : 0); if (now > die.hit + 2) die.hit = now;
  G.dia.position.y = .70 + off / PS; G.lo_xo.scale.y = Math.max(.25, (.48 + off / PS) / .48);
  die.lift += (die.want - die.lift) * (1 - Math.exp(-dt * 9)); melt.value = meltTo > melt.value ? Math.min(meltTo, melt.value + dt * 1.6) : Math.max(meltTo, melt.value - dt * 1.6);
  tint.value.multiplyScalar(Math.exp(-dt * 2.2));
  const p = die.pos.set(PAD.x, TOP + SIZE / 2 + y + (y > 0 ? 0 : off), PAD.z), q = look.setFromRotationMatrix(camera.matrixWorld).multiply(flat).multiply(faceUp(die.n)); let s = SIZE;
  dq.setFromAxisAngle(die.axis, (1 - k) ** 2 * die.turns).multiply(die.rest);
  if (die.lift > .002) { shown.set(PAD.x + .25, 1.72, PAD.z + .9); p.lerp(shown, die.lift); s += die.lift * .28; dq.slerp(q, die.lift) }
  if (die.shake > 0) { die.shake -= dt; p.x += wild(.05); p.y += wild(.05); s *= 1 + Math.sin(now * 40) * .03 }
  for (const o of [G.xi, G.xi_la]) { o.position.copy(p); o.quaternion.copy(dq); o.scale.setScalar(s) }
  G.xi.visible = melt.value > 0; G.xi_la.visible = melt.value < 1;
  glow.position.set(p.x, p.y + .2, p.z + .9); glow.intensity *= Math.exp(-dt * 2.5);
}
function flashGlow(c, v = 9) { glow.color.set(c); glow.intensity = calm ? 0 : v }
/* xí ngầu đã nằm yên: giơ lên, run run, vỏ dấu hỏi tan ra */
function reveal(then) {
  die.want = 1; at(.42, () => { if (!calm) die.shake = .3; flashGlow('#c79bff', 5) });
  at(.70, () => { meltTo = 1; sparkle(die.pos.clone(), calm ? 0 : 26, '#ffd23a'); ringOut(die.pos, 1.6, 0xffffff) }); at(1.38, then);
}
const hide = () => { die.want = 0; at(.25, () => { meltTo = 0 }) };

/* ---------- dựng cảnh theo từng chế độ ---------- */
G.be.scale.setScalar(PS);
function frame() {
  const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  const wide = w >= h, play = document.body.dataset.view === 'play', t = Math.tan(15 * D), pick = phase === 'pick' || phase === 'cheer';
  shift = !play && wide ? 1.25 : 0; for (const n of ['room', 'sao', 'ht1', 'ht2', 'ht3', 'ht4', 'ht5']) { const o = G[n]; o.userData.x ??= o.position.x; o.position.x = o.userData.x + shift }
  let [W, H, x, y, up] = play ? (pick ? [wide ? 6.4 : 2.9, 4.2, -.3, 1.75, .12] : w / h > 1.75 ? [6.4, 3.75, .3, 1.32, .24] : wide ? [6.1, 4.2, .25, 1.4, .24] : [4.5, 4.3, -.02, 1.45, .24]) : wide ? [9.6, 5.2, 0, 1.6, .20] : [5.6, 7, .1, 1.3, .24];
  let d = Math.max(H / 2 / t, W / 2 / t / camera.aspect);
  if (!play && wide) x = -d * t * camera.aspect * .25;
  if (!play && !wide) [d, y] = tallPoster(t, W, w, h);
  camera.position.set(x + .1, y + d * up, d + .6); camera.lookAt(x, y, .3); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  if (!play && wide) { PAD.set(.55, 0, .75); BUC.set(2.0, 0, 1.35); hero.position.set(3.5, 0, .1); hero.scale.setScalar(1) } else { PAD.set(-.85, 0, .75); BUC.set(.78, 0, 1.35); hero.position.set(play && !wide ? 1.75 : 2.45, 0, play && !wide ? -.45 : .2); hero.scale.setScalar(.95) }
  hero.rotation.y = -.35; hero.visible = !pick; G.be.position.copy(PAD); G.buc.position.copy(BUC);
  if (play && pick) { layoutForm(); placeButtons() }
}
function placeButtons() { // sáu nút trong suốt nằm đúng trên sáu bình, để bấm, rê chuột và dùng bàn phím
  [...$('pick').children].forEach((b, i) => { const p = formOf(i, new V3()).add(new V3(0, .42 * form.s, 0)).project(camera), W = form.cw / form.px * .94, H = form.ch / form.px * .96; b.style.cssText = `width:${W}px;height:${H}px;left:${(p.x + 1) / 2 * form.w - W / 2}px;top:${(1 - p.y) / 2 * form.h - H / 2}px` });
}
function tick(dt) {
  dim += (dimTo - dim) * (1 - Math.exp(-dt * 5)); lamp.value = .05 + dim * .55; sun.intensity = 2.1 * (1 - .72 * dim); scene.environmentIntensity = .6 * (1 - .55 * dim); G.saoMat.color.setScalar(1 + dim * .6 + Math.sin(now * 3) * .12);
  if (!calm) for (let i = 1; i <= 5; i++) { G['ht' + i].rotation.z = Math.sin(now * .8 + i * 1.4) * .045; G['ht' + i].rotation.x = Math.cos(now * .7 + i) * .03 }
  moveDie(dt); moveJars(dt);
  if (sumOn) { const tight = canvas.clientHeight < 230; low.copy(shown); if (tight) low.x += 1.1; else low.y -= .70; spotOf(low, $('sum'), tight ? -20 : 0) }
}

/* ================= luật ================= */
const TURNS = 10; let guess = -1, turn = 0, n = 0, tally = Array(6).fill(0), count = Array(6).fill(0), miss = 0;
function draw(pop) {
  const pick = phase === 'pick', mode = { mark: 'mark', fill: 'fill', end: 'done' }[phase] ?? 'wait';
  document.body.classList.toggle('picking', pick || phase === 'cheer'); document.body.classList.toggle('chosen', phase === 'cheer');
  $('leftText').textContent = phase === 'fill' || phase === 'end' ? 'Xong 10 lần tung' : `Còn ${TURNS - turn} lần tung`;
  $('mine').innerHTML = guess < 0 ? '' : `Số bí ẩn của em <b style="${INFO[guess].css};color:var(--t)">${guess + 1}</b>`;
  drawMedals(pop); drawBoard(INFO, mode, tally, count, guess);
  $('pick').innerHTML = pick ? INFO.map((r, i) => `<button data-pick="${i}" aria-label="Số ${i + 1}"></button>`).join('') : '';
  $('act').innerHTML = pick ? '<strong>Em chọn số bí ẩn nào?</strong><span>Tung ra số đó là được 1 huy chương</span>' : phase === 'pour' ? 'Bình phép đang rót vào xí ngầu…' : phase === 'ready' ? 'Em chạm vào xí ngầu để phóng nhé!' : phase === 'roll' ? 'Xí ngầu đang giấu số…'
    : phase === 'mark' ? 'Xí ngầu ra mấy chấm? Em chạm vào số đó trong bảng.' : phase === 'fill' ? '<button class="main" id="check">Kiểm tra</button>' : phase === 'end' ? `Số ${guess + 1} của em ra ${tally[guess]} lần trong 10 lần tung` : '';
}
function reset() {
  guess = -1; turn = 0; won = 0; tally = Array(6).fill(0); count = Array(6).fill(0); phase = 'pick'; dimTo = 1; draw(); frame();
  jars.forEach(j => { put(j, 'home'); j.over = 0; at(.15 + j.i * .07, () => go(j, 'form', .75, .5, 1)) });
}
function choose(i) {
  if (phase !== 'pick') return; guess = i; phase = 'cheer'; const j = jars[i]; draw();
  jars.forEach(k => { k.over = 0; if (k !== j) at(Math.random() * .2, () => go(k, 'home', .7, .6)) }); go(j, 'mid', .55, .2, 1);
  at(.55, () => { jump(j, 1.4); j.foam = .5; mouth(j, low); sparkle(low.clone(), calm ? 0 : 30, j.col, 3); ringOut(j.o.position, 2.2, j.col); shout(`Số ${i + 1}!`) });
  at(1.55, () => { const e = $('wipe'); e.style.cssText = INFO[i].css; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on') });
  at(calm ? 1.7 : 2.08, () => { // màn đầy màu nước: đổi sang phòng, bình rót vào xí ngầu
    $('shout').classList.remove('on'); phase = 'pour'; dimTo = .35; draw(); frame(); jars.forEach(k => put(k, k === j ? 'pour' : 'home')); drops.clear(); stars.clear();
    at(.45, () => { j.pour = 1 }); at(1.75, () => { j.pour = 0; go(j, 'buc', .65, .35) });
    at(2.4, () => { jump(j, .5); ringOut(BUC.clone().setY(.46), .9, j.col); phase = 'ready'; dimTo = 0; die.hit = now; draw(); act('Wave', 1.6) });
  });
}
function pourTick(dt) { // nghiêng bình, nước chảy thành dòng xuống xí ngầu
  const j = jars[guess]; if (!j || j.aim === 'home') return; const T = j.pour ? 1.95 : 0; j.tilt += (T - j.tilt) * (1 - Math.exp(-dt * 7)); if (j.tilt < .01) j.tilt = 0;
  if (j.pour && j.tilt > 1.35) { for (let k = 0; k < (calm ? 1 : 3); k++) { mouth(j, low); drops.add({ p: low.clone().add(tmp.set(wild(.05), wild(.05), wild(.05))), v: new V3(-.35 + wild(.12), -.9, wild(.12)), g: 6, life: .42, s: .05 + Math.random() * .04, c: j.col }) } tint.value.lerp(tmpC.set(j.col), .10); flashGlow(j.col, 7); if (Math.random() < .35) sparkle(die.pos.clone(), 1, j.col, 1.6) }
}
const tmpC = new THREE.Color();
function throwDie() {
  if (phase !== 'ready') return; phase = 'roll'; hush(); draw(); dimTo = .3;
  n = force && won < 3 && turn % 3 === 1 ? guess + 1 : 1 + Math.floor(Math.random() * 6);
  launch(n, () => reveal(() => { turn++; miss = 0; dimTo = 0; const hit = n - 1 === guess, j = jars[n - 1]; jump(j, 1.2); if (hit) win(); else { j.foam = .12 } at(hit ? 2.1 : .45, () => { phase = 'mark'; sum('<b>?</b> chấm'); draw() }) }));
}
function win() {
  const j = jars[guess], more = won < 3; j.foam = 1.1; flashGlow(j.col, 12); act('Cheer', 2.6); boom(); mouth(j, medalFrom); medalTo.set((PAD.x + BUC.x) / 2 + .25, 2.25, 2.2);
  if (more) { won++; medalN = 1; medalAt = now + .15; drawMedals(true) } shout(more ? 'Trúng số bí ẩn!' : 'Lại trúng nữa!');
}
function mark(i, el) {
  if (i !== n - 1) { miss++; el.dataset.miss = miss % 2; nope(miss < 2 ? 'Em đếm lại số chấm trên mặt xí ngầu nhé!' : `Mặt này có ${n} chấm. Em tìm số ${n} trong bảng nhé!`); return }
  tally[i]++; phase = 'next'; sum(`<b>${n}</b> chấm!`, 'ok'); draw(); act('Wave', 1);
  at(.8, () => { sum(''); hide(); at(.45, () => { if (turn < TURNS) { phase = 'ready'; die.hit = now; draw() } else { phase = 'fill'; draw(); say(won ? `Em được ${won} huy chương! Giờ đếm vạch rồi điền số lần nhé.` : 'Lần này số bí ẩn trốn kỹ quá! Em đếm vạch rồi điền số lần nhé.') } }) });
}
wireBoard({ mark, count: () => count, tally: () => tally, bad: i => say(`Em đếm lại vạch của số ${i + 1} nhé!`), good() { phase = 'end'; draw(); boom(); act('Cheer', 3); say(`${tally.join(' + ')} = 10. Bảng đúng hết rồi!`) } });
$('play').addEventListener('click', e => { const p = e.target.closest('[data-pick]'); if (p) choose(+p.dataset.pick) });
for (const [ev, v] of [['pointerover', 1], ['focusin', 1], ['pointerout', 0], ['focusout', 0]]) $('play').addEventListener(ev, e => { const p = e.target.closest?.('[data-pick]'); if (p) jars[+p.dataset.pick].over = v });
const near = e => { const [x, y] = screenOf(die.pos); return Math.hypot(e.clientX - x, e.clientY - y) < Math.max(60, canvas.clientHeight * .24) };
canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') canvas.style.cursor = phase === 'ready' && near(e) ? 'pointer' : '' });
canvas.addEventListener('click', e => { if (phase === 'ready' && near(e)) throwDie(); else if (phase !== 'pick') jars.forEach(j => { const [x, y] = screenOf(j.o.position.clone().add(new V3(0, .4, 0))); if (Math.hypot(e.clientX - x, e.clientY - y) < canvas.clientHeight * .07) { jump(j); j.foam = .1 } }) });

/* ---------- poster: phóng, hiện đúng số trên bình, bình trào bọt, bật huy chương ---------- */
function posterLoop() {
  guess = 3; won = 0; dimTo = .25; act('Wave', 2.4); jars.forEach(j => put(j, j.i === guess ? 'buc' : 'home')); meltTo = 0; die.want = 0;
  at(.9, () => launch(4, () => reveal(() => { dimTo = 0; jump(jars[3], 1.4); won = 0; win(); $('shout').classList.remove('on'); medalTo.set(BUC.x + .1, 1.95, 1.9); at(3.4, () => { hide(); at(1.2, posterLoop) }) })));
}
Object.assign(calls, { frame, tick: dt => { tick(dt); pourTick(dt) }, poster: posterLoop, reset, clear() { die.toss = null; die.want = meltTo = melt.value = dimTo = 0; die.lift = 0; jars.forEach(j => { j.pour = 0; j.foam = 0 }) } });
document.body.classList.add('six'); start();
window.dbg = { set speed(v) { speed = v }, choose, throwDie, die: () => screenOf(die.pos), get now() { return now }, get s() { return { phase, turn, n, tally: [...tally], won, guess } } };
