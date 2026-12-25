/* Khung chung của các bản xem thử: cảnh, đèn, Tí Nghé, pháo giấy, huy chương, hạt, bảng kiểm đếm.
   canh.js của từng trò nối ngay sau khung này và viết: frame(), tick(dt), posterLoop(), reset(). */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const $ = id => document.getElementById(id), D = Math.PI / 180, V3 = THREE.Vector3, Q4 = THREE.Quaternion;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, any = a => a[Math.floor(Math.random() * a.length)], wild = n => (Math.random() - .5) * n;
const ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, out3 = t => 1 - (1 - t) ** 3, clamp = t => Math.max(0, Math.min(1, t));

/* ================= cảnh ================= */
const canvas = $('c'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xffe7b4);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
scene.environmentIntensity = .6;
const sun = new THREE.DirectionalLight(0xfff1d8, 2.1);
sun.position.set(-3.5, 7, 6.5);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.radius = 5;
sun.shadow.normalBias = .03;
Object.assign(sun.shadow.camera, { left: -5.5, right: 5.5, top: 6, bottom: -4.5 });
scene.add(sun);
const load = async b64 => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer, '');
const [set, heroFile] = await Promise.all([load('__GLB__'), load('__HERO__')]), G = {};
set.scene.traverse(o => {
  G[o.name] ??= o;
  if (!o.isMesh) return;
  o.castShadow = o.receiveShadow = true;
  if (o.material.name === 'Gold') { o.material.metalness = .55; o.material.roughness = .32 }
  if (o.material.name === 'Silver') { o.material.metalness = .5; o.material.roughness = .3 }
});
scene.add(set.scene);
const bulbs = ['bulb_a', 'bulb_b'].map(n => { const m = new THREE.MeshStandardMaterial({ color: 0xfff0b8, emissive: 0xffb52e, roughness: .3 }); G[n]?.traverse(o => { if (o.isMesh) { o.material = m; o.castShadow = false } }); return m });
G.medal.traverse(o => { o.castShadow = false });
const medals = [0, 1, 2].map(() => { const m = G.medal.clone(); scene.add(m); m.visible = false; return m }); G.medal.visible = false;

const hero = heroFile.scene; hero.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true });
scene.add(hero);
const mixer = new THREE.AnimationMixer(hero), clips = Object.fromEntries(heroFile.animations.map(c => [c.name, mixer.clipAction(c)])), pin = hero.getObjectByName('spin');
let clip, backAt = 0, now = 0;
function act(name, secs) {
  if (clips[name] !== clip) { clips[name].reset().fadeIn(.25).play(); clip?.fadeOut(.25); clip = clips[name] }
  backAt = secs ? now + secs : 0;
}
const later = [], at = (s, f) => later.push([now + s, f]);

/* pháo giấy */
const N = 260, paper = new THREE.InstancedMesh(new THREE.PlaneGeometry(.10, .065), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .7 }), N), bits = [], M = new THREE.Object3D();
paper.frustumCulled = false; scene.add(paper);
for (let i = 0; i < N; i++) { paper.setColorAt(i, new THREE.Color([0xf0414f, 0xffcb2e, 0x36b96b, 0x3c9cf0, 0xff8db4, 0x9a66e0][i % 6])); bits.push({ life: 0, p: new V3(), v: new V3(), r: new V3(), w: new V3() }) }
let kick = 0; const guns = [new V3(-2.55, .65, 2.2), new V3(3.0, .65, 2.75)];
G.cannon_l.position.set(-2.7, .1, 2.3); G.cannon_r.position.set(3.15, .1, 2.8);
function boom() {
  kick = 1; if (phase !== 'none') phat('phao');
  bits.forEach((b, i) => {
    const s = i % 2 ? 1 : -1, g = guns[i % 2];
    b.life = 2.8 + Math.random() * 1.4; b.p.copy(g);
    b.v.set(-s * (.3 + Math.random() * 3), 5.4 + Math.random() * 3.2, -Math.random() * 2.4);
    b.r.set(Math.random() * 6, Math.random() * 6, 0); b.w.set(wild(9), wild(9), wild(9));
  });
}

