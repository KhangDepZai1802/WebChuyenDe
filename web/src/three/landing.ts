// Cảnh 3D của trang chủ. Màn 1: chữ bong bóng trên hòn đảo hội chợ giữa trời. Màn 2: lớp học ngoài trời có bảng phấn.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { disposeAll } from './dispose'
import { ANIM, createStalls, tint } from './fairStalls'
import { loadModel } from './loader'
import { createQuality, isCalm, isPhone } from './quality'
import { skyLight } from './studio'

export type Rect = { x: number; y: number; w: number; h: number }
export type Landing = {
  /** 0 là màn tên bài, 1 là màn bài học, hơn 1 là đang rời đi. */
  setProgress(p: number): void
  dispose(): void
}
type Opts = {
  /** Mặt bảng phấn đang nằm ở đâu trên màn hình: `rest` là khi đứng yên, `dx`, `dy` là độ lệch lúc này. */
  onBoard(rest: Rect, dx: number, dy: number): void
  /** Bấm trúng một món đồ. */
  onPoke(name: string): void
}
/** Chỗ đứng trên màn hình: u, v từ -1 đến 1 tính từ tâm; bỏ trống v là đứng trên mặt đất. z là gần xa, s là cỡ. */
type Spot = { m: string; u: number; v?: number; z: number; s: number; r?: number }
type Shape = 'wide' | 'tall'

const DIST = 16, FOV = 30, HALF = DIST * Math.tan(Math.PI * FOV / 360), DROP = 24
const LINES = [[0, 1], [2, 3]], LINE_H = 2.1, GAP = .55

