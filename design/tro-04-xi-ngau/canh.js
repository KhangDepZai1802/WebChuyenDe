
/* ================= trò 4: sáu ống đong, bệ phóng, xí ngầu bí ẩn ================= */
const KC = ['#f0384a', '#ff8a2b', '#ffc21f', '#2fb563', '#2f86ee', '#9355e6'], DK = ['#b51d33', '#c65a08', '#c98a00', '#1c8246', '#1c55a8', '#6a2fc0'];
const INFO = KC.map((k, i) => ({ name: String(i + 1), label: `Mặt ${i + 1} chấm`, icon: pips(i + 1), css: `--k:${k};--d:${DK[i]};--t:${i === 2 ? '#4a2f00' : '#fff'}` }));
await document.fonts.load('800 80px "Baloo 2"', '123456').catch(() => {});
const PAD = new V3(-.85, 0, .95), PS = .74, NAC = .128, CAO = 1.93; // NAC: một nấc nước, CAO: miệng ống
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
  const o = G[`b${i + 1}`], col = new THREE.Color(k), water = new THREE.MeshStandardMaterial({ color: col, roughness: .25, emissive: col, emissiveIntensity: .25 }), nuoc = new THREE.Group(), cot = new THREE.Mesh(new THREE.CylinderGeometry(.168, .168, 1, 30, 1, true).translate(0, .5, 0), water), mat = new THREE.Mesh(new THREE.CircleGeometry(.168, 30).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: col.clone().lerp(new THREE.Color(0xffffff), .45), roughness: .2, emissive: col, emissiveIntensity: .35 }));
  nuoc.add(cot, mat); nuoc.position.y = .456; o.add(nuoc); scene.add(o); G[`b${i + 1}_kinh`].traverse(m => { if (m.isMesh) { m.material = glass; m.castShadow = false; m.renderOrder = 3 } }); G[`b${i + 1}_vach`].traverse(m => { if (m.isMesh) m.castShadow = false });
  o.traverse(m => { if (m.isMesh && m.material !== water && m !== mat && m.material !== glass) lit(m.material = m.material.clone()) });
  const t = plate(String(i + 1), 128, 128, (x, n) => { x.font = '800 118px "Baloo 2"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = DK[i]; x.fillText(n, 64, 72) });
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(.205, .205), lit(new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .7 }))), box = new THREE.Box3().setFromObject(o); // số nằm trên tấm tròn trước bụng
  o.add(tag); tag.position.set(0, .128, 0); tag.userData.front = 0;
  return { i, o, tag, water, nuoc, cot, mat, muc: 0, cao: 0, vCao: 0, col: k, pos: new V3(), s: 1, tw: null, aim: 'home', hopAt: -9, foam: 0, next: 0, phase: i * 1.3, over: 0 };
});
{ // đặt số sát mặt tấm tròn: lấy điểm nhô ra trước nhất ở độ cao của tấm
  jars.forEach(j => { let z = 0; j.o.updateWorldMatrix(true, true); const inv = j.o.matrixWorld.clone().invert(), v = new V3(); j.o.traverse(m => { if (!m.isMesh || m === j.tag) return; const a = m.geometry.attributes.position; for (let k = 0; k < a.count; k++) { v.fromBufferAttribute(a, k).applyMatrix4(m.matrixWorld).applyMatrix4(inv); if (Math.abs(v.x) < .1 && Math.abs(v.y - .128) < .08) z = Math.max(z, v.z) } }); j.tag.position.z = z + .004 });
}
const homeOf = (i, v) => v.set(-.35 + (i - 2.5) * .70 + shift, 1.105, -1.50);
/* chỗ sáu bình lơ lửng trước ống kính lúc chọn số */
let form = { cols: 6, cw: 1, ch: 1, x0: 0, y0: 0, s: 1 };
const DEEP = 6;
function layoutForm() {
  const w = canvas.clientWidth, h = canvas.clientHeight, H = 2 * DEEP * Math.tan(15 * D), px = H / h, top = $('act').offsetHeight + 18, room = h - top - 14, cols = w / h > 1.35 ? 6 : 3, rows = 6 / cols;
  const cw = Math.min(w / cols, room / rows * 1.0) * px, ch = Math.min(room / rows * px, cw * 3.2), s = Math.min(ch * .86 / 1.93, cw * .84 / .60);
  form = { cols, rows, cw, ch, s, y0: H / 2 - (top + room / 2) * px, px, w, h };
}
function formOf(i, v) {
  const f = form, c = i % f.cols, r = Math.floor(i / f.cols), arc = f.cols === 6 ? -.05 * (c - 2.5) ** 2 * f.ch * .25 : 0;
  return v.set((c - (f.cols - 1) / 2) * f.cw, f.y0 + ((f.rows - 1) / 2 - r) * f.ch - .955 * f.s + arc + .02 * f.ch, -DEEP).applyMatrix4(camera.matrixWorld);
}
const AIM = {
  home: j => homeOf(j.i, tmp), form: j => formOf(j.i, tmp), mid: () => tmp.set(0, form.y0 - .955 * form.s * 1.22, -DEEP + .3).applyMatrix4(camera.matrixWorld),
};
const sizeOf = j => j.aim === 'form' ? form.s * (1 + j.over * .16) : j.aim === 'mid' ? form.s * 1.22 : .92;
function go(j, aim, secs = .6, arc = 0, spin = 0) { if (calm) { spin = 0; arc = 0 } j.tw = { t: 0, secs, from: j.pos.clone(), s: j.s, arc, spin }; j.aim = aim }
const put = (j, aim) => { j.aim = aim; j.tw = null; j.foam = 0; j.pos.copy(AIM[aim](j)); j.s = sizeOf(j) };
const mouth = (j, v) => j.o.localToWorld(v.set(0, CAO, 0));
const jump = (j, big = 1) => { j.hopAt = now; j.big = big };
const mat3 = (j, v) => j.o.localToWorld(v.set(0, .47 + j.cao, 0)); // mặt nước
function fizz(j, n, up, spread, size = .05) { for (let k = 0; k < n; k++) { up > 1 ? mouth(j, low) : mat3(j, low); drops.add({ p: low.clone().add(tmp.set(wild(.08), 0, wild(.08)).multiplyScalar(j.s)), v: new V3(wild(spread), up * (.6 + Math.random() * .7), wild(spread) + spread * .2), g: up > 1 ? 5.2 : -.2, life: up > 1 ? 1.5 : .9 + Math.random() * .5, s: size * (.5 + Math.random()) * j.s, c: Math.random() < .35 ? '#ffffff' : j.col }) } }
function moveJars(dt) {
  jars.forEach(j => {
    const to = AIM[j.aim](j).clone(); let spin = 0;
    if (j.tw) { const w = j.tw; w.t += dt / w.secs; const e = ease(clamp(w.t)); j.pos.lerpVectors(w.from, to, e); j.pos.y += w.arc * 4 * e * (1 - e); j.s = w.s + (sizeOf(j) - w.s) * e; spin = w.spin * Math.PI * 2 * e; if (w.t >= 1) j.tw = null }
    else { j.pos.copy(to); j.s += (sizeOf(j) - j.s) * (1 - Math.exp(-dt * 12)) }
    const q = now - j.hopAt, air = q < .5 ? Math.sin(Math.PI * q / .5) : 0, land = q >= .5 && q < 1.1 ? Math.exp(-(q - .5) * 8) * Math.cos((q - .5) * 26) : 0, float = j.aim === 'form' || j.aim === 'mid';
    const bob = calm ? 0 : float ? Math.sin(now * 2.1 + j.phase) * .035 * form.ch : 0, sq = 1 - (calm ? 0 : land * .14 - air * .06), big = j.big ?? 1;
    j.o.position.copy(j.pos); j.o.position.y += bob + (calm ? 0 : air * .24 * big);
    const sway = calm ? 0 : float ? Math.sin(now * 1.7 + j.phase) * .07 : air * Math.sin(q * 40) * .10;
    if (float) j.o.quaternion.copy(camera.quaternion).multiply(dq.setFromEuler(eu.set(.08, spin + sway * 1.5, sway))); else j.o.rotation.set(0, spin, sway);
    j.o.scale.set(j.s / Math.sqrt(sq), j.s * sq, j.s / Math.sqrt(sq));
    const den = j.muc ? .045 + NAC * j.muc : 0; if (calm) { j.cao = den } else { j.vCao += ((den - j.cao) * 120 - j.vCao * 9) * Math.min(dt, .033); j.cao = Math.max(0, j.cao + j.vCao * Math.min(dt, .033)) } // nước dâng rồi sóng sánh
    j.nuoc.visible = j.cao > .012; j.cot.scale.y = Math.max(.01, j.cao); j.mat.position.y = j.cao; j.mat.rotation.set(calm ? 0 : j.vCao * .12, 0, calm ? 0 : Math.cos(now * 2.6 + j.phase) * .03);
    const hot = j.over || j.aim === 'mid' || q < 1.2; j.water.emissiveIntensity += ((hot ? .75 : .22 + dim * .35) - j.water.emissiveIntensity) * (1 - Math.exp(-dt * 8));
    if (!calm && now > j.next && j.muc && j.cao > .03) { j.next = now + (hot ? .05 : .5 + Math.random() * .8); fizz(j, 1, .35, .10, .035) }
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
const SIZE = .66, TOP = .80 * PS, PRESS = .24, HOPS = [[1.9, 1.04], [.50, .54], [.15, .30]], FLY = HOPS.reduce((a, h) => a + h[1], 0);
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
  if (die.lift > .002) { shown.set(PAD.x + .30, 1.42, PAD.z + .95); p.lerp(shown, die.lift); s += die.lift * .30; dq.slerp(q, die.lift) }
  if (die.shake > 0) { die.shake -= dt; p.x += wild(.05); p.y += wild(.05); s *= 1 + Math.sin(now * 40) * .03 }
  for (const o of [G.xi, G.xi_la]) { o.position.copy(p); o.quaternion.copy(dq); o.scale.setScalar(s) }
  G.xi.visible = G.be.visible && melt.value > 0; G.xi_la.visible = G.be.visible && melt.value < 1;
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
  let [W, H, x, y, up] = play ? (pick ? [wide ? 6.4 : 2.9, 4.2, -.3, 1.75, .12] : w / h > 1.75 ? [4.6, 3.6, -.3, 1.52, .30] : wide ? [4.5, 3.8, -.3, 1.60, .30] : [4.3, 3.75, -.32, 1.58, .30]) : wide ? [9.6, 5.2, 0, 1.6, .20] : [5.6, 7, .1, 1.3, .24];
  let d = Math.max(H / 2 / t, W / 2 / t / camera.aspect);
  if (!play && wide) x = -d * t * camera.aspect * .25;
  if (!play && !wide) [d, y] = tallPoster(t, W, w, h);
  camera.position.set(x + .1, y + d * up, d + .6); camera.lookAt(x, y, .3); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  if (!play && wide) { PAD.set(.75, 0, 1.0); hero.position.set(3.5, 0, .1); hero.scale.setScalar(1) } else { PAD.set(play ? -1.05 : -.85, 0, 1.0); hero.position.set(play ? .95 : 2.45, 0, play ? 1.0 : .2); hero.scale.setScalar(play ? .72 : .95) }
  hero.rotation.y = -.35; hero.visible = G.be.visible = !pick; G.be.position.copy(PAD);
  if (play && pick) { layoutForm(); placeButtons() }
}
function placeButtons() { // sáu nút trong suốt nằm đúng trên sáu bình, để bấm, rê chuột và dùng bàn phím
  [...$('pick').children].forEach((b, i) => { const p = formOf(i, new V3()).add(new V3(0, .955 * form.s, 0)).project(camera), W = form.cw / form.px * .94, H = form.ch / form.px * .96; b.style.cssText = `width:${W}px;height:${H}px;left:${(p.x + 1) / 2 * form.w - W / 2}px;top:${(1 - p.y) / 2 * form.h - H / 2}px` });
}
function tick(dt) {
  dim += (dimTo - dim) * (1 - Math.exp(-dt * 5)); lamp.value = .05 + dim * .55; sun.intensity = 2.1 * (1 - .72 * dim); scene.environmentIntensity = .6 * (1 - .55 * dim); G.saoMat.color.setScalar(1 + dim * .6 + Math.sin(now * 3) * .12);
  if (!calm) for (let i = 1; i <= 5; i++) { G['ht' + i].rotation.z = Math.sin(now * .8 + i * 1.4) * .045; G['ht' + i].rotation.x = Math.cos(now * .7 + i) * .03 }
  moveDie(dt); moveJars(dt); giotTick(dt); saoTick();
  if (sumOn) { const tight = canvas.clientHeight < 230; low.copy(shown); if (tight) low.x += 1.1; else low.y -= .74; spotOf(low, $('sum'), tight ? -20 : 0) }
}

/* ---------- giọt màu bay từ xí ngầu vào ống, nước dâng đúng một nấc ---------- */
const giot = new THREE.Group(), giotBi = new THREE.Mesh(new THREE.SphereGeometry(.105, 24, 18), new THREE.MeshStandardMaterial({ roughness: .15 })), bay = { t: 9, from: new V3(), j: null, then: null }; giot.add(giotBi); scene.add(giot);
function nho(j, then) { bay.t = 0; bay.j = j; bay.then = then; bay.from.copy(die.pos); giotBi.material.color.set(j.col); giotBi.material.emissive.set(j.col); giotBi.material.emissiveIntensity = .45; sparkle(die.pos.clone(), calm ? 0 : 8, j.col, 1.4) }
const mieng = new V3();
function giotTick(dt) {
  giot.visible = !!bay.j; if (!bay.j) return; const j = bay.j; bay.t += dt; mouth(j, mieng); const a = clamp(bay.t / .62), b = clamp((bay.t - .62) / .30);
  if (b <= 0) { const e = ease(a); giot.position.lerpVectors(bay.from, mieng, e); giot.position.y += Math.sin(Math.PI * a) * .55 + .16 * a; giot.scale.setScalar(.5 + .5 * out3(Math.min(1, a * 2.5))); if (!calm && Math.random() < .6) stars.add({ p: giot.position, v: new V3(wild(.3), wild(.3), wild(.3)), g: .3, life: .5, s: .04, c: j.col }) }
  else { mat3(j, low); giot.position.copy(mieng); giot.position.y += .16; giot.position.y += (low.y - giot.position.y) * b * b; giot.scale.set(.82, 1.12, .82) }
  if (b >= 1) { bay.j = null; j.muc++; if (!calm) j.vCao = -.35; phat('giot'); jump(j, .45); ringOut(low, .5, j.col); if (!calm) fizz(j, 7, .9, .5, .045); bay.then?.() }
}
/* sao vàng đứng trên miệng ống mang số bí ẩn */
let saoAt = 0;
function saoTick() { const j = jars[guess], on = j && phase !== 'pick' && phase !== 'cheer' && now >= saoAt; G.dau.visible = !!on; if (!on) return; const k = clamp((now - saoAt) / .5), b = calm ? 1 : k < 1 ? 1 - (1 - k) ** 2 : 1; mouth(j, low); G.dau.position.set(low.x, low.y + .24 + (1 - b) * 1.3 + (calm ? 0 : Math.sin(now * 2.4) * .03), low.z + .02); G.dau.rotation.y = calm ? 0 : Math.sin(now * 1.6) * .5 + (1 - b) * 7; G.dau.scale.setScalar(1 + (now - j.hopAt < .6 ? .25 : 0)) }

/* ================= luật ================= */
const TURNS = 10; let guess = -1, turn = 0, n = 0, tally = Array(6).fill(0), count = Array(6).fill(0), miss = 0;
function draw(pop) {
  const pick = phase === 'pick', mode = { mark: 'mark', fill: 'fill', end: 'done' }[phase] ?? 'wait';
  document.body.classList.toggle('picking', pick || phase === 'cheer'); document.body.classList.toggle('chosen', phase === 'cheer');
  $('leftText').textContent = phase === 'fill' || phase === 'end' ? 'Xong 10 lần tung' : `Còn ${TURNS - turn} lần tung`;
  $('mine').innerHTML = guess < 0 ? '' : `Số bí ẩn của em <b style="${INFO[guess].css};color:var(--t)">${guess + 1}</b>`;
  drawMedals(pop); drawBoard(INFO, mode, tally, count, guess);
  tally.forEach((v, i) => { if (v) { const g = Math.floor((v - 1) / 5) * 58, k = (v - 1) % 5; $('rows').children[i].querySelector('.marks').insertAdjacentHTML('afterbegin', `<rect x="1" y="1.500" width="${k < 4 ? g + 16 + k * 11 : g + 54}" height="37" rx="9" fill="var(--k)" opacity=".26"/>`) } }); // nước trong hàng dâng tới đâu, vạch tới đó
  $('pick').innerHTML = pick ? INFO.map((r, i) => `<button data-pick="${i}" aria-label="Số ${i + 1}"></button>`).join('') : '';
  $('act').innerHTML = pick ? '<strong>Em chọn số bí ẩn nào?</strong><span>Tung ra số đó là được 1 huy chương</span>' : phase === 'intro' ? 'Ống có sao vàng là số của em!' : phase === 'ready' ? 'Em chạm vào xí ngầu để phóng nhé!' : phase === 'roll' ? 'Xí ngầu đang giấu số…'
    : phase === 'mark' ? 'Ra mấy chấm? Em chạm số đó để nhỏ 1 giọt vào ống.' : phase === 'fill' ? '<button class="main" id="check">Kiểm tra</button>' : phase === 'end' ? `Số ${guess + 1} của em ra ${tally[guess]} lần trong 10 lần tung` : '';
}
function reset() {
  guess = -1; turn = 0; won = 0; tally = Array(6).fill(0); count = Array(6).fill(0); phase = 'pick'; dimTo = 1; draw(); frame();
  bay.j = null; jars.forEach(j => { put(j, 'home'); j.over = 0; j.muc = j.cao = j.vCao = 0; at(.15 + j.i * .07, () => go(j, 'form', .75, .5, 1)) });
}
function choose(i) {
  if (phase !== 'pick') return; guess = i; phase = 'cheer'; const j = jars[i]; draw();
  jars.forEach(k => { k.over = 0; if (k !== j) at(Math.random() * .2, () => go(k, 'home', .7, .6)) }); go(j, 'mid', .55, .2, 1);
  at(.55, () => { jump(j, 1.4); j.foam = .5; mouth(j, low); sparkle(low.clone(), calm ? 0 : 30, j.col, 3); ringOut(j.o.position, 2.2, j.col); shout(`Số ${i + 1}!`) });
  at(1.55, () => { const e = $('wipe'); e.style.cssText = INFO[i].css; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on') });
  at(calm ? 1.7 : 2.08, () => { // màn đầy màu nước: đổi sang phòng, sao vàng rơi xuống ống của em
    $('shout').classList.remove('on'); phase = 'intro'; dimTo = 0; draw(); saoAt = now + .55; frame(); jars.forEach(k => put(k, 'home')); drops.clear(); stars.clear();
    at(1.05, () => { jump(j, 1); mouth(j, low); sparkle(low.clone(), calm ? 0 : 16, '#ffd23a', 1.8) }); at(1.9, () => { phase = 'ready'; die.hit = now; draw(); act('Wave', 1.6) });
  });
}
function throwDie() {
  if (phase !== 'ready') return; phase = 'roll'; hush(); draw(); dimTo = .3;
  n = force && won < 3 && turn % 3 === 1 ? guess + 1 : 1 + Math.floor(Math.random() * 6);
  launch(n, () => reveal(() => { turn++; miss = 0; dimTo = 0; at(.3, () => { phase = 'mark'; sum('<b>?</b> chấm'); draw() }) }));
}
function win() {
  const j = jars[guess], more = won < 3; j.foam = 1.1; flashGlow(j.col, 12); act('Cheer', 2.6); boom(); mouth(j, medalFrom); medalTo.set(shift - .3, 1.75, 2.0);
  if (more) { won++; medalN = 1; medalAt = now + .15; drawMedals(true) } shout(more ? 'Trúng số bí ẩn!' : 'Lại trúng nữa!');
}
function mark(i, el) {
  if (i !== n - 1) { miss++; el.dataset.miss = miss % 2; nope(miss < 2 ? 'Em đếm lại số chấm trên mặt xí ngầu nhé!' : `Mặt này có ${n} chấm. Em tìm số ${n} trong bảng nhé!`); return }
  tally[i]++; phase = 'next'; sum(`<b>${n}</b> chấm!`, 'ok'); draw(); act('Wave', 1);
  const hit = i === guess, j = jars[i]; at(.55, () => { sum(''); hide(); nho(j, () => { if (hit) win(); at(hit ? 2.3 : .55, () => { if (turn < TURNS) { phase = 'ready'; die.hit = now; draw() } else { phase = 'fill'; draw(); say(won ? `Em được ${won} huy chương! Giờ đếm vạch rồi điền số lần nhé.` : 'Lần này số bí ẩn trốn kỹ quá! Em đếm vạch rồi điền số lần nhé.', 4200) } }) }) });
}
wireBoard({ mark, count: () => count, tally: () => tally, bad: i => say(`Em đếm lại vạch của số ${i + 1} nhé!`), good() { phase = 'end'; draw(); boom(); act('Cheer', 3); const M = Math.max(...tally), cao = tally.flatMap((v, i) => v === M ? [i + 1] : []); cao.forEach((v, k) => at(k * .15, () => { jump(jars[v - 1], 1.2); jars[v - 1].foam = .5 })); say(cao.length > 1 ? `Ống ${cao.slice(0, -1).join(', ')} và ${cao.at(-1)} cao bằng nhau: cùng ra ${M} lần!` : `Ống ${cao[0]} cao nhất: ra ${M} lần!`, 5000) } });
$('play').addEventListener('click', e => { const p = e.target.closest('[data-pick]'); if (p) choose(+p.dataset.pick) });
for (const [ev, v] of [['pointerover', 1], ['focusin', 1], ['pointerout', 0], ['focusout', 0]]) $('play').addEventListener(ev, e => { const p = e.target.closest?.('[data-pick]'); if (p) jars[+p.dataset.pick].over = v });
const near = e => { const [x, y] = screenOf(die.pos); return Math.hypot(e.clientX - x, e.clientY - y) < Math.max(60, canvas.clientHeight * .24) };
canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') canvas.style.cursor = phase === 'ready' && near(e) ? 'pointer' : '' });
canvas.addEventListener('click', e => { if (phase === 'ready' && near(e)) throwDie(); else if (phase !== 'pick') jars.forEach(j => { const [x, y] = screenOf(j.o.position.clone().add(new V3(0, .4, 0))); if (Math.hypot(e.clientX - x, e.clientY - y) < canvas.clientHeight * .07) { jump(j); j.foam = .1 } }) });

/* ---------- poster: phóng, hiện đúng số trên bình, bình trào bọt, bật huy chương ---------- */
function posterLoop() {
  guess = 3; won = 0; dimTo = .1; saoAt = 0; bay.j = null; act('Wave', 2.4); jars.forEach((j, i) => { put(j, 'home'); j.muc = [1, 2, 1, 2, 3, 1][i]; j.cao = .045 + NAC * j.muc; j.vCao = 0 }); meltTo = 0; die.want = 0;
  at(.9, () => launch(4, () => reveal(() => { dimTo = 0; at(.7, () => { hide(); nho(jars[3], () => { won = 0; win(); $('shout').classList.remove('on'); medalTo.set(PAD.x + .5, 1.95, 1.9); at(4, posterLoop) }) }) })));
}
Object.assign(calls, { frame, tick, poster: posterLoop, reset, clear() { die.toss = null; die.want = meltTo = melt.value = dimTo = 0; die.lift = 0; bay.j = null; jars.forEach(j => { j.foam = 0 }) } });
document.body.classList.add('six'); start();
window.dbg = { set speed(v) { speed = v }, choose, throwDie, die: () => screenOf(die.pos), get now() { return now }, get s() { return { phase, turn, n, tally: [...tally], won, guess } } };
