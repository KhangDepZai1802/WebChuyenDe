import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const $ = id => document.getElementById(id), D = Math.PI / 180, V3 = THREE.Vector3, Q4 = THREE.Quaternion;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, any = a => a[Math.floor(Math.random() * a.length)], wild = n => (Math.random() - .5) * n;
const ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, out3 = t => 1 - (1 - t) ** 3, clamp = t => Math.max(0, Math.min(1, t));
const NAMES = ['Chẵn', 'Lẻ'], GOAL = 5;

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
  if (o.material.metalness > .5) { o.material.metalness = .55; o.material.roughness = .32 }
});
scene.add(set.scene);
const bulbs = ['bulb_a', 'bulb_b'].map(n => { const m = new THREE.MeshStandardMaterial({ color: 0xfff0b8, emissive: 0xffb52e, roughness: .3 }); G[n].traverse(o => { if (o.isMesh) { o.material = m; o.castShadow = false } }); return m });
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
  kick = 1;
  bits.forEach((b, i) => {
    const s = i % 2 ? 1 : -1, g = guns[i % 2];
    b.life = 2.8 + Math.random() * 1.4; b.p.copy(g);
    b.v.set(-s * (.3 + Math.random() * 3), 5.4 + Math.random() * 3.2, -Math.random() * 2.4);
    b.r.set(Math.random() * 6, Math.random() * 6, 0); b.w.set(wild(9), wild(9), wild(9));
  });
}

