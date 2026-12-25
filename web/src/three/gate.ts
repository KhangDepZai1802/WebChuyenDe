// Cảnh 3D trang đăng nhập: cổng hội chợ lúc hoàng hôn lên đèn, Tí Nghé đứng gác cổng.
import * as THREE from 'three'
import { createBits } from './bits'
import { ownCopy } from './copy'
import { disposeAll } from './dispose'
import { tint } from './fairStalls'
import type { HeroClip } from './hero'
import { createLetters, hop, spring, wave } from './letters'
import { loadModel } from './loader'
import { watchLost } from './lost'
import { createQuality, isCalm, isPhone } from './quality'
import { skyLight } from './studio'

type Area = { x: number; y: number; w: number; h: number }
export type GateView = {
  /** Tí Nghé quay lưng lại để em gõ mật khẩu. */
  hide(on: boolean): void
  /** Em vừa gõ một phím: chữ nhún, đèn chạy, một quả bóng bay lên. */
  key(): void
  /** Sai mật khẩu: cổng rung, đèn đỏ. */
  no(): void
  /** Cổng mở, Tí Nghé dắt em vào. Xong khi ánh sáng đã phủ kín màn hình. */
  enter(): Promise<void>
  dispose(): void
}
type Opts = {
  /** Khoảng trống trên màn hình dành cho cái cổng. */
  area(): Area
  /** Đầu Tí Nghé đang ở đâu trên màn hình, để đặt lời nói. */
  onHead(x: number, y: number): void
  onPoke(name: 'nghe' | 'cua' | 'vong' | 'bong'): void
  /** Trình duyệt thu hồi cảnh này, phải dựng lại. */
  onLost(): void
}
const FOV = 30, TAN = Math.tan(Math.PI * FOV / 360), EYE = 2.7, NGHE = new THREE.Vector3(-2.5, 0, 3.1)
/** Cổng rộng, cao bao nhiêu và tâm ở độ cao nào. */
const W = 10.6, H = 12.1, MID = 5.3
const CANDY = ['#ff4b5c', '#ffcb1f', '#22b573', '#2e8bf0', '#9a5be8', '#ff6fae', '#ff7f2a'].map(x => new THREE.Color(x))
const smooth = THREE.MathUtils.smoothstep, clamp = THREE.MathUtils.clamp

/** Mặt đất: bằng phẳng quanh cổng, thành đồi ở xa và hai bên. */
const ground = (x: number, z: number) => (smooth(-z, 5, 26) * (2.6 + Math.sin(x * .22) * 1.5) + smooth(Math.abs(x), 7, 26) * 2.2) * (1 - smooth(z, -2, 8) * .8)

