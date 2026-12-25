import * as THREE from 'three'
import { GAMES } from '@/lib/games'
import { MEDAL_SHAPE, MEDAL_VIEWBOX } from '@/ui/medalShape'
import { ownCopy } from './copy'
import { disposeAll } from './dispose'
import { boundsOf, buildLand, LAYOUT, PED_H, sstep, type DecorItem, type Land, type Shape } from './fairLand'
import { ANIM, createStalls, tint } from './fairStalls'
import { stallState, stallText, type FairMap, type Insets, type MapState } from './fairTypes'
import type { HeroClip } from './hero'
import { loadModel } from './loader'
import { watchLost } from './lost'
import { createQuality, isCalm, isPhone } from './quality'
import { skyLight } from './studio'

export type { FairMap, MapState } from './fairTypes'

const col = (h: string) => new THREE.Color(h)
const GOLD = col('#ffb81f'), WHITE = col('#ffffff'), PED_OFF = col('#cdbfe0')
const PED_COL = { 1: col('#ff8a2b'), 2: col('#2fae5c'), 3: col('#2f8df0') }
const CONFETTI = 260
const medalRow = (n: number) => `<span class="m">${[1, 2, 3].map(i => `<svg viewBox="${MEDAL_VIEWBOX}" class="${i > n ? 'off' : ''}">${MEDAL_SHAPE}</svg>`).join('')}</span>`

type DecorMesh = THREE.InstancedMesh & { userData: { list: DecorItem[]; rel: THREE.Matrix4 } }

