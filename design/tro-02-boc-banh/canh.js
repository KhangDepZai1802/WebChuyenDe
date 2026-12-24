import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const $ = id => document.getElementById(id), D = Math.PI / 180, V3 = THREE.Vector3;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pick1 = a => a[Math.floor(Math.random() * a.length)], shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };

/* ================= cảnh 3D ================= */
const canvas = $('c'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xbdebdd);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
scene.environmentIntensity = .6;
const sun = new THREE.DirectionalLight(0xfff1d8, 2.1);
sun.position.set(-3.5, 7, 6.5);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.radius = 5;
sun.shadow.normalBias = .03;
Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 6, bottom: -4 });
scene.add(sun);
const load = async b64 => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer, '');
const [set, heroFile] = await Promise.all([load('__GLB__'), load('__HERO__')]);
const G = {};
const glass = new THREE.MeshStandardMaterial({ color: 0xf4fdff, transparent: true, roughness: .06, depthWrite: false, envMapIntensity: 1.5 });
glass.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'diffuseColor.a = mix(.05, .62, pow(1. - abs(dot(normalize(vViewPosition), normal)), 2.4)) + .5 * smoothstep(1.2, 2.4, max(outgoingLight.r, outgoingLight.b));\n#include <opaque_fragment>') };
set.scene.traverse(o => {
  G[o.name] ??= o;
  if (!o.isMesh) return;
  o.castShadow = o.receiveShadow = true;
  if (o.material.name === 'Glass') { o.material = glass; o.castShadow = o.receiveShadow = false; o.renderOrder = 5 }
  else if (o.material.metalness > .5) { o.material.metalness = .55; o.material.roughness = .32 }
});
scene.add(set.scene);
const bulbs = ['bulb_a', 'bulb_b'].map(n => { const m = new THREE.MeshStandardMaterial({ color: 0xfff0b8, emissive: 0xffb52e, roughness: .3 }); G[n].traverse(o => { if (o.isMesh) { o.material = m; o.castShadow = false } }); return m });
const medal = G.medal; medal.visible = false; medal.traverse(o => { o.castShadow = false });

const hero = heroFile.scene; hero.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true });
scene.add(hero);
const mixer = new THREE.AnimationMixer(hero), clips = Object.fromEntries(heroFile.animations.map(c => [c.name, mixer.clipAction(c)]));
const pin = hero.getObjectByName('spin');
let clip, backAt = 0, now = 0;
function act(name, secs) {
  if (clips[name] !== clip) { clips[name].reset().fadeIn(.25).play(); clip?.fadeOut(.25); clip = clips[name] }
  backAt = secs ? now + secs : 0;
}

/* pháo giấy */
const N = 220, paper = new THREE.InstancedMesh(new THREE.PlaneGeometry(.10, .065), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .7 }), N), bits = [], M = new THREE.Object3D();
paper.frustumCulled = false; scene.add(paper);
const HUES = [0xf0414f, 0xffcb2e, 0x36b96b, 0x3c9cf0, 0xff8db4, 0x9a66e0];
for (let i = 0; i < N; i++) { paper.setColorAt(i, new THREE.Color(HUES[i % 6])); bits.push({ life: 0, p: new V3(), v: new V3(), r: new V3(), w: new V3() }) }
let kick = 0;
function boom() {
  kick = 1;
  bits.forEach((b, i) => {
    const s = i % 2 ? 1 : -1, up = 5.4 + Math.random() * 3.2;
    b.life = 2.6 + Math.random() * 1.4; b.p.set(s * 1.85, .65, 1.1);
    b.v.set(-s * (.2 + Math.random() * 2.2) + s * .5, up, (Math.random() - .35) * 2);
    b.r.set(Math.random() * 6, Math.random() * 6, 0); b.w.set(Math.random() * 9 - 4, Math.random() * 9 - 4, Math.random() * 9 - 4);
  });
}

