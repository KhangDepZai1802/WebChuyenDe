import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { createActor } from '@/three/actor'
import { disposeAll } from '@/three/dispose'
import { loadModel } from '@/three/loader'
import { createPaper } from '@/three/paper'
import { createQuality, isCalm, isPhone } from '@/three/quality'
import { restAngle, slotAt, type Slot } from './rules'
import { CALM_SPIN_SECS, ease, SPIN_SECS, type Look, type WheelView } from './view'

const RAD = Math.PI / 180
export type WheelScene = WheelView & { /** Đổi góc máy và dọn hiệu ứng, việc đang chờ của màn trước bị bỏ. */ show(look: Look): void; dispose(): void }

/** Lớp học có vòng quay. `onLost`: card đồ họa thu lại cảnh, thường gặp ở điện thoại yếu. */
export async function createWheelScene(host: HTMLElement, onLost: () => void): Promise<WheelScene> {
  const [wheelG, heroG] = await Promise.all([loadModel('wheel'), loadModel('hero')])
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  Object.assign(canvas.style, { display: 'block', width: '100%', height: '100%' })
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  host.append(canvas)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap

  // ---------- lớp học ----------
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
  const set = wheelG.scene.clone(true), paper = createPaper(scene, 1.85), hero = createActor(heroG)
  scene.add(sun, set, hero.model)
  const node = (name: string) => {
    const o = set.getObjectByName(name)
    if (!o) throw new Error(`Model vòng quay thiếu nút ${name}`)
    return o
  }
  const eachMesh = (root: THREE.Object3D, f: (m: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>) => void) => root.traverse(o => { if ((o as THREE.Mesh).isMesh) f(o as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>) })
  eachMesh(set, m => {
    m.castShadow = m.receiveShadow = true
    if (m.material.metalness > 0.5) m.material = Object.assign(m.material.clone(), { metalness: 0.55, roughness: 0.32 })
  })
  const spin = node('spin'), pointer = node('pointer'), medal = node('medal'), cannons = [node('cannon_l'), node('cannon_r')]
  const planes = [{ o: node('plane_1'), y: 3.7, s: 1 }, { o: node('plane_2'), y: 4.1, s: -1 }]
  const bulbs = [node('bulb_a'), node('bulb_b')].map(o => {
    const material = new THREE.MeshStandardMaterial({ color: 0xfff0b8, emissive: 0xffb52e, roughness: 0.3 })
    eachMesh(o, m => { m.material = material; m.castShadow = false })
    return material
  })
  medal.visible = false
  eachMesh(medal, m => { m.castShadow = false })

  // ---------- góc máy ----------
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60)
  let look: Look = 'poster'
  function frame() {
    const w = host.clientWidth, h = host.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    const wide = w >= h, play = look === 'play'
    // vùng phải thấy: rộng, cao, tâm x, tâm y
    const [W, H, cx, y] = play ? (w / h > 1.5 ? [5.6, 3.75, 0.5, 2.12] : wide ? [5.4, 4.5, 0.55, 2] : [4.1, 3.9, 0.15, 2.08]) : wide ? [8.6, 4.9, 0, 2.2] : [4.2, 7.4, 0, 1.75]
    const t = Math.tan(15 * RAD), d = Math.max(H / 2 / t, W / 2 / t / camera.aspect)
    const x = !play && wide ? -d * t * camera.aspect * 0.24 : cx // poster ngang: vòng quay bên phải, chữ bên trái
    camera.position.set(x + 0.25, y + d * 0.075, d + 0.3)
    camera.lookAt(x, y, 0.3)
    camera.updateProjectionMatrix()
    const [hx, hz, size, turn] = play ? [wide ? 2.35 : 1.62, 1, wide ? 0.92 : 0.66, -0.42] : wide ? [2.2, 0.9, 1, -0.42] : [-1.12, 2.1, 0.82, 0.38]
    hero.model.position.set(hx, 0, hz)
    hero.model.scale.setScalar(size)
    hero.model.rotation.y = turn
  }
  const quality = createQuality(renderer, frame), size = new ResizeObserver(frame)
  size.observe(host)
  frame()

  // ---------- chuyển động ----------
  const secs = isCalm() ? CALM_SPIN_SECS : SPIN_SECS
  let now = 0, angle = 30, from = 30, to = 30, startedAt = -1, done: (() => void) | undefined
  let tip = 0, kick = 0, medalAt = -1
  const clock = new THREE.Clock()
  function tick() {
    const real = clock.getDelta(), dt = Math.min(real, 0.05), before = angle
    quality.sample(real)
    now += dt
    let finished: (() => void) | undefined
    if (startedAt >= 0) {
      const k = Math.min(1, (now - startedAt) / secs)
      angle = from + (to - from) * ease(k)
      if (k === 1) {
        startedAt = -1
        canvas.dataset.slot = String(slotAt(angle))
        finished = done
        done = undefined
      }
    }
    if (Math.floor(angle / 60) !== Math.floor(before / 60)) tip = Math.min(0.5, 0.16 + Math.abs(angle - before) * 0.03) // kim nảy khi qua chốt
    tip *= Math.exp(-dt * 9)
    spin.rotation.z = angle * RAD
    pointer.rotation.z = tip
    const lit = Math.floor(now * (startedAt >= 0 ? 7 : medalAt >= 0 ? 10 : 1.6)) % 2
    bulbs.forEach((m, i) => { m.emissiveIntensity = i === lit ? 1.9 : 0.15 })
    kick *= Math.exp(-dt * 6)
    for (const c of cannons) c.scale.setScalar(1 + kick * 0.25)
    for (const { o, y, s } of planes) {
      o.rotation.set(Math.sin(now * 1.1 + s) * 0.16 + 0.15, Math.sin(now * 0.5) * 0.3, Math.sin(now * 0.8 + s) * 0.12 + 0.12 * s)
      o.position.y = y + Math.sin(now * 1.3 + s) * 0.12
    }
    if (medalAt >= 0) {
      const t = now - medalAt, up = 1 - (1 - Math.min(1, t / 0.6)) ** 3, out = Math.min(1, Math.max(0, t - 2.1) / 0.4)
      medal.visible = out < 1
      medal.position.set(0, 2.85 - up * 0.55, 0.4 + up * 1.35)
      medal.scale.setScalar(Math.max(0.001, (0.25 + up * 0.95) * (1 - out)))
      medal.rotation.y = (1 - up) * 9 + Math.sin(t * 2.4) * 0.35
      if (out === 1) medalAt = -1
    }
    paper.tick(dt)
    hero.tick(dt)
    renderer.render(scene, camera)
    finished?.()
  }
  renderer.setAnimationLoop(tick)
  const lost = () => onLost()
  canvas.addEventListener('webglcontextlost', lost)

  return {
    show(next) {
      look = next
      startedAt = medalAt = -1
      done = undefined
      medal.visible = false
      paper.clear()
      frame()
    },
    spinTo(slot: Slot, then) {
      from = angle
      to = restAngle(angle, slot)
      startedAt = now
      done = then
      delete canvas.dataset.slot
    },
    win() {
      paper.boom()
      kick = 1
      medalAt = now
      hero.act('Cheer', 2.6)
    },
    cheer() {
      paper.boom()
      kick = 1
      hero.act('Cheer', 3)
    },
    wave: s => hero.act('Wave', s),
    dispose() {
      canvas.removeEventListener('webglcontextlost', lost) // dọn dẹp cũng làm mất cảnh, không tính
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