/* ================= đường đua và hai thỏ ================= */
const X0 = -2.25, STEP = .9, LANE = .48, road = G.duong;
const turnRoad = (yaw, z) => { road.rotation.y = yaw; road.position.set(.05, 0, z) }; turnRoad(-.35, .55);
function plate(text, w, h, paint) { // chữ vẽ lên mặt phẳng
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w; c.height = h; paint(x, text, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
await document.fonts.load('800 80px "Baloo 2"', 'Chẵn Lẻ 12345').catch(() => {});
for (let i = 1; i <= GOAL; i++) for (const s of [-1, 1]) {
  const t = plate(String(i), 128, 128, (x, n) => { x.font = '800 104px "Baloo 2"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.strokeStyle = '#c23a28'; x.lineWidth = 12; x.lineJoin = 'round'; x.strokeText(n, 64, 72); x.fillText(n, 64, 72) });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(.52, .52), new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: .8 }));
  o.rotation.x = -Math.PI / 2; o.position.set(X0 + i * STEP, .1235, s * LANE); o.receiveShadow = true; road.add(o);
}
const TAG = ['#ec2f3e', '#2f6fe0'], GLOW = [0xffd02e, 0x5fd8ff];
function tagOf(i, mine) {
  return plate(NAMES[i], 320, 150, (x, n) => {
    x.lineWidth = 12; x.strokeStyle = mine ? '#ffc63a' : '#fff'; x.fillStyle = TAG[i];
    x.beginPath(); x.roundRect(12, 12, 296, 96, 48); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(140, 112); x.lineTo(180, 112); x.lineTo(160, 142); x.closePath(); x.fillStyle = mine ? '#ffc63a' : '#fff'; x.fill();
    x.font = '800 66px "Baloo 2"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(mine ? '★ ' + n : n, 160, 67);
  });
}
const runners = ['tho_a', 'tho_b'].map((id, i) => {
  const o = G[id], part = k => G[`${id}_${k}`]; road.add(o); o.rotation.order = 'YXZ'; o.scale.setScalar(.98);
  const maps = [tagOf(i, false), tagOf(i, true)], tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: maps[0], depthTest: false })); tag.scale.set(.86, .403, 1); tag.renderOrder = 9; road.add(tag);
  const trail = Array.from({ length: 6 }, (_, k) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, .035, .035), new THREE.MeshBasicMaterial({ color: k % 2 ? 0xffffff : GLOW[i], transparent: true, opacity: 0 })); m.position.set(0, .22 + k * .15, (k % 3 - 1) * .13); road.add(m); return m });
  return { i, o, tag, maps, trail, tai: [part('tai_l'), part('tai_r')], tay: [part('tay_l'), part('tay_r')], chan: [part('chan_l'), part('chan_r')], z: i ? LANE : -LANE, at: 0, x: X0, run: null, mood: '', since: 0, yaw: .95, fast: 0, phase: i * 1.7 };
});
const ribbon = G.ruy;
/* chân dung hai thỏ cho thẻ chọn */
const FACES = (() => {
  const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }), s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 20), l = new THREE.DirectionalLight(0xfff1d8, 2.2);
  r.setSize(300, 300); s.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture; s.environmentIntensity = .75; l.position.set(-2, 4, 5); s.add(l); cam.position.set(0, .95, 3.45); cam.lookAt(0, .72, 0);
  const all = runners.map(k => { const o = k.o.clone(); o.position.set(0, 0, 0); o.rotation.set(0, k.i ? -.28 : .28, 0); o.scale.setScalar(1); s.add(o); const arm = o.getObjectByName(`${k.o.name}_tay_${k.i ? 'l' : 'r'}`); arm.rotation.x = -2.3; r.render(s, cam); s.remove(o); return r.domElement.toDataURL('image/webp', .9) });
  r.dispose(); r.forceContextLoss(); return all;
})();
function place(a, b) { runners.forEach((r, i) => { r.at = i ? b : a; r.x = X0 + r.at * STEP; r.run = null; r.mood = ''; r.fast = 0 }); ribbon.visible = true }
function dash(i, then, steps = 1) { const r = runners[i]; r.run = { t: 0, from: r.x, to: X0 + (r.at + steps) * STEP, secs: calm ? .4 : .72 + (steps - 1) * .25, then }; r.at += steps }
function moveRunner(r, dt) {
  let hop = 0, lean = 0, swing = 0, arms = 0;
  if (r.run) {
    const k = r.run; k.t = Math.min(1, k.t + dt / k.secs); r.x = k.from + (k.to - k.from) * ease(k.t);
    const s = Math.sin(Math.PI * k.t); r.fast += (s - r.fast) * (1 - Math.exp(-dt * 20));
    swing = Math.sin(k.t * Math.PI * 5) * 1.15 * Math.min(1, s * 2); hop = Math.abs(Math.sin(k.t * Math.PI * 2.5)) * .20 * s; lean = .42 * s;
    if (r.x > 1.62) ribbon.visible = false;
    if (k.t === 1) { r.run = null; k.then?.() }
  } else r.fast *= Math.exp(-dt * 9);
  const t = now - r.since, beat = Math.sin(now * 3.2 + r.phase); let yaw = .95, squash = 1 + beat * .012, ear = beat * .05 - lean * 1.5;
  if (r.mood === 'win') { yaw = .30; hop = calm ? 0 : Math.abs(Math.sin(t * 5.2)) * .34; arms = 2.55 + Math.sin(t * 10) * .2; squash = 1 + (hop - .12) * .25; ear = -hop * .9 }
  if (r.mood === 'lose') { yaw = .55; arms = 1.15 + (calm ? 0 : Math.sin(t * 9) * .18); ear = -.35 }
  if (r.mood === 'pick') { hop = calm ? 0 : Math.max(0, Math.sin(now * 3.4 + r.phase * 2)) * .13; yaw = .45 }
  r.yaw += (yaw - r.yaw) * (1 - Math.exp(-dt * 8));
  r.o.position.set(r.x, .125 + hop, r.z); r.o.rotation.set(lean, r.yaw, 0); r.o.scale.set(.98 / Math.sqrt(squash), .98 * squash, .98 / Math.sqrt(squash));
  r.chan[0].rotation.x = swing; r.chan[1].rotation.x = -swing;
  r.tay[0].rotation.x = -swing * .9 - arms; r.tay[1].rotation.x = swing * .9 - arms;
  r.tai.forEach((e, k) => { e.rotation.x += (ear - e.rotation.x) * (1 - Math.exp(-dt * 12)); e.rotation.z = (k ? -1 : 1) * (.04 + (r.mood === 'lose' ? .35 : 0) + (Math.sin(now * 1.3 + r.phase + k) > .985 ? .18 : 0)) });
  r.tag.position.set(r.x + .05, 1.78 + hop, r.z);
  r.trail.forEach((m, k) => { const len = r.fast * (.7 + .35 * ((k * 37) % 5) / 4); m.visible = r.fast > .04; m.scale.x = Math.max(.01, len); m.position.x = r.x - .22 - len / 2; m.material.opacity = Math.min(.85, r.fast) });
}