/* ================= tám quả banh ================= */
const C0 = new V3(0, 1.82, 0), RAD = 1.25, FLOOR = 1.12, BR = .30, TOP = 3.0, HUE = [0x2f86f0, 0xf23b4b, 0x8a4fe0, 0xffc928];
const POOL = [0, 0, 0, 1, 2, 2, 3, 3]; // 3 xanh dương, 1 đỏ, 2 tím, 2 vàng
const q = document.createElement('canvas'); q.width = q.height = 256;
{ const x = q.getContext('2d'); x.fillStyle = '#8d95b0'; x.fillRect(0, 0, 256, 256); x.font = '800 225px "Baloo 2", sans-serif'; await document.fonts.load(x.font, '?').catch(() => {}); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText('?', 128, 146) }
const qTex = new THREE.CanvasTexture(q); qTex.colorSpace = THREE.SRGBColorSpace; qTex.anisotropy = 4;
const cube = new THREE.BoxGeometry(1, 1, 1, 14, 14, 14); // sáu mặt đều có dấu hỏi, quay kiểu gì cũng thấy
{ const p = cube.attributes.position, v = new V3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); cube.attributes.normal.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(BR); p.setXYZ(i, v.x, v.y, v.z) } }
const balls = POOL.map((_, i) => {
  const u = { uLevel: { value: -1.3 }, uTint: { value: new THREE.Color() }, uHot: { value: 0 }, uT: { value: 0 } };
  const m = new THREE.MeshStandardMaterial({ map: qTex, roughness: .26 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vUp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvUp = normalize(mat3(modelMatrix) * normal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vUp; uniform float uLevel, uHot, uT; uniform vec3 uTint;')
      // màu dâng từ dưới lên như rót nước, mép nước gợn sóng
      .replace('#include <map_fragment>', '#include <map_fragment>\nfloat h = uLevel - vUp.y + .05 * sin(vUp.x * 8. + uT * 6.) + .03 * sin(vUp.z * 11. - uT * 5.);\ndiffuseColor.rgb = mix(diffuseColor.rgb, uTint, smoothstep(-.015, .015, h));\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.), .75 * smoothstep(.07, .0, abs(h)) * step(-1.15, uLevel) * step(uLevel, 1.15));')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1., .8, .3) * uHot * (.12 + .9 * pow(1. - abs(dot(normalize(vViewPosition), normal)), 1.6));');
  };
  const o = new THREE.Mesh(cube, m); o.castShadow = o.receiveShadow = true; scene.add(o);
  const a = i * 2 * Math.PI / 7;
  return { i, o, u, p: new V3(i ? .72 * Math.sin(a) : 0, FLOOR + BR, i ? .72 * Math.cos(a) : 0), v: new V3(), w: new V3(), color: 0, lucky: false, hot: 0 };
});
function deal() { // định sẵn màu và chỗ giấu huy chương ngay lúc lắc
  const c = shuffle(POOL); balls.forEach((b, i) => { b.color = c[i]; b.lucky = false; b.u.uTint.value.setHex(HUE[c[i]]) });
  for (const k of [0, 1, 2]) pick1(balls.filter(b => b.color === k)).lucky = true;
}
deal();
const tmp = new V3(), ax = new V3(), dq = new THREE.Quaternion();
let shakeTill = -1, nextKick = 0, hop = 3;
function step(dt) {
  if (now < shakeTill && now > nextKick) { nextKick = now + .11; for (const b of balls) if (Math.random() < .75) { b.v.add(tmp.set(Math.random() - .5, Math.random() * .9 - .1, Math.random() - .5).multiplyScalar(9)); b.w.set(Math.random() - .5, Math.random() - .5, Math.random() - .5).multiplyScalar(16) } }
  const inBox = balls.filter(b => b !== taken);
  for (let n = 0; n < 4; n++) {
    const h = dt / 4;
    for (const b of inBox) {
      b.v.y -= 11 * h; b.v.multiplyScalar(1 - .25 * h); if (b.v.length() > 8) b.v.setLength(8);
      b.p.addScaledVector(b.v, h);
      const y0 = FLOOR + BR;
      if (b.p.y < y0) { b.p.y = y0; if (b.v.y < 0) b.v.y *= b.v.y < -.7 ? -.5 : 0; b.v.x *= 1 - 1.6 * h; b.v.z *= 1 - 1.6 * h; b.w.lerp(tmp.set(b.v.z / BR, 0, -b.v.x / BR), .3) }
      tmp.copy(b.p).sub(C0); const d = tmp.length(), lim = RAD - BR - .02;
      if (d > lim) { tmp.divideScalar(d); b.p.copy(C0).addScaledVector(tmp, lim); const vn = b.v.dot(tmp); if (vn > 0) b.v.addScaledVector(tmp, -1.55 * vn) }
    }
    for (let i = 0; i < inBox.length; i++) for (let j = i + 1; j < inBox.length; j++) {
      const a = inBox[i], b = inBox[j]; tmp.copy(b.p).sub(a.p); const d = tmp.length() || .001;
      if (d >= BR * 2) continue;
      tmp.divideScalar(d); const push = (BR * 2 - d) / 2; a.p.addScaledVector(tmp, -push); b.p.addScaledVector(tmp, push);
      const vn = (b.v.dot(tmp) - a.v.dot(tmp)); if (vn < 0) { a.v.addScaledVector(tmp, vn * .78); b.v.addScaledVector(tmp, -vn * .78) }
    }
  }
  for (const b of inBox) { const s = b.w.length(); if (s > .05) b.o.quaternion.premultiply(dq.setFromAxisAngle(ax.copy(b.w).divideScalar(s), s * dt)); b.o.position.copy(b.p); b.o.scale.setScalar(1) }
}

/* bốc một quả: bay lên miệng hộp, ra trước mặt, hiện màu dần; trả lại thì bay ngược về */
let taken = null, trip = null, lid = 0, wantLid = 0;
const SHOW = new V3(0, 1.9, 2.25), BIG = 1.75;
const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2, later = [];
const at = (s, f) => later.push([now + s, f]);
function take(b, then) {
  taken = b; b.hot = 0; wantLid = 1;
  trip = { t: 0, len: calm ? .5 : 1.35, path: new THREE.CatmullRomCurve3([b.p.clone(), new V3(b.p.x * .3, 2.3, b.p.z * .3), new V3(0, TOP + .15, .02), new V3(0, TOP + .85, .75), new V3(.1, 2.75, 1.9), SHOW.clone()]), big: true, turn: b.o.quaternion.clone(), done() { wantLid = 0; fill = { t: 0, len: calm ? .5 : 1.7, done: then } } };
}
let fill = null;
function giveBack(then) {
  const b = taken; wantLid = 1;
  trip = { t: 0, len: calm ? .4 : .85, path: new THREE.CatmullRomCurve3([SHOW.clone(), new V3(0, TOP + .8, .9), new V3(0, TOP + .1, 0), new V3(0, 2.2, 0)]), big: false, turn: b.o.quaternion.clone(), done() { b.p.set(0, 2.2, 0); b.v.set(0, -2, 0); b.u.uLevel.value = -1.3; taken = null; wantLid = 0; then?.() } };
}
function shake(then) { deal(); if (!calm) shakeTill = now + 1.25; else balls.forEach(b => b.v.set(Math.random() - .5, 1, Math.random() - .5)); at(calm ? .5 : 2, then) }
function clearBall() { later.length = 0; trip = fill = null; if (taken) { taken.p.set(0, 2.2, 0); taken.v.set(0, 0, 0); taken = null } balls.forEach(b => { b.u.uLevel.value = -1.3; b.hot = 0 }); wantLid = 0; showMedal = -1; medal.visible = false; bits.forEach(b => { b.life = 0 }) }

/* máy quay */
const camera = new THREE.PerspectiveCamera(30, 1, .1, 60);
function frame() {
  const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  const wide = w >= h, play = document.body.dataset.view === 'play';
  let W, H, x, y; // vùng phải thấy: rộng x cao, tâm (x, y)
  if (play) { [W, H, x, y] = wide ? [5.2, 4.3, .5, 1.95] : [4.1, 4.0, .15, 1.98]; if (h < 330) [W, H, x, y] = [4.6, 3.55, .4, 1.8]; else if (w / h > 1.5) [W, H, x, y] = [5.6, 3.9, .5, 1.95] }
  else [W, H, x, y] = wide ? [8.6, 4.7, 0, 2.05] : [4.1, 7.6, 0, 1.6];
  const t = Math.tan(15 * D);
  let d = Math.max(H / 2 / t, W / 2 / t / camera.aspect);
  if (!play && wide) x = -d * t * camera.aspect * .26;
  if (!play && !wide) { // màn dọc: máy và Tí Nghé nằm gọn giữa tên trò và khung chữ
    const o = canvas.getBoundingClientRect().y, top = $('poster').querySelector('h1').getBoundingClientRect().bottom - o, bot = $('poster').querySelector('p').getBoundingClientRect().y - o, span = 4.1;
    d = Math.max(span * h / (bot - top) / 2 / t, W / 2 / t / camera.aspect); y = 1.48 - (.5 - (top + bot) / 2 / h) * 2 * t * d;
  }
  camera.position.set(x + .2, y + d * (play || wide ? .15 : .12), d + .3); camera.lookAt(x, y, .3); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  if (play) { hero.position.set(wide ? 2.3 : 1.66, 0, 1.0); hero.scale.setScalar(wide ? .92 : .66); hero.rotation.y = -.42 }
  else { hero.position.set(wide ? 2.25 : -1.2, 0, wide ? .9 : 2.0); hero.scale.setScalar(wide ? 1 : .8); hero.rotation.y = wide ? -.42 : .38 }
}
new ResizeObserver(frame).observe(canvas); document.fonts.ready.then(frame);

/* chạm trúng quả nào */
const ray = new THREE.Raycaster(), pt = new THREE.Vector2();
function under(e) {
  const r = canvas.getBoundingClientRect(); pt.set((e.clientX - r.x) / r.width * 2 - 1, 1 - (e.clientY - r.y) / r.height * 2); ray.setFromCamera(pt, camera);
  let best = null, score = 1e9;
  for (const b of balls) { const d = Math.sqrt(ray.ray.distanceSqToPoint(b.p)) / BR, z = b.p.distanceTo(camera.position); if (d > 1.45) continue; const s = d <= 1 ? z : z + 20 * d; if (s < score) { score = s; best = b } }
  return best;
}

let showMedal = -1;
const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), .05); now += dt;
  for (let i = later.length - 1; i >= 0; i--) if (now >= later[i][0]) later.splice(i, 1)[0][1]();
  const shaking = now < shakeTill;
  if (!shaking && !taken && canPick() && now > hop && !calm) { hop = now + 1.6; const b = pick1(balls); if (b.p.y < FLOOR + BR + .05) { b.v.y = 2.5; b.w.set(0, (Math.random() - .5) * 8, 0) } }
  step(dt);
  if (trip) {
    trip.t = Math.min(1, trip.t + dt / trip.len); const b = taken, k = ease(trip.t); trip.path.getPoint(k, b.p); b.o.position.copy(b.p);
    b.o.scale.setScalar(trip.big ? 1 + (BIG - 1) * Math.max(0, k - .4) / .6 : BIG + (1 - BIG) * Math.min(1, k * 1.8));
    if (!trip.big) b.u.uLevel.value = 1.3 - 2.6 * Math.min(1, trip.t * 1.6);
    b.o.quaternion.slerpQuaternions(trip.turn, dq.setFromEuler(new THREE.Euler(.12, 0, 0)), k);
    if (trip.t === 1) { const f = trip.done; trip = null; f() }
  } else if (taken) { taken.o.position.copy(SHOW); taken.o.position.y += Math.sin(now * 2.2) * .04; taken.o.rotation.set(.12, Math.sin(now * 1.1) * .22, 0) }
  if (fill) { fill.t = Math.min(1, fill.t + dt / fill.len); taken.u.uLevel.value = -1.25 + 2.55 * ease(fill.t); if (fill.t === 1) { const f = fill.done; fill = null; f() } }
  for (const b of balls) { b.u.uT.value = now; b.u.uHot.value += (b.hot - b.u.uHot.value) * (1 - Math.exp(-dt * 14)) }
  lid += (wantLid - lid) * (1 - Math.exp(-dt * 11)); G.lid.rotation.x = -lid * 1.75;
  const jig = shaking ? Math.min(1, (shakeTill - now) * 3) : 0;
  G.may.rotation.z = Math.sin(now * 47) * .022 * jig; G.may.position.x = Math.sin(now * 39) * .03 * jig;
  if (shaking) G.knob.rotateOnAxis(KNOB, dt * 9);
  const beat = Math.floor(now * (shaking ? 8 : showMedal >= 0 ? 10 : 1.6)) % 2;
  bulbs.forEach((m, i) => { m.emissiveIntensity = i === beat ? 1.9 : .15 });
  kick *= Math.exp(-dt * 6);
  G.cannon_l.scale.setScalar(1 + kick * .25); G.cannon_r.scale.setScalar(1 + kick * .25);
  bits.forEach((b, i) => {
    if (b.life > 0) {
      b.life -= dt; b.v.y -= 6.2 * dt; b.v.multiplyScalar(1 - 1.1 * dt); if (b.v.y < -1.5) b.v.y = -1.5;
      b.p.addScaledVector(b.v, dt); if (b.p.y < .03) { b.p.y = .03; b.v.set(0, 0, 0); b.w.set(0, 0, 0); b.r.x = Math.PI / 2 }
      M.position.copy(b.p); M.rotation.set(b.r.x += b.w.x * dt, b.r.y += b.w.y * dt, b.r.z); M.scale.setScalar(Math.min(1, b.life * 2));
    } else M.scale.setScalar(0);
    M.updateMatrix(); paper.setMatrixAt(i, M.matrix);
  });
  paper.instanceMatrix.needsUpdate = true;
  if (showMedal >= 0) {
    const t = now - showMedal, e = 1 - (1 - Math.min(1, t / .6)) ** 3, out = Math.max(0, t - 2.1) / .4;
    medal.visible = out < 1; medal.position.set(SHOW.x, SHOW.y + e * 1.0, SHOW.z + .1 + e * .35); medal.scale.setScalar(Math.max(.001, (.15 + e * .6) * (1 - out))); medal.rotation.y = (1 - e) * 9 + Math.sin(t * 2.4) * .35;
    if (out >= 1) showMedal = -1;
  }
  if (backAt && now > backAt) act('Idle');
  mixer.update(dt); if (pin) pin.rotation.z += dt * (clip === clips.Idle ? 3 : 8);
  renderer.render(scene, camera);
});
const KNOB = new V3(.669, 0, .743);
function win() { boom(); showMedal = now; act('Cheer', 2.6) }

