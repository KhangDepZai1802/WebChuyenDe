import * as THREE from 'three'
import { play } from '@/sound/sound'
import { createClassroom } from '@/stall/classroom'
import { centered, clamp, DEG, FONT, out3, plate, V3, wild } from '@/stall/diorama'
import type { Live } from '@/stall/SceneSlot'
import type { Look } from '@/stall/view'
import { isCalm } from '@/three/quality'
import { createDice } from './dice'
import { BUNNIES } from './look'
import { GOAL } from './rules'
import { createSplash, createZap } from './zap'
import type { RaceView } from './view'

// Khớp với model (design/tro-03-dua-tho/build.py): ô xuất phát ở X0, mỗi ô dài STEP, hai làn cách giữa LANE.
const X0 = -2.25, STEP = 0.9, LANE = 0.48, TRAY = new V3(-1.3, 0, 2.5), TAGS = ['#ec2f3e', '#2f6fe0']
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2)
/** Lấy đà, vụt đi, phanh lại. */
const DASH = { charge: 0.42, go: 0.3, brake: 0.42 }, CALM_DASH = { charge: 0.05, go: 0.35, brake: 0.05 }
type Run = { t: number; from: number; to: number; mark: number; done(): void }
type Pose = { swing?: number; arms?: [number, number]; ear?: number; nod?: number; tilt?: number; look?: number; droop?: number; lens?: number }