/* ================= hai xí ngầu ================= */
const TRAY = new V3(-1.3, 0, 2.5), SMALL = .62; G.khay.position.copy(TRAY); G.khay.scale.setScalar(.82);
// mặt nào ở hướng nào khi chưa xoay: 1 trên, 6 dưới, 2 trước, 5 sau, 3 phải, 4 trái
const FACE = { 1: [0, 1, 0], 6: [0, -1, 0], 2: [0, 0, 1], 5: [0, 0, -1], 3: [1, 0, 0], 4: [-1, 0, 0] }, UP = new V3(0, 1, 0);
const flat = new Q4().setFromAxisAngle(new V3(1, 0, 0), Math.PI / 2), faceUp = n => n === 1 ? new Q4() : n === 6 ? new Q4().setFromAxisAngle(new V3(1, 0, 0), Math.PI) : new Q4().setFromUnitVectors(new V3(...FACE[n]), UP);
const dice = [-1, 1].map((s, i) => {
  const o = i ? G.xi.clone() : G.xi; scene.add(o); o.scale.setScalar(SMALL);
  return { o, s, n: i ? 5 : 2, home: new V3(TRAY.x + s * .39, .082 + SMALL / 2, TRAY.z + s * .06), rest: new Q4(), spin: new V3(), turns: 0, drift: new V3() };
});
const HOPS = [[2.5, .98], [.62, .46], [.17, .25]], FLY = HOPS.reduce((a, h) => a + h[1], 0);
let toss = null, lift = 0, wantLift = 0, hop = 2;
const settle = d => d.rest.setFromAxisAngle(UP, d.s * .22 + wild(.5)).multiply(faceUp(d.n));
dice.forEach(settle);
function roll(a, b, then) {
  wantLift = 0; toss = { t: 0, then };
  dice.forEach((d, i) => { d.n = i ? b : a; settle(d); d.spin.set(wild(2), wild(1), wild(2)).normalize(); d.turns = 11 + Math.random() * 5; d.drift.set(wild(.5) + d.s * .25, 0, wild(.5)) });
}
const dq = new Q4(), look = new Q4(), tmp = new V3(), side = new V3(), shown = new V3();
function moveDice(dt) {
  if (toss) toss.t += dt / (calm ? .35 : 1);
  lift += (wantLift - lift) * (1 - Math.exp(-dt * 9));
  // chỗ giơ ra trước ống kính: nằm trên khay, xoay mặt vừa ra về phía em
  side.setFromMatrixColumn(camera.matrixWorld, 0); shown.copy(TRAY).add(tmp.set(.34, .98, .55));
  look.setFromRotationMatrix(camera.matrixWorld);
  dice.forEach((d, i) => {
    let y = 0, k = 1;
    if (toss) {
      let t = toss.t - i * .07; k = clamp(t / FLY);
      for (const [h, s] of HOPS) { if (t < s) { if (t > 0) y = 4 * h * (t / s) * (1 - t / s); break } t -= s }
    } else if (phase === 'ready' && !calm) y = Math.max(0, Math.sin((now - hop) * 9 - i * 1.2)) * (now - hop < .7 ? .22 : 0);
    d.o.position.copy(d.home); d.o.position.addScaledVector(d.drift, Math.sin(Math.PI * k) * (toss ? 1 : 0)); d.o.position.y += y;
    d.o.quaternion.setFromAxisAngle(d.spin.lengthSq() ? d.spin : UP, (1 - k) ** 2 * d.turns).multiply(d.rest);
    if (lift > .002) {
      d.o.position.lerp(tmp.copy(shown).addScaledVector(side, d.s * .52), lift);
      dq.copy(look).multiply(flat).multiply(faceUp(d.n)); d.o.quaternion.slerp(dq, lift);
    }
    d.o.scale.setScalar(SMALL + lift * .16);
  });
  if (toss && toss.t > FLY + .22) { const f = toss.then; toss = null; f?.() }
  if (now > hop + 1.9) hop = now;
}

