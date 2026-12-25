import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { createActor } from '@/three/actor'
import { ownCopy } from '@/three/copy'
import { disposeAll } from '@/three/dispose'
import { loadModel } from '@/three/loader'
import { watchLost } from '@/three/lost'
import type { MODELS } from '@/three/models'
import { createPaper } from '@/three/paper'
import { createQuality, isCalm, isPhone } from '@/three/quality'
import type { AnyMesh } from './classroom'
import type { Look } from './view'

export const V3 = THREE.Vector3, DEG = Math.PI / 180, UP = new V3(0, 1, 0)
export const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2)
export const clamp = (t: number) => Math.max(0, Math.min(1, t)), out3 = (t: number) => 1 - (1 - t) ** 3
export const wild = (n: number) => (Math.random() - 0.5) * n, any = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)]
export const FONT = '"Baloo 2 Variable", "Baloo 2", sans-serif'

type Bit = { p: THREE.Vector3; v?: THREE.Vector3; g?: number; life?: number; s?: number; c?: THREE.ColorRepresentation; drag?: number }
type Inset = { l?: number; r?: number; top?: number; b?: number }
/** Đưa máy quay lùi vừa đủ để thấy hết các điểm `see`; `up`, `side` là góc nhìn từ trên xuống và lệch ngang. */
export type Shot = { see: THREE.Vector3[]; up: number; side?: number; inset?: Inset }
/** Đặt máy quay ngay tại `from`, nhìn vào `to`. */
type Fixed = { from: THREE.Vector3; to: THREE.Vector3 }
type Options = {
  model: keyof typeof MODELS
  onLost(): void
  /** Đặt đồ đạc cho màn này rồi trả về góc máy; null là trò tự lái máy quay qua `aim`. `words` là phần chừa cho chữ ở poster. */
  shot(look: Look, w: number, h: number, words: Required<Inset>): Shot | Fixed | null
  fov?: number
  /** Trò ở khu 1: nền phòng học thay cho bầu trời. */
  indoor?: boolean
  /** Khoảng cách từ giữa tới mỗi ống pháo giấy. */
  paper: number
}
export type Diorama = Awaited<ReturnType<typeof createDiorama>>