export async function createGate(host: HTMLElement, opts: Opts): Promise<GateView> {
  const [gateG, homeG, fairG, heroG] = await Promise.all([loadModel('gate'), loadModel('home'), loadModel('fair'), loadModel('hero')])
  const phone = isPhone(), calm = isCalm(), canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  host.prepend(canvas)
  const unwatch = watchLost(canvas, opts.onLost)
  const quality = createQuality(renderer, () => renderer.setSize(host.clientWidth, host.clientHeight, false))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1.1
  const scene = new THREE.Scene(), { env, sky } = skyLight(renderer)
  scene.environment = env.texture
  scene.background = duskTexture() // vẽ trời ngay trong cảnh để ánh đèn cộng sáng đúng màu
  scene.environmentIntensity = .6
  const sun = new THREE.DirectionalLight(0xffe3bd, 2.3), rim = new THREE.DirectionalLight(0xff7fc0, 1.6), dusk = new THREE.HemisphereLight(0xc9a8ff, 0xffb27a, .7)
  sun.position.set(-7, 13, 15)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(phone ? 1024 : 2048)
  sun.shadow.normalBias = .05
  sun.shadow.bias = -.0005
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -9, near: 1, far: 50 })
  rim.position.set(9, 5, -12)
  const porch = new THREE.PointLight(0xffdca8, 22, 16, 1.6) // đèn hiên soi cửa và Tí Nghé
  porch.position.set(.6, 3.6, 5.5)
  scene.add(sun, rim, dusk, porch)
  const camera = new THREE.PerspectiveCamera(FOV, 1, .1, 160)

  // ---------- model ----------
  const roots = [gateG, homeG, fairG].map(g => ownCopy(g.scene)), store = new Map<string, THREE.Object3D>(), mats = new Map<string, THREE.Material>()
  const own = (o: THREE.Object3D) => o.traverse(x => {
    const m = x as THREE.Mesh
    if (!m.isMesh) return
    const src = m.material as THREE.MeshStandardMaterial
    if (!mats.has(src.name)) mats.set(src.name, tint(src))
    m.material = mats.get(src.name)!
    m.castShadow = m.receiveShadow = true
  })
  // chữ của trang chủ cũng tên L.., nên cổng nạp trước và không bị đè
  for (const o of roots.flatMap(r => [...r.children])) if (!store.has(o.name) && !(o.name[0] === 'L' && o.parent !== roots[0])) { own(o); store.set(o.name, o) }
  const take = (name: string, x: number, y: number, z: number, s = 1, yaw = 0) => {
    const g = new THREE.Group()
    g.add(store.get(name)!.clone(true))
    g.children[0].position.set(0, 0, 0)
    g.position.set(x, y, z)
    g.scale.setScalar(s)
    g.rotation.y = yaw
    scene.add(g)
    return g
  }
  const gate = store.get('GGate')!, doors = [store.get('GDoorL')!, store.get('GDoorR')!], leaf = [-2.62, 2.62] // hai bản lề; mỗi cánh trong file model dựng quanh bản lề của nó
  scene.add(gate, ...doors, store.get('GCarpet')!)
  const wheel = take('GWheel', 0, 8.45, -.1), title = new THREE.Group()
  title.position.set(0, 6.42, 1.62)
  title.scale.setScalar(.80)
  scene.add(title)
  const letters = createLetters(title, store, [[0, 1], [2, 3]], 1.95)
  take('GFence', 5.0, 0, .1)
  take('GFence', -5.0, 0, -.1, 1, Math.PI)

  const ferris = take('SFerris', -9.5, ground(-9.5, -13), -13, 1.55, .3), tent = take('STent', 9.5, ground(9.5, -11), -11, 1.6)
  const spun = (g: THREE.Object3D, n: string) => { let r: THREE.Object3D | undefined; g.traverse(o => { if (o.name === n) r = o }); return r! }
  const fSpin = spun(ferris, 'SFerris_spin'), cabins = Array.from({ length: 8 }, (_, i) => spun(ferris, `SFerris_g${i}`))
  const balloons = [[-7.5, 11.5, -10, 1.7], [8.4, 12.4, -12, 2], [13.5, 8.6, -16, 1.8], [-15, 9, -18, 2]].map(([x, y, z, s]) => take('D_balloon', x, y, z, s))
  const clouds = [[-10, 13.5, -22, 2.4], [9, 15, -24, 2.8], [18, 10.5, -26, 2.6], [-20, 8, -26, 2.8], [0, 17.5, -26, 2.6]].map(([x, y, z, s]) => take('D_cloud', x, y, z, s))
  const cloudMat = new THREE.MeshStandardMaterial({ vertexColors: true, color: '#ffc4dc', roughness: 1 })
  clouds.forEach(g => g.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh) { m.material = cloudMat; m.castShadow = m.receiveShadow = false } }))
  for (const [n, x, z, s] of [['D_tree', -6.6, -4, 1.7], ['D_dao', 6.8, -4.5, 1.7], ['D_apple', -12.5, -5, 2], ['D_tree', 12.5, -6, 2.1], ['D_dao', -16, -9, 2.2], ['D_apple', 16.5, -8, 2.2], ['D_tree', 4.6, -10, 1.9], ['D_apple', -4.4, -10, 1.8]] as const) take(n, x, ground(x, z), z, s)
  const props = [take('DDieA', 2.55, .72, 2.9, 1.15, .5), take('DDieB', 3.5, .5, 4.0, .8, -.3), take('DCoin', -4.7, .62, 2.6, .95, -.4)]

  // ---------- đất ----------
  const land = new THREE.PlaneGeometry(90, 130, 90, 130).rotateX(-Math.PI / 2).translate(0, 0, 18), pos = land.attributes.position, hue = new Float32Array(pos.count * 3)
  const G1 = new THREE.Color('#9fdc5a'), G2 = new THREE.Color('#86cb50'), FAR = new THREE.Color('#e58fc0'), c = new THREE.Color()
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i)
    pos.setY(i, ground(x, z))
    c.copy(Math.sin(x * .8 + Math.sin(z * .5) * 1.4) > 0 ? G1 : G2).lerp(FAR, smooth(-z, 8, 34) * .75)
    hue.set([c.r, c.g, c.b], i * 3)
  }
  land.setAttribute('color', new THREE.BufferAttribute(hue, 3))
  land.computeVertexNormals()
  const lawn = new THREE.Mesh(land, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 }))
  lawn.receiveShadow = true
  scene.add(lawn)
  const M = new THREE.Matrix4(), D = new THREE.Object3D()
  function sprinkle(name: string, n: number, s: number) {
    const src = store.get(name)!
    src.updateMatrixWorld(true)
    src.traverse(o => {
      const m = o as THREE.Mesh
      if (!m.isMesh) return
      const many = new THREE.InstancedMesh(m.geometry, m.material, n)
      for (let i = 0; i < n; i++) {
        const z = 9 - (i * .618 % 1) * 12, x = i % 2 ? 2.1 + (i * .7548 % 1) * 13 : -4.3 - (i * .7548 % 1) * 11
        D.position.set(x, ground(x, z), z)
        D.rotation.set(0, i * 2.4, 0)
        D.scale.setScalar(s * (.8 + i * .37 % .5))
        D.updateMatrix()
        many.setMatrixAt(i, M.multiplyMatrices(D.matrix, m.matrixWorld))
      }
      many.receiveShadow = true
      scene.add(many)
    })
  }
  sprinkle('DFlower', phone ? 40 : 64, 1)
  sprinkle('DGrass', phone ? 50 : 90, 1.1)

  // ---------- mặt trời lặn, ánh sáng sau cửa ----------
  const glow = glowTexture()
  const lit = (color: THREE.ColorRepresentation, opacity: number) => new THREE.MeshBasicMaterial({ map: glow, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), lit('#ffb347', .7)), disc = new THREE.Mesh(new THREE.CircleGeometry(6.4, 56), new THREE.MeshBasicMaterial({ color: '#ffe58a', toneMapped: false, fog: false }))
  halo.position.set(-15, 11, -46)
  disc.position.set(-15, 11, -45)
  scene.add(halo, disc)
  const day = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 4.5), new THREE.MeshBasicMaterial({ map: dayTexture(), toneMapped: false, fog: false }))
  day.position.set(0, 2.25, -.5)
  const burst = new THREE.Mesh(new THREE.PlaneGeometry(15, 13), lit('#fff3c0', 0))
  burst.position.set(0, 2.4, -.45)
  scene.add(day, burst)
  /** Tia nắng hắt ra khi cửa mở. */
  const rays = Array.from({ length: 7 }, (_, i) => {
    const g = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), p = g.attributes.position
    for (let k = 0; k < 4; k++) p.setX(k, p.getX(k) * (p.getY(k) > .5 ? 3.2 : .7))
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: rayTexture(), color: '#ffeaa0', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false }))
    m.position.set(0, 1.9, -.42 + i * .01)
    m.rotation.z = (i - 3) * .42
    scene.add(m)
    return m
  })

  // ---------- bóng đèn ----------
  const flat = gate.userData.bulbs as number[], spots: THREE.Vector3[] = []
  for (let i = 0; i < flat.length; i += 3) spots.push(new THREE.Vector3(flat[i], flat[i + 2], -flat[i + 1])) // Blender để trục Z hướng lên
  const chain = spots.length
  for (const s of [-1, 1]) { // dây đèn căng ra hai bên
    const at = (t: number) => new THREE.Vector3(s * (4.6 + t * 12), 7.7 + t * 3.2 - Math.sin(t * Math.PI) * 2.6, .3 + t * 2.5)
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => at(i / 12))), 40, .035, 5), new THREE.MeshStandardMaterial({ color: '#4d2bb4' })))
    for (let i = 1; i < 14; i++) spots.push(at(i / 14).add(new THREE.Vector3(0, -.14, 0)))
  }
  const lamps = new THREE.InstancedMesh(new THREE.SphereGeometry(.115, 12, 10), new THREE.MeshBasicMaterial({ toneMapped: false }), spots.length), shine = new Float32Array(spots.length * 3)
  spots.forEach((p, i) => { lamps.setMatrixAt(i, M.makeScale(i < chain ? 1 : 1.35, i < chain ? 1 : 1.35, i < chain ? 1 : 1.35).setPosition(p)); lamps.setColorAt(i, CANDY[0]) })
  lamps.frustumCulled = false
  const auraGeo = new THREE.BufferGeometry().setFromPoints(spots)
  auraGeo.setAttribute('color', new THREE.BufferAttribute(shine, 3))
  const aura = new THREE.Points(auraGeo, new THREE.PointsMaterial({ map: glow, size: 1.25, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }))
  aura.frustumCulled = false
  scene.add(lamps, aura)
  const WARM = new THREE.Color('#ffd257'), ANGRY = new THREE.Color('#ff3b4e'), WHITE = new THREE.Color('#fffbe8')
  function light(dt: number) {
    chase += dt * (calm ? 0 : 5 + rush * 26)
    rush = Math.max(0, rush - dt * 1.4)
    for (let i = 0; i < spots.length; i++) {
      const on = opened > 0 ? 1 : calm ? .8 : i < chain ? .32 + .68 * smooth(Math.cos((i - chase) * Math.PI / 2.5), -.2, .7) : .55 + .45 * Math.sin(T * 2 + i * 1.7)
      c.copy(i < chain ? WARM : CANDY[i % 7])
      if (wrong > 0 && i < chain) c.lerp(ANGRY, Math.min(1, wrong * 1.6))
      shine.set([c.r * on * .55, c.g * on * .55, c.b * on * .55], i * 3)
      lamps.setColorAt(i, c.lerp(WHITE, i < chain ? on * .55 : .25).multiplyScalar(.55 + on * .45))
    }
    lamps.instanceColor!.needsUpdate = true
    auraGeo.attributes.color.needsUpdate = true
  }

  // ---------- pháo hoa ----------
  const F = phone ? 260 : 460, fPos = new Float32Array(F * 3).fill(-999), fCol = new Float32Array(F * 3), sparks = Array.from({ length: F }, () => ({ life: 0, full: 1, v: new THREE.Vector3(), c: CANDY[0] }))
  const fGeo = new THREE.BufferGeometry()
  fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3))
  fGeo.setAttribute('color', new THREE.BufferAttribute(fCol, 3))
  const fire = new THREE.Points(fGeo, new THREE.PointsMaterial({ map: glow, size: 1.1, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }))
  fire.frustumCulled = false
  scene.add(fire)
  let nextSpark = 0, nextFire = 1.6
  function firework(x: number, y: number, z: number, size = 1) {
    if (calm) return
    const a = CANDY[Math.floor(Math.random() * 7)], b = CANDY[Math.floor(Math.random() * 7)], n = phone ? 44 : 70
    for (let i = 0; i < n; i++) {
      const k = nextSpark++ % F, s = sparks[k], u = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - u * u), th = i * 2.4, sp = (i % 3 ? 7.5 : 4.2) * size
      s.full = s.life = 1.1 + Math.random() * .6
      s.v.set(Math.cos(th) * r * sp, u * sp, Math.sin(th) * r * sp)
      s.c = i % 3 ? a : b
      fPos.set([x, y, z], k * 3)
    }
  }
  function burn(dt: number) {
    nextFire -= dt
    if (nextFire < 0 && !leaving) { nextFire = 1.5 + Math.random() * 1.9; firework((Math.random() < .5 ? -1 : 1) * (5 + Math.random() * 9), 9.5 + Math.random() * 5, -15) }
    sparks.forEach((s, i) => {
      if (s.life <= 0) return void fCol.fill(0, i * 3, i * 3 + 3)
      s.life -= dt
      s.v.multiplyScalar(Math.exp(-dt * 1.9))
      s.v.y -= dt * 1.7
      fPos[i * 3] += s.v.x * dt; fPos[i * 3 + 1] += s.v.y * dt; fPos[i * 3 + 2] += s.v.z * dt
      const k = Math.max(0, s.life / s.full) * 1.5
      fCol.set([s.c.r * k, s.c.g * k, s.c.b * k], i * 3)
    })
    fGeo.attributes.position.needsUpdate = fGeo.attributes.color.needsUpdate = true
  }

  // ---------- bóng bay ----------
  const rubber = CANDY.map(x => { const m = (mats.get('Shiny') as THREE.MeshStandardMaterial).clone(); m.color = x.clone(); return m }), twine = new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .8 })
  const ball = (i: number, s: number) => { const g = new THREE.Group(), b = store.get('GBalloon')!.clone(true); b.position.set(0, 0, 0); b.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh) m.material = rubber[i % 7] }); g.add(b); g.scale.setScalar(s); scene.add(g); return g }
  const bunch = [-1, 1].flatMap(s => Array.from({ length: 7 }, (_, i) => {
    const a = i * 2.4, r = i ? .78 : 0, foot = new THREE.Vector3(s * 5.35, .9, 1.7), home = new THREE.Vector3(foot.x + Math.cos(a) * r, 4.1 + (i ? Math.sin(a) * .55 : .75), foot.z + Math.sin(a * 1.3) * .45)
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([foot, home]), twine)
    scene.add(line)
    return { g: ball(i + (s > 0 ? 3 : 0), .98), home, line, foot, pop: 0, n: i + s, box: new THREE.Box3() }
  }))
  const fliers = Array.from({ length: 14 }, (_, i) => ({ g: ball(i, .7), t: 9, x: 0, z: 0 }))
  fliers.forEach(f => { f.g.visible = false })
  let nextFlier = 0
  function release() {
    if (calm) return
    const f = fliers[nextFlier++ % fliers.length]
    f.t = 0
    f.x = (Math.random() - .5) * 11
    f.z = -1.6 - Math.random() * 2
    f.g.visible = true
  }

  // ---------- Tí Nghé ----------
  const hero = new THREE.Group(), body = ownCopy(heroG.scene), skin = new Map<THREE.Material, THREE.Material>()
  hero.add(body)
  hero.position.copy(NGHE)
  hero.scale.setScalar(1.42)
  scene.add(hero)
  body.traverse(o => {
    const m = o as THREE.Mesh
    if (!m.isMesh) return
    o.castShadow = o.receiveShadow = true
    o.frustumCulled = false
    const src = m.material as THREE.MeshStandardMaterial
    if (!skin.has(src)) skin.set(src, src.name === 'White' ? new THREE.MeshBasicMaterial({ toneMapped: false }) : new THREE.MeshStandardMaterial({ color: src.color, side: src.side, roughness: src.name === 'Eye' ? .08 : src.roughness, metalness: src.metalness }))
    m.material = skin.get(src)!
  })
  const pin = body.getObjectByName('spin')!, mixer = new THREE.AnimationMixer(body), act = new Map(heroG.animations.map(a => [a.name, mixer.clipAction(a)]))
  let playing: THREE.AnimationAction | undefined, rest: ReturnType<typeof setTimeout> | undefined, yaw = 0, away = false
  function play(n: HeroClip, once = false) {
    clearTimeout(rest)
    const next = act.get(n)!
    if (playing !== next) { next.reset().fadeIn(.2).play(); playing?.fadeOut(.2); playing = next }
    if (once) rest = setTimeout(() => play('Idle'), next.getClip().duration * 1000 - 120)
  }

  // ---------- chuột ----------
  const { spray, fly } = createBits(scene, phone ? 120 : 200)
  const mouse = new THREE.Vector2(), soft = new THREE.Vector2(), beam = new THREE.Raycaster(), v = new THREE.Vector3(), hitAt = new THREE.Vector3()
  const doorBox = new THREE.Box3(new THREE.Vector3(-2.6, 0, -.2), new THREE.Vector3(2.6, 4.2, .4)), heroBox = new THREE.Box3(new THREE.Vector3(NGHE.x - 1, 0, NGHE.z - .7), new THREE.Vector3(NGHE.x + 1, 3.2, NGHE.z + .7)), wheelBox = new THREE.Box3(new THREE.Vector3(-1.8, 8.3, -.4), new THREE.Vector3(1.8, 10.3, .3))
  let hasMouse = false, trail = 0, down: { x: number; y: number } | undefined
  function aim(e: PointerEvent) {
    const r = canvas.getBoundingClientRect()
    mouse.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2)
    beam.setFromCamera(mouse, camera)
  }
  const hits = (b: THREE.Box3) => { const p = beam.ray.intersectBox(b, v); if (p) hitAt.copy(p); return !!p }
  const onPage = (e: Event) => !(e.target as Element).closest?.('form, button, a, input')
  function onMove(e: PointerEvent) {
    if (e.pointerType !== 'mouse' || leaving) return
    hasMouse = true
    aim(e)
    if (!onPage(e)) { host.style.cursor = ''; return }
    const now = performance.now(), l = letters.find(x => hits(x.box))
    if (l && now - l.hot > 450) { l.hot = now; hop(l, 1) }
    host.style.cursor = l || hits(heroBox) || hits(wheelBox) || hits(doorBox) || bunch.some(b => !b.pop && hits(b.box)) ? 'pointer' : ''
    if (now - trail > 34) { trail = now; spray(beam.ray.at(dist - 5, v), 1, .7) }
  }
  const onDown = (e: PointerEvent) => { down = onPage(e) ? { x: e.clientX, y: e.clientY } : undefined }
  function onUp(e: PointerEvent) {
    if (!down || leaving || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) return
    aim(e)
    const l = letters.find(x => hits(x.box)), b = bunch.find(x => !x.pop && hits(x.box))
    if (hits(heroBox)) { spray(hitAt, 16, 2.6); if (!away) play('Cheer', true); opts.onPoke('nghe') }
    else if (l) { wave(letters, l); spray(l.box.getCenter(hitAt), 22, 3); rush = 1 }
    else if (b) { b.pop = 3.5; spray(b.g.position, 24, 3); opts.onPoke('bong') }
    else if (hits(wheelBox)) { whirl = 14; rush = 1; spray(hitAt, 16, 2.6); opts.onPoke('vong') }
    else if (hits(doorBox)) { knock = 1; opts.onPoke('cua') }
    else if (mouse.y > -.1) { const d = -beam.ray.origin.z - 15; beam.ray.at(d / beam.ray.direction.z, v); firework(v.x, Math.max(v.y, 5), -15, 1.15) }
    else spray(beam.ray.at(dist - 5, v), 10, 1.8)
  }
  addEventListener('pointermove', onMove, { passive: true })
  addEventListener('pointerdown', onDown, { passive: true })
  addEventListener('pointerup', onUp, { passive: true })

  // ---------- vòng lặp ----------
  let T = 0, frame = 0, gone = false, dist = 40, chase = 0, rush = 0, wrong = 0, knock = 0, whirl = 0, opened = 0, leaving: { t: number; done(): void } | null = null
  const off = new THREE.Vector2(), clock = new THREE.Clock()
  letters.forEach(l => { l.o = calm ? 0 : 9 })
  function aimCamera(k: number) {
    const w = host.clientWidth, h = host.clientHeight, go = k * k * (3 - 2 * k)
    camera.position.set(soft.x * .9 * (1 - go), EYE + soft.y * .35 * (1 - go) - go * .4, THREE.MathUtils.lerp(dist, .2, go))
    camera.setViewOffset(w, h, off.x * (1 - go), off.y * (1 - go), w, h)
    camera.lookAt(0, EYE - go * .4, -30)
    camera.updateMatrixWorld()
  }
  function tick() {
    const raw = clock.getDelta()
    if (document.hidden) return
    const dt = Math.min(raw, .05)
    T += dt
    frame++
    quality.sample(raw)
    if (hasMouse && !calm) soft.lerp(mouse, 1 - Math.exp(-dt * 3))
    else soft.set(calm ? 0 : Math.sin(T * .4) * .3, 0)
    wrong = Math.max(0, wrong - dt * 1.1)
    knock = Math.max(0, knock - dt * 1.6)

    let k = 0
    if (leaving) {
      // 0–0,8 giây cửa mở, 0,45–1,7 giây bay vào
      leaving.t += Math.min(raw, .25) // máy chậm vẫn vào đúng giờ
      const t = leaving.t
      opened = 1 - (1 - clamp(t / .8, 0, 1)) ** 3
      k = clamp((t - .45) / 1.25, 0, 1)
      hero.position.set(THREE.MathUtils.lerp(NGHE.x, 0, clamp(t / .7, 0, 1)), Math.abs(Math.sin(t * 9)) * .22, THREE.MathUtils.lerp(NGHE.z, .3, clamp((t - .15) / 1.1, 0, 1)))
      if (k >= 1) { const { done } = leaving; leaving.t = -1e9; done(); return }
    }
    aimCamera(k)
    porch.intensity = 22 * (1 - k)
    const rattle = Math.sin(T * 46) * Math.max(knock, wrong) * .05
    doors.forEach((d, i) => { d.position.x = leaf[i]; d.rotation.y = (i ? -1 : 1) * (opened * 1.95 + Math.abs(rattle)) })
    ;(burst.material as THREE.MeshBasicMaterial).opacity = opened * .28
    rays.forEach((r, i) => { (r.material as THREE.MeshBasicMaterial).opacity = opened * .13; r.scale.set(1.3 + Math.sin(T * 2 + i) * .3, opened * 11, 1) })
    gate.rotation.z = title.rotation.z = rattle * .12

    for (const l of letters) {
      l.g.visible = calm || T >= .2 + l.n * .06
      if (!l.g.visible) continue
      spring(l, dt)
      const idle = calm ? 0 : 1
      l.g.position.set(l.x, l.y + l.o + Math.sin(T * 1.7 + l.n * .6) * .04 * idle, 0)
      l.g.rotation.set(-soft.y * .1, soft.x * .22, l.a * .35 + Math.sin(T * 1.3 + l.n * .9) * .03 * idle)
    }
    whirl *= Math.exp(-dt * .9)
    wheel.rotation.z -= dt * ((calm ? 0 : .35) + whirl + rush * 3)
    fSpin.rotation.z = -T * .18
    cabins.forEach((g, i) => { g.rotation.z = T * .18 + Math.sin(T + i) * .06 })
    tent.scale.y = 1.6 * (1 + Math.sin(T * 1.6) * .008)
    if (!calm) {
      balloons.forEach((g, i) => { g.position.y += Math.sin(T * .8 + i * 2) * dt * .3; g.rotation.z = Math.sin(T * .6 + i) * .05 })
      clouds.forEach((g, i) => { g.position.x += Math.sin(T * .13 + i * 2) * dt * .25 })
      props[2].rotation.y += dt * 1.3
    }
    for (const b of bunch) {
      b.pop = Math.max(0, b.pop - dt)
      const grow = 1 - clamp(b.pop / .5, 0, 1), s = calm ? 0 : 1
      b.g.visible = b.line.visible = grow > 0
      b.g.position.set(b.home.x + (Math.sin(T * .9 + b.n) * .14 + soft.x * .25) * s, b.home.y + Math.sin(T * 1.3 + b.n * 2) * .08 * s, b.home.z)
      b.g.rotation.z = (b.foot.x - b.g.position.x) * .22
      b.g.scale.setScalar(.98 * Math.max(.001, grow))
      const p = b.line.geometry.attributes.position
      p.setXYZ(1, b.g.position.x + Math.sin(b.g.rotation.z) * .72, b.g.position.y - .72 * b.g.scale.y, b.g.position.z)
      p.needsUpdate = true
      b.box.setFromCenterAndSize(b.g.position, v.set(1, 1.2, 1))
    }
    for (const f of fliers) if (f.t < 5) {
      f.t += dt
      f.g.position.set(f.x + Math.sin(f.t * 1.6 + f.x) * .5, 2 + f.t * 3.1, f.z)
      f.g.rotation.z = Math.sin(f.t * 1.6) * .15
      if (f.t >= 5) f.g.visible = false
    }

    mixer.update(calm && !leaving ? dt * .4 : dt)
    pin.rotation.z += dt * (leaving ? 14 : 4)
    const want = leaving || away ? Math.PI : hasMouse ? clamp((mouse.x - headAt.x) * .7, -.6, .6) : .2
    yaw += (want - yaw) * (1 - Math.exp(-dt * 7))
    hero.rotation.y = yaw

    light(dt)
    burn(dt)
    fly(dt)
    if (frame % (phone ? 4 : 2) === 1) renderer.shadowMap.needsUpdate = true
    renderer.render(scene, camera)
  }

  const headAt = new THREE.Vector3()
  function resize() {
    const w = host.clientWidth, h = host.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    // cổng nằm lọt trong khoảng trống: tính một đơn vị dài bao nhiêu điểm ảnh rồi lùi máy quay
    const a = opts.area(), px = Math.min(a.w / W, a.h / H)
    dist = h / px / 2 / TAN
    off.set(w / 2 - (a.x + a.w / 2), h / 2 - (MID - EYE) * px - (a.y + a.h / 2))
    // sương hồng cho đồi xa tan vào trời
    scene.fog = new THREE.Fog('#ff9fb2', dist + 14, dist + 62)
    soft.set(0, 0)
    aimCamera(0)
    scene.updateMatrixWorld(true)
    letters.forEach(l => { l.g.position.set(l.x, l.y, 0); l.g.updateMatrixWorld(true); l.box.setFromObject(l.g) })
    headAt.set(NGHE.x + .75, 2.75, NGHE.z).project(camera)
    opts.onHead((headAt.x + 1) / 2 * w, (1 - headAt.y) / 2 * h)
  }
  resize()
  const sizer = new ResizeObserver(resize)
  sizer.observe(host)
  renderer.setAnimationLoop(tick)
  play('Wave', true)

  return {
    hide(on) {
      if (leaving) return
      away = on
      if (on) play('Idle')
    },
    key() {
      hop(letters[Math.floor(Math.random() * letters.length)], 1)
      rush = Math.min(1, rush + .3)
      release()
    },
    no() { wrong = knock = 1; if (!away) play('Idle') },
    enter() {
      if (calm) return Promise.resolve()
      away = false
      play('Walk')
      letters.forEach(l => setTimeout(() => hop(l, 1.5), l.n * 35))
      for (const x of [-6, 6, -10, 10]) firework(x, 11 + Math.random() * 3, -14, 1.2)
      spray(v.set(0, 5, 4), 60, 5)
      return new Promise(done => { leaving = { t: 0, done } })
    },
    dispose() {
      if (gone) return
      gone = true
      unwatch()
      clearTimeout(rest)
      sizer.disconnect()
      renderer.setAnimationLoop(null)
      removeEventListener('pointermove', onMove)
      removeEventListener('pointerdown', onDown)
      removeEventListener('pointerup', onUp)
      mixer.stopAllAction()
      env.dispose()
      glow.dispose()
      ;(scene.background as THREE.Texture).dispose()
      sun.shadow.map?.dispose()
      disposeAll(renderer, scene, sky, ...roots)
      canvas.remove()
    },
  }
}