/* ================= máy quay ================= */
const camera = new THREE.PerspectiveCamera(30, 1, .1, 60);
function frame() {
  const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  const wide = w >= h, play = document.body.dataset.view === 'play', t = Math.tan(15 * D), tall = !play && !wide;
  let [W, H, x, y, up] = play ? (w / h > 1.75 ? [6.9, 3.7, .3, 1.05, .30] : wide ? [6.8, 4.3, .25, 1.1, .32] : [6.5, 4.3, .3, 1.3, .32]) : wide ? [9.6, 5.0, 0, 1.45, .24] : [6.2, 7, .35, 1.2, .34];
  let d = Math.max(H / 2 / t, W / 2 / t / camera.aspect);
  if (!play && wide) x = -d * t * camera.aspect * .25;
  if (tall) {
    const o = canvas.getBoundingClientRect().y, top = $('poster').querySelector('h1').getBoundingClientRect().bottom - o, bot = $('poster').querySelector('p').getBoundingClientRect().y - o;
    d = Math.max(4.6 * h / (bot - top) / 2 / t, W / 2 / t / camera.aspect); y = 1.25 - (.5 - (top + bot) / 2 / h) * 2 * t * d;
  }
  camera.position.set(x + .15, y + d * up, d + .6); camera.lookAt(x, y, .6); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  turnRoad(wide && !play ? 0 : -.35, wide && !play ? .35 : .55);
  if (wide && !play) { hero.position.set(3.45, 0, -.35); hero.scale.setScalar(1) } else { hero.position.set(3.25, 0, -.25); hero.scale.setScalar(.92) }
  hero.rotation.y = -.35;
}
new ResizeObserver(frame).observe(canvas); document.fonts.ready.then(frame);
const spotOf = (v, el, dy = 0) => { const p = tmp.copy(v).project(camera), b = el.parentElement.getBoundingClientRect(), w = el.offsetWidth; el.style.left = Math.max(w / 2 + 6, Math.min(b.width - w / 2 - 6, (p.x + 1) / 2 * b.width)) + 'px'; el.style.top = Math.min(b.height - el.offsetHeight - 6, (1 - p.y) / 2 * b.height + dy) + 'px' };

