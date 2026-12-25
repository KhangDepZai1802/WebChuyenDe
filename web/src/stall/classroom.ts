import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { createActor } from '@/three/actor'
import { ownCopy } from '@/three/copy'
import { disposeAll } from '@/three/dispose'
import { loadModel } from '@/three/loader'
import { watchLost } from '@/three/lost'
import type { MODELS } from '@/three/models'
import { createPaper } from '@/three/paper'
import { createQuality, isPhone } from '@/three/quality'
import type { Look } from './view'

const TAN = Math.tan(15 * Math.PI / 180)
/** Vùng phải thấy (rộng, cao, tâm x, tâm y) và chỗ Tí Nghé đứng (x, z, cỡ, góc xoay). */
export type Framing = { see: [w: number, h: number, x: number, y: number]; hero: [x: number, z: number, size: number, turn: number]; /** Góc nhìn từ trên xuống riêng cho màn này. */ lift?: number }
type Options = {
  model: keyof typeof MODELS
  onLost(): void
  framing(look: Look, aspect: number, height: number): Framing
  /** Máy quay nhìn từ trên xuống bao nhiêu. */
  lift: number
  /** Máy quay nhắm vào mặt phẳng z này. */
  depth?: number
  /** Khoảng cách từ giữa tới mỗi ống pháo giấy. */
  paper?: number
  /** Poster màn dọc: chiều cao và tâm của phần phải lọt giữa tên trò và khung chữ. */
  tall: [span: number, middle: number]
  /** Đường huy chương bay ra, `k` từ 0 tới 1. */
  prize(k: number): [x: number, y: number, z: number, size: number]
}
export type Classroom = Awaited<ReturnType<typeof createClassroom>>
export type AnyMesh = THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>

export const eachMesh = (root: THREE.Object3D, f: (m: AnyMesh) => void) => root.traverse(o => { if ((o as THREE.Mesh).isMesh) f(o as AnyMesh) })