const SKY: Record<Shape, Spot[]> = {
  wide: [
    { m: 'SFerris', u: -.76, z: -7, s: 1.0, r: .22 }, { m: 'STent', u: .76, z: -6.5, s: 1.15 }, { m: 'SCups', u: .38, z: -3.4, s: .84 },
    { m: 'S2', u: -.42, z: -2.4, s: .95 }, { m: 'S1', u: -.02, z: -2.6, s: .95 }, { m: 'S10', u: -.86, z: -1.2, s: .8 },
    { m: 'DDieA', u: -.62, z: 1, s: .95 }, { m: 'DDieB', u: -.46, z: 1.1, s: .7 }, { m: 'DCoin', u: .20, z: .7, s: .8 },
    { m: 'D_balloon', u: -.47, v: .60, z: -11, s: 1.3 }, { m: 'D_balloon', u: .88, v: .42, z: -8, s: 1.7 }, { m: 'D_balloon', u: .50, v: .62, z: -15, s: 1.3 },
    { m: 'D_cloud', u: -.86, v: .74, z: -9, s: 1.7 }, { m: 'D_cloud', u: .16, v: .84, z: -14, s: 2.2 }, { m: 'D_cloud', u: .70, v: .20, z: -13, s: 1.9 }, { m: 'D_cloud', u: -.30, v: .06, z: -15, s: 2 },
    { m: 'D_tree', u: -1.0, z: -4, s: 1.3 }, { m: 'D_apple', u: -.50, z: -6.6, s: 1.2 }, { m: 'D_dao', u: .55, z: -6.2, s: 1.1 }, { m: 'D_tree', u: 1.02, z: -4.4, s: 1.35 }, { m: 'D_apple', u: .19, z: -7.5, s: 1.2 }, { m: 'D_tree', u: -.24, z: -7.5, s: 1.1 },
    { m: 'D_flag', u: -.24, z: -4, s: 1.1 }, { m: 'D_flag', u: .54, z: -2, s: 1.1 }, { m: 'D_pencil', u: .60, z: -.6, s: 1.1 }, { m: 'D_blocks', u: -.16, z: .4, s: 1.1 },
    { m: 'DBunt', u: -.62, v: .90, z: -2, s: .72 }, { m: 'DBunt', u: .62, v: .90, z: -2, s: .72 },
    { m: 'DStar', u: -.62, v: .40, z: -1, s: .7 }, { m: 'DStar', u: .62, v: .62, z: -1, s: .6 },
  ],
  tall: [
    { m: 'SFerris', u: -.40, z: -7, s: .60, r: .22 }, { m: 'STent', u: .54, z: -5.6, s: .74 }, { m: 'SCups', u: .16, z: -2.4, s: .46 },
    { m: 'S2', u: -.60, z: -1.6, s: .62 }, { m: 'S1', u: .74, z: -2.0, s: .60 },
    { m: 'DDieA', u: -.62, z: 1.0, s: .56 }, { m: 'DDieB', u: -.22, z: 1.5, s: .42 }, { m: 'DCoin', u: .14, z: .6, s: .46 },
    { m: 'D_balloon', u: -.66, v: .73, z: -8, s: .8 }, { m: 'D_balloon', u: .70, v: .72, z: -10, s: .95 },
    { m: 'D_cloud', u: -.1, v: .72, z: -13, s: 1.3 }, { m: 'D_cloud', u: .75, v: .20, z: -12, s: 1.2 }, { m: 'D_cloud', u: -.85, v: .16, z: -13, s: 1.1 },
    { m: 'D_tree', u: -1.0, z: -4, s: .9 }, { m: 'D_dao', u: 1.04, z: -5, s: .95 }, { m: 'D_apple', u: .12, z: -7.5, s: .9 }, { m: 'D_flag', u: -.16, z: -3.2, s: .7 }, { m: 'D_pencil', u: -.92, z: .2, s: .6 },
    { m: 'DBunt', u: 0, v: .80, z: -1, s: .34 },
    { m: 'DStar', u: -.80, v: .62, z: 0, s: .32 }, { m: 'DStar', u: .84, v: .22, z: -1, s: .36 },
  ],
}
/** Kho báu nằm trong lòng đất, thấy được lúc hạ xuống. */
const BURIED: Record<Shape, Spot[]> = {
  wide: [{ m: 'DDieB', u: -.55, v: -1.42, z: 2.1, s: .7 }, { m: 'DCoin', u: -.15, v: -1.52, z: 2.3, s: .7 }, { m: 'DStar', u: .25, v: -1.40, z: 2.3, s: .8 }, { m: 'DDieA', u: .62, v: -1.54, z: 2.0, s: .6 }, { m: 'DStar', u: -.82, v: -1.55, z: 1.6, s: .6 }],
  tall: [{ m: 'DDieB', u: -.55, v: -1.32, z: 2.2, s: .5 }, { m: 'DCoin', u: .45, v: -1.30, z: 2.2, s: .5 }, { m: 'DStar', u: -.05, v: -1.42, z: 2.3, s: .55 }],
}
const CLASS: Record<Shape, Spot[]> = {
  wide: [
    { m: 'KDesk', u: -.93, z: .8, s: 1.05, r: .3 }, { m: 'KGlobe', u: -.86, v: -.54, z: .7, s: .9 }, { m: 'KBooks', u: -.68, z: 2.4, s: .85, r: .3 }, { m: 'KRuler', u: -.80, z: -1.6, s: 1.7, r: .15 },
    { m: 'KAbacus', u: .92, z: -.2, s: 1.15, r: -.3 }, { m: 'KClock', u: .84, v: .30, z: -.6, s: .9, r: -.25 },
    { m: 'KCup', u: .56, z: 2.2, s: .9 }, { m: 'KBag', u: -.42, z: 2.5, s: .72, r: .2 }, { m: 'KPlane', u: -.80, v: .72, z: 1, s: 1 },
    { m: 'D_tree', u: -.80, z: -9, s: 2.0 }, { m: 'D_apple', u: -1.02, z: -6, s: 1.9 }, { m: 'D_dao', u: .78, z: -9, s: 2.0 }, { m: 'D_tree', u: 1.0, z: -6, s: 1.9 },
    { m: 'D_balloon', u: -.90, v: .52, z: -12, s: 1.5 }, { m: 'D_cloud', u: .86, v: .74, z: -12, s: 2 }, { m: 'D_cloud', u: -.62, v: .82, z: -14, s: 1.8 },
  ],
  tall: [
    { m: 'KGlobe', u: -.74, z: 1.6, s: .56 }, { m: 'KBooks', u: -.24, z: 2.2, s: .60, r: .3 }, { m: 'KClock', u: .20, z: 2.7, s: .42, r: -.15 }, { m: 'KCup', u: .54, z: 2.1, s: .46 },
    { m: 'KPlane', u: -.5, v: .9, z: 1, s: .55 }, { m: 'D_tree', u: -1.04, z: -5, s: 1.2 }, { m: 'D_dao', u: 1.02, z: -5, s: 1.2 }, { m: 'D_apple', u: -.5, z: -11, s: 1.6 }, { m: 'D_tree', u: .5, z: -11, s: 1.6 },
    { m: 'D_cloud', u: -.5, v: .9, z: -12, s: 1.1 }, { m: 'D_cloud', u: .7, v: .86, z: -13, s: 1.2 },
  ],
}

type Item = { name: string; g: THREE.Group; home: THREE.Vector3; s: number; r: number; box: THREE.Box3; parts: Record<string, THREE.Object3D>; kick: number; hot: number; push: THREE.Vector2; turn: number; tick?: (t: number, dt: number) => void; spin: THREE.Quaternion; want: THREE.Quaternion; n: number }
type Letter = { g: THREE.Group; x: number; y: number; box: THREE.Box3; hot: number; o: number; vo: number; a: number; va: number; q: number; vq: number; n: number }