let medalAt = -1;
const clock = new THREE.Clock(), low = new V3();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), .05); now += dt;
  for (let i = later.length - 1; i >= 0; i--) if (now >= later[i][0]) later.splice(i, 1)[0][1]();
  runners.forEach(r => moveRunner(r, dt)); moveDice(dt);
  const beat = Math.floor(now * (medalAt >= 0 ? 10 : toss ? 6 : 1.6)) % 2;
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
  paper.instanceMatrix.needsUpdate = true;
  medals.forEach((m, i) => {
    const t = now - medalAt - i * .18, e = out3(clamp(t / .6)), gone = clamp((t - 2.6) / .4);
    m.visible = medalAt >= 0 && t > 0 && gone < 1; if (!m.visible) return;
    m.position.set((i - 1) * .92 * e + .1, 1.0 + e * (i === 1 ? 1.5 : 1.3), 2.1 + e * .4); m.scale.setScalar(Math.max(.001, (.1 + e * .52) * (1 - gone))); m.rotation.y = (1 - e) * 9 + Math.sin(t * 2.4 + i) * .3;
  });
  if (medalAt >= 0 && now - medalAt > 3.6) medalAt = -1;
  if (sumOn) { // cảnh thấp thì phép cộng nằm bên phải xí ngầu, khỏi che chấm
    const tight = canvas.clientHeight < 230; low.copy(shown); if (tight) low.addScaledVector(side, 1.95); else low.y -= .52;
    spotOf(low, $('sum'), tight ? -20 : 0);
  }
  if (backAt && now > backAt) act('Idle');
  mixer.update(dt); if (pin) pin.rotation.z += dt * (clip === clips.Idle ? 3 : 8);
  renderer.render(scene, camera);
});
function finish(i, prize) { const l = runners[1 - i], w = runners[i]; w.mood = 'win'; l.mood = 'lose'; w.since = l.since = now; boom(); act('Cheer', 3); if (prize) medalAt = now }

