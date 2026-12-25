import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { ownCopy } from './copy'
import { disposeAll } from './dispose'
import { loadModel } from './loader'
import { watchLost } from './lost'
import { isPhone } from './quality'

export type HeroClip = 'Idle' | 'Wave' | 'Walk' | 'Cheer'
export type HeroView = { play(c: HeroClip, once?: boolean): void; /** Quay mặt về phía -1 (trái) đến 1 (phải). */ look(x: number): void; resize(): void; dispose(): void }

/** Khung vẽ cao gấp bấy nhiêu lần chỗ đứng, khớp với hero.module.css. */
const HEADROOM = 1.35

/** Tí Nghé đứng một mình trên nền trong suốt. */
export async function createHero(canvas: HTMLCanvasElement, onLost: () => void): Promise<HeroView> {
  const gltf = await loadModel('hero')
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, isPhone() ? 1.75 : 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  const scene = new THREE.Scene(), room = new RoomEnvironment(), pmrem = new THREE.PMREMGenerator(renderer), env = pmrem.fromScene(room, 0.04)
  scene.environment = env.texture
  scene.environmentIntensity = 0.55
  room.dispose()
  pmrem.dispose()
  const sun = new THREE.DirectionalLight(0xfff1d8, 2.3)
  sun.position.set(-2.5, 5, 4)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.radius = 6
  sun.shadow.normalBias = 0.03
  Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 3, bottom: -2 })
  const floor = new THREE.Mesh(new THREE.CircleGeometry(1.6, 40).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.22 }))
  floor.receiveShadow = true
  const model = ownCopy(gltf.scene)
  model.traverse(o => { if ((o as THREE.Mesh).isMesh) o.castShadow = o.receiveShadow = true })
  scene.add(sun, floor, model)

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50)
  const mixer = new THREE.AnimationMixer(model), actions = new Map(gltf.animations.map(c => [c.name, mixer.clipAction(c)]))
  const spin = model.getObjectByName('spin')
  let current: THREE.AnimationAction | undefined, back: ReturnType<typeof setTimeout> | undefined, visible = true, yaw = 0, wantYaw = 0
  function play(name: HeroClip, once = false) {
    clearTimeout(back)
    const next = actions.get(name)
    if (!next) return
    if (next !== current) {
      next.reset().fadeIn(0.25).play()
      current?.fadeOut(0.25)
      current = next
    }
    if (once) back = setTimeout(() => play('Idle'), next.getClip().duration * 1000 - 120)
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    const room = h * (1 - 1 / HEADROOM) // phần dư phía trên để lúc nhảy lên không bị cắt nón
    camera.aspect = w / (h - room)
    camera.setViewOffset(w, h - room, 0, -room, w, h)
    const d = Math.max(5.6, 4.9 / camera.aspect)
    camera.position.set(0.18 * d, 1.08 + 0.1 * d, 0.97 * d)
    camera.lookAt(0, 1.08, 0)
    camera.updateProjectionMatrix()
  }
  const watch = new IntersectionObserver(e => { visible = e[e.length - 1].isIntersecting })
  watch.observe(canvas)
  const size = new ResizeObserver(resize)
  size.observe(canvas)
  resize()
  const clock = new THREE.Clock()
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.1)
    if (!visible) return
    mixer.update(dt)
    if (spin) spin.rotation.z += dt * (current === actions.get('Idle') ? 3 : 8)
    yaw += (wantYaw - yaw) * (1 - Math.exp(-dt * 5))
    model.rotation.y = yaw
    renderer.render(scene, camera)
  })
  play('Idle')
  mixer.update(0)
  renderer.render(scene, camera) // vẽ xong khung đầu rồi mới báo sẵn sàng, để ảnh thay thế không bị cất sớm
  const unwatch = watchLost(canvas, onLost)
  return {
    play,
    look(x) { wantYaw = x * 0.6 },
    resize,
    dispose() {
      unwatch()
      clearTimeout(back)
      watch.disconnect()
      size.disconnect()
      renderer.setAnimationLoop(null)
      mixer.stopAllAction()
      env.dispose()
      sun.shadow.map?.dispose()
      disposeAll(renderer, scene)
    },
  }
}
