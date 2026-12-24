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
  if (o.material.name === 'Gold') { o.material.metalness = .55; o.material.roughness = .32 }
  if (o.material.name === 'Silver') { o.material.metalness = .5; o.material.roughness = .3 }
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
const TAG = ['#ec2f3e', '#2f6fe0'];
function tagOf(i, mine) {
  return plate(NAMES[i], 320, 150, (x, n) => {
    x.lineWidth = 12; x.strokeStyle = mine ? '#ffc63a' : '#fff'; x.fillStyle = TAG[i];
    x.beginPath(); x.roundRect(12, 12, 296, 96, 48); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(140, 112); x.lineTo(180, 112); x.lineTo(160, 142); x.closePath(); x.fillStyle = mine ? '#ffc63a' : '#fff'; x.fill();
    x.font = '800 66px "Baloo 2"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(mine ? '★ ' + n : n, 160, 67);
  });
}
/* ================= tia điện =================
   Mỗi tia là một dải mỏng luôn quay mặt về máy quay: lõi trắng, thân màu, viền đậm để nổi trên nền sáng.
   Loại 0 là sét vàng cam (Thỏ Chẵn), loại 1 là tia bạc xanh (Thỏ Lẻ). */
const zapMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide,
  vertexShader: 'attribute vec3 k; varying vec3 v; void main() { v = k; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec3 v; void main() {
    float d = abs(v.x); vec3 mid = v.y < .5 ? vec3(1., .62, .02) : vec3(.30, .72, 1.), rim = v.y < .5 ? vec3(1., .13, 0.) : vec3(.04, .19, .95);
    vec3 c = mix(mid, rim, smoothstep(.42, .72, d)); c = mix(vec3(1.), c, smoothstep(.20, .36, d));
    gl_FragColor = vec4(c, v.z * smoothstep(1., .55, d)); #include <colorspace_fragment>
  }`.replace('; #include', ';\n#include'),
});
class Zap {
  constructor(scene) {
    this.max = 2600; this.list = []; this.pos = new Float32Array(this.max * 9); this.k = new Float32Array(this.max * 9);
    const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('k', new THREE.BufferAttribute(this.k, 3));
    const m = new THREE.Mesh(g, zapMat); m.frustumCulled = false; m.renderOrder = 5; scene.add(m);
  }
  add(o) { if (this.list.length < 90) this.list.push({ w: .03, amp: .08, life: .15, n: 9, age: 0, next: 0, kind: 0, soft: false, ...o }) }
  update(dt, cam) {
    let c = 0; const P = this.pos, K = this.k, a = new V3(), b = new V3(), s0 = new V3(), s1 = new V3(), dir = new V3(), eye = new V3();
    const put = (p, s, w, e, kind, al) => { P[c * 3] = p.x + s.x * w * e; P[c * 3 + 1] = p.y + s.y * w * e; P[c * 3 + 2] = p.z + s.z * w * e; K[c * 3] = e; K[c * 3 + 1] = kind; K[c * 3 + 2] = al; c++ };
    this.list = this.list.filter(z => (z.age += dt) < z.life);
    for (const z of this.list) {
      if (!z.jit || now > z.next) { z.next = now + .045; z.jit = Array.from({ length: z.n + 1 }, (_, i) => new V3(wild(2), wild(2), wild(2)).multiplyScalar(z.amp * (i && i < z.n ? 1 : .15))) }
      const pts = z.jit.map((j, i) => z.path(i / z.n, new V3()).add(j)), al = Math.min(1, (z.life - z.age) / (z.life * .5));
      const sides = pts.map((p, i) => { dir.copy(pts[Math.min(z.n, i + 1)]).sub(pts[Math.max(0, i - 1)]); eye.copy(cam.position).sub(p); return new V3().crossVectors(dir, eye).normalize() });
      const wide = i => z.w * (.35 + .65 * Math.sin(Math.PI * Math.min(1, i / z.n * .92 + .08))) * (z.soft ? 1 : .6 + .4 * al);
      for (let i = 0; i < z.n && c + 6 <= this.max * 3; i++) {
        a.copy(pts[i]); b.copy(pts[i + 1]); s0.copy(sides[i]); s1.copy(sides[i + 1]); const u = wide(i), v = wide(i + 1);
        put(a, s0, u, -1, z.kind, al); put(b, s1, v, -1, z.kind, al); put(b, s1, v, 1, z.kind, al); put(a, s0, u, -1, z.kind, al); put(b, s1, v, 1, z.kind, al); put(a, s0, u, 1, z.kind, al);
      }
    }
    this.g.setDrawRange(0, c); this.g.attributes.position.needsUpdate = this.g.attributes.k.needsUpdate = true;
  }
}

/* sân khấu chọn thỏ: một cảnh riêng, hai thỏ được mượn sang đứng đối đầu */
const duel = new THREE.Scene(), eye2 = new THREE.PerspectiveCamera(24, 1, .1, 40); duel.environment = scene.environment; duel.environmentIntensity = .7;
const lamp = new THREE.DirectionalLight(0xfff4e2, 2.2); lamp.position.set(-1.6, 5, 5); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.radius = 4; lamp.shadow.normalBias = .02;
Object.assign(lamp.shadow.camera, { left: -3, right: 3, top: 3, bottom: -2 }); duel.add(lamp);
const sky = new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false, uniforms: { t: { value: 0 }, split: { value: .5 }, asp: { value: 1 }, hit: { value: 0 }, hot: { value: new THREE.Vector2() }, pa: { value: new THREE.Vector2(.25, .5) }, pb: { value: new THREE.Vector2(.75, .5) } },
  vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 1., 1.); }',
  fragmentShader: `varying vec2 u; uniform float t, split, asp, hit; uniform vec2 pa, pb, hot;
  float h(float n) { return fract(sin(n * 127.1) * 43758.5453); }
  float jag(float y, float s) { float i = floor(y); return mix(h(i + s), h(i + 1. + s), fract(y)) - .5; }
  void main() {
    vec2 q = vec2(u.x * asp, u.y); float s = floor(t * 13.);
    float d = q.x - split * asp - (u.y - .5) * .20 - jag(u.y * 8., s) * .10 - jag(u.y * 21., s + 7.) * .04;
    bool L = d < 0.; vec2 v = q - (L ? pa : pb) * vec2(asp, 1.); float r = length(v), an = atan(v.y, v.x);
    vec3 deep = L ? vec3(.80, .022, .045) : vec3(.012, .11, .62), lit = L ? vec3(1., .50, .10) : vec3(.30, .78, 1.);
    vec3 c = mix(lit, deep, smoothstep(.02, .80, r - (L ? hot.x : hot.y) * .18));
    c = mix(c, lit, .26 * smoothstep(-.12, .12, sin(an * 12. + (L ? .4 : -.4) * t)) * smoothstep(.12, .5, r));
    vec2 g = fract(q * 24.) - .5; c = mix(c, deep * .55, .4 * smoothstep(.03, -.03, length(g) - .46 * (1. - u.y * 2.6)));
    float w = abs(d); c = mix(c, L ? vec3(1., .55, .02) : vec3(.35, .85, 1.), .9 * exp(-w * 30.)); c = mix(c, vec3(1.), smoothstep(.016, .009, w));
    gl_FragColor = vec4(mix(c, vec3(1.), hit), 1.);
    #include <colorspace_fragment>
  }`,
});
const skyMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), sky); skyMesh.frustumCulled = false; skyMesh.renderOrder = -9; duel.add(skyMesh);
const zaps = [new Zap(scene), new Zap(duel)];
const stands = [0xffc93a, 0xdfe9f7].map((c, i) => {
  const g = new THREE.Group(), add = (r, h, y, m) => { const k = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.05, h, 56), m); k.position.y = y; k.receiveShadow = true; g.add(k) };
  add(.60, .07, -.155, new THREE.MeshStandardMaterial({ color: i ? 0x173a8c : 0x8f0f1f, roughness: .5 })); add(.55, .06, -.09, new THREE.MeshStandardMaterial({ color: c, roughness: .3, metalness: .3 })); add(.49, .062, -.031, new THREE.MeshStandardMaterial({ color: i ? 0x3f8dff : 0xf4434f, roughness: .5 }));
  duel.add(g); return g;
});

const ghostMat = c => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { c: { value: new THREE.Color(c) }, a: { value: 0 } },
  vertexShader: 'varying float f; void main() { vec4 p = modelViewMatrix * vec4(position, 1.); f = 1. - abs(dot(normalize(normalMatrix * normal), normalize(-p.xyz))); gl_Position = projectionMatrix * p; }',
  fragmentShader: 'uniform vec3 c; uniform float a; varying float f; void main() { gl_FragColor = vec4(mix(c, vec3(1.), f * .35), a * (.42 + .58 * f));\n#include <colorspace_fragment>\n}',
});
const runners = ['tho_a', 'tho_b'].map((id, i) => {
  const o = G[id], part = k => G[`${id}_${k}`]; road.add(o); o.rotation.order = 'YXZ';
  const maps = [tagOf(i, false), tagOf(i, true)], tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: maps[0], depthTest: false })); tag.scale.set(.86, .403, 1); tag.renderOrder = 9; road.add(tag);
  const nodes = []; o.traverse(n => nodes.push(n));
  const ghosts = Array.from({ length: i ? 5 : 3 }, () => { const g = o.clone(), mat = ghostMat(i ? 0xb9d2f5 : 0xff2a1c), list = []; g.traverse(n => { list.push(n); if (n.isMesh) { n.material = mat; n.castShadow = n.receiveShadow = false; n.renderOrder = 4 } }); g.visible = false; road.add(g); return { g, mat, list, age: 9, life: .4 } });
  const kinh = part('kinh');
  return { i, o, tag, maps, nodes, ghosts, next: 0, dau: part('dau'), mat: part('mat'), kinh, k0: kinh?.position.clone(), lens: 0, tai: [part('tai_l'), part('tai_r')], tay: [part('tay_l'), part('tay_r')], chan: [part('chan_l'), part('chan_r')], z: i ? LANE : -LANE, at: 0, x: X0, tail: X0, run: null, mood: '', since: 0, yaw: .95, spark: 0, phase: i * 1.7 };
});
const ribbon = G.ruy;
function ghost(r, life = .4, a = .8) { // để lại một bóng mờ đúng dáng hiện tại
  const h = r.ghosts[r.next++ % r.ghosts.length]; h.age = 0; h.life = life; h.top = a; h.g.visible = true; r.o.parent.add(h.g);
  r.nodes.forEach((n, k) => { h.list[k].position.copy(n.position); h.list[k].quaternion.copy(n.quaternion); h.list[k].scale.copy(n.scale) });
}
const fadeGhosts = dt => runners.forEach(r => r.ghosts.forEach(h => { h.age += dt; h.g.visible = h.age < h.life; h.mat.uniforms.a.value = h.top * (1 - h.age / h.life) * clamp(h.g.position.distanceTo(r.o.position) / .5 - .25) }));
const zapOf = r => zaps[+(r.o.parent === duel)];
function wrap(r, big = 1) { // một tia bò quanh người thỏ
  const a = Math.random() * 6.3, y = .15 + Math.random() * .75, da = 1 + Math.random() * 1.3, dy = wild(.7);
  zapOf(r).add({ kind: r.i, w: .022 * big, amp: .055, life: .16, n: 8, path: (t, v) => { const Y = y + dy * t, R = Y > .52 ? .43 : .30; return r.o.localToWorld(v.set(Math.cos(a + da * t) * R, Y, Math.sin(a + da * t) * R)) } });
}
function burst(r, n, len, w = .03) { // tia toé ra quanh chân
  const c = r.o.getWorldPosition(new V3());
  for (let k = 0; k < n; k++) { const a = k / n * 6.3 + wild(.5), l = len * (.6 + Math.random() * .6), up = .1 + Math.random() * .5; zapOf(r).add({ kind: r.i, w, amp: .07, life: .22 + Math.random() * .14, n: 6, path: (t, v) => v.set(c.x + Math.cos(a) * l * t, c.y + .05 + up * l * t * (1.2 - t), c.z + Math.sin(a) * l * t) }) }
}
/* vòng chấn động trên sàn */
const waves = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(.78, 1, 48), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.visible = false; m.age = 9; return m });
let waveAt = 0; function wave(r, size) { const m = waves[waveAt++ % 3]; r.o.parent.add(m); m.position.set(r.o.position.x, (r.o.parent === duel ? .01 : .14), r.o.position.z); m.age = 0; m.size = size; m.material.color.set(r.i ? 0xd6f0ff : 0xffe14a) }
/* giọt nước đứng yên giữa không trung khi Thỏ Lẻ lướt qua */
const DROPS = 46, drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 9), new THREE.MeshStandardMaterial({ color: 0xc4e6ff, metalness: .35, roughness: .06, envMapIntensity: 1.6 }), DROPS), wet = Array.from({ length: DROPS }, () => ({ age: 9, p: new V3(), v: new V3(), s: .02 })); drops.frustumCulled = false;
let dropAt = 0, hang = 0;
function sprinkle(r, spread) { const d = wet[dropAt++ % DROPS]; r.o.parent.add(drops); d.age = 0; d.s = .018 + Math.random() * .034; d.p.set(r.o.position.x + wild(spread), .18 + Math.random() * 1.15 + r.o.position.y * .5, r.o.position.z + wild(.9)); d.v.set(wild(.25), .1, wild(.25)) }
function moveSparks(dt, cam, z) {
  fadeGhosts(dt); hang = Math.max(0, hang - dt);
  waves.forEach(m => { m.age += dt; const k = m.age / .5; m.visible = k < 1; m.scale.setScalar(.2 + m.size * out3(clamp(k))); m.material.opacity = .9 * (1 - clamp(k)) });
  wet.forEach((d, i) => { d.age += dt; if (!hang) { d.v.y -= 5 * dt; d.p.addScaledVector(d.v, dt) } else d.p.addScaledVector(d.v, dt * .12); M.position.copy(d.p); M.rotation.set(0, 0, 0); M.scale.setScalar(d.age < 1.8 && d.p.y > .1 ? d.s * Math.min(1, d.age * 14) : 0); M.updateMatrix(); drops.setMatrixAt(i, M.matrix) }); drops.instanceMatrix.needsUpdate = true;
  z.update(dt, cam);
}
function place(a, b) { runners.forEach((r, i) => { r.at = i ? b : a; r.x = r.tail = X0 + r.at * STEP; r.run = null; r.mood = ''; road.add(r.o); r.ghosts.forEach(h => { h.age = 9 }) }); ribbon.visible = true }
/* lấy đà, vụt đi, phanh lại */
const CHARGE = .42, GO = .30, BRAKE = .42;
function dash(i, then, steps = 1) { const r = runners[i]; r.run = { t: 0, from: r.x, to: X0 + (r.at + steps) * STEP, then, mark: 0 }; r.spark = 0; r.at += steps }
const glow = new THREE.PointLight(0xffc233, 0, 3.2, 1.4); road.add(glow);
let power = 0; // thỏ đang bung sức thì cảnh tối lại cho tia điện nổi lên
/* dáng chung: đầu, tai, mắt, kính */
function pose(r, dt, { swing = 0, arms = [0, 0], ear = 0, nod = 0, tilt = 0, look = 0, droop = 0, lens = 0 }) {
  const e = 1 - Math.exp(-dt * 14); r.chan[0].rotation.x = swing; r.chan[1].rotation.x = -swing;
  r.tay.forEach((h, k) => { h.rotation.x += ((k ? swing : -swing) * .9 - arms[k] - h.rotation.x) * (swing ? 1 : e); h.rotation.z = (k ? 1 : -1) * Math.max(0, arms[k] - 1.6) * .22 });
  r.tai.forEach((t, k) => { t.rotation.x += (ear - t.rotation.x) * e; t.rotation.z = (k ? -1 : 1) * (droop + (Math.sin(now * 1.3 + r.phase + k) > .985 ? .18 : 0)) });
  r.dau.rotation.x += (nod - r.dau.rotation.x) * e; r.dau.rotation.z += (tilt - r.dau.rotation.z) * e; r.dau.rotation.y += (look - r.dau.rotation.y) * e;
  const b = (now + r.phase * 2.1) % 3.4; r.mat.scale.y = b < .13 ? .12 : 1;
  if (r.kinh) { r.lens += (lens - r.lens) * (1 - Math.exp(-dt * 18)); const k = r.lens; r.kinh.position.set(r.k0.x, r.k0.y - .098 * k + Math.sin(Math.PI * k) * .03, r.k0.z + .02 * k); r.kinh.rotation.x = .36 * k; r.kinh.scale.setScalar(1 + .10 * k) }
}
function moveRunner(r, dt) {
  let hop = 0, lean = 0, swing = 0, shake = 0, arms = [0, 0], lens = 0; const t = now - r.since, beat = Math.sin(now * 3.2 + r.phase); let yaw = .95, squash = 1 + beat * .012, ear = beat * .05, nod = 0, droop = .04, look = -.25;
  if (r.run) {
    const k = r.run; k.t += dt; const T = calm ? { c: .05, g: .35, b: .05 } : { c: CHARGE, g: GO, b: BRAKE }, c = clamp(k.t / T.c), g = clamp((k.t - T.c) / T.g), b = clamp((k.t - T.c - T.g) / T.b);
    yaw = 1.12; look = -.12; r.x = k.from + (k.to - k.from) * ease(g);
    if (g < 1) r.tail = k.from - 1.15 * g; else r.tail += (r.x - r.tail) * (1 - Math.exp(-dt * 7));
    if (!g) { squash = 1 - .13 * out3(c); lean = .34 * c; arms = r.i ? [.2, 2.1 * Math.sin(Math.PI * c)] : [-.9 * c, .9 * c]; shake = r.i || calm ? 0 : c * .022; lens = r.i && c > .35 ? 1 : 0; ear = -.5 * c }
    else if (!b) { lean = r.i ? .42 : .66; swing = Math.sin(k.t * 46) * 1.25; ear = -1.25; squash = 1.04; lens = 1; hop = .05 }
    else { const q = Math.sin(Math.PI * Math.min(1, b * 1.5)); lean = -.30 * q; ear = .55 * q; squash = 1 - .09 * q; arms = [.7 * q, .7 * q]; lens = b < .55 ? 1 : 0 }
    if (!calm) {
      power += ((b ? 0 : 1) - power) * (1 - Math.exp(-dt * (b ? 5 : 9)));
      if (!g && now > r.spark) { r.spark = now + (r.i ? .07 : .028); wrap(r, 1.15) }
      if (g && !k.mark) { k.mark = 1; burst(r, r.i ? 6 : 10, r.i ? .55 : .85); wave(r, .8); trails(r); if (r.i) hang = .75 }
      if (g && !b && now > r.spark) { r.spark = now + .042; ghost(r, r.i ? .70 : .42, 1); if (r.i) for (let n = 0; n < 5; n++) sprinkle(r, .5) }
      if (b && k.mark === 1) { k.mark = 2; burst(r, r.i ? 7 : 12, r.i ? .6 : .95, .034); wave(r, 1.15) }
      if (b && b < .7 && now > r.spark) { r.spark = now + .06; wrap(r) }
    }
    if (r.x > 1.62) ribbon.visible = false;
    if (b === 1) { r.run = null; r.tail = r.x; k.then?.() }
  } else if (!calm && now > r.spark) { r.spark = now + (r.mood === 'win' ? .05 : 1.1 + Math.random() * 2.2); if (r.mood !== 'lose') wrap(r, r.mood === 'win' ? 1 : .8) }
  if (r.mood === 'win') { yaw = .30; look = 0; hop = calm ? 0 : Math.abs(Math.sin(t * 5.2)) * .34; arms = [2.55 + Math.sin(t * 10) * .2, 2.55 - Math.sin(t * 10) * .2]; squash = 1 + (hop - .12) * .25; ear = -hop * .9; nod = -.12; lens = 0 }
  if (r.mood === 'lose') { yaw = .55; look = .2; const w = calm ? 0 : Math.sin(t * 9) * .18; arms = [1.15 + w, 1.15 + w]; ear = -.3; droop = .30; nod = .12 }
  r.yaw += (yaw - r.yaw) * (1 - Math.exp(-dt * 10));
  r.o.position.set(r.x + wild(shake * 2), .125 + hop, r.z + wild(shake)); r.o.rotation.set(lean, r.yaw, 0); r.o.scale.set(1.04 / Math.sqrt(squash), 1.04 * squash, 1.04 / Math.sqrt(squash));
  pose(r, dt, { swing, arms, ear, nod: nod - lean * .5, look, droop, lens });
  r.tag.position.set(r.x + .05, (r.i ? 1.80 : 2.06) + hop, r.z);
}
function trails(r) { // vệt sau lưng: Thỏ Chẵn là sét gãy khúc, Thỏ Lẻ là dải bạc lượn mượt
  const n = r.i ? 9 : 8;
  for (let k = 0; k < n; k++) {
    const y = .20 + k * (r.i ? .125 : .135), z = (k % 3 - 1) * .15, f = Math.random() * 6;
    zaps[0].add({ kind: r.i, soft: !!r.i, w: r.i ? .030 + (k % 3) * .012 : .050 + (k % 3) * .014, amp: r.i ? 0 : .105, life: GO + .55, n: r.i ? 16 : 11, path: (t, v) => road.localToWorld(v.set(r.x - .12 - (r.x - r.tail + (k % 2) * .12) * t, y + (r.i ? Math.sin(t * 7 + f + now * 16) * .035 : 0), r.z + z * (1 + t * .5))) });
  }
}

/* ---------- sân khấu chọn thỏ ---------- */
let arena = false, chosen = -1, picked = 0, over = -1, gap = 1, spanW = 4, jolt = 0, struck = false;
function openArena() {
  arena = true; chosen = -1; struck = false; jolt = 0; sky.uniforms.hit.value = 0;
  runners.forEach(r => { duel.add(r.o); r.run = null; r.mood = ''; r.ax = (r.i ? 1 : -1) * gap; r.as = 1; r.ay = 0; r.spark = now + .5; r.ghosts.forEach(h => { h.age = 9 }) }); frame();
}
function moveArena(dt) {
  const U = sky.uniforms, e = 1 - Math.exp(-dt * 7), t = now - picked; U.t.value = now;
  U.split.value += ((chosen < 0 ? .5 : chosen ? .20 : .80) - U.split.value) * e; U.hit.value *= Math.exp(-dt * 7); jolt *= Math.exp(-dt * 7);
  U.hot.value.set(+(over === 0 || chosen === 0), +(over === 1 || chosen === 1));
  runners.forEach(r => {
    const s = r.i ? 1 : -1, me = chosen === r.i, out = chosen >= 0 && !me; let hop = 0, spin = 0, arms = [0, 0], squash = 1, ear = 0, nod = 0, tilt = 0, lens = 0, droop = .04, swing = 0;
    const X = chosen < 0 ? s * gap : me ? -s * -.10 * spanW : s * Math.min(.385 * spanW, spanW / 2 - .47), S = chosen < 0 ? (over === r.i ? 1.07 : 1) : me ? 1.16 : .72;
    r.ax += (X - r.ax) * e; r.as += (S - r.as) * e;
    if (chosen < 0) {
      const b = now * (r.i ? 5.2 : 9);
      if (r.i) { nod = Math.max(0, Math.sin(b)) * .14; tilt = Math.sin(b / 2) * .06; arms = [.1, over === 1 ? 2.5 : .15 + Math.max(0, Math.sin(b)) * .3]; squash = 1 - Math.max(0, Math.sin(b)) * .02 } // nhún theo nhạc
      else { swing = calm ? 0 : Math.sin(b) * (over === 0 ? .75 : .34); hop = calm ? 0 : Math.abs(Math.sin(b)) * .035; ear = -.1; arms = [.5, .5] } // chạy tại chỗ
      if (!calm && now > r.spark) { r.spark = now + (over === r.i ? .07 : .45 + Math.random() * .7); wrap(r, 1.1) }
    } else if (me) {
      const L = .20, A = .52, k = clamp((t - L) / A); // nhún, bật lên xoay một vòng, đáp xuống cùng tia sét
      if (calm) arms = [.2, 2.6];
      else if (t < L) { squash = 1 - .2 * Math.sin(Math.PI / 2 * t / L); arms = [-.7, -.7] }
      else if (k < 1) { hop = .46 * 4 * k * (1 - k); spin = Math.PI * 2 * ease(k); arms = [2.4, 2.4]; ear = -.5 + k; squash = 1.05; if (now > r.spark) { r.spark = now + .05; ghost(r, .32, .75); wrap(r) } }
      else {
        if (!struck) { struck = true; jolt = 1; U.hit.value = .75; strike(r) }
        const q = t - L - A; squash = 1 - .20 * Math.exp(-q * 7) * Math.cos(q * 20); hop = Math.max(0, Math.sin(q * 7 - 1.4)) * .06 * (q > .3 ? 1 : 0); arms = r.i ? [.5, 2.75 + Math.sin(q * 12) * .12] : [2.75 + Math.sin(q * 12) * .12, 2.75 - Math.sin(q * 12) * .12]; ear = Math.exp(-q * 5) * .5; nod = -.10; tilt = r.i ? .10 : 0;
        if (now > r.spark) { r.spark = now + .035; wrap(r, 1.3); if (r.i && Math.random() < .5) sprinkle(r, 1.4) }
      }
      lens = r.i && t > .5 ? 1 : 0;
    } else { arms = [1.2 + Math.sin(t * 11) * .2, 1.2 + Math.sin(t * 11) * .2]; ear = -.15; droop = .16; nod = .05 } // bạn kia vỗ tay cổ vũ
    r.o.position.set(r.ax + wild(jolt * .03), hop * r.as, me ? .25 : 0); r.o.rotation.set(0, spin + (out ? -s * .75 : -s * .22), 0); r.o.scale.set(r.as / Math.sqrt(squash), r.as * squash, r.as / Math.sqrt(squash));
    pose(r, dt, { swing, arms, ear, nod, tilt, look: 0, droop, lens }); stands[r.i].position.set(r.ax, 0, me ? .25 : 0); stands[r.i].scale.set(r.as, 1, r.as);
  });
  eye2.position.x = wild(jolt * .10); U.pa.value.set(.5 + runners[0].ax / spanW, U.pa.value.y); U.pb.value.set(.5 + runners[1].ax / spanW, U.pb.value.y);
}
function strike(r) { // sét đánh từ trên xuống đúng chỗ thỏ đáp
  const x = r.o.position.x, z = r.o.position.z;
  for (let k = 0; k < 5; k++) { const a = wild(1.5), w = k ? .035 : .085; zaps[1].add({ kind: r.i, w, amp: .16, life: .5 + k * .05, n: 13, path: (t, v) => v.set(x + a * (1 - t) + (k ? wild(.02) : 0), 3.1 * (1 - t), z - .2 + .1 * t) }) }
  burst(r, 16, 1.5, .042); wave(r, 1.9); at(.12, () => wave(r, 1.3)); if (r.i) { hang = 1.3; for (let k = 0; k < 40; k++) sprinkle(r, 2.2) }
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
  if (arena) return frameArena();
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
function frameArena() { // hai thỏ đứng giữa lời hỏi phía trên và hai nút phía dưới
  const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
  const top = $('act').offsetHeight + 14, bot = $('pick').offsetHeight + 16, tan = Math.tan(12 * D); renderer.setSize(w, h, false); eye2.aspect = w / h;
  const H = Math.max(1.84 * h / Math.max(80, h - top - bot), 2.28 * h / w), room = H * (h - top - bot) / h; spanW = H * w / h; gap = Math.min(spanW / 4, 1.2); runners.forEach(r => { if (chosen < 0) r.ax = (r.i ? 1 : -1) * gap });
  const y = -.20 - (room - 1.84) / 2 - bot / h * H + H / 2, d = H / 2 / tan; eye2.position.set(0, y + d * .10, d); eye2.lookAt(0, y, 0); eye2.updateProjectionMatrix(); eye2.updateMatrixWorld();
  sky.uniforms.asp.value = w / h; sky.uniforms.pa.value.y = sky.uniforms.pb.value.y = .5 + (.75 - y) / H; $('pick').style.width = Math.min(w - 16, gap * 4 / H * h) + 'px';
}
new ResizeObserver(frame).observe(canvas); document.fonts.ready.then(frame);
const spotOf = (v, el, dy = 0) => { const p = tmp.copy(v).project(camera), b = el.parentElement.getBoundingClientRect(), w = el.offsetWidth; el.style.left = Math.max(w / 2 + 6, Math.min(b.width - w / 2 - 6, (p.x + 1) / 2 * b.width)) + 'px'; el.style.top = Math.min(b.height - el.offsetHeight - 6, (1 - p.y) / 2 * b.height + dy) + 'px' };

let focus = null; // phóng máy quay vào đúng chỗ thỏ đang vụt đi, thỏ vẫn đứng yên trên màn hình
function zoomIn() {
  const r = runners.find(k => k.run); if (r) focus = r; if (!focus) return;
  glow.color.set(focus.i ? 0x59b4ff : 0xffb52a); glow.intensity = calm ? 0 : power * 9; glow.position.set(focus.x + .25, .85, focus.z + .75);
  const z = document.body.dataset.view === 'play' ? 1 + .55 * power : 1; camera.zoom = z; camera.updateProjectionMatrix();
  if (z > 1.002) { camera.zoom = 1; camera.updateProjectionMatrix(); const p = road.localToWorld(low.set(focus.x, .8, focus.z)).project(camera), x = p.x, y = p.y; camera.zoom = z; camera.updateProjectionMatrix(); camera.projectionMatrix.elements[8] += (z - 1) * x * .8; camera.projectionMatrix.elements[9] += (z - 1) * y * .8; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert() }
}
let medalAt = -1;
let speed = 1; const clock = new THREE.Clock(), low = new V3();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), .05) * speed; now += dt;
  for (let i = later.length - 1; i >= 0; i--) if (now >= later[i][0]) later.splice(i, 1)[0][1]();
  if (arena) { moveArena(dt); moveSparks(dt, eye2, zaps[1]); renderer.render(duel, eye2); return }
  if (!runners.some(r => r.run)) power *= Math.exp(-dt * 5);
  sun.intensity = 2.1 * (1 - .42 * power); scene.environmentIntensity = .6 * (1 - .30 * power);
  runners.forEach(r => moveRunner(r, dt)); moveDice(dt); zoomIn(); moveSparks(dt, camera, zaps[0]);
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
  document.body.classList.toggle('picking', pick || phase === 'cheer'); document.body.classList.toggle('chosen', phase === 'cheer');
  $('leftText').textContent = pick ? 'Đoán trước khi đua' : phase === 'fill' || phase === 'end' ? `Xong sau ${turn} lần tung` : `Lần tung thứ ${turn + (phase === 'ready' || phase === 'roll' ? 1 : 0)}`;
  $('mine').innerHTML = pick ? 'Đoán đúng: 3 huy chương' : `Em chọn <b style="${INFO[guessWho]?.css}">Thỏ ${INFO[guessWho]?.name}</b>`;
  $('medals').setAttribute('aria-label', `${won} trên 3 huy chương`);
  $('medals').innerHTML = [0, 1, 2].map(i => `<svg viewBox="0 0 40 48" class="${i < won ? (pop ? 'pop' : '') : 'off'}">${MEDAL}</svg>`).join('');
  $('pick').innerHTML = pick ? INFO.map((r, i) => `<button data-pick="${i}" style="${r.css}"><strong>Thỏ ${r.name}</strong><span>chạy khi tổng ${r.name.toLowerCase()}</span></button>`).join('') : '';
  $('board').dataset.mode = mode;
  $('rows').innerHTML = INFO.map((r, i) => {
    const num = mode === 'fill' ? `<div class="step"><button data-n="${i},-1" aria-label="${r.name} bớt 1">−</button><output>${count[i]}</output><button data-n="${i},1" aria-label="${r.name} thêm 1">+</button></div>` : mode === 'done' ? `<output>${tally[i]}</output>` : '<span class="blank">?</span>';
    return `<tr style="${r.css}" ${mode === 'done' ? 'data-ok="true"' : ''}><td><button class="chip" data-c="${i}" ${mode === 'mark' ? '' : 'disabled'}><span><i></i>${r.name}</span></button></td><td>${strokes(tally[i])}</td><td>${num}</td></tr>`;
  }).join('');
  $('act').innerHTML = pick ? '<strong>Em đoán thỏ nào thắng?</strong><span>Đoán đúng được 3 huy chương</span>' : phase === 'ready' ? 'Em chạm vào hai xí ngầu để tung nhé!' : phase === 'roll' ? 'Xí ngầu đang tung…'
    : phase === 'mark' ? `${nums[0]} + ${nums[1]} bằng mấy? Tổng đó chẵn hay lẻ? Em chạm vào bảng.` : phase === 'run' ? `Thỏ ${NAMES[parity()]} tiến một bước!` : phase === 'win' ? 'Có thỏ về đích rồi!'
    : phase === 'fill' ? '<button class="main" id="check">Kiểm tra</button>' : phase === 'end' ? `Chẵn ${tally[0]} + lẻ ${tally[1]} = ${turn} lần tung` : '';
}
function reset() {
  turn = 0; tally = [0, 0]; count = [0, 0]; won = 0; guessWho = -1; phase = 'pick'; place(0, 0); runners.forEach(r => { r.tag.material.map = r.maps[0] });
  hush(); sum(''); wantLift = 0; draw(); openArena();
}
function choose(i) {
  if (phase !== 'pick') return; guessWho = chosen = i; picked = now; phase = 'cheer'; draw(); $('shout').dataset.side = i; at(calm ? .1 : .74, () => shout(`Thỏ ${NAMES[i]}!`));
  runners.forEach(r => { r.tag.material.map = r.maps[+(r.i === i)] });
  at(calm ? .9 : 2.35, () => { const e = $('wipe'); e.style.cssText = INFO[i].css; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on') });
  at(calm ? 1.1 : 2.66, () => { arena = false; $('shout').classList.remove('on'); place(0, 0); phase = 'ready'; hop = now; draw(); frame(); act('Wave', 1.6); say(`Cố lên, Thỏ ${NAMES[i]} ơi!`, 1800) });
}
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
  if (phase === 'pick') { const x = ((e.clientX - r.x) / r.width - .5) * spanW; return Math.abs(Math.abs(x) - gap) < .62 ? +(x > 0) : null }
  return null;
}
canvas.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const u = under(e); canvas.style.cursor = u === null ? '' : 'pointer'; over = phase === 'pick' && u !== null ? u : -1 });
canvas.addEventListener('pointerleave', () => { over = -1 });
for (const n of ['pointerover', 'focusin']) $('play').addEventListener(n, e => { const p = e.target.closest?.('[data-pick]'); if (p) over = +p.dataset.pick });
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
  document.body.dataset.view = v; later.length = 0; toss = null; medalAt = -1; bits.forEach(b => { b.life = 0 }); sum(''); hush(); $('shout').classList.remove('on'); $('wipe').classList.remove('on'); phase = 'none'; arena = false; hang = power = 0; document.body.classList.remove('picking', 'chosen');
  document.querySelectorAll('#demo [data-go]').forEach(b => b.setAttribute('aria-pressed', b.dataset.go === v));
  $('luck').hidden = $('again').hidden = v !== 'play'; frame();
  if (v === 'play') { act('Wave', 2); reset() } else posterLoop();
}
document.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) view(g.dataset.go) });
$('luck').onclick = () => { force = !force; $('luck').setAttribute('aria-pressed', force) };
$('again').onclick = () => view('play');
view('poster'); window.ready = true;
window.dbg = { set speed(v) { speed = v }, pick(i) { choose(i) }, dash(i) { dash(i) }, get now() { return now }, get run() { return runners.map(r => r.run?.t ?? -1) }, get since() { return now - picked }, get s() { return { phase, turn, nums: [...nums], tally: [...tally], at: runners.map(r => r.at), won, guessWho, parity: parity() } }, tray() { const p = TRAY.clone().setY(.35).project(camera), r = canvas.getBoundingClientRect(); return [r.x + (p.x + 1) / 2 * r.width, r.y + (1 - p.y) / 2 * r.height] } };