/* ================= luật chơi ================= */
const INFO = [{ name: 'Chẵn', css: '--k:#f23b4b;--d:#b51d33;--t:#fff' }, { name: 'Lẻ', css: '--k:#2f7be0;--d:#1c55a8;--t:#fff' }], MEDAL = '__MEDAL__';
let phase = 'none', guessWho = -1, turn = 0, tally = [0, 0], nums = [0, 0], miss = 0, won = 0, count = [0, 0], force = false, sayT, sumOn = false;
const parity = () => (nums[0] + nums[1]) % 2;
function say(text, ms = 0) { $('say').textContent = text; $('say').classList.add('on'); clearTimeout(sayT); if (ms) sayT = setTimeout(() => $('say').classList.remove('on'), ms) }
const hush = () => { clearTimeout(sayT); $('say').classList.remove('on') };
function sum(text, cls = '') { sumOn = !!text; $('sum').hidden = !text; $('sum').className = cls; if (text) $('sum').innerHTML = text }
function shout(text) { const e = $('shout'); e.textContent = text; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on') }
function strokes(n) {
  let d = ''; for (let i = 0; i < n; i++) { const g = Math.floor(i / 5) * 58, j = i % 5; d += j < 4 ? `<line x1="${g + 9 + j * 11}" y1="5" x2="${g + 9 + j * 11}" y2="35" pathLength="1"/>` : `<line x1="${g + 2}" y1="31" x2="${g + 50}" y2="9" pathLength="1"/>` }
  return `<svg class="marks" viewBox="0 0 ${Math.max(1, Math.ceil(n / 5)) * 58} 40" role="img" aria-label="${n} vạch">${d}</svg>`;
}
function draw(pop) {
  const mode = { mark: 'mark', fill: 'fill', end: 'done' }[phase] ?? 'wait', pick = phase === 'pick';
  document.body.classList.toggle('picking', pick);
  $('leftText').textContent = pick ? 'Đoán trước khi đua' : phase === 'fill' || phase === 'end' ? `Xong sau ${turn} lần tung` : `Lần tung thứ ${turn + (phase === 'ready' || phase === 'roll' ? 1 : 0)}`;
  $('mine').innerHTML = pick ? 'Đoán đúng: 3 huy chương' : `Em chọn <b style="${INFO[guessWho]?.css}">Thỏ ${INFO[guessWho]?.name}</b>`;
  $('medals').setAttribute('aria-label', `${won} trên 3 huy chương`);
  $('medals').innerHTML = [0, 1, 2].map(i => `<svg viewBox="0 0 40 48" class="${i < won ? (pop ? 'pop' : '') : 'off'}">${MEDAL}</svg>`).join('');
  $('pick').innerHTML = pick ? INFO.map((r, i) => `<button data-pick="${i}" style="${r.css}"><img src="${FACES[i]}" alt=""><strong>Thỏ ${r.name}</strong><span>chạy khi tổng ${r.name.toLowerCase()}</span></button>`).join('') : '';
  $('board').dataset.mode = mode;
  $('rows').innerHTML = INFO.map((r, i) => {
    const num = mode === 'fill' ? `<div class="step"><button data-n="${i},-1" aria-label="${r.name} bớt 1">−</button><output>${count[i]}</output><button data-n="${i},1" aria-label="${r.name} thêm 1">+</button></div>` : mode === 'done' ? `<output>${tally[i]}</output>` : '<span class="blank">?</span>';
    return `<tr style="${r.css}" ${mode === 'done' ? 'data-ok="true"' : ''}><td><button class="chip" data-c="${i}" ${mode === 'mark' ? '' : 'disabled'}><span><i></i>${r.name}</span></button></td><td>${strokes(tally[i])}</td><td>${num}</td></tr>`;
  }).join('');
  $('act').innerHTML = pick ? 'Em đoán thỏ nào về đích trước?' : phase === 'ready' ? 'Em chạm vào hai xí ngầu để tung nhé!' : phase === 'roll' ? 'Xí ngầu đang tung…'
    : phase === 'mark' ? `${nums[0]} + ${nums[1]} bằng mấy? Tổng đó chẵn hay lẻ? Em chạm vào bảng.` : phase === 'run' ? `Thỏ ${NAMES[parity()]} tiến một bước!` : phase === 'win' ? 'Có thỏ về đích rồi!'
    : phase === 'fill' ? '<button class="main" id="check">Kiểm tra</button>' : phase === 'end' ? `Chẵn ${tally[0]} + lẻ ${tally[1]} = ${turn} lần tung` : '';
}
function reset() {
  turn = 0; tally = [0, 0]; count = [0, 0]; won = 0; guessWho = -1; phase = 'pick'; place(0, 0); runners.forEach(r => { r.mood = 'pick'; r.tag.material.map = r.maps[0] });
  hush(); sum(''); wantLift = 0; draw();
}
function choose(i) { if (phase !== 'pick') return; guessWho = i; runners.forEach(r => { r.mood = ''; r.tag.material.map = r.maps[+(r.i === i)] }); act('Wave', 1.6); say(`Cố lên, Thỏ ${NAMES[i]} ơi!`, 1800); phase = 'ready'; hop = now; draw() }
function throwDice() {
  if (phase !== 'ready') return; phase = 'roll'; hush(); draw();
  do nums = [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)]; while (force && parity() !== guessWho);
  roll(...nums, () => { wantLift = 1; turn++; miss = 0; at(.35, () => { phase = 'mark'; sum(`${nums[0]} + ${nums[1]} = <b>?</b>`); draw() }) });
}
function mark(i, el) {
  if (i !== parity()) {
    miss++; el.dataset.miss = miss % 2;
    $('act').innerHTML = `<span class="no" role="alert">${miss < 2 ? `Em cộng lại nhé: ${nums[0]} + ${nums[1]} bằng mấy?` : 'Số chẵn là 2, 4, 6, 8, 10, 12. Em xem lại tổng nhé!'}</span>`; return;
  }
  tally[i]++; phase = 'run'; sum(`${nums[0]} + ${nums[1]} = <b>${nums[0] + nums[1]}</b>, số ${NAMES[i].toLowerCase()}!`, 'ok'); draw();
  at(.75, () => { wantLift = 0; at(.25, () => sum('')); dash(i, () => {
    if (runners[i].at < GOAL) { act('Wave', 1.2); phase = 'ready'; hop = now; draw(); return }
    phase = 'win'; const right = i === guessWho; if (right) won = 3; draw(right); finish(i, right); shout(right ? 'Đoán đúng rồi!' : `Thỏ ${NAMES[i]} vô địch!`);
    at(3.4, () => { phase = 'fill'; draw(); say(right ? 'Em được 3 huy chương! Giờ đếm vạch rồi điền số lần nhé.' : 'Lần này đoán chưa trúng, không sao! Em đếm vạch rồi điền số lần nhé.') });
  }) });
}
const ray = new THREE.Raycaster(), pt = new THREE.Vector2(), c0 = new V3();
function under(e) {
  const r = canvas.getBoundingClientRect(); ray.setFromCamera(pt.set((e.clientX - r.x) / r.width * 2 - 1, 1 - (e.clientY - r.y) / r.height * 2), camera);
  const near = (v, d) => ray.ray.distanceToPoint(v) < d;
  if (phase === 'ready' && near(c0.copy(TRAY).setY(.35), 1.05)) return 'dice';
  if (phase === 'pick') { let best = -1, s = .62; for (const k of runners) { k.o.getWorldPosition(c0); c0.y += .7; const d = ray.ray.distanceToPoint(c0); if (d < s) { s = d; best = k.i } } if (best >= 0) return best }
  return null;
}
canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') canvas.style.cursor = under(e) === null ? '' : 'pointer' });
canvas.addEventListener('click', e => { const u = under(e); if (u === 'dice') throwDice(); else if (u !== null) choose(u) });
$('play').addEventListener('click', e => {
  const p = e.target.closest('[data-pick]'), c = e.target.closest('[data-c]'), n = e.target.closest('[data-n]');
  if (p) choose(+p.dataset.pick);
  if (c && phase === 'mark') mark(+c.dataset.c, c);
  if (n) { const [i, d] = n.dataset.n.split(',').map(Number); count[i] = Math.max(0, Math.min(10, count[i] + d)); const tr = $('rows').children[i]; tr.querySelector('output').textContent = count[i]; delete tr.dataset.ok }
  if (e.target.id === 'check') {
    const bad = [0, 1].filter(i => count[i] !== tally[i]); [...$('rows').children].forEach((r, i) => { r.dataset.ok = !bad.includes(i) });
    if (bad.length) say(`Em đếm lại vạch của ô ${NAMES[bad[0]]} nhé!`); else { phase = 'end'; draw(); boom(); act('Cheer', 3); say('Bảng đúng hết rồi, em giỏi lắm!') }
  }
});