/** Lớp học của khu 1: ánh sáng, Tí Nghé, pháo giấy, huy chương, đèn. Mỗi trò mang theo góc phòng của mình trong model. */
export async function createClassroom(host: HTMLElement, opt: Options) {
  const [file, heroFile] = await Promise.all([loadModel(opt.model), loadModel('hero')])
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  Object.assign(canvas.style, { display: 'block', width: '100%', height: '100%' })
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  host.append(canvas)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap

  const scene = new THREE.Scene(), room = new RoomEnvironment(), pmrem = new THREE.PMREMGenerator(renderer), env = pmrem.fromScene(room, 0.04)
  room.dispose()
  pmrem.dispose()
  scene.background = new THREE.Color(0xffe7b4)
  scene.environment = env.texture
  scene.environmentIntensity = 0.6
  const sun = new THREE.DirectionalLight(0xfff1d8, 2.1)
  sun.position.set(-3.5, 7, 6.5)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(isPhone() ? 1024 : 2048)
  sun.shadow.radius = 5
  sun.shadow.normalBias = 0.03
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 6, bottom: -4 })
  const set = ownCopy(file.scene), paper = createPaper(scene, opt.paper ?? 1.85), hero = createActor(heroFile)
  scene.add(sun, set, hero.model)
  const node = (name: string) => {
    const o = set.getObjectByName(name)
    if (!o) throw new Error(`Model ${opt.model} thiếu nút ${name}`)
    return o
  }
  eachMesh(set, m => {
    m.castShadow = m.receiveShadow = true
    if (m.material.metalness > 0.5) m.material = Object.assign(m.material.clone(), { metalness: 0.55, roughness: 0.32 })
  })
  const medal = node('medal'), cannons = [node('cannon_l'), node('cannon_r')]
  const bulbs = [node('bulb_a'), node('bulb_b')].map(o => {
    const material = new THREE.MeshStandardMaterial({ color: 0xfff0b8, emissive: 0xffb52e, roughness: 0.3 })
    eachMesh(o, m => { m.material = material; m.castShadow = false })
    return material
  })
  medal.visible = false
  eachMesh(medal, m => { m.castShadow = false })

  // ---------- góc máy ----------
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60), { depth = 0.3 } = opt
  let look: Look = 'poster', words: Element[] = []
  function frame() {
    const w = host.clientWidth, h = host.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    const wide = w >= h, { see: [W, H, cx, cy], hero: [hx, hz, size, turn], lift = opt.lift } = opt.framing(look, w / h, h)
    let d = Math.max(H / 2 / TAN, W / 2 / TAN / camera.aspect), x = cx, y = cy
    if (look === 'poster' && wide) x = -d * TAN * camera.aspect * 0.25 // trò chơi bên phải, chữ bên trái
    if (look === 'poster' && !wide && words.length === 2) {
      const o = host.getBoundingClientRect().top, top = words[0].getBoundingClientRect().bottom - o, bottom = words[1].getBoundingClientRect().top - o
      if (bottom - top > 60) {
        d = Math.max(opt.tall[0] * h / (bottom - top) / 2 / TAN, W / 2 / TAN / camera.aspect)
        y = opt.tall[1] - (0.5 - (top + bottom) / 2 / h) * 2 * TAN * d
      }
    }
    camera.position.set(x + 0.22, y + d * lift, d + depth)
    camera.lookAt(x, y, depth)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    hero.model.position.set(hx, 0, hz)
    hero.model.scale.setScalar(size)
    hero.model.rotation.y = turn
  }
  const quality = createQuality(renderer, frame), size = new ResizeObserver(frame)
  size.observe(host)
  frame()

  // ---------- chuyển động ----------
  let now = 0, kick = 0, medalAt = -1, party = false
  const clock = new THREE.Clock(), unwatch = watchLost(canvas, opt.onLost)
  /** `tick` trả về true khi máy đang chạy, đèn chớp nhanh hơn. `other` là cảnh khác được chiếu thay lớp học lúc này. */
  function run(tick: (dt: number, now: number) => boolean, other?: () => readonly [THREE.Scene, THREE.Camera] | null) {
    renderer.setAnimationLoop(() => {
      const real = clock.getDelta(), dt = Math.min(real, 0.05)
      quality.sample(real)
      now += dt
      const busy = tick(dt, now), lit = Math.floor(now * (busy ? 7 : medalAt >= 0 ? 10 : 1.6)) % 2
      bulbs.forEach((m, i) => { m.emissiveIntensity = i === lit ? 1.9 : 0.15 })
      kick *= Math.exp(-dt * 6)
      for (const c of cannons) c.scale.setScalar(1 + kick * 0.25)
      if (medalAt >= 0) {
        const t = now - medalAt, k = 1 - (1 - Math.min(1, t / 0.6)) ** 3, out = Math.min(1, Math.max(0, t - 2.1) / 0.4), [x, y, z, s] = opt.prize(k)
        medal.visible = out < 1
        medal.position.set(x, y, z)
        medal.scale.setScalar(Math.max(0.001, s * (1 - out)))
        medal.rotation.y = (1 - k) * 9 + Math.sin(t * 2.4) * 0.35
        if (out === 1) medalAt = -1
      }
      paper.tick(dt)
      hero.tick(dt)
      renderer.render(...other?.() ?? [scene, camera] as const)
    })
  }
  function boom(secs: number) {
    party = true
    paper.boom()
    kick = 1
    hero.act('Cheer', secs)
  }
  return {
    canvas, scene, set, sun, camera, node, run,
    maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
    /** Đổi góc máy và dọn hiệu ứng của màn trước. */
    show(next: Look) {
      look = next
      medalAt = -1
      medal.visible = false
      paper.clear()
      if (party) hero.act('Idle')
      party = false
      for (const e of words) size.unobserve(e)
      words = look === 'poster' ? [...document.querySelectorAll('[data-poster-words]')] : []
      for (const e of words) size.observe(e) // chữ đổi cỡ (tải xong phông) thì canh lại
      frame()
    },
    win() {
      medalAt = now
      boom(2.6)
    },
    cheer: () => boom(3),
    wave: (s: number) => hero.act('Wave', s),
    /** `more` là các cảnh phụ. */
    dispose(...more: THREE.Object3D[]) {
      unwatch() // dọn dẹp cũng làm mất cảnh, không tính
      renderer.setAnimationLoop(null)
      size.disconnect()
      hero.dispose()
      env.dispose()
      sun.shadow.map?.dispose()
      disposeAll(renderer, scene, ...more)
      canvas.remove()
    },
  }
}