function paintTexture(w: number, h: number, draw: (x: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}
const fade = (x: CanvasRenderingContext2D, g: CanvasGradient, stops: [number, string][], w: number, h: number) => { stops.forEach(([a, s]) => g.addColorStop(a, s)); x.fillStyle = g; x.fillRect(0, 0, w, h) }
const glowTexture = () => paintTexture(64, 64, x => fade(x, x.createRadialGradient(32, 32, 0, 32, 32, 32), [[0, '#fff'], [.18, 'rgba(255,255,255,.75)'], [.5, 'rgba(255,255,255,.18)'], [1, 'rgba(255,255,255,0)']], 64, 64))
const rayTexture = () => paintTexture(32, 128, x => { fade(x, x.createLinearGradient(0, 128, 0, 0), [[0, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']], 32, 128); x.globalCompositeOperation = 'destination-in'; fade(x, x.createLinearGradient(0, 0, 32, 0), [[0, 'transparent'], [.5, '#fff'], [1, 'transparent']], 32, 128) })
const duskTexture = () => paintTexture(8, 512, x => fade(x, x.createLinearGradient(0, 0, 0, 512), [[0, '#5b46cf'], [.26, '#9d5fdc'], [.5, '#f27fb8'], [.68, '#ffb27d'], [.85, '#ffd98f']], 8, 512))
/** Bên trong hội chợ là ban ngày, cùng màu trời với trang chủ. */
const dayTexture = () => paintTexture(512, 426, x => {
  fade(x, x.createLinearGradient(0, 0, 0, 426), [[0, '#38b3f0'], [.7, '#a8e6fb'], [1, '#fff3d0']], 512, 426)
  const dots = (color: string, list: number[][]) => { x.fillStyle = color; for (const [a, b, r] of list) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill() } }
  dots('#ffffffe6', [[90, 120, 26], [124, 106, 34], [160, 122, 25], [360, 90, 24], [394, 74, 34], [432, 92, 26], [250, 200, 18], [274, 190, 24], [300, 202, 17]])
  dots('#8fd04b', [[90, 620, 290], [440, 640, 320]])
  dots('#a5de57', [[256, 780, 400]])
})