/* ================= luật chơi ================= */
const COLORS = [['Xanh dương', '--k:#2f7be0;--d:#1c55a8'], ['Đỏ', '--k:#f23b4b;--d:#b51d33'], ['Tím', '--k:#8a4fe0;--d:#5f2fad'], ['Vàng', '--k:#ffc928;--d:#d3941a;--t:#2d3368']];
const MEDAL = '__MEDAL__';
let turn = 0, tally = [0, 0, 0, 0], got = [], phase = 'none', guess, force = false, sayT;
function canPick() { return phase === 'ready' }
function say(text, ms = 0) { $('say').textContent = text; $('say').classList.add('on'); clearTimeout(sayT); if (ms) sayT = setTimeout(() => $('say').classList.remove('on'), ms) }
function strokes(n) {
  let d = ''; for (let i = 0; i < n; i++) { const g = Math.floor(i / 5) * 58, j = i % 5; d += j < 4 ? `<path d="M${g + 9 + j * 11} 5V35"/>` : `<path d="M${g + 2} 31L${g + 50} 9"/>` }
  return `<svg class="tally" viewBox="0 0 ${Math.max(1, Math.ceil(n / 5)) * 58} 40" role="img" aria-label="${n} vạch">${d}</svg>`;
}
function draw(pop) {
  document.body.classList.toggle('mark', phase === 'mark'); document.body.classList.toggle('fill', phase === 'fill' || phase === 'end');
  $('leftText').textContent = turn < 10 ? `Còn ${10 - turn} lượt` : 'Hết lượt';
  $('dots').innerHTML = Array.from({ length: 10 }, (_, i) => `<i class="${i < 10 - turn ? '' : 'off'}"></i>`).join('');
  $('medals').setAttribute('aria-label', `${got.length} trên 3 huy chương`);
  $('medals').innerHTML = [0, 1, 2].map(i => `<svg viewBox="0 0 40 48" class="${i < got.length ? (pop && i === got.length - 1 ? 'pop' : '') : 'off'}">${MEDAL}</svg>`).join('');
  $('rows').innerHTML = COLORS.map(([name, css], i) => {
    const num = phase === 'fill' ? `<div class="step"><button data-n="${i},-1" aria-label="${name} bớt 1">−</button><span class="num">${guess[i]}</span><button data-n="${i},1" aria-label="${name} thêm 1">+</button></div>` : `<span class="num">${phase === 'end' ? tally[i] : ''}</span>`;
    return `<tr class="${phase === 'end' ? 'good' : ''}"><td><button class="chip" style="${css}" data-c="${i}" ${phase === 'mark' ? '' : 'disabled'}>${name}</button></td><td>${strokes(tally[i])}</td><td>${num}</td></tr>`;
  }).join('');
  $('act').innerHTML = phase === 'mark' ? 'Banh màu gì? Em chạm vào màu đó trong bảng.'
    : phase === 'fill' ? '<button class="main" id="check">Kiểm tra</button>'
    : phase === 'end' ? `Xanh dương ${tally[0]} + đỏ ${tally[1]} + tím ${tally[2]} + vàng ${tally[3]} = 10 lần bốc`
    : phase === 'ready' ? 'Em chạm vào một quả banh trong hộp nhé!' : phase === 'shake' ? 'Hộp đang lắc…' : 'Banh đang hiện màu…';
}
function nextTurn() { phase = 'shake'; draw(); shake(() => { phase = 'ready'; hop = now + 1.2; draw() }) }
function reset() { turn = 0; tally = [0, 0, 0, 0]; got = []; guess = [0, 0, 0, 0]; $('say').classList.remove('on'); nextTurn() }
function choose(b) {
  phase = 'show'; $('say').classList.remove('on'); balls.forEach(x => { x.hot = 0 }); canvas.style.cursor = '';
  if (force) { const k = [1, 0, 2].find(c => !got.includes(c)) ?? 1, o = balls.find(x => x.color === k && x.lucky); if (o !== b) { [o.color, b.color] = [b.color, o.color];[o.lucky, b.lucky] = [b.lucky, o.lucky]; for (const x of [o, b]) x.u.uTint.value.setHex(HUE[x.color]) } force = false; $('luck').setAttribute('aria-pressed', false) }
  draw(); act('Idle');
  take(b, () => {
    turn++; const fresh = b.lucky && !got.includes(b.color);
    if (fresh) { got.push(b.color); draw(true); win(); $('shout').classList.remove('on'); void $('shout').offsetWidth; $('shout').classList.add('on') }
    else { draw(); if (b.lucky) say('Huy chương này em có rồi!', 2600) }
    at(fresh ? 2.3 : .3, () => { phase = 'mark'; draw() });
  });
}
canvas.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const b = canPick() ? under(e) : null; balls.forEach(x => { x.hot = x === b ? 1 : 0 }); canvas.style.cursor = b ? 'pointer' : '' });
canvas.addEventListener('click', e => { if (!canPick()) return; const b = under(e); if (b) choose(b) });
$('play').addEventListener('click', e => {
  const c = e.target.closest('[data-c]'), n = e.target.closest('[data-n]');
  if (c && phase === 'mark') {
    if (+c.dataset.c !== taken.color) { c.classList.remove('no'); void c.offsetWidth; c.classList.add('no'); $('act').innerHTML = '<span class="no" role="alert">Chưa đúng rồi. Em nhìn lại xem quả banh màu gì nhé!</span>'; return }
    tally[taken.color]++; phase = 'back'; draw(); act('Wave', 1.4);
    $('act').textContent = 'Trả banh về hộp…';
    say(turn === 10 ? 'Đủ 10 lượt! Em đếm vạch rồi điền số lần nhé.' : pick1(['Đúng rồi!', 'Giỏi quá!', 'Chuẩn luôn!']), turn === 10 ? 0 : 1500);
    giveBack(() => { if (turn < 10) nextTurn(); else { phase = 'fill'; draw() } });
  }
  if (n) { const [i, d] = n.dataset.n.split(',').map(Number); guess[i] = Math.max(0, Math.min(10, guess[i] + d)); $('rows').children[i].querySelector('.num').textContent = guess[i]; $('rows').children[i].className = '' }
  if (e.target.id === 'check') {
    const bad = [0, 1, 2, 3].filter(i => guess[i] !== tally[i]);
    [...$('rows').children].forEach((r, i) => { r.className = bad.includes(i) ? 'bad' : 'good' });
    if (bad.length) say(`Em đếm lại vạch của màu ${COLORS[bad[0]][0].toLowerCase()} nhé!`); else { phase = 'end'; draw(); boom(); act('Cheer', 3); say('Trong hộp banh xanh dương nhiều nhất. Bảng của em màu nào ra nhiều nhất?') }
  }
});