function plate(text, w, h, paint) { // chữ vẽ lên mặt phẳng
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w; c.height = h; paint(x, text, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

const tmp = new V3(), low = new V3();
/* ---------- hạt tròn và sao nhỏ: bọt, giọt nước, tia sáng ---------- */
class Bits {
  constructor(geo, mat, n) { this.n = n; this.at = 0; this.m = new THREE.InstancedMesh(geo, mat, n); this.m.frustumCulled = false; scene.add(this.m); this.l = Array.from({ length: n }, () => ({ age: 9, life: 1, p: new V3(), v: new V3(), s: .05, g: 0, r: 0, w: 0, drag: 0 })); this.c = new THREE.Color(); for (let i = 0; i < n; i++) this.m.setColorAt(i, this.c.set(0xffffff)) }
  add(o) { const i = this.at++ % this.n, b = this.l[i]; b.age = 0; b.life = o.life ?? 1; b.p.copy(o.p); b.v.copy(o.v ?? tmp.set(0, 0, 0)); b.s = o.s ?? .05; b.g = o.g ?? 0; b.r = wild(6); b.w = o.w ?? wild(8); b.drag = o.drag ?? 0; this.m.setColorAt(i, this.c.set(o.c ?? 0xffffff)); this.m.instanceColor.needsUpdate = true }
  clear() { this.l.forEach(b => { b.age = 9 }) }
  update(dt, cam) {
    if (!(this.m.visible = this.l.some(b => b.age < b.life))) return; // không có hạt nào thì khỏi vẽ
    this.l.forEach((b, i) => {
      b.age += dt; const k = b.age / b.life;
      if (k < 1) { b.v.y -= b.g * dt; if (b.drag) b.v.multiplyScalar(Math.exp(-b.drag * dt)); b.p.addScaledVector(b.v, dt); M.position.copy(b.p); M.quaternion.copy(cam.quaternion); M.rotateZ(b.r += b.w * dt); M.scale.setScalar(b.s * Math.min(1, k * 8) * Math.min(1, (1 - k) * 3)) } else M.scale.setScalar(0);
      M.updateMatrix(); this.m.setMatrixAt(i, M.matrix);
    }); this.m.instanceMatrix.needsUpdate = true;
  }
}
const starGeo = (() => { const g = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? .46 : 1; g[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r) } g.closePath(); return new THREE.ExtrudeGeometry(g, { depth: .22, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 1 }).translate(0, 0, -.11) })();
const drops = new Bits(new THREE.SphereGeometry(1, 12, 9), Object.assign(new THREE.MeshStandardMaterial({ roughness: .18 }), { onBeforeCompile(s) { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * .42;') } }), 260);
const stars = new Bits(starGeo, new THREE.MeshBasicMaterial({ toneMapped: false }), 160);
/* ---------- vòng sáng lan trên mặt phẳng ngang ---------- */
const rings = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(.80, 1, 56), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.age = 9; m.visible = false; scene.add(m); return m });
let ringAt = 0; function ringOut(p, size, c = 0xffe14a) { const m = rings[ringAt++ % 4]; m.position.copy(p); m.size = size; m.age = 0; m.material.color.set(c) }

const camera = new THREE.PerspectiveCamera(30, 1, .1, 60);
const spotOf = (v, el, dy = 0) => { const p = tmp.copy(v).project(camera), b = el.parentElement.getBoundingClientRect(), w = el.offsetWidth; el.style.left = Math.max(w / 2 + 6, Math.min(b.width - w / 2 - 6 - (window.leP ?? 0), (p.x + 1) / 2 * b.width)) + 'px'; el.style.top = Math.min(b.height - el.offsetHeight - 6, (1 - p.y) / 2 * b.height + dy) + 'px' };
/* máy quay ở poster dọc: chừa chỗ cho tên trò ở trên và nút ở dưới */
function tallPoster(t, W, w, h) {
  const o = canvas.getBoundingClientRect().y, top = $('poster').querySelector('h1').getBoundingClientRect().bottom - o, bot = $('poster').querySelector('p').getBoundingClientRect().y - o;
  const d = Math.max(4.6 * h / (bot - top) / 2 / t, W / 2 / t / camera.aspect); return [d, 1.25 - (.5 - (top + bot) / 2 / h) * 2 * t * d];
}

/* ================= luật chơi, phần chung ================= */
const MEDAL = '__MEDAL__';
let phase = 'none', won = 0, force = false, sayT, sumOn = false, medalAt = -1, medalN = 3, busy = 0;
const medalFrom = new V3(.1, 1, 2.1), medalTo = new V3(.1, 2.3, 2.5);
function say(text, ms = 0) { $('say').textContent = text; $('say').classList.add('on'); clearTimeout(sayT); if (ms) sayT = setTimeout(() => $('say').classList.remove('on'), ms) }
const hush = () => { clearTimeout(sayT); $('say').classList.remove('on') };
function sum(text, cls = '') { sumOn = !!text; $('sum').hidden = !text; $('sum').className = cls; if (!text) return; const e = $('sum'); e.innerHTML = text; e.style.fontSize = ''; const k = ($('view').clientWidth - 14) / e.offsetWidth; if (k < 1) e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * k * .94 + 'px' } // khung hẹp thì chữ tự nhỏ lại cho đủ
function shout(text, am = 'dung') { phat(am); const e = $('shout'); e.textContent = text; e.classList.remove('on'); e.style.fontSize = ''; const g = document.createRange(); g.selectNodeContents(e); const k = ($('view').clientWidth - 20) / (g.getBoundingClientRect().width * 1.12); if (k < 1) e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * k + 'px'; void e.offsetWidth; e.classList.add('on') }
function strokes(n) {
  let d = ''; for (let i = 0; i < n; i++) { const g = Math.floor(i / 5) * 58, j = i % 5; d += j < 4 ? `<line x1="${g + 9 + j * 11}" y1="5" x2="${g + 9 + j * 11}" y2="35" pathLength="1"/>` : `<line x1="${g + 2}" y1="31" x2="${g + 50}" y2="9" pathLength="1"/>` }
  return `<svg class="marks" viewBox="0 0 ${Math.max(1, Math.ceil(n / 5)) * 58} 40" role="img" aria-label="${n} vạch">${d}</svg>`;
}
const pips = n => `<svg class="face" viewBox="0 0 40 40" aria-hidden="true"><rect x="1" y="1" width="38" height="38" rx="10" fill="#fffdf6"/>${{ 1: '20,20', 2: '12,12 28,28', 3: '11,11 20,20 29,29', 4: '12,12 28,12 12,28 28,28', 5: '11,11 29,11 20,20 11,29 29,29', 6: '12,10 28,10 12,20 28,20 12,30 28,30' }[n].split(' ').map(q => { const [x, y] = q.split(','); return `<circle cx="${x}" cy="${y}" r="${n === 1 ? 6.5 : 4.3}" fill="${n === 1 || n === 4 ? '#e3364a' : '#2d3368'}"/>` }).join('')}</svg>`;
function drawMedals(pop) {
  $('medals').setAttribute('aria-label', `${won} trên 3 huy chương`);
  $('medals').innerHTML = [0, 1, 2].map(i => `<svg viewBox="0 0 40 48" class="${i < won ? (pop ? 'pop' : '') : 'off'}">${MEDAL}</svg>`).join('');
}
/* bảng vở ô ly: info [{name, css, icon}], mode wait | mark | fill | done */
function drawBoard(info, mode, tally, count, mine = -1) {
  $('board').dataset.mode = mode;
  $('rows').innerHTML = info.map((r, i) => {
    const num = mode === 'fill' ? `<div class="step"><button data-n="${i},-1" aria-label="${r.label ?? r.name} bớt 1">−</button><output>${count[i]}</output><button data-n="${i},1" aria-label="${r.label ?? r.name} thêm 1">+</button></div>` : mode === 'done' ? `<output>${tally[i]}</output>` : '<span class="blank">?</span>';
    return `<tr style="${r.css}" ${i === mine ? 'data-mine' : ''} ${mode === 'done' ? 'data-ok="true"' : ''}><td><button class="chip" data-c="${i}" aria-label="${r.label ?? r.name}" ${mode === 'mark' ? '' : 'disabled'}><span>${r.icon ?? '<i></i>'}${r.name}</span></button></td><td>${strokes(tally[i])}</td><td>${num}</td></tr>`;
  }).join('');
}
/* bấm trong bảng; next(i, nút) khi đánh dấu, check() trả về hàng sai đầu tiên hoặc -1 */
function wireBoard({ mark, count, tally, bad, good, max = 10 }) {
  $('play').addEventListener('click', e => {
    const c = e.target.closest('[data-c]'), n = e.target.closest('[data-n]');
    if (c && phase === 'mark') mark(+c.dataset.c, c);
    if (n) { const [i, d] = n.dataset.n.split(',').map(Number); count()[i] = Math.max(0, Math.min(max, count()[i] + d)); const tr = $('rows').children[i]; tr.querySelector('output').textContent = count()[i]; delete tr.dataset.ok }
    if (e.target.id === 'check') { const b = tally().map((v, i) => v === count()[i]); [...$('rows').children].forEach((r, i) => { r.dataset.ok = b[i] }); const k = b.indexOf(false); if (k >= 0) bad(k); else good() }
  });
}
const nope = html => { $('act').innerHTML = `<span class="no" role="alert">${html}</span>` };

/* ================= vòng lặp ================= */
let speed = 1; const clock = new THREE.Clock(), calls = { frame() {}, tick() {}, poster() {}, reset() {}, clear() {} };
/* máy yếu: hình giảm nét dần cho mượt; bóng đổ vẽ lại cách khung */
let khungHinh = 0, tb = .016, net = Math.min(devicePixelRatio, 2); renderer.shadowMap.autoUpdate = false;
function nhe(s) {
  renderer.shadowMap.needsUpdate = khungHinh++ % (tb > .024 ? 3 : 2) === 0; if (s > .25) return; tb += (s - tb) * .04;
  if (khungHinh > 90 && tb > .028 && net > 1) { net = Math.max(1, net - .35); renderer.setPixelRatio(net); calls.frame(); khungHinh = 0; tb = .016 }
}
function loop() {
  const s = clock.getDelta(), dt = Math.min(s, .05) * speed; now += dt; nhe(s);
  for (let i = later.length - 1; i >= 0; i--) if (now >= later[i][0]) later.splice(i, 1)[0][1]();
  const cam = calls.tick(dt) ?? camera; drops.update(dt, cam); stars.update(dt, cam);
  rings.forEach(m => { m.age += dt; const k = clamp(m.age / .55); m.visible = k < 1; m.scale.setScalar(.2 + m.size * out3(k)); m.material.opacity = .9 * (1 - k) });
  const beat = Math.floor(now * (medalAt >= 0 ? 10 : busy ? 6 : 1.6)) % 2;
  bulbs.forEach((m, i) => { m.emissiveIntensity = i === beat ? 1.9 : .15 });
  kick *= Math.exp(-dt * 6); G.cannon_l.scale.setScalar(1 + kick * .25); G.cannon_r.scale.setScalar(1 + kick * .25);
  bits.forEach((b, i) => {
    if (b.life > 0) {
      b.life -= dt; b.v.y -= 6.2 * dt; b.v.multiplyScalar(1 - 1.1 * dt); if (b.v.y < -1.5) b.v.y = -1.5;
      b.p.addScaledVector(b.v, dt); if (b.p.y < .03) { b.p.y = .03; b.v.set(0, 0, 0); b.w.set(0, 0, 0); b.r.x = Math.PI / 2 }
      M.position.copy(b.p); M.rotation.set(b.r.x += b.w.x * dt, b.r.y += b.w.y * dt, b.r.z); M.scale.setScalar(Math.min(1, b.life * 2));
    } else M.scale.setScalar(0);
    M.updateMatrix(); paper.setMatrixAt(i, M.matrix);
  });
  paper.instanceMatrix.needsUpdate = true; paper.visible = bits.some(b => b.life > 0);
  medals.forEach((m, i) => { // bật ra từ medalFrom, xoay chậm ở medalTo rồi thu nhỏ
    const t = now - medalAt - i * .18, e = out3(clamp(t / .6)), gone = clamp((t - 2.4) / .4);
    m.visible = medalAt >= 0 && i < medalN && t > 0 && gone < 1; if (!m.visible) return;
    m.position.lerpVectors(medalFrom, medalTo, e); m.position.x += (i - (medalN - 1) / 2) * .92 * e; m.position.y += Math.sin(Math.PI * e) * .35 + (medalN === 3 && i === 1 ? .2 * e : 0);
    m.scale.setScalar(Math.max(.001, (.1 + e * .52) * (1 - gone))); m.rotation.y = (1 - e) * 9 + Math.sin(t * 2.4 + i) * .3;
  });
  if (medalAt >= 0 && now - medalAt > 3.4) medalAt = -1;
  if (backAt && now > backAt) act('Idle');
  mixer.update(dt); if (pin) pin.rotation.z += dt * (clip === clips.Idle ? 3 : 8);
  renderer.render(scene, cam);
}
/* ---------- thanh xem thử ---------- */
function view(v) {
  document.body.dataset.view = v; later.length = 0; medalAt = -1; busy = 0; bits.forEach(b => { b.life = 0 }); drops.clear(); stars.clear(); sum(''); hush(); $('shout').classList.remove('on'); $('wipe').classList.remove('on'); phase = 'none'; document.body.classList.remove('picking', 'chosen'); calls.clear();
  document.querySelectorAll('#demo [data-go]').forEach(b => b.setAttribute('aria-pressed', b.dataset.go === v));
  $('luck').hidden = $('again').hidden = v !== 'play'; calls.frame();
  if (v === 'play') { act('Wave', 2); calls.reset() } else calls.poster();
}
document.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) view(g.dataset.go) });
$('luck').onclick = () => { force = !force; $('luck').setAttribute('aria-pressed', force) };
$('again').onclick = () => view('play');
function start() { new ResizeObserver(() => calls.frame()).observe(canvas); document.fonts.ready.then(() => calls.frame()); renderer.setAnimationLoop(loop); view('poster'); window.canhVat = scene; window.ready = true }
const screenOf = (v, el = canvas) => { const p = v.clone().project(camera), r = el.getBoundingClientRect(); return [r.x + (p.x + 1) / 2 * r.width, r.y + (1 - p.y) / 2 * r.height] };