/** Hạt nhỏ (giọt nước, sao) luôn quay mặt về máy quay. */
function createSpecks(scene: THREE.Scene, geometry: THREE.BufferGeometry, material: THREE.Material, n: number) {
  const mesh = new THREE.InstancedMesh(geometry, material, n), o = new THREE.Object3D(), tint = new THREE.Color()
  const list = Array.from({ length: n }, () => ({ age: 9, life: 1, p: new V3(), v: new V3(), s: 0.05, g: 0, r: 0, w: 0, drag: 0 }))
  mesh.frustumCulled = false
  for (let i = 0; i < n; i++) mesh.setColorAt(i, tint.set(0xffffff))
  scene.add(mesh)
  let next = 0
  return {
    add({ p, v, g = 0, life = 1, s = 0.05, c = 0xffffff, drag = 0 }: Bit) {
      const i = next++ % n, b = list[i]
      Object.assign(b, { age: 0, life, s, g, drag, r: wild(6), w: wild(8) })
      b.p.copy(p)
      if (v) b.v.copy(v)
      else b.v.set(0, 0, 0)
      mesh.setColorAt(i, tint.set(c))
      mesh.instanceColor!.needsUpdate = true
    },
    clear() { for (const b of list) b.age = 9 },
    tick(dt: number, camera: THREE.Camera) {
      if (!(mesh.visible = list.some(b => b.age < b.life))) return
      list.forEach((b, i) => {
        b.age += dt
        const k = b.age / b.life
        if (k < 1) {
          b.v.y -= b.g * dt
          if (b.drag) b.v.multiplyScalar(Math.exp(-b.drag * dt))
          b.p.addScaledVector(b.v, dt)
          o.position.copy(b.p)
          o.quaternion.copy(camera.quaternion)
          o.rotateZ(b.r += b.w * dt)
          o.scale.setScalar(b.s * Math.min(1, k * 8) * Math.min(1, (1 - k) * 3))
        } else o.scale.setScalar(0)
        o.updateMatrix()
        mesh.setMatrixAt(i, o.matrix)
      })
      mesh.instanceMatrix.needsUpdate = true
    },
  }
}
function starShape() {
  const s = new THREE.Shape()
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5, r = i % 2 ? 0.46 : 1
    if (i) s.lineTo(Math.sin(a) * r, Math.cos(a) * r)
    else s.moveTo(0, r)
  }
  s.closePath()
  return new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 1 }).translate(0, 0, -0.11)
}
function sky() {
  const c = document.createElement('canvas'), x = c.getContext('2d')!
  c.width = 4
  c.height = 256
  const g = x.createLinearGradient(0, 0, 0, 256)
  g.addColorStop(0, '#5ec4f2')
  g.addColorStop(0.55, '#bfe9f7')
  g.addColorStop(0.8, '#fff0c9')
  x.fillStyle = g
  x.fillRect(0, 0, 4, 256)
  return Object.assign(new THREE.CanvasTexture(c), { colorSpace: THREE.SRGBColorSpace })
}
/** Chữ hay hình vẽ lên một mặt phẳng. */
export function plate(w: number, h: number, paint: (x: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  paint(c.getContext('2d')!)
  return Object.assign(new THREE.CanvasTexture(c), { colorSpace: THREE.SRGBColorSpace, anisotropy: 8 })
}
export function centered(x: CanvasRenderingContext2D, text: string, size: number, color: string, at: [number, number]) {
  x.font = `800 ${size}px ${FONT}`
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.fillStyle = color
  x.fillText(text, ...at)
}

/** Sân khấu ngoài trời của khu 2 và khu 3: trời, nắng, Tí Nghé, pháo giấy, huy chương, hạt, máy quay tự canh khung. */
export async function createDiorama(host: HTMLElement, opt: Options) {
  const [file, heroFile] = await Promise.all([loadModel(opt.model), loadModel('hero'), document.fonts.load(`800 80px ${FONT}`, 'SấpNgửa').catch(() => {})])
  const { fov = 24 } = opt, TAN = Math.tan(fov / 2 * DEG), calm = isCalm(), canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  Object.assign(canvas.style, { display: 'block', width: '100%', height: '100%', touchAction: 'manipulation' })
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  host.append(canvas)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false // bóng đổ vẽ cách khung cho nhẹ máy

  const scene = new THREE.Scene(), room = new RoomEnvironment(), pmrem = new THREE.PMREMGenerator(renderer), env = pmrem.fromScene(room, 0.04)
  room.dispose()
  pmrem.dispose()
  scene.background = opt.indoor ? new THREE.Color(0xffe7b4) : sky()
  scene.environment = env.texture
  scene.environmentIntensity = 0.6
  const sun = new THREE.DirectionalLight(0xfff1d8, 2.1)
  sun.position.set(-3.5, 7, 6.5)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(isPhone() ? 1024 : 2048)
  sun.shadow.radius = 5
  sun.shadow.normalBias = 0.03
  Object.assign(sun.shadow.camera, { left: -5.5, right: 5.5, top: 6, bottom: -4.5 })
  const set = ownCopy(file.scene), hero = createActor(heroFile), paper = createPaper(scene, opt.paper)
  scene.add(sun, set, hero.model)
  const named = new Map<string, THREE.Object3D>() // nhớ sẵn vì trò hay dời nút ra khỏi `set`
  set.traverse(o => { if (!named.has(o.name)) named.set(o.name, o) })
  const node = (name: string) => {
    const o = named.get(name)
    if (!o) throw new Error(`Model ${opt.model} thiếu nút ${name}`)
    return o
  }

  // ---------- vật liệu: vàng sáng, đèn lồng tự phát sáng ----------
  const lamp = { value: 0.45 }, own = new Map<THREE.Material, THREE.Material>()
  let lampTo = 0.45
  set.traverse(o => {
    const m = o as AnyMesh
    if (!m.isMesh) return
    m.castShadow = m.receiveShadow = true
    const { name } = m.material
    if (name !== 'Gold' && name !== 'Den') return
    if (!own.has(m.material)) {
      const copy = m.material.clone()
      if (name === 'Gold') Object.assign(copy, { metalness: 0.55, roughness: 0.32 })
      else {
        copy.onBeforeCompile = s => {
          s.uniforms.uLamp = lamp
          s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float uLamp; void main() {').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * uLamp;')
        }
        copy.customProgramCacheKey = () => 'den'
      }
      own.set(m.material, copy)
    }
    m.material = own.get(m.material) as THREE.MeshStandardMaterial
    if (name === 'Den') m.castShadow = false
  })
  const cannons = [node('cannon_l'), node('cannon_r')], medal = node('medal')
  medal.traverse(o => { o.castShadow = false })
  const medals = [medal, medal.clone(), medal.clone()]
  for (const m of medals) {
    m.visible = false
    set.add(m)
  }
  const bulbs = ['bulb_a', 'bulb_b'].flatMap(name => {
    const o = named.get(name)
    if (!o) return []
    const material = new THREE.MeshStandardMaterial({ color: 0xfff0b8, emissive: 0xffb52e, roughness: 0.3 })
    o.traverse(m => { if ((m as AnyMesh).isMesh) { (m as AnyMesh).material = material; m.castShadow = false } })
    return [material]
  })
  const drops = createSpecks(scene, new THREE.SphereGeometry(1, 12, 9), Object.assign(new THREE.MeshStandardMaterial({ roughness: 0.18 }), {
    onBeforeCompile(s: { fragmentShader: string }) { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * .42;') },
  }), 260)
  const stars = createSpecks(scene, starShape(), new THREE.MeshBasicMaterial({ toneMapped: false }), 160)
  const rings = Array.from({ length: 4 }, () => {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 56), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }))
    m.visible = false
    scene.add(m)
    return { m, age: 9, size: 1 }
  })
  let ringAt = 0

  // ---------- góc máy ----------
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 60), aim = { p: new V3(), q: new THREE.Quaternion() }, eye = { p: new V3(), q: new THREE.Quaternion() }
  const center = new V3(), ex = new V3(), ey = new V3(), ez = new V3(), tmp = new V3()
  let look: Look = 'poster', words: Element[] = []
  function posterInset(w: number, h: number): Required<Inset> {
    if (w >= h) return { l: w * 0.42, r: 24, top: 24, b: 18 }
    if (words.length < 2) return { l: 4, r: 4, top: h * 0.26, b: h * 0.26 }
    const o = host.getBoundingClientRect()
    return { l: 4, r: 4, top: words[0].getBoundingClientRect().bottom - o.top + 6, b: o.bottom - words[1].getBoundingClientRect().top + 6 }
  }
  /** `cut` là chuyển góc ngay, không thì máy quay lướt tới. */
  function frame(cut = true) {
    const w = host.clientWidth, h = host.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    const free = posterInset(w, h), shot = opt.shot(look, w, h, free)
    if (!shot) return
    if ('from' in shot) {
      camera.position.copy(shot.from)
      camera.lookAt(shot.to)
      return settle(cut)
    }
    const { see, up, side = 0, inset } = shot, { l = 6, r = 6, top = 6, b = 6 } = look === 'poster' ? { ...free, ...inset } : inset ?? {}
    const L = l / w * 2 - 1, R = 1 - r / w * 2, T = 1 - top / h * 2, B = b / h * 2 - 1, dir = new V3(Math.sin(side) * Math.cos(up), Math.sin(up), Math.cos(side) * Math.cos(up))
    let d = 16
    center.set(0, 0, 0)
    for (const p of see) center.addScaledVector(p, 1 / see.length)
    const stand = () => {
      camera.position.copy(center).addScaledVector(dir, d)
      camera.lookAt(center)
      camera.updateMatrixWorld()
    }
    for (let n = 0; n < 30; n++) {
      stand()
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9
      for (const p of see) {
        tmp.copy(p).project(camera)
        x0 = Math.min(x0, tmp.x); x1 = Math.max(x1, tmp.x); y0 = Math.min(y0, tmp.y); y1 = Math.max(y1, tmp.y)
      }
      camera.matrixWorld.extractBasis(ex, ey, ez)
      center.addScaledVector(ex, ((x0 + x1) / 2 - (L + R) / 2) * d * TAN * camera.aspect).addScaledVector(ey, ((y0 + y1) / 2 - (B + T) / 2) * d * TAN)
      d *= Math.max((x1 - x0) / (R - L), (y1 - y0) / (T - B)) ** 0.8
    }
    stand()
    settle(cut)
  }
  function settle(cut: boolean) {
    aim.p.copy(camera.position)
    aim.q.copy(camera.quaternion)
    if (cut || calm) {
      eye.p.copy(aim.p)
      eye.q.copy(aim.q)
    }
    camera.position.copy(eye.p)
    camera.quaternion.copy(eye.q)
    camera.updateMatrixWorld()
  }
  const quality = createQuality(renderer, () => frame()), size = new ResizeObserver(() => frame())
  size.observe(host)

  // ---------- chuyển động ----------
  let now = 0, kick = 0, prizeAt = -1, prizes = 1, pace = 5, busy = false, frames = 0, later: [time: number, f: () => void][] = []
  const from = new V3(), to = new V3(), clock = new THREE.Clock(), unwatch = watchLost(canvas, opt.onLost)
  function run(tick: (dt: number, now: number) => void) {
    frame()
    renderer.setAnimationLoop(() => {
      const real = clock.getDelta(), dt = Math.min(real, 0.05)
      quality.sample(real)
      renderer.shadowMap.needsUpdate = frames++ % 2 === 0
      now += dt
      const due = later.filter(([t]) => now >= t)
      if (due.length) {
        later = later.filter(([t]) => now < t)
        for (const [, f] of due) f()
      }
      const e = calm ? 1 : 1 - Math.exp(-dt * pace)
      eye.p.lerp(aim.p, e)
      eye.q.slerp(aim.q, e)
      camera.position.copy(eye.p)
      camera.quaternion.copy(eye.q)
      camera.updateMatrixWorld()
      lamp.value += (lampTo - lamp.value) * (1 - Math.exp(-dt * 4))
      lampTo += (0.45 - lampTo) * (1 - Math.exp(-dt * 0.8))
      tick(dt, now)
      drops.tick(dt, camera)
      stars.tick(dt, camera)
      for (const r of rings) {
        r.age += dt
        const k = clamp(r.age / 0.55)
        r.m.visible = k < 1
        r.m.scale.setScalar(0.2 + r.size * out3(k))
        r.m.material.opacity = 0.9 * (1 - k)
      }
      kick *= Math.exp(-dt * 6)
      for (const c of cannons) c.scale.setScalar(1 + kick * 0.25)
      const lit = Math.floor(now * (prizeAt >= 0 ? 10 : busy ? 6 : 1.6)) % 2
      bulbs.forEach((m, i) => { m.emissiveIntensity = i === lit ? 1.9 : 0.15 })
      if (prizeAt >= 0) medals.forEach((m, i) => { // huy chương bật ra, xoay chậm rồi thu nhỏ
        const t = now - prizeAt - i * 0.18, k = out3(clamp(t / 0.6)), gone = clamp((t - 2.1) / 0.4)
        m.visible = i < prizes && t > 0 && gone < 1
        if (!m.visible) return
        m.position.lerpVectors(from, to, k)
        m.position.x += (i - (prizes - 1) / 2) * 0.92 * k
        m.position.y += Math.sin(Math.PI * k) * 0.35 + (prizes === 3 && i === 1 ? 0.2 * k : 0)
        m.scale.setScalar(Math.max(0.001, (0.1 + k * 0.52) * (1 - gone)))
        m.rotation.y = (1 - k) * 9 + Math.sin(t * 2.4 + i) * 0.3
      })
      if (prizeAt >= 0 && now - prizeAt > 3.1) prizeAt = -1
      paper.tick(dt)
      hero.tick(dt)
      renderer.render(scene, camera)
    })
  }
  /** `z` là chỗ pháo giấy nổ, tính từ mép sân khấu. */
  function boom(secs: number, z = 0) {
    if (!calm) paper.boom(z)
    kick = 1
    hero.act('Cheer', secs)
  }
  return {
    calm, canvas, scene, set, sun, camera, node, cannons, drops, stars, run, boom,
    /** Chỗ máy quay sẽ tới; trò tự lái thì ghi vào đây mỗi khung hình. */
    aim, eye,
    /** Canh lại góc máy sau khi trò đổi màn. */
    reframe: frame,
    get look() { return look },
    /** Máy quay lướt nhanh hay chậm. */
    set pace(v: number) { pace = v },
    /** Xí ngầu đang lăn thì đèn chớp nhanh hơn. */
    set busy(v: boolean) { busy = v },
    hero: hero.model,
    act: hero.act,
    get now() { return now },
    /** Việc làm sau `s` giây, bị bỏ khi đổi màn. */
    at: (s: number, f: () => void) => void later.push([now + s, f]),
    /** Đèn lồng bừng sáng rồi dịu lại. */
    glow: () => { lampTo = 1.5 },
    sparkle(p: THREE.Vector3, n: number, c: THREE.ColorRepresentation, v = 2.4) {
      for (let k = 0; k < (calm ? 0 : n); k++) {
        const a = Math.random() * 6.3
        stars.add({ p, v: new V3(Math.cos(a) * v * (0.4 + Math.random()), wild(2) * v * 0.6 + 0.8, Math.sin(a) * v * (0.4 + Math.random())), g: 2.2, drag: 1.2, life: 0.7 + Math.random() * 0.5, s: 0.035 + Math.random() * 0.045, c: k % 3 ? c : '#fff6c8' })
      }
    },
    /** Vòng sáng lan ra trên mặt phẳng có pháp tuyến `face`. */
    ring(p: THREE.Vector3, size: number, color: THREE.ColorRepresentation, face = UP) {
      const r = rings[ringAt++ % rings.length]
      r.m.position.copy(p)
      r.m.quaternion.setFromUnitVectors(ez.set(0, 0, 1), face)
      r.m.material.color.set(color)
      r.size = size
      r.age = 0
    },
    prize(a: THREE.Vector3, b: THREE.Vector3, n = 1) {
      prizeAt = now
      prizes = n
      from.copy(a)
      to.copy(b)
    },
    /** Điểm trong cảnh nằm ở đâu trên màn hình. */
    project(v: THREE.Vector3): [x: number, y: number] {
      const p = tmp.copy(v).project(camera), r = canvas.getBoundingClientRect()
      return [r.x + (p.x + 1) / 2 * r.width, r.y + (1 - p.y) / 2 * r.height]
    },
    /** Đặt chữ HTML ngay tại điểm `v` của cảnh, không để tràn khỏi khung; `dy` là số px dời xuống, `right` là đặt bên phải điểm đó. */
    pin(el: HTMLElement, v: THREE.Vector3, dy = 0, right = false) {
      const p = tmp.copy(v).project(camera), box = el.parentElement!, w = el.offsetWidth, W = box.clientWidth, H = box.clientHeight
      el.style.left = `${Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, (p.x + 1) / 2 * W + (right ? w / 2 + 8 : 0)))}px`
      el.style.top = `${Math.max(6, Math.min(H - el.offsetHeight - 6, (1 - p.y) / 2 * H + dy))}px`
    },
    /** Đổi góc máy, bỏ việc đang chờ và dọn hiệu ứng của màn trước. */
    show(next: Look) {
      look = next
      later = []
      prizeAt = -1
      busy = false
      for (const m of medals) m.visible = false
      paper.clear()
      drops.clear()
      stars.clear()
      hero.act('Idle')
      for (const e of words) size.unobserve(e)
      words = look === 'poster' ? [...document.querySelectorAll('[data-poster-words]')] : []
      for (const e of words) size.observe(e) // chữ đổi cỡ (tải xong phông) thì canh lại
      frame()
    },
    dispose() {
      unwatch() // dọn dẹp cũng làm mất cảnh, không tính
      renderer.setAnimationLoop(null)
      size.disconnect()
      hero.dispose()
      env.dispose()
      sun.shadow.map?.dispose()
      disposeAll(renderer, scene)
      canvas.remove()
    },
  }
}