/* ================= thanh xem thử ================= */
let show = 0;
function posterLoop() {
  const i = show++ % 2; place(i ? 2 : 3, i ? 3 : 2); runners.forEach(r => { r.tag.material.map = r.maps[0] }); act('Wave', 2.6); wantLift = 0;
  at(.7, () => roll(...(i ? [3, 4] : [2, 6]), () => { wantLift = 1; at(1.1, () => { wantLift = 0;
    dash(1 - i, () => dash(i, () => dash(i, () => { finish(i, true); at(4.2, posterLoop) }))) }) }));
}
function view(v) {
  document.body.dataset.view = v; later.length = 0; toss = null; medalAt = -1; bits.forEach(b => { b.life = 0 }); sum(''); hush(); $('shout').classList.remove('on'); phase = 'none';
  document.querySelectorAll('#demo [data-go]').forEach(b => b.setAttribute('aria-pressed', b.dataset.go === v));
  $('luck').hidden = $('again').hidden = v !== 'play'; frame();
  if (v === 'play') { act('Wave', 2); reset() } else posterLoop();
}
document.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) view(g.dataset.go) });
$('luck').onclick = () => { force = !force; $('luck').setAttribute('aria-pressed', force) };
$('again').onclick = () => view('play');
view('poster'); window.ready = true;
window.dbg = { get s() { return { phase, turn, nums: [...nums], tally: [...tally], at: runners.map(r => r.at), won, guessWho, parity: parity() } }, tray() { const p = TRAY.clone().setY(.35).project(camera), r = canvas.getBoundingClientRect(); return [r.x + (p.x + 1) / 2 * r.width, r.y + (1 - p.y) / 2 * r.height] } };