/** Bản đồ hội chợ 3D. `host` cần có kích thước sẵn; mọi thứ tạo ra đều nằm trong `host` và mất khi dispose. */
export async function createFairMap(host: HTMLElement, opts: { state: MapState; onPick(game: number): void; hideHero?: boolean; insets?(): Insets; onLost?(): void }): Promise<FairMap> {
  const [mapG, heroG] = await Promise.all([loadModel('fair'), loadModel('hero')])
  const phone = isPhone(), calm = isCalm()
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  host.prepend(canvas)
  const size = () => renderer.setSize(host.clientWidth, host.clientHeight, false)
  const quality = createQuality(renderer, size)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1.1

  // ---------- ánh sáng ----------
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#79d3ec')
  const { env, sky } = skyLight(renderer)
  scene.environment = env.texture
  scene.environmentIntensity = .68
  const sun = new THREE.DirectionalLight(0xfff0d2, 2.25), fillL = new THREE.DirectionalLight(0xcfe6ff, .7)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(phone ? 1024 : 2048)
  sun.shadow.normalBias = .04
  sun.shadow.bias = -.0005
  fillL.position.set(6, 5, 8)
  scene.add(sun, sun.target, fillL)
  const camera = new THREE.PerspectiveCamera(28, 1, .5, 200), camBase = new THREE.Vector3(), camLook = new THREE.Vector3()

  // ---------- các gian ----------
  const mapScene = ownCopy(mapG.scene), root = new Map([...mapScene.children].map(o => [o.name, o]))
  const stalls = createStalls(root)
  stalls.forEach(s => scene.add(s.group))
  let state = opts.state, cur = 0, shape: Shape | undefined, land: Land, world = new THREE.Group()
  const seaU = { uT: { value: 0 }, uF: { value: null as THREE.DataTexture | null }, uB: { value: new THREE.Vector4() } }
  const D = new THREE.Object3D(), M4 = new THREE.Matrix4(), decorMat = new Map<THREE.Material, THREE.Material>()
  let decorMeshes: DecorMesh[] = []

  function putDecor(items: DecorItem[]) {
    decorMeshes = []
    for (const [type, list] of groupBy(items)) {
      list.forEach((o, n) => { o.n = n })
      root.get(type)!.traverse(o => {
        const src = o as THREE.Mesh
        if (!src.isMesh) return
        const from = src.material as THREE.MeshStandardMaterial
        if (!decorMat.has(from)) decorMat.set(from, tint(from))
        const m = new THREE.InstancedMesh(src.geometry, decorMat.get(from)!, list.length) as unknown as DecorMesh
        m.castShadow = type !== 'D_cloud'
        m.receiveShadow = true
        m.frustumCulled = false
        m.userData = { list, rel: packedMatrix(src) }
        world.add(m)
        decorMeshes.push(m)
      })
    }
  }
  function placeDecor(m: DecorMesh, t: number) {
    for (const it of m.userData.list) {
      const { sea, sky, kick: k } = it, w = Math.sin(t * (sea ? 1.2 : 1.5) + it.x * 1.7 + it.z)
      const drift = sky ? Math.sin(t * .12 + it.z) * .5 : sea === 'boat' || sea === 'swan' ? Math.sin(t * .25 + it.x) * .35 : 0
      D.position.set(it.x + drift, it.y + (sky ? Math.sin(t * .6 + it.x) * .14 : sea ? w * .035 : 0) + Math.abs(Math.sin(k * 9)) * k * .45, it.z)
      D.rotation.set(sea ? w * .03 : 0, it.r + (it.type === 'D_flag' ? w * .2 : 0) + (sky ? 0 : k * Math.sin(k * 14) * .5), (sea ? w * .05 : sky ? 0 : w * .022) + k * Math.sin(t * 24) * .16)
      D.scale.setScalar(it.s * (1 + k * .12))
      D.updateMatrix()
      m.setMatrixAt(it.n, M4.multiplyMatrices(D.matrix, m.userData.rel))
    }
    m.instanceMatrix.needsUpdate = true
  }

  function freeWorld() {
    scene.remove(world)
    world.traverse(o => {
      const m = o as THREE.InstancedMesh
      if (m.isInstancedMesh) m.dispose()
      if (m.isMesh && !decorMeshes.includes(m as unknown as DecorMesh)) { m.geometry.dispose(); (m.material as THREE.Material).dispose() }
    })
  }
  function build(s: Shape) {
    freeWorld()
    world = new THREE.Group()
    scene.add(world)
    shape = s
    stalls.forEach((st, i) => st.group.position.set(LAYOUT[s].pos[i][0], 0, LAYOUT[s].pos[i][1]))
    land = buildLand(s, world, seaU, renderer.extensions.has('OES_texture_float_linear'))
    putDecor(land.items)
    paintPath()
    paintPeds()
  }
  function paintPeds() {
    stalls.forEach((s, i) => land.pedTop.setColorAt(i, s.state === 'done' ? GOLD : s.state === 'lock' ? PED_OFF : PED_COL[s.zone]))
    land.pedTop.instanceColor!.needsUpdate = true
  }
  function paintPath(upTo = land.path.stops[Math.min(cur, 10)]) {
    land.dashList.forEach((o, i) => land.dashes.setColorAt(i, o.at <= upTo && !state.openAll ? GOLD : WHITE))
    land.dashes.instanceColor!.needsUpdate = true
  }

  /** Lùi máy quay vừa đủ để thấy trọn 11 gian. */
  function fit() {
    const s = shape!, { x0, x1, z0, z1 } = boundsOf(s), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, el = s === 'wide' ? .80 : .93, v = new THREE.Vector3(), pts: [number, number, number][] = []
    LAYOUT[s].pos.forEach(([x, z]) => { for (const dx of [-1.5, 1.5]) pts.push([x + dx, 0, z + 2.75], [x + dx, 3.05, z]) })
    const pad = opts.insets?.() ?? { l: 0, r: 0, t: 0, b: 0 }, W = host.clientWidth, H = host.clientHeight, w = Math.max(80, W - pad.l - pad.r), h = Math.max(80, H - pad.t - pad.b)
    camera.clearViewOffset()
    camera.aspect = w / h
    below = !!host.closest('.names')
    const topRoom = below ? 0 : Math.min(.26, (opts.insets ? 40 : 130) / h)
    let tz = cz, tx = cx, lo = 8, hi = 120
    const test = (d: number) => {
      let a = 9, b = -9, l = 9, r = -9
      camera.position.set(tx, Math.sin(el) * d, tz + Math.cos(el) * d)
      camera.lookAt(tx, 0, tz)
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      for (const p of pts) { v.set(...p).project(camera); a = Math.min(a, v.y); b = Math.max(b, v.y); l = Math.min(l, v.x); r = Math.max(r, v.x) }
      return [a, b, l, r]
    }
    for (let it = 0; it < 26; it++) {
      const d = (lo + hi) / 2
      for (let k = 0; k < 4; k++) { const [a, b, l, r] = test(d); tz -= ((a + b) / 2 + topRoom / 2) * d * .25; tx += (l + r) / 2 * d * .2 * camera.aspect }
      const [a, b, l, r] = test(d)
      if (b - a < 1.94 - topRoom && r - l < 1.93) hi = d
      else lo = d
    }
    test(hi)
    camBase.copy(camera.position)
    camLook.set(tx, 0, tz)
    if (opts.insets) camera.setViewOffset(w, h, -pad.l, -pad.t, W, H)
    const S = Math.max(x1 - x0, z1 - z0) / 2 + 1
    sun.position.set(cx - 9, 17, cz + 8)
    sun.target.position.set(cx, 0, cz)
    sun.target.updateMatrixWorld()
    Object.assign(sun.shadow.camera, { left: -S, right: S, top: S, bottom: -S, near: 1, far: 50 })
    sun.shadow.camera.updateProjectionMatrix()
  }
  function resize() {
    const w = host.clientWidth, h = host.clientHeight
    if (!w || !h) return
    size()
    const pad = opts.insets?.() ?? { l: 0, r: 0, t: 0, b: 0 }, s: Shape = (w - pad.l - pad.r) / (h - pad.t - pad.b) > 1.05 ? 'wide' : 'tall'
    if (s !== shape) { build(s); placeHero() }
    fit()
    renderer.shadowMap.needsUpdate = true
  }

  // ---------- Tí Nghé ----------
  const hero = new THREE.Group(), body = ownCopy(heroG.scene)
  hero.add(body)
  hero.scale.setScalar(.92)
  hero.visible = !opts.hideHero
  scene.add(hero)
  const heroMat = new Map<THREE.Material, THREE.Material>()
  body.traverse(o => {
    const m = o as THREE.Mesh
    if (!m.isMesh) return
    o.castShadow = o.receiveShadow = true
    o.frustumCulled = false
    const src = m.material as THREE.MeshStandardMaterial
    if (!heroMat.has(src)) heroMat.set(src, src.name === 'White' ? new THREE.MeshBasicMaterial({ toneMapped: false })
      : new THREE.MeshStandardMaterial({ color: src.color, side: src.side, roughness: src.name === 'Eye' ? .08 : src.roughness, metalness: src.metalness }))
    m.material = heroMat.get(src)!
  })
  const spin = body.getObjectByName('spin')!, mixer = new THREE.AnimationMixer(body), act = new Map(heroG.animations.map(c => [c.name, mixer.clipAction(c)]))
  let playing: THREE.AnimationAction | undefined, calmT: ReturnType<typeof setTimeout> | undefined, yaw = 0, wantYaw = 0
  let walk: { from: number; to: number; t: number; done(): void } | null = null
  function play(n: HeroClip, back = false) {
    clearTimeout(calmT)
    const next = act.get(n)!
    if (playing !== next) { next.reset().fadeIn(.2).play(); playing?.fadeOut(.2); playing = next }
    if (back) calmT = setTimeout(() => play('Idle'), next.getClip().duration * 1000 - 120)
  }
  function placeHero() {
    const { stops, P } = land.path
    hero.position.copy(P[stops[Math.min(cur, 10)]])
    hero.position.y += PED_H
    wantYaw = 0
    if (walk) { walk.from = stops[cur]; walk.to = stops[cur + 1] }
  }

  // ---------- nhãn số ----------
  const pins = stalls.map((s, i) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.dataset.stall = String(i + 1)
    b.dataset.tut = `gian-${i + 1}`
    b.style.setProperty('--c', `var(--k${s.zone})`)
    b.onclick = () => pick(i)
    host.append(b)
    return b
  })
  function paint(view: MapState = state) {
    stalls.forEach((s, i) => {
      s.state = stallState(view, i + 1)
      pins[i].className = `pin ${s.state}`
      pins[i].setAttribute('aria-label', `Gian ${i + 1}: ${GAMES[i].name}. ${stallText(view, i + 1)}`)
      pins[i].innerHTML = `<b>${i + 1}</b><em>${GAMES[i].name}</em>${s.state === 'done' ? medalRow(view.medals[i] ?? 0) : ''}`
    })
    if (land) paintPeds()
  }
  const curOf = (s: MapState) => (s.openAll ? 0 : s.current === null ? 11 : s.current - 1)
  function touch(i: number) {
    stalls[i].kick = stalls[i].pop = 1
    burst(stalls[i].group.position, stalls[i].state === 'lock' ? 10 : 26)
  }
  function pick(i: number) {
    touch(i)
    opts.onPick(i + 1)
  }

  // ---------- pháo giấy ----------
  const conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(.13, .09), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), CONFETTI)
  const bits = Array.from({ length: CONFETTI }, () => ({ life: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0 }))
  conf.frustumCulled = false
  scene.add(conf)
  let nextBit = 0
  const paper = ['#f0414f', '#ffcb2e', '#36b96b', '#3c9cf0', '#ff8db4', '#9a66e0'].map(col)
  for (let i = 0; i < CONFETTI; i++) conf.setColorAt(i, paper[i % 6])
  function burst(p: THREE.Vector3, n: number) {
    if (calm) return
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, v = 1 + Math.random() * 2
      Object.assign(bits[nextBit++ % CONFETTI], { life: 1.7, x: p.x, y: 2.1, z: p.z + .4, vx: Math.cos(a) * v, vy: 3 + Math.random() * 3, vz: Math.sin(a) * v, r: Math.random() * 6 })
    }
  }

  // ---------- gợn nước ----------
  const waves = Array.from({ length: 9 }, () => {
    const m = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }))
    m.visible = false
    scene.add(m)
    return { m, age: 9 }
  })
  let nextWave = 0, rippleT = 0
  function ripple(p: THREE.Vector3) {
    if (calm) return
    const w = waves[nextWave++ % waves.length]
    w.age = 0
    w.m.position.set(p.x, -.33, p.z)
  }

  // ---------- chạm vào cảnh ----------
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), soft = new THREE.Vector2(), at = new THREE.Vector2()
  let down: [number, number] | undefined, hoverT = 0
  const toScene = (e: PointerEvent, v: THREE.Vector2) => { const r = canvas.getBoundingClientRect(); return v.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2) }
  type Hit = { hero?: true; stall?: number; decor?: DecorItem; sea?: THREE.Vector3 }
  function cast(e: PointerEvent): Hit {
    ray.setFromCamera(toScene(e, at), camera)
    const h = ray.intersectObjects([hero, ...stalls.map(s => s.group), world], true)[0]
    if (!h) return {}
    for (let up: THREE.Object3D | null = h.object; up; up = up.parent) if (up === hero) return { hero: true }
    if (h.object === land.pedTop || h.object === land.pedRim) return { stall: h.instanceId }
    if (h.object.userData.stall !== undefined) return { stall: h.object.userData.stall }
    if (h.object.name === 'sea') return { sea: h.point }
    return h.instanceId !== undefined && decorMeshes.includes(h.object as DecorMesh) ? { decor: h.object.userData.list[h.instanceId] } : {}
  }
  canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY] })
  canvas.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return
    const h = cast(e)
    if (h.hero) { if (!busy) play('Cheer', true) } else if (h.stall !== undefined) pick(h.stall)
    else if (h.decor) h.decor.kick = 1
    else if (h.sea) for (let i = 0; i < 3; i++) setTimeout(() => ripple(h.sea!), i * 160)
  })
  canvas.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return
    toScene(e, ptr)
    if (performance.now() - hoverT < 70) return
    hoverT = performance.now()
    const h = cast(e)
    canvas.style.cursor = h.stall !== undefined || h.decor || h.hero ? 'pointer' : ''
    if (h.stall !== undefined) stalls[h.stall].kick = Math.max(stalls[h.stall].kick, .35)
    else if (h.decor) h.decor.kick = Math.max(h.decor.kick, .45)
    else if (h.sea && performance.now() - rippleT > 230) { rippleT = performance.now(); ripple(h.sea) }
  })

  // ---------- vòng lặp ----------
  const clock = new THREE.Clock(), v = new THREE.Vector3()
  let T = 0, frame = 0, inView = true, turn = 0, busy = false, gone = false, active = true, born = -99, below = false
  const backOut = (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2
  /** Cỡ của gian thứ i lúc đang mọc lên. */
  const grown = (i: number) => backOut(Math.min(1, Math.max(0, (T - born - .3 - i * .07) / .5)))
  function stepHero(dt: number) {
    if (walk) {
      const { P, M } = land.path
      walk.t = Math.min(1, walk.t + dt * 26 / Math.abs(walk.to - walk.from))
      const f = walk.from + (walk.to - walk.from) * walk.t, i = Math.min(M - 1, Math.floor(f)), k = Math.min(f - walk.from, walk.to - f)
      hero.position.lerpVectors(P[i], P[i + 1], f - i)
      hero.position.y += PED_H * (1 - sstep(3, 7, k)) + .28 * Math.sin(Math.PI * Math.min(1, Math.max(0, (k - 1) / 7)))
      const a = P[Math.max(0, i - 2)], b = P[Math.min(M, i + 4)]
      wantYaw = Math.atan2(b.x - a.x, b.z - a.z)
      paintPath(f)
      if (walk.t >= 1) { const w = walk; walk = null; wantYaw = 0; w.done() }
    }
    yaw += Math.atan2(Math.sin(wantYaw - yaw), Math.cos(wantYaw - yaw)) * (1 - Math.exp(-dt * 9))
    hero.rotation.y = yaw
    mixer.update(dt)
    turn += dt * (walk ? 11 : 3.5)
    spin.rotation.z = turn
  }
  function tick() {
    const raw = clock.getDelta()
    if (!shape || !inView || (!active && frame > 2)) return
    const dt = Math.min(raw, .06)
    T += dt
    frame++
    quality.sample(raw)
    for (const s of stalls) {
      s.dt = dt
      s.kick *= Math.exp(-dt * 1.5)
      if (s.kick < .004) s.kick = 0
      s.pop *= Math.exp(-dt * 4)
      ANIM[s.i](s.parts, T + s.i, s.kick, s)
      const now = s.state === 'now', q = 1 + Math.sin(s.pop * 9) * s.pop * .13 + (now ? Math.sin(T * 3.2) * .018 : 0)
      const up = Math.max(.001, grown(s.i))
      s.group.scale.set((1 + (1 - q) * .5) * up, q * up, (1 + (1 - q) * .5) * up)
      s.mute += ((s.state === 'lock' ? 1 : 0) - s.mute) * (1 - Math.exp(-dt * 4))
      s.u.uMute.value = s.mute
      const a = land.peds[s.i], r = now && !walk ? 1 + .05 * Math.sin(T * 3.2) : 1 + s.pop * .12 * Math.sin(s.pop * 9)
      D.position.set(a.x, a.y, a.z)
      D.rotation.set(0, 0, 0)
      D.scale.set(r, 1, r)
      D.updateMatrix()
      land.pedTop.setMatrixAt(s.i, D.matrix)
      land.pedRim.setMatrixAt(s.i, D.matrix)
    }
    land.pedTop.instanceMatrix.needsUpdate = land.pedRim.instanceMatrix.needsUpdate = true
    for (const it of land.items) it.kick *= Math.exp(-dt * 2)
    for (const m of decorMeshes) placeDecor(m, T)
    stepHero(dt)
    bits.forEach((b, i) => {
      if (b.life > 0) {
        b.life -= dt
        b.vy -= 7 * dt
        b.vx *= .985
        b.vz *= .985
        b.x += b.vx * dt
        b.y = Math.max(.05, b.y + b.vy * dt)
        b.z += b.vz * dt
        b.r += dt * 8
        D.position.set(b.x, b.y, b.z)
        D.rotation.set(b.r, b.r * .7, i)
        D.scale.setScalar(Math.min(1, Math.max(0, b.life) * 2))
      } else D.scale.setScalar(0)
      D.updateMatrix()
      conf.setMatrixAt(i, D.matrix)
    })
    conf.instanceMatrix.needsUpdate = true
    if (!calm) soft.lerp(ptr, 1 - Math.exp(-dt * 3))
    for (const w of waves) {
      w.age += dt
      w.m.visible = w.age < 1.1
      w.m.scale.setScalar(.12 + w.age * .75)
      w.m.material.opacity = .6 * Math.max(0, 1 - w.age / 1.1)
    }
    const high = Math.exp(-(T - born) * 2.4)
    camera.position.set(camBase.x + soft.x * .55, camBase.y + soft.y * .3 + high * 12, camBase.z + high * 5)
    camera.lookAt(camLook)
    camera.updateMatrixWorld()
    seaU.uT.value = T
    if (frame % (phone ? 4 : 3) === 1) renderer.shadowMap.needsUpdate = true
    renderer.render(scene, camera)
    const w = host.clientWidth, h = host.clientHeight
    for (const s of stalls) {
      v.set(s.group.position.x, below ? .1 : s.i === 5 ? 2.7 : 2.75, s.group.position.z + (below ? 1.5 : 0)).project(camera)
      pins[s.i].style.transform = `translate(${(v.x + 1) / 2 * w}px, ${(1 - v.y) / 2 * h}px) translate(${below && shape === 'tall' ? (v.x < 0 ? -62 : -38) : -50}%, var(--pin, -72%)) scale(${Math.max(0, grown(s.i)).toFixed(3)})`
    }
  }

  cur = curOf(state)
  paint()
  resize()
  stalls.forEach(s => { s.u.uMute.value = s.mute = s.state === 'lock' ? 1 : 0 })
  play('Wave', true)
  const watch = new IntersectionObserver(e => { inView = e[e.length - 1].isIntersecting })
  watch.observe(host)
  const sizer = new ResizeObserver(resize)
  sizer.observe(host)
  renderer.setAnimationLoop(tick)

  const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
  const unwatch = watchLost(canvas, () => opts.onLost?.())
  const map: FairMap = {
    setState(s) {
      state = s
      if (busy) return // đang diễn cảnh đi, advance sẽ vẽ lại theo state mới khi xong
      cur = curOf(s)
      paint()
      paintPath()
      placeHero()
    },
    enter() { if (!calm) born = T },
    nudge(no) { stalls[no - 1].kick = Math.max(stalls[no - 1].kick, .5); stalls[no - 1].pop = Math.max(stalls[no - 1].pop, .6) },
    setActive(on) { active = on },
    async advance(from, to) {
      if (busy) return
      busy = true
      const fresh = to !== from
      if (fresh) {
        cur = from - 1
        paint({ ...state, medals: state.medals.map((m, i) => (i === to - 1 ? null : m)), current: null })
        paintPath()
        placeHero()
      }
      await sleep(400)
      touch(from - 1)
      burst(stalls[from - 1].group.position, 70)
      play('Cheer')
      await sleep(1500)
      if (fresh && !gone) {
        play('Walk')
        const { stops } = land.path
        await new Promise<void>(done => { walk = { from: stops[cur], to: stops[cur + 1], t: 0, done } })
        cur = to - 1
      }
      busy = false
      if (gone) return
      map.setState(state)
      stalls[to - 1].pop = stalls[to - 1].kick = 1
      burst(stalls[to - 1].group.position, 40)
      play('Wave', true)
    },
    dispose() {
      unwatch()
      gone = true
      clearTimeout(calmT)
      watch.disconnect()
      sizer.disconnect()
      renderer.setAnimationLoop(null)
      mixer.stopAllAction()
      env.dispose()
      seaU.uF.value?.dispose()
      sun.shadow.map?.dispose()
      disposeAll(renderer, scene, sky, mapScene)
      canvas.remove()
      pins.forEach(p => p.remove())
    },
  }
  return map
}

/** Khi nén, lưới nằm trong nút con "luoi" mang tỉ lệ riêng; gom lại để đặt cho từng bản sao. */
function packedMatrix(mesh: THREE.Object3D) {
  const m = new THREE.Matrix4()
  for (let o: THREE.Object3D | null = mesh; o; o = o.parent) {
    o.updateMatrix()
    m.premultiply(o.matrix)
    if (o.name.startsWith('luoi')) break
  }
  return m
}
function groupBy(items: DecorItem[]) {
  const by = new Map<string, DecorItem[]>()
  for (const o of items) by.set(o.type, [...(by.get(o.type) ?? []), o])
  return by
}