/* ================= thanh xem thử ================= */
let star = 0;
function posterLoop() {
  act('Wave', 3);
  shake(() => { const b = balls.find(x => x.color === [1, 0, 2][star % 3] && x.lucky); star++; take(b, () => { win(); at(3.4, () => giveBack(() => at(.2, posterLoop))) }) });
}
function view(v) {
  document.body.dataset.view = v; phase = 'none'; clearBall(); $('shout').classList.remove('on');
  document.querySelectorAll('#demo [data-go]').forEach(b => b.setAttribute('aria-pressed', b.dataset.go === v));
  $('luck').hidden = $('again').hidden = v !== 'play'; frame();
  if (v === 'play') { act('Wave', 2); reset() } else posterLoop();
}
document.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) view(g.dataset.go) });
$('luck').onclick = () => { force = !force; $('luck').setAttribute('aria-pressed', force) };
$('again').onclick = () => view('play');
view('poster'); window.ready = true;
window.dbg = { get s() { return { phase, turn, tally: [...tally], got: [...got], color: taken?.color, lucky: taken?.lucky } }, at(i) { const p = balls[i].p.clone().project(camera), r = canvas.getBoundingClientRect(); return [r.x + (p.x + 1) / 2 * r.width, r.y + (1 - p.y) / 2 * r.height] }, get inside() { return balls.every(b => b === taken || (b.p.distanceTo(C0) < RAD - BR + .02 && b.p.y > FLOOR + BR - .02)) } };