const tagOf = (i: number, mine: boolean) => plate(320, 150, x => {
  const edge = mine ? '#ffc63a' : '#fff'
  x.lineWidth = 12
  x.strokeStyle = edge
  x.fillStyle = TAGS[i]
  x.beginPath()
  x.roundRect(12, 12, 296, 96, 48)
  x.fill()
  x.stroke()
  x.beginPath()
  x.moveTo(140, 112)
  x.lineTo(180, 112)
  x.lineTo(160, 142)
  x.fillStyle = edge
  x.fill()
  centered(x, (mine ? '★ ' : '') + BUNNIES[i].name, 66, '#fff', [160, 67])
})
const ghostMaterial = (c: number) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { c: { value: new THREE.Color(c) }, a: { value: 0 } },
  vertexShader: 'varying float f; void main() { vec4 p = modelViewMatrix * vec4(position, 1.); f = 1. - abs(dot(normalize(normalMatrix * normal), normalize(-p.xyz))); gl_Position = projectionMatrix * p; }',
  fragmentShader: 'uniform vec3 c; uniform float a; varying float f; void main() { gl_FragColor = vec4(mix(c, vec3(1.), f * .35), a * (.42 + .58 * f));\n#include <colorspace_fragment>\n}',
})
/** Nền sân khấu chọn thỏ: nửa đỏ nửa xanh, ngăn nhau bằng tia sét. */
const duelSky = () => new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false,
  uniforms: { t: { value: 0 }, split: { value: 0.5 }, asp: { value: 1 }, hit: { value: 0 }, hot: { value: new THREE.Vector2() }, pa: { value: new THREE.Vector2(0.25, 0.5) }, pb: { value: new THREE.Vector2(0.75, 0.5) } },
  vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 1., 1.); }',
  fragmentShader: `varying vec2 u; uniform float t, split, asp, hit; uniform vec2 pa, pb, hot;
  float h(float n) { return fract(sin(n * 127.1) * 43758.5453); }
  float jag(float y, float s) { float i = floor(y); return mix(h(i + s), h(i + 1. + s), fract(y)) - .5; }
  void main() {
    vec2 q = vec2(u.x * asp, u.y); float s = mod(floor(t * 13.), 97.);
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
})

/** Góc tủ đồ của lớp học có đường đua thỏ, và sân khấu đối đầu để chọn thỏ. */
export async function createRaceScene(host: HTMLElement, onLost: () => void): Promise<RaceView & Live> {
  let ready = false, now = 0, power = 0, screen: Look = 'poster', turnRoad = () => {}
  const [room] = await Promise.all([createClassroom(host, {
    model: 'race', onLost, lift: 0.24, depth: 0.6, paper: 2.6, tall: [4.6, 1.25],
    framing(look, aspect) {
      screen = look
      if (ready) {
        turnRoad()
        frameArena()
      }
      const hero: [number, number, number, number] = [3.25, -0.25, 0.92, -0.35]
      if (look === 'play') return aspect > 1.75 ? { see: [6.9, 3.7, 0.3, 1.05], lift: 0.3, hero } : { see: aspect >= 1 ? [6.8, 4.3, 0.25, 1.1] : [6.5, 4.3, 0.3, 1.3], lift: 0.32, hero }
      return aspect >= 1 ? { see: [9.6, 5, 0, 1.45], hero: [3.45, -0.35, 1, -0.35] } : { see: [6.2, 7, 0.35, 1.2], lift: 0.34, hero }
    },
    prize: () => [0, 0, 0, 0],
  }), document.fonts.load(`800 80px ${FONT}`, 'Chẵn Lẻ 12345').catch(() => {})])
  const { canvas, camera, scene, node, sun } = room, calm = isCalm(), low = new V3(), tmp = new V3()
  let later: [time: number, f: () => void][] = []
  const at = (s: number, f: () => void) => void later.push([now + s, f])

  // ---------- đường đua ----------
  const road = node('duong'), ribbon = node('ruy'), tray = node('khay')
  turnRoad = () => {
    const flat = screen === 'poster' && host.clientWidth >= host.clientHeight
    road.rotation.y = flat ? 0 : -0.35
    road.position.set(0.05, 0, flat ? 0.35 : 0.55)
  }
  tray.position.copy(TRAY)
  tray.scale.setScalar(0.82)
  node('cannon_l').position.set(-2.7, 0.1, 2.3)
  node('cannon_r').position.set(3.15, 0.1, 2.8)
  const medals = [0, 1, 2].map(() => {
    const m = node('medal').clone()
    m.visible = false
    scene.add(m)
    return m
  })
  for (let i = 1; i <= GOAL; i++) {
    const map = plate(128, 128, x => {
      centered(x, '', 104, '#fff', [64, 72])
      x.strokeStyle = '#c23a28'
      x.lineWidth = 12
      x.lineJoin = 'round'
      x.strokeText(String(i), 64, 72)
      x.fillText(String(i), 64, 72)
    }), material = new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness: 0.8 })
    for (const s of [-1, 1]) {
      const o = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.52), material)
      o.rotation.x = -Math.PI / 2
      o.position.set(X0 + i * STEP, 0.1235, s * LANE)
      o.receiveShadow = true
      road.add(o)
    }
  }
  const glow = new THREE.PointLight(0xffc233, 0, 3.2, 1.4), dice = createDice(scene, node('xi'), TRAY, calm)
  road.add(glow)

  // ---------- sân khấu chọn thỏ: một cảnh riêng, hai thỏ được mượn sang đứng đối đầu ----------
  const duel = new THREE.Scene(), eye = new THREE.PerspectiveCamera(24, 1, 0.1, 40), lampLight = new THREE.DirectionalLight(0xfff4e2, 2.2), sky = duelSky(), skyMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), sky)
  duel.environment = scene.environment
  duel.environmentIntensity = 0.7
  lampLight.position.set(-1.6, 5, 5)
  lampLight.castShadow = true
  lampLight.shadow.mapSize.setScalar(1024)
  lampLight.shadow.radius = 4
  lampLight.shadow.normalBias = 0.02
  Object.assign(lampLight.shadow.camera, { left: -3, right: 3, top: 3, bottom: -2 })
  skyMesh.frustumCulled = false
  skyMesh.renderOrder = -9
  duel.add(lampLight, skyMesh)
  const stands = [[0x8f0f1f, 0xffc93a, 0xf4434f], [0x173a8c, 0xdfe9f7, 0x3f8dff]].map(colors => {
    const g = new THREE.Group(), sizes = [[0.6, 0.07, -0.155], [0.55, 0.06, -0.09], [0.49, 0.062, -0.031]]
    colors.forEach((color, k) => {
      const [r, h, y] = sizes[k], m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.05, h, 56), new THREE.MeshStandardMaterial({ color, roughness: k === 1 ? 0.3 : 0.5, metalness: k === 1 ? 0.3 : 0 }))
      m.position.y = y
      m.receiveShadow = true
      g.add(m)
    })
    duel.add(g)
    return g
  })
  const arena = { on: false, chosen: -1, since: 0, over: -1, gap: 1, span: 4, jolt: 0, struck: false, top: 80, bottom: 94 }

  // ---------- hai thỏ ----------
  const runners = ['tho_a', 'tho_b'].map((id, i) => {
    const o = node(id), part = (k: string) => node(`${id}_${k}`), nodes: THREE.Object3D[] = [], maps = [tagOf(i, false), tagOf(i, true)]
    road.add(o)
    o.rotation.order = 'YXZ'
    o.traverse(n => { nodes.push(n) })
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: maps[0], depthTest: false }))
    tag.scale.set(0.86, 0.403, 1)
    tag.renderOrder = 9
    road.add(tag)
    const ghosts = Array.from({ length: i ? 5 : 3 }, () => {
      const g = o.clone(), mat = ghostMaterial(i ? 0xb9d2f5 : 0xff2a1c), list: THREE.Object3D[] = []
      g.traverse(n => {
        list.push(n)
        const m = n as THREE.Mesh
        if (!m.isMesh) return
        m.material = mat
        m.castShadow = m.receiveShadow = false
        m.renderOrder = 4
      })
      g.visible = false
      road.add(g)
      return { g, mat, list, age: 9, life: 0.4, top: 1 }
    })
    const lens = i ? part('kinh') : null
    return {
      i, o, tag, maps, nodes, ghosts, lens, lens0: lens?.position.clone() ?? new V3(), lensAt: 0,
      head: part('dau'), eyes: part('mat'), ears: [part('tai_l'), part('tai_r')], hands: [part('tay_l'), part('tay_r')], legs: [part('chan_l'), part('chan_r')],
      next: 0, z: i ? LANE : -LANE, at: 0, x: X0, tail: X0, run: null as Run | null, mood: '' as '' | 'win' | 'lose', since: 0, yaw: 0.95, spark: 0, phase: i * 1.7, ax: 0, as: 1,
    }
  })
  type Runner = typeof runners[number]
  const roadZap = createZap(scene), duelZap = createZap(duel), splash = createSplash(road), zapOf = (r: Runner) => (r.o.parent === duel ? duelZap : roadZap)

  /** Để lại một bóng mờ đúng dáng hiện tại. */
  function ghost(r: Runner, life: number, top: number) {
    const h = r.ghosts[r.next++ % r.ghosts.length]
    Object.assign(h, { age: 0, life, top })
    r.o.parent!.add(h.g)
    r.nodes.forEach((n, k) => {
      h.list[k].position.copy(n.position)
      h.list[k].quaternion.copy(n.quaternion)
      h.list[k].scale.copy(n.scale)
    })
  }
  function ghostTick(dt: number) {
    for (const r of runners) for (const h of r.ghosts) {
      h.age += dt
      h.g.visible = h.age < h.life
      h.mat.uniforms.a.value = h.top * (1 - h.age / h.life) * clamp(h.g.position.distanceTo(r.o.position) / 0.5 - 0.25)
    }
  }
  /** Một tia bò quanh người thỏ. */
  function wrap(r: Runner, big = 1) {
    const a = Math.random() * 6.3, y = 0.15 + Math.random() * 0.75, da = 1 + Math.random() * 1.3, dy = wild(0.7)
    zapOf(r).add({ kind: r.i, w: 0.022 * big, amp: 0.055, life: 0.16, n: 8, path(t, v) {
      const Y = y + dy * t, R = Y > 0.52 ? 0.43 : 0.3
      return r.o.localToWorld(v.set(Math.cos(a + da * t) * R, Y, Math.sin(a + da * t) * R))
    } })
  }
  /** Tia toé ra quanh chân. */
  function burst(r: Runner, n: number, len: number, w = 0.03) {
    const c = r.o.getWorldPosition(new V3())
    for (let k = 0; k < n; k++) {
      const a = k / n * 6.3 + wild(0.5), l = len * (0.6 + Math.random() * 0.6), up = 0.1 + Math.random() * 0.5
      zapOf(r).add({ kind: r.i, w, amp: 0.07, life: 0.22 + Math.random() * 0.14, n: 6, path: (t, v) => v.set(c.x + Math.cos(a) * l * t, c.y + 0.05 + up * l * t * (1.2 - t), c.z + Math.sin(a) * l * t) })
    }
  }
  const wave = (r: Runner, size: number) => splash.wave(r.o, r.i, size, r.o.parent === duel ? 0.01 : 0.14)
  /** Vệt sau lưng: Thỏ Chẵn là sét gãy khúc, Thỏ Lẻ là dải bạc lượn mượt. */
  function trails(r: Runner) {
    for (let k = 0; k < (r.i ? 9 : 8); k++) {
      const y = 0.2 + k * (r.i ? 0.125 : 0.135), z = (k % 3 - 1) * 0.15, f = Math.random() * 6
      roadZap.add({ kind: r.i, soft: !!r.i, w: (r.i ? 0.03 : 0.05) + (k % 3) * (r.i ? 0.012 : 0.014), amp: r.i ? 0 : 0.105, life: DASH.go + 0.55, n: r.i ? 16 : 11,
        path: (t, v) => road.localToWorld(v.set(r.x - 0.12 - (r.x - r.tail + (k % 2) * 0.12) * t, y + (r.i ? Math.sin(t * 7 + f + now * 16) * 0.035 : 0), r.z + z * (1 + t * 0.5))) })
    }
  }
  /** Dáng chung: đầu, tai, mắt, kính. */
  function pose(r: Runner, dt: number, { swing = 0, arms = [0, 0], ear = 0, nod = 0, tilt = 0, look = 0, droop = 0, lens = 0 }: Pose) {
    const e = 1 - Math.exp(-dt * 14)
    r.legs[0].rotation.x = swing
    r.legs[1].rotation.x = -swing
    r.hands.forEach((h, k) => {
      h.rotation.x += ((k ? swing : -swing) * 0.9 - arms[k] - h.rotation.x) * (swing ? 1 : e)
      h.rotation.z = (k ? 1 : -1) * Math.max(0, arms[k] - 1.6) * 0.22
    })
    r.ears.forEach((t, k) => {
      t.rotation.x += (ear - t.rotation.x) * e
      t.rotation.z = (k ? -1 : 1) * (droop + (!calm && Math.sin(now * 1.3 + r.phase + k) > 0.985 ? 0.18 : 0))
    })
    r.head.rotation.x += (nod - r.head.rotation.x) * e
    r.head.rotation.z += (tilt - r.head.rotation.z) * e
    r.head.rotation.y += (look - r.head.rotation.y) * e
    r.eyes.scale.y = !calm && (now + r.phase * 2.1) % 3.4 < 0.13 ? 0.12 : 1
    if (!r.lens) return
    r.lensAt += (lens - r.lensAt) * (1 - Math.exp(-dt * 18))
    const k = r.lensAt // kéo kính xuống mắt
    r.lens.position.set(r.lens0.x, r.lens0.y - 0.098 * k + Math.sin(Math.PI * k) * 0.03, r.lens0.z + 0.02 * k)
    r.lens.rotation.x = 0.36 * k
    r.lens.scale.setScalar(1 + 0.1 * k)
  }

  // ---------- thỏ trên đường đua ----------
  const xOf = (step: number) => X0 + step * STEP
  function runTick(r: Runner, dt: number) {
    const t = now - r.since, beat = calm ? 0 : Math.sin(now * 3.2 + r.phase)
    let hop = 0, lean = 0, swing = 0, shake = 0, arms: [number, number] = [0, 0], lens = 0, yaw = 0.95, squash = 1 + beat * 0.012, ear = beat * 0.05, nod = 0, droop = 0.04, look = -0.25
    if (r.run) {
      const k = r.run, T = calm ? CALM_DASH : DASH
      k.t += dt
      const c = clamp(k.t / T.charge), g = clamp((k.t - T.charge) / T.go), b = clamp((k.t - T.charge - T.go) / T.brake)
      yaw = 1.12
      look = -0.12
      r.x = k.from + (k.to - k.from) * ease(g)
      if (g < 1) r.tail = k.from - 1.15 * g
      else r.tail += (r.x - r.tail) * (1 - Math.exp(-dt * 7))
      if (!g) {
        squash = 1 - 0.13 * out3(c)
        lean = 0.34 * c
        arms = r.i ? [0.2, 2.1 * Math.sin(Math.PI * c)] : [-0.9 * c, 0.9 * c]
        shake = r.i || calm ? 0 : c * 0.022
        lens = r.i && c > 0.35 ? 1 : 0
        ear = -0.5 * c
      } else if (!b) {
        lean = r.i ? 0.42 : 0.66
        swing = Math.sin(k.t * 46) * 1.25
        ear = -1.25
        squash = 1.04
        lens = 1
        hop = 0.05
      } else {
        const q = Math.sin(Math.PI * Math.min(1, b * 1.5))
        lean = -0.3 * q
        ear = 0.55 * q
        squash = 1 - 0.09 * q
        arms = [0.7 * q, 0.7 * q]
        lens = b < 0.55 ? 1 : 0
      }
      if (!calm) {
        power += ((b ? 0 : 1) - power) * (1 - Math.exp(-dt * (b ? 5 : 9)))
        if (!g && now > r.spark) {
          r.spark = now + (r.i ? 0.07 : 0.028)
          wrap(r, 1.15)
        }
        if (g && !k.mark) {
          k.mark = 1
          burst(r, r.i ? 6 : 10, r.i ? 0.55 : 0.85)
          wave(r, 0.8)
          trails(r)
          if (r.i) splash.freeze(0.75)
        }
        if (g && !b && now > r.spark) {
          r.spark = now + 0.042
          ghost(r, r.i ? 0.7 : 0.42, 1)
          if (r.i) for (let n = 0; n < 5; n++) splash.drop(r.o, 0.5)
        }
        if (b && k.mark === 1) {
          k.mark = 2
          burst(r, r.i ? 7 : 12, r.i ? 0.6 : 0.95, 0.034)
          wave(r, 1.15)
        }
        if (b && b < 0.7 && now > r.spark) {
          r.spark = now + 0.06
          wrap(r)
        }
      }
      if (r.x > 1.62) ribbon.visible = false
      if (b === 1) {
        r.run = null
        r.tail = r.x
        k.done()
      }
    } else if (!calm && now > r.spark) {
      r.spark = now + (r.mood === 'win' ? 0.05 : 1.1 + Math.random() * 2.2)
      if (r.mood !== 'lose') wrap(r, r.mood === 'win' ? 1 : 0.8)
    }
    if (r.mood === 'win') {
      yaw = 0.3
      look = 0
      hop = calm ? 0 : Math.abs(Math.sin(t * 5.2)) * 0.34
      arms = calm ? [2.55, 2.55] : [2.55 + Math.sin(t * 10) * 0.2, 2.55 - Math.sin(t * 10) * 0.2]
      squash = 1 + (hop - 0.12) * 0.25
      ear = -hop * 0.9
      nod = -0.12
    } else if (r.mood === 'lose') { // vẫy tay chúc mừng bạn
      const w = calm ? 0 : Math.sin(t * 9) * 0.18
      yaw = 0.55
      look = 0.2
      arms = [1.15 + w, 1.15 + w]
      ear = -0.3
      droop = 0.3
      nod = 0.12
    }
    r.yaw += (yaw - r.yaw) * (1 - Math.exp(-dt * 10))
    r.o.position.set(r.x + wild(shake * 2), 0.125 + hop, r.z + wild(shake))
    r.o.rotation.set(lean, r.yaw, 0)
    r.o.scale.set(1.04 / Math.sqrt(squash), 1.04 * squash, 1.04 / Math.sqrt(squash))
    pose(r, dt, { swing, arms, ear, nod: nod - lean * 0.5, look, droop, lens })
    r.tag.position.set(r.x + 0.05, (r.i ? 1.8 : 2.06) + hop, r.z)
  }
  /** Phóng máy quay vào con đang vụt đi, thỏ vẫn đứng yên trên màn hình. */
  let focus: Runner | null = null
  function zoomIn() {
    focus = runners.find(r => r.run) ?? focus
    if (!focus) return
    glow.color.set(focus.i ? 0x59b4ff : 0xffb52a)
    glow.intensity = power * 9
    glow.position.set(focus.x + 0.25, 0.85, focus.z + 0.75)
    const z = screen === 'play' ? 1 + 0.55 * power : 1
    camera.zoom = 1
    camera.updateProjectionMatrix()
    if (z < 1.002) return
    const { x, y } = road.localToWorld(low.set(focus.x, 0.8, focus.z)).project(camera)
    camera.zoom = z
    camera.updateProjectionMatrix()
    camera.projectionMatrix.elements[8] += (z - 1) * x * 0.8
    camera.projectionMatrix.elements[9] += (z - 1) * y * 0.8
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  }

  // ---------- thỏ trên sân khấu ----------
  /** Hai thỏ đứng giữa lời hỏi phía trên (`data-hoi`) và hai nút tên phía dưới (`data-ten`). */
  function frameArena() {
    const w = host.clientWidth, h = host.clientHeight
    if (!arena.on || !w || !h) return
    const ask = document.querySelector<HTMLElement>('[data-hoi]'), names = document.querySelector<HTMLElement>('[data-ten]')
    if (ask) arena.top = ask.offsetHeight + 20 // chọn xong thì chữ cất đi, thỏ vẫn đứng yên cỡ cũ
    if (names) arena.bottom = names.offsetHeight + 30
    const { top, bottom } = arena
    const H = Math.max(1.84 * h / Math.max(80, h - top - bottom), 2.28 * h / w), free = H * (h - top - bottom) / h, y = -0.2 - (free - 1.84) / 2 - bottom / h * H + H / 2, d = H / 2 / Math.tan(12 * DEG)
    arena.span = H * w / h
    arena.gap = Math.min(arena.span / 4, 1.2)
    if (arena.chosen < 0) for (const r of runners) r.ax = (r.i ? 1 : -1) * arena.gap
    eye.aspect = w / h
    eye.position.set(0, y + d * 0.1, d)
    eye.lookAt(0, y, 0)
    eye.updateProjectionMatrix()
    eye.updateMatrixWorld()
    sky.uniforms.asp.value = w / h
    sky.uniforms.pa.value.y = sky.uniforms.pb.value.y = 0.5 + (0.75 - y) / H
    if (names) names.style.width = `${Math.min(w - 16, arena.gap * 4 / H * h)}px`
  }
  function openArena() {
    Object.assign(arena, { on: true, chosen: -1, over: -1, jolt: 0, struck: false })
    sky.uniforms.hit.value = 0
    sky.uniforms.split.value = 0.5
    for (const r of runners) {
      duel.add(r.o)
      Object.assign(r, { run: null, mood: '', as: 1, spark: now + 0.5 })
      for (const h of r.ghosts) h.age = 9
    }
    splash.clear()
    frameArena()
  }
  /** Sét đánh từ trên xuống đúng chỗ thỏ đáp. */
  function strike(r: Runner) {
    const { x, z } = r.o.position
    play('set')
    for (let k = 0; k < 5; k++) {
      const a = wild(1.5), b = k ? wild(0.02) : 0
      duelZap.add({ kind: r.i, w: k ? 0.035 : 0.085, amp: 0.16, life: 0.5 + k * 0.05, n: 13, path: (t, v) => v.set(x + a * (1 - t) + b, 3.1 * (1 - t), z - 0.2 + 0.1 * t) })
    }
    burst(r, 16, 1.5, 0.042)
    wave(r, 1.9)
    at(0.12, () => wave(r, 1.3))
    if (!r.i) return
    splash.freeze(1.3)
    for (let k = 0; k < 40; k++) splash.drop(r.o, 2.2)
  }
  function arenaTick(dt: number) {
    const U = sky.uniforms, e = 1 - Math.exp(-dt * 7), t = now - arena.since, { chosen, over, gap, span } = arena
    if (!calm) U.t.value = now
    U.split.value += ((chosen < 0 ? 0.5 : chosen ? 0.2 : 0.8) - U.split.value) * e
    U.hit.value *= Math.exp(-dt * 7)
    arena.jolt *= Math.exp(-dt * 7)
    U.hot.value.set(+(over === 0 || chosen === 0), +(over === 1 || chosen === 1))
    for (const r of runners) {
      const s = r.i ? 1 : -1, me = chosen === r.i, out = chosen >= 0 && !me, hot = over === r.i
      let hop = 0, spin = 0, arms: [number, number] = [0, 0], squash = 1, ear = 0, nod = 0, tilt = 0, lens = 0, droop = 0.04, swing = 0
      const X = chosen < 0 ? s * gap : me ? s * 0.1 * span : s * Math.min(0.385 * span, span / 2 - 0.47), S = chosen < 0 ? (hot ? 1.07 : 1) : me ? 1.16 : 0.72
      r.ax += (X - r.ax) * e
      r.as += (S - r.as) * e
      if (chosen < 0) {
        const b = calm ? 0 : Math.sin(now * (r.i ? 5.2 : 9)), up = Math.max(0, b)
        if (r.i) { // nhún theo nhạc
          nod = up * 0.14
          tilt = calm ? 0 : Math.sin(now * 2.6) * 0.06
          arms = [0.1, hot ? 2.5 : 0.15 + up * 0.3]
          squash = 1 - up * 0.02
        } else { // chạy tại chỗ
          swing = b * (hot ? 0.75 : 0.34)
          hop = Math.abs(b) * 0.035
          ear = -0.1
          arms = [0.5, 0.5]
        }
        if (!calm && now > r.spark) {
          r.spark = now + (hot ? 0.07 : 0.45 + Math.random() * 0.7)
          wrap(r, 1.1)
        }
      } else if (me) { // nhún, bật lên xoay một vòng, đáp xuống cùng tia sét
        const L = 0.2, A = 0.52, k = clamp((t - L) / A)
        if (calm) arms = [0.2, 2.6]
        else if (t < L) {
          squash = 1 - 0.2 * Math.sin(Math.PI / 2 * t / L)
          arms = [-0.7, -0.7]
        } else if (k < 1) {
          hop = 0.46 * 4 * k * (1 - k)
          spin = Math.PI * 2 * ease(k)
          arms = [2.4, 2.4]
          ear = -0.5 + k
          squash = 1.05
          if (now > r.spark) {
            r.spark = now + 0.05
            ghost(r, 0.32, 0.75)
            wrap(r)
          }
        } else {
          if (!arena.struck) {
            arena.struck = true
            arena.jolt = 1
            U.hit.value = 0.75
            strike(r)
          }
          const q = t - L - A, w = Math.sin(q * 12) * 0.12
          squash = 1 - 0.2 * Math.exp(-q * 7) * Math.cos(q * 20)
          hop = q > 0.3 ? Math.max(0, Math.sin(q * 7 - 1.4)) * 0.06 : 0
          arms = r.i ? [0.5, 2.75 + w] : [2.75 + w, 2.75 - w]
          ear = Math.exp(-q * 5) * 0.5
          nod = -0.1
          tilt = r.i ? 0.1 : 0
          if (now > r.spark) {
            r.spark = now + 0.035
            wrap(r, 1.3)
            if (r.i && Math.random() < 0.5) splash.drop(r.o, 1.4)
          }
        }
        lens = r.i && t > 0.5 ? 1 : 0
      } else { // bạn kia vỗ tay cổ vũ
        const w = calm ? 0 : Math.sin(t * 11) * 0.2
        arms = [1.2 + w, 1.2 + w]
        ear = -0.15
        droop = 0.16
        nod = 0.05
      }
      const z = me ? 0.25 : 0, wide = r.as / Math.sqrt(squash)
      r.o.position.set(r.ax + wild(arena.jolt * 0.03), hop * r.as, z)
      r.o.rotation.set(0, spin - s * (out ? 0.75 : 0.22), 0)
      r.o.scale.set(wide, r.as * squash, wide)
      pose(r, dt, { swing, arms, ear, nod, tilt, droop, lens })
      stands[r.i].position.set(r.ax, 0, z)
      stands[r.i].scale.set(r.as, 1, r.as)
    }
    eye.position.x = wild(arena.jolt * 0.1)
    U.pa.value.x = 0.5 + runners[0].ax / span
    U.pb.value.x = 0.5 + runners[1].ax / span
  }

  // ---------- vòng lặp ----------
  let medalAt = -1, sum: HTMLElement | null = null
  const sunny = sun.intensity, bright = scene.environmentIntensity
  /** Đặt phép cộng ngay dưới hai xí ngầu; cảnh thấp thì nằm bên phải, khỏi che chấm. */
  function placeSum(el: HTMLElement) {
    const W = canvas.clientWidth, H = canvas.clientHeight, w = el.offsetWidth, tight = H < 230
    el.toggleAttribute('data-hep', tight)
    el.style.visibility = dice.lifted ? '' : 'hidden' // xí ngầu về khay thì phép cộng cũng cất
    low.copy(dice.shown)
    if (tight) low.addScaledVector(dice.side, 1.95)
    else low.y -= 0.52
    low.project(camera)
    el.style.left = `${Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, (low.x + 1) / 2 * W))}px`
    el.style.top = `${Math.min(H - el.offsetHeight - 6, (1 - low.y) / 2 * H - (tight ? 20 : 0))}px`
  }
  room.run((dt, t) => {
    now = t
    const due = later.filter(([when]) => now >= when)
    if (due.length) {
      later = later.filter(([when]) => now < when)
      for (const [, f] of due) f()
    }
    ghostTick(dt)
    splash.tick(dt)
    if (arena.on) {
      arenaTick(dt)
      duelZap.tick(dt, now, eye)
      return false
    }
    if (!runners.some(r => r.run)) power *= Math.exp(-dt * 5)
    sun.intensity = sunny * (1 - 0.42 * power) // thỏ bung sức thì cảnh tối lại cho tia điện nổi lên
    scene.environmentIntensity = bright * (1 - 0.3 * power)
    for (const r of runners) runTick(r, dt)
    dice.tick(dt, now, camera)
    zoomIn()
    roadZap.tick(dt, now, camera)
    medals.forEach((m, i) => {
      const s = now - medalAt - i * 0.18, k = out3(clamp(s / 0.6)), gone = clamp((s - 2.6) / 0.4)
      m.visible = medalAt >= 0 && s > 0 && gone < 1
      if (!m.visible) return
      m.position.set((i - 1) * 0.92 * k + 0.1, 1 + k * (i === 1 ? 1.5 : 1.3), 2.1 + k * 0.4)
      m.scale.setScalar(Math.max(0.001, (0.1 + k * 0.52) * (1 - gone)))
      m.rotation.y = (1 - k) * 9 + Math.sin(s * 2.4 + i) * 0.3
    })
    if (sum) placeSum(sum)
    return dice.rolling || medalAt >= 0 && now - medalAt < 3.4
  }, () => (arena.on ? [duel, eye] : null))

  /** Đưa mọi thứ về đường đua, hai thỏ ở ô `a` và `b`. */
  function place(a: number, b: number, guess = -1) {
    later = []
    arena.on = false
    medalAt = -1
    power = 0
    focus = null
    camera.zoom = 1
    camera.updateProjectionMatrix()
    splash.clear()
    roadZap.clear()
    duelZap.clear()
    for (const r of runners) {
      road.add(r.o)
      r.at = r.i ? b : a
      Object.assign(r, { x: xOf(r.at), tail: xOf(r.at), run: null, mood: '' })
      r.tag.material.map = r.maps[+(r.i === guess)]
      for (const h of r.ghosts) h.age = 9
    }
    ribbon.visible = Math.max(a, b) < GOAL
    dice.reset()
  }
  function dash(side: number, done: () => void) {
    const r = runners[side]
    play('set')
    r.run = { t: 0, from: r.x, to: xOf(++r.at), mark: 0, done }
    r.spark = 0
  }
  function finish(winner: number, right: boolean) {
    for (const r of runners) Object.assign(r, { mood: r.i === winner ? 'win' : 'lose', since: now })
    room.cheer()
    if (right) medalAt = now
  }
  let pick: ((side: number) => void) | null = null, toss: (() => void) | null = null
  const ray = new THREE.Raycaster(), point = new THREE.Vector2()
  /** Chuột hay ngón tay đang ở thỏ nào, hoặc 2 là hai xí ngầu. */
  function under(e: MouseEvent) {
    const r = canvas.getBoundingClientRect(), x = (e.clientX - r.x) / r.width * 2 - 1
    if (pick) return Math.abs(Math.abs(x / 2 * arena.span) - arena.gap) < 0.62 ? +(x > 0) : null
    if (!toss) return null
    ray.setFromCamera(point.set(x, 1 - (e.clientY - r.y) / r.height * 2), camera)
    return ray.ray.distanceToPoint(tmp.copy(TRAY).setY(0.35)) < 1.05 ? 2 : null
  }
  canvas.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return
    const u = under(e)
    canvas.style.cursor = u === null ? '' : 'pointer'
    if (pick) arena.over = u ?? -1
  })
  canvas.addEventListener('pointerleave', () => { arena.over = -1 })
  canvas.addEventListener('click', e => {
    const u = under(e)
    if (u === 2) toss?.()
    else if (u !== null) pick?.(u)
  })
  function quiet() {
    pick = toss = null
    dice.invite(false, now)
    canvas.style.cursor = ''
  }
  ready = true
  turnRoad()
  place(0, 0)
  return {
    cheer: room.cheer, wave: room.wave,
    sync([a, b], guess, nums) {
      place(a, b, guess)
      if (!nums) return
      dice.set(nums)
      dice.lift(true, true)
    },
    choose(f) {
      quiet()
      later = []
      pick = f
      openArena()
    },
    hint(side) { arena.over = side ?? -1 },
    hail(side, on) {
      quiet()
      later = []
      if (!arena.on) openArena()
      arena.chosen = side
      arena.struck = false
      arena.since = now
      at(calm ? 0.1 : 0.74, on.shout)
      if (!calm) at(2.35, on.wipe)
      at(calm ? 1.1 : 2.66, () => {
        place(0, 0, side)
        on.done()
      })
    },
    ask(f) {
      quiet()
      toss = f
      dice.invite(!!f, now)
    },
    area() {
      const r = canvas.getBoundingClientRect()
      if (!r.width || arena.on) return null
      const mid = tmp.copy(TRAY).setY(0.35).project(camera), edge = low.copy(TRAY).setY(0.35).addScaledVector(dice.side, 0.95).project(camera)
      const rx = Math.abs(edge.x - mid.x) / 2 * r.width, x = r.x + (mid.x + 1) / 2 * r.width, y = r.y + (1 - mid.y) / 2 * r.height
      return new DOMRect(x - rx, y - rx * 0.8, rx * 2, Math.min(rx * 1.6, r.bottom - y + rx * 0.8))
    },
    roll(nums, done) {
      quiet()
      later = []
      dice.roll(nums, () => {
        dice.lift(true)
        at(0.35, done)
      })
    },
    follow(el) { sum = el },
    dash(side, done) {
      later = []
      at(0.75, () => {
        dice.lift(false)
        dash(side, done)
      })
    },
    finish,
    demo() {
      let n = 0
      const go = () => {
        const i = n++ % 2
        place(i ? 2 : 3, i ? 3 : 2)
        room.wave(2.6)
        at(0.7, () => dice.roll(i ? [3, 4] : [2, 6], () => {
          dice.lift(true)
          at(1.1, () => {
            dice.lift(false)
            dash(1 - i, () => dash(i, () => dash(i, () => {
              finish(i, true)
              if (!calm) at(4.2, go)
            })))
          })
        }))
      }
      go()
    },
    show(look) {
      quiet()
      sum = null
      place(0, 0)
      room.show(look)
    },
    dispose() {
      road.add(...runners.map(r => r.o))
      lampLight.shadow.map?.dispose()
      room.dispose(duel)
    },
  }
}