export async function createLanding(host: HTMLElement, opts: Opts): Promise<Landing> {
  const [home, fair] = await Promise.all([loadModel('home'), loadModel('fair')])
  const phone = isPhone(), calm = isCalm(), canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  host.prepend(canvas)
  const quality = createQuality(renderer, () => renderer.setSize(host.clientWidth, host.clientHeight, false))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1.12
  const scene = new THREE.Scene(), { env, sky } = skyLight(renderer)
  scene.environment = env.texture
  scene.environmentIntensity = .7
  const sun = new THREE.DirectionalLight(0xfff0d2, 2.2), fill = new THREE.DirectionalLight(0xcfe6ff, .7)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(phone ? 1024 : 2048)
  sun.shadow.normalBias = .05
  sun.shadow.bias = -.0005
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 10, bottom: -10, near: 1, far: 50 })
  fill.position.set(6, 4, 9)
  scene.add(sun, sun.target, fill)
  const camera = new THREE.PerspectiveCamera(FOV, 1, .5, 120)

  // ---------- kho model ----------
  const homeScene = home.scene.clone(true), fairScene = fair.scene.clone(true), store = new Map<string, THREE.Object3D>()
  const mats = new Map<string, THREE.Material>()
  const paint = (o: THREE.Object3D) => o.traverse(x => {
    const m = x as THREE.Mesh
    if (!m.isMesh) return
    const src = m.material as THREE.MeshStandardMaterial
    if (!mats.has(src.name)) mats.set(src.name, tint(src))
    m.material = mats.get(src.name)!
    m.castShadow = m.receiveShadow = true
  })
  const stalls = createStalls(new Map([...fairScene.children].map(o => [o.name, o])))
  stalls.forEach(s => { s.u.uMute.value = 0; store.set(`S${s.i + 1}`, s.group) })
  for (const o of [...homeScene.children, ...fairScene.children]) if (!store.has(o.name)) { paint(o); store.set(o.name, o) }

  const top = new THREE.Group(), low = new THREE.Group() // hai màn
  low.position.y = -DROP
  scene.add(top, low)

  // ---------- chữ ----------
  const letters: Letter[] = [], title = new THREE.Group()
  top.add(title)
  LINES.forEach((words, line) => {
    const list: { o: THREE.Object3D; x: number; adv: number }[] = []
    let x = 0
    for (const w of words) {
      let end = 0
      for (let i = 0; store.has(`L${w}${i}`); i++) {
        const o = store.get(`L${w}${i}`)!, u = o.userData as { x: number; adv: number }
        list.push({ o, x: x + u.x, adv: u.adv })
        end = u.x + u.adv
      }
      x += end + GAP
    }
    const width = x - GAP
    for (const { o, x, adv } of list) {
      // tâm xoay nằm giữa chữ
      const g = new THREE.Group()
      o.position.set(-adv / 2, -.62, 0)
      g.add(o)
      title.add(g)
      letters.push({ g, x: x + adv / 2 - width / 2, y: (line ? -.5 : .5) * LINE_H, box: new THREE.Box3(), hot: 0, o: 0, vo: 0, a: 0, va: 0, q: 0, vq: 0, n: letters.length })
    }
  })

  // ---------- đất ----------
  const G1 = new THREE.Color('#a5de57'), G2 = new THREE.Color('#8fd04b'), EARTH = new THREE.Color('#c98d55'), EARTH2 = new THREE.Color('#a86d3f'), c = new THREE.Color()
  const landMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 })
  /** Gò đất tròn: nửa trên là cỏ sọc, nửa dưới là đất như đảo bay. */
  function mound(rx: number, ry: number, rz: number, belly: number, tone = 0) {
    const g = new THREE.SphereGeometry(1, 72, 48), p = g.attributes.position, color = new Float32Array(p.count * 3)
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
      const stripe = Math.floor((x * rx + 40) / 1.5) + Math.floor((z * rz + 40) / 1.5) & 1
      if (y > .02) c.copy(stripe ? G1 : G2)
      else c.copy(Math.sin(y * 22 + Math.sin(x * 9) * .6) > 0 ? EARTH : EARTH2)
      if (tone) c.offsetHSL(tone * .02, 0, tone * .04)
      color.set([c.r, c.g, c.b], i * 3)
      p.setXYZ(i, x * rx * (y < 0 ? 1 - .35 * y * y : 1), y < 0 ? y * belly + .1 * Math.sin(x * 14) * y : y * ry, z * rz)
    }
    g.setAttribute('color', new THREE.BufferAttribute(color, 3))
    g.computeVertexNormals()
    const m = new THREE.Mesh(g, landMat)
    m.receiveShadow = m.castShadow = true
    return m
  }
  const mounds: THREE.Mesh[] = []
  const put = (into: THREE.Group, m: THREE.Mesh, x: number, y: number, z: number) => { m.position.set(x, y, z); into.add(m); mounds.push(m) }

  // ---------- bảng phấn ----------
  const board = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: '#c98444', roughness: .55 }), slate = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .92 }), chalkMat = ['#ffffff', '#ffd84d', '#ff8db4'].map(x => new THREE.MeshStandardMaterial({ color: x, roughness: .9 }))
  slate.map = slateTexture()
  low.add(board)
  function buildBoard(w: number, h: number) {
    board.traverse(o => (o as THREE.Mesh).geometry?.dispose())
    board.clear()
    const t = Math.min(.34, w * .055), add = (gw: number, gh: number, gd: number, x: number, y: number, z: number, m: THREE.Material, r = .08) => {
      const b = new THREE.Mesh(new RoundedBoxGeometry(gw, gh, gd, 4, Math.min(r, gw / 2.1, gh / 2.1, gd / 2.1)), m)
      b.position.set(x, y, z)
      b.castShadow = b.receiveShadow = true
      board.add(b)
      return b
    }
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), slate)
    face.receiveShadow = true
    board.add(face)
    add(w + t * 2, h + t * 2, .2, 0, 0, -.14, wood)
    for (const s of [-1, 1]) {
      add(w + t * 2, t, .34, 0, s * (h / 2 + t / 2), 0, wood)
      add(t, h + t * 2, .34, s * (w / 2 + t / 2), 0, 0, wood)
      add(t * .8, h * .5, .2, s * w * .36, -h / 2 - h * .25 + .05, -.22, wood).rotation.z = s * .06
    }
    add(w * .5, t * .35, .5, 0, -h / 2 - t * .72, .28, wood, .05)
    chalkMat.forEach((m, i) => { const k = add(t * .32, .5 * t / .34, t * .32, -w * .16 + i * t * 1.8, -h / 2 - t * .4, .36, m, .05); k.rotation.z = Math.PI / 2 + i * .12 - .1 })
    return t
  }

  // ---------- hoa cỏ ----------
  const deco: THREE.InstancedMesh[] = [], M = new THREE.Matrix4(), D = new THREE.Object3D()
  function sprinkle(into: THREE.Group, name: string, at: THREE.Vector3[], s: number) {
    store.get(name)!.updateMatrixWorld(true)
    store.get(name)!.traverse(o => {
      const src = o as THREE.Mesh
      if (!src.isMesh || !at.length) return
      const m = new THREE.InstancedMesh(src.geometry, src.material, at.length)
      at.forEach((p, i) => { D.position.copy(p); D.rotation.set(0, i * 2.4, 0); D.scale.setScalar(s * (.8 + (i * .37 % .5))); D.updateMatrix(); m.setMatrixAt(i, M.multiplyMatrices(D.matrix, src.matrixWorld)) })
      m.receiveShadow = true
      into.add(m)
      deco.push(m)
    })
  }

  // ---------- mây giữa hai màn ----------
  const clouds: { o: THREE.Object3D; x: number; v: number }[] = []
  for (let i = 0; i < 13; i++) {
    const o = store.get('D_cloud')!.clone()
    o.traverse(x => { x.castShadow = x.receiveShadow = false })
    clouds.push({ o, x: 0, v: .12 + (i * .37 % 1) * .2 })
    scene.add(o)
  }

  // ---------- xếp cảnh ----------
  let shape: Shape | undefined, items: Item[] = [], P = 0, rest: Rect = { x: 0, y: 0, w: 0, h: 0 }, unit = 1, plane: Item | undefined
  const camX = 0, halfH = (z: number) => (DIST - z) * HALF / DIST, halfW = (z: number) => halfH(z) * camera.aspect
  const ray = new THREE.Raycaster(), DOWN = new THREE.Vector3(0, -1, 0)
  function groundY(x: number, z: number, group: THREE.Group) {
    ray.set(new THREE.Vector3(x, group.position.y + 30, z), DOWN)
    const hit = ray.intersectObjects(mounds.filter(m => m.parent === group))[0]
    return hit ? hit.point.y - group.position.y : -4
  }
  function place(list: Spot[], into: THREE.Group) {
    into.updateMatrixWorld(true) // dò mặt đất cần vị trí mới nhất của các gò
    for (const [i, sp] of list.entries()) {
      const src = store.get(sp.m)!, model = sp.m[0] === 'S' ? src : src.clone(true), g = new THREE.Group()
      model.position.set(0, 0, 0)
      g.add(model)
      const x = sp.u * halfW(sp.z), round = /^D(Die|Coin|Star)/.test(sp.m), lift = round ? .62 * sp.s : 0
      const y = sp.v === undefined ? groundY(x, sp.z, into) + lift : sp.v * halfH(sp.z)
      const s = sp.s * unit
      g.position.set(x, y + (round && sp.v === undefined ? .62 * (s - sp.s) : 0), sp.z)
      g.scale.setScalar(s)
      g.rotation.y = sp.r ?? 0
      into.add(g)
      into.updateMatrixWorld(true)
      const parts: Item['parts'] = {}
      model.traverse(o => { const k = o.name.match(/_([a-z]+\d*)$/); if (k && k[1] !== 'm') parts[k[1]] = o })
      const it: Item = { name: sp.m, g, home: g.position.clone(), s, r: sp.r ?? 0, box: new THREE.Box3().setFromObject(g), parts, kick: 0, hot: 0, push: new THREE.Vector2(), turn: i, spin: new THREE.Quaternion().setFromEuler(new THREE.Euler(.5, .7 + i, .2)), want: new THREE.Quaternion(), n: i }
      it.want.copy(it.spin)
      it.tick = MOVES[sp.m]?.(it)
      items.push(it)
    }
  }
  /** Chuyển động riêng của từng món. */
  const MOVES: Record<string, (it: Item) => (t: number, dt: number) => void> = {
    SFerris: it => (_, dt) => {
      it.turn += dt * (.22 + it.kick * 3)
      it.parts.spin.rotation.z = -it.turn
      for (let i = 0; i < 8; i++) it.parts['g' + i].rotation.z = it.turn + Math.sin(it.turn * 3 + i) * (.06 + it.kick * .3)
    },
    SCups: it => (_, dt) => {
      it.turn += dt * (.5 + it.kick * 5)
      it.parts.spin.rotation.y = it.turn
      for (let i = 0; i < 3; i++) it.parts['c' + i].rotation.y = -it.turn * 2.2
    },
    DCoin: it => (t, dt) => { it.turn += dt * (1.4 + it.kick * 14); it.g.rotation.y = it.turn; it.g.position.y = it.home.y + Math.abs(Math.sin(t * 2)) * .12 * it.s + it.kick * 1.4 },
    DStar: it => t => { it.g.rotation.set(0, Math.sin(t * .9 + it.n) * .5, Math.sin(t * .7 + it.n) * .2 + it.kick * 6); it.g.position.y = it.home.y + Math.sin(t * 1.3 + it.n) * .14 },
    D_balloon: it => t => { it.g.position.set(it.home.x + Math.sin(t * .35 + it.n) * .35 + it.push.x, it.home.y + Math.sin(t * .8 + it.n) * .22 + it.push.y, it.home.z); it.g.rotation.z = -it.push.x * .12 + Math.sin(t * .6 + it.n) * .04 },
    D_cloud: it => t => { it.g.position.x = it.home.x + Math.sin(t * .13 + it.n) * 1.1 + it.kick; it.g.position.y = it.home.y + Math.sin(t * .4 + it.n) * .1 },
    DBunt: it => t => { it.g.rotation.x = Math.sin(t * 1.3 + it.n) * .10 + Math.sin(it.kick * 16) * it.kick * .7 },
    KGlobe: it => (_, dt) => { it.turn += dt * (.5 + it.kick * 14); it.parts.spin.rotation.y = it.turn },
    KClock: it => t => { it.g.rotation.z = it.kick * Math.sin(t * 60) * .16; it.g.position.y = it.home.y + Math.sin(t * 1.5) * .06 + it.kick * .3 },
    ...Object.fromEntries(stalls.map(s => [`S${s.i + 1}`, (it: Item) => (t: number, dt: number) => { s.dt = dt; s.kick = it.kick; ANIM[s.i](s.parts, t + s.i, it.kick, s) }])),
  }
  const dice = (it: Item, t: number, dt: number) => { it.spin.slerp(it.want, 1 - Math.exp(-dt * 6)); it.g.quaternion.copy(it.spin); it.g.position.y = it.home.y + Math.sin(Math.min(1, it.kick) * Math.PI) * 1.6 * it.s + Math.sin(t * 1.6 + it.n) * .03 }
  const rolled = new THREE.Euler()
  function roll(it: Item) {
    const q = () => Math.floor(Math.random() * 4) * Math.PI / 2
    it.want.setFromEuler(rolled.set(q() + .18, q() + .5, q())).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), .001))
  }

  function clearStage() {
    items.forEach(it => it.g.removeFromParent())
    items = []
    mounds.forEach(m => { m.removeFromParent(); m.geometry.dispose() })
    mounds.length = 0
    deco.forEach(m => { m.removeFromParent(); m.dispose() })
    deco.length = 0
  }
  function build() {
    clearStage()
    const a = camera.aspect, wide = shape === 'wide'
    const squat = wide && host.clientHeight < 480 // điện thoại nằm ngang: bảng lấy gần hết màn
    unit = wide ? Math.min(1, .62 + a * .22) : Math.min(1.7, .45 + a)
    // đảo hội chợ
    const crest = wide ? -.42 : -.34, w5 = halfW(-5), y5 = crest * halfH(-5)
    put(top, mound(Math.max(w5 * 1.3, 5), 3, 7.4, wide ? 4.4 : 3), 0, y5 - 3, -5)
    put(top, mound(w5 * .9, 1.7, 3, 4, 1), -w5 * .75, y5 - 1.7, -8.5)
    put(top, mound(w5 * .8, 2.1, 3, 4, 1), w5 * .8, y5 - 2.0, -9)
    place(SKY[shape!], top)
    place(BURIED[shape!], top)
    const bed = (into: THREE.Group, n: number, z0: number, z1: number) => Array.from({ length: n }, (_, i) => { const z = z0 + (i * .618 % 1) * (z1 - z0), x = ((i * .7548 % 1) * 2 - 1) * halfW(z) * .98; return new THREE.Vector3(x, groundY(x, z, into) - .02, z) })
    sprinkle(top, 'DFlower', bed(top, wide ? 26 : 16, -1, 2.2), wide ? .8 : .55)
    sprinkle(top, 'DGrass', bed(top, wide ? 40 : 22, -2.5, 2.4), wide ? .9 : .6)
    // chữ
    const size = Math.min(halfW(0) * 2 * (wide ? .66 : .93) / 9.4, HALF * 2 * (wide ? .53 : .4) / 4.3)
    title.scale.setScalar(size)
    title.position.set(0, HALF * (wide ? .28 : .43), 0)
    // lớp học
    const floor = -HALF * (wide ? .80 : .66)
    put(low, mound(halfW(-3) * 2.4, 1.2, 16, 5), 0, floor - 1.15, -4)
    put(low, mound(halfW(-14) * .9, 4.2, 5, 4, 1), -halfW(-14) * .8, floor - 1.6, -15)
    put(low, mound(halfW(-14) * .9, 5, 5, 4, 1), halfW(-14) * .7, floor - 1.9, -16)
    place(CLASS[shape!].filter(k => !squat || !/^K(Cup|Bag|Clock|Books)/.test(k.m)), low)
    sprinkle(low, 'DFlower', bed(low, wide ? 26 : 14, .8, 4), wide ? .8 : .5)
    sprinkle(low, 'DGrass', bed(low, wide ? 36 : 20, -1, 4), wide ? .9 : .55)
    plane = items.find(i => i.name === 'KPlane')
    const px = HALF * 2 / host.clientHeight // một điểm ảnh dài bao nhiêu trong cảnh
    const roomTop = (squat ? 8 : 62) * px, bw = Math.min(halfW(0) * 2 * (squat ? .84 : wide ? .70 : .92), 13.5), bh = squat ? HALF * 2 * .90 - roomTop : HALF * 2 * (wide ? .80 : .755) - roomTop * .6, t = buildBoard(bw - .5, bh - .5)
    board.position.set(0, HALF - roomTop - t - (bh - .5) / 2, 0)
    boardHome.copy(board.position)
    boardSize.set(bw - .5, bh - .5)
    rest = boardRect(0)
    clouds.forEach((k, i) => { const z = i < 5 ? 5 : -6 + (i % 4) * 2.4; k.x = ((i * .618 % 1) * 2 - 1) * halfW(z) * 1.1; k.o.position.set(k.x, -DROP * (.40 + .24 * (i * .37 % 1)), z); k.o.scale.setScalar((wide ? 2.6 : 1.7) * (1 + (i % 3) * .25)) })
    scene.updateMatrixWorld(true)
    letters.forEach(l => { l.g.position.set(l.x, l.y, 0); l.g.scale.setScalar(1); l.g.rotation.set(0, 0, 0); l.g.updateMatrixWorld(true); l.box.setFromObject(l.g) })
  }

  // ---------- mặt bảng trên màn hình ----------
  const boardHome = new THREE.Vector3(), boardSize = new THREE.Vector2(), corner = new THREE.Vector3()
  /** Máy quay nhìn thẳng nên mặt bảng luôn là hình chữ nhật thẳng. */
  function boardRect(camY: number): Rect {
    const w = host.clientWidth, h = host.clientHeight, px = h / (HALF * 2)
    return { x: w / 2 - boardSize.x / 2 * px, y: h / 2 - (boardHome.y + boardSize.y / 2 - camY) * px, w: boardSize.x * px, h: boardSize.y * px }
  }
  function tellBoard() {
    corner.set(-boardSize.x / 2, boardSize.y / 2, 0).applyMatrix4(board.matrixWorld).project(camera)
    opts.onBoard(rest, (corner.x + 1) / 2 * host.clientWidth - rest.x, (1 - corner.y) / 2 * host.clientHeight - rest.y)
  }

  // ---------- hạt sao, pháo giấy ----------
  const N = phone ? 120 : 220, starShape = new THREE.Shape()
  for (let i = 0; i <= 10; i++) { const r = i % 2 ? .07 : .15, a = i * Math.PI / 5; if (i) starShape.lineTo(Math.sin(a) * r, Math.cos(a) * r); else starShape.moveTo(0, r) }
  const bitsMesh = new THREE.InstancedMesh(new THREE.ShapeGeometry(starShape), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), N)
  bitsMesh.frustumCulled = false
  const bits = Array.from({ length: N }, () => ({ life: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0, s: 1 })), PAPER = ['#ff5a68', '#ffd23f', '#39c97f', '#4aa8ff', '#ff8dc0', '#ffffff'].map(x => new THREE.Color(x))
  for (let i = 0; i < N; i++) bitsMesh.setColorAt(i, PAPER[i % 6])
  scene.add(bitsMesh)
  let nextBit = 0
  function spray(p: THREE.Vector3, n: number, power: number) {
    if (calm) return
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, v = power * (.4 + Math.random())
      Object.assign(bits[nextBit++ % N], { life: .7 + Math.random() * .6, x: p.x, y: p.y, z: p.z + .5, vx: Math.cos(a) * v, vy: Math.sin(a) * v + power * .6, vz: Math.random() * power * .5, r: Math.random() * 6, s: .6 + Math.random() * .9 })
    }
  }

  // ---------- chuột ----------
  const mouse = new THREE.Vector2(), soft = new THREE.Vector2(), v = new THREE.Vector3(), hitAt = new THREE.Vector3(), beam = new THREE.Raycaster()
  let hasMouse = false, lastTrail = 0, down: { x: number; y: number } | undefined
  type Hit = { it: Item } | { l: Letter } | null
  function pick(e: PointerEvent): Hit {
    const r = canvas.getBoundingClientRect()
    mouse.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2)
    beam.setFromCamera(mouse, camera)
    let best = Infinity, out: Hit = null
    const look = (box: THREE.Box3, h: NonNullable<Hit>) => { if (beam.ray.intersectBox(box, v)) { const d = v.distanceTo(beam.ray.origin); if (d < best) { best = d; out = h; hitAt.copy(v) } } }
    if (P < .5) letters.forEach(l => look(l.box, { l }))
    items.forEach(it => { if ((it.g.parent === top) === (P < .5) && !/^D_(tree|dao|apple)/.test(it.name) || best === Infinity) look(it.box, { it }) })
    return out
  }
  const hop = (l: Letter, k: number) => { l.vo += 5 * k; l.va += (Math.random() - .5) * 9 * k; l.vq -= 5 * k }
  const free = (e: Event) => !(e.target as Element).closest?.('button, a, input, dialog, [data-giu]')
  function onMove(e: PointerEvent) {
    if (e.pointerType !== 'mouse' || P > 1.2) return
    hasMouse = true
    const now = performance.now(), h = pick(e)
    canvas.style.cursor = ''
    host.style.cursor = h ? 'pointer' : ''
    if (h && 'l' in h) { if (now - h.l.hot > 450) { h.l.hot = now; hop(h.l, 1) } } else if (h) {
      if (now - h.it.hot > 700 && h.it.kick < .2) { h.it.hot = now; h.it.kick = Math.max(h.it.kick, .4); if (h.it.name.startsWith('DDie')) roll(h.it) }
    }
    if (P < .5 && now - lastTrail > 34) { lastTrail = now; spray(beam.ray.at(DIST - 3, v), 1, .7) }
  }
  function onDown(e: PointerEvent) { down = free(e) ? { x: e.clientX, y: e.clientY } : undefined }
  function onUp(e: PointerEvent) {
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8 || P > 1.2) return
    const h = pick(e)
    if (!h) return spray(beam.ray.at(DIST - 3, v), 8, 1.6)
    spray(hitAt, 26, 3)
    if ('l' in h) { letters.forEach(l => setTimeout(() => hop(l, 1.4 - Math.min(1, Math.abs(l.n - h.l.n) * .22)), Math.abs(l.n - h.l.n) * 45)); opts.onPoke('chu') } else {
      h.it.kick = 1
      if (h.it.name.startsWith('DDie')) roll(h.it)
      opts.onPoke(h.it.name)
    }
  }
  addEventListener('pointermove', onMove, { passive: true })
  addEventListener('pointerdown', onDown, { passive: true })
  addEventListener('pointerup', onUp, { passive: true })

  // ---------- vòng lặp ----------
  const clock = new THREE.Clock(), look = new THREE.Vector3()
  let T = 0, frame = 0, gone = false, prevP = 0, planeYaw = 0
  const start = calm ? 0 : .25
  letters.forEach(l => { l.o = calm ? 0 : 9 })
  function tick() {
    const raw = clock.getDelta()
    if (!shape || P >= 1.52 || document.hidden) return
    const dt = Math.min(raw, .05)
    T += dt
    frame++
    quality.sample(raw)
    const speed = Math.min(6, Math.abs(P - prevP) / Math.max(dt, .001))
    prevP = P
    top.visible = P < .97
    low.visible = P > .03
    if (!calm) soft.lerp(mouse, 1 - Math.exp(-dt * 3))
    if (!hasMouse) soft.set(calm ? 0 : Math.sin(T * .35) * .25, 0)

    // máy quay hạ cánh
    const q = Math.min(P, 1), over = Math.max(0, P - 1), dive = Math.sin(q * Math.PI)
    camera.position.set(camX + soft.x * .5 * (1 - dive * .5), -DROP * q + soft.y * .28 + over * 7, DIST - dive * 3 - over * 5)
    look.set(camX + soft.x * .12, camera.position.y - soft.y * .16 - dive * 3 - over * 5, 0)
    camera.lookAt(look)
    camera.rotation.z += dive * .05
    camera.updateMatrixWorld()
    const sy = -DROP * (q > .5 ? 1 : 0)
    if (sun.target.position.y !== sy || frame === 1) { sun.position.set(-7, sy + 13, 12); sun.target.position.set(0, sy, -2); sun.target.updateMatrixWorld() }

    if (top.visible) for (const l of letters) {
      if (T < start + l.n * .07) { l.g.visible = calm; if (!calm) continue }
      l.g.visible = true
      l.vo += (-90 * l.o - 7.5 * l.vo) * dt
      l.va += (-80 * l.a - 6 * l.va) * dt
      l.vq += (-160 * l.q - 9 * l.vq) * dt
      l.o += l.vo * dt; l.a += l.va * dt; l.q += l.vq * dt
      const out = Math.max(0, P) ** 1.5, side = l.n % 2 ? 1 : -1, idle = calm ? 0 : 1
      l.g.position.set(l.x * (1 + out * .8), l.y + l.o + Math.sin(T * 1.7 + l.n * .6) * .06 * idle + out * (3 + l.n % 3), out * (l.n % 4) * 2)
      l.g.rotation.set(-soft.y * .18, soft.x * .28 + Math.sin(T * 1.1 + l.n) * .07 * idle, l.a * .35 + Math.sin(T * 1.3 + l.n * .9) * .035 * idle + out * side * 1.6)
      const k = THREE.MathUtils.clamp(l.q, -.35, .35)
      l.g.scale.set(1 - k * .7, 1 + k, 1 - k * .7)
    }
    for (const it of items) {
      if (!it.g.parent!.visible) continue
      it.kick = Math.max(0, it.kick - dt * .9)
      if (speed > .4 && it.name[0] === 'S') it.kick = Math.max(it.kick, Math.min(.5, speed * .2))
      if (it.name === 'D_balloon') {
        v.copy(it.home).setY(it.home.y + it.g.parent!.position.y).project(camera)
        const dx = v.x - mouse.x, dy = v.y - mouse.y, d = Math.hypot(dx, dy) || 1, f = hasMouse ? Math.max(0, .5 - d) * 3 : 0
        it.push.x += (dx / d * f - it.push.x) * (1 - Math.exp(-dt * 3))
        it.push.y += (dy / d * f - it.push.y) * (1 - Math.exp(-dt * 3))
      }
      const w = Math.sin(it.kick * 22) * it.kick * .16
      it.g.scale.set(it.s * (1 - w), it.s * (1 + w), it.s * (1 - w))
      if (it === plane) continue
      if (it.name.startsWith('DDie')) dice(it, T, dt)
      else if (it.tick) it.tick(T, calm ? dt * .2 : dt)
      else { it.g.rotation.z = Math.sin(T * 1.4 + it.n) * (it.name[1] === '_' ? .025 : 0) + Math.sin(it.kick * 26) * it.kick * .2; it.g.position.y = it.home.y + Math.abs(Math.sin(it.kick * 9)) * it.kick * .5 }
    }
    if (plane && low.visible) {
      // máy bay giấy lượn theo chuột; không có chuột thì lượn vòng
      const z = 1.6, free = !hasMouse || P < .9
      const tx = free ? Math.cos(T * .5) * halfW(z) * .8 : mouse.x * halfW(z) + .5, ty = free ? halfH(z) * .74 + Math.sin(T) * .3 : mouse.y * halfH(z) + .55
      const p = plane.g.position, k = 1 - Math.exp(-dt * 2.2), vx = (tx - p.x) * k, vy = (ty - p.y) * k
      p.set(p.x + vx, p.y + vy + Math.sin(T * 3) * .004, z)
      const go = Math.min(1, Math.hypot(vx, vy) / dt / 3), want = Math.atan2(vx, .35 + Math.abs(vy))
      planeYaw += (want * go - planeYaw) * (1 - Math.exp(-dt * 4))
      plane.g.rotation.set(-.5 - vy / dt * .05, Math.PI + planeYaw * 1.2, -planeYaw * .8 + plane.kick * 6)
    }
    clouds.forEach((k, i) => { k.o.position.x = k.x + Math.sin(T * k.v + i) * .8; k.o.visible = P > .02 && P < 1.4 })
    // bảng rơi xuống rồi đung đưa
    const land = THREE.MathUtils.clamp((P - .45) / .55, 0, 1), swing = calm ? 0 : 1 - land
    board.position.y = boardHome.y + swing * swing * 7
    board.rotation.z = Math.sin(land * 9) * swing * .12

    bits.forEach((b, i) => {
      if (b.life > 0) {
        b.life -= dt
        b.vy -= 5 * dt
        b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.r += dt * 6
        D.position.set(b.x, b.y, b.z)
        D.rotation.set(b.r * .3, b.r * .6, b.r)
        D.scale.setScalar(b.s * Math.min(1, b.life * 2.5))
      } else D.scale.setScalar(0)
      D.updateMatrix()
      bitsMesh.setMatrixAt(i, D.matrix)
    })
    bitsMesh.instanceMatrix.needsUpdate = true
    if (frame % (phone ? 4 : 2) === 1) renderer.shadowMap.needsUpdate = true
    renderer.render(scene, camera)
    if (low.visible) tellBoard()
  }
  function resize() {
    const w = host.clientWidth, h = host.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    shape = w / h > 1.05 ? 'wide' : 'tall'
    build()
    opts.onBoard(rest, 0, 0)
  }
  resize()
  const sizer = new ResizeObserver(resize)
  sizer.observe(host)
  renderer.setAnimationLoop(tick)

  return {
    setProgress(p) { P = p },
    dispose() {
      if (gone) return
      gone = true
      sizer.disconnect()
      renderer.setAnimationLoop(null)
      removeEventListener('pointermove', onMove)
      removeEventListener('pointerdown', onDown)
      removeEventListener('pointerup', onUp)
      env.dispose()
      slate.map?.dispose()
      sun.shadow.map?.dispose()
      disposeAll(renderer, scene, sky, homeScene, fairScene)
      canvas.remove()
    },
  }
}

/** Mặt bảng xanh có vệt phấn lau còn sót lại. */
function slateTexture() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 640
  const x = c.getContext('2d')!
  const g = x.createLinearGradient(0, 0, 1024, 640)
  g.addColorStop(0, '#2b7a5f')
  g.addColorStop(1, '#1d5f4a')
  x.fillStyle = g
  x.fillRect(0, 0, 1024, 640)
  let seed = 5
  const r = () => (seed = seed * 16807 % 2147483647) / 2147483647
  for (let i = 0; i < 26; i++) {
    x.strokeStyle = `rgba(255,255,255,${.012 + r() * .022})`
    x.lineWidth = 40 + r() * 70
    x.lineCap = 'round'
    x.beginPath()
    const px = r() * 1024, py = r() * 640
    x.moveTo(px, py)
    x.quadraticCurveTo(px + 150, py - 60 + r() * 120, px + 200 + r() * 200, py + r() * 60)
    x.stroke()
  }
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(255,255,255,${r() * .07})`; x.fillRect(r() * 1024, r() * 640, 2, 2) }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}
