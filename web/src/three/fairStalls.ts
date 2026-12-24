// 11 gian và chuyển động riêng của từng gian. Lấy nguyên từ bản mẫu đã duyệt.
import * as THREE from 'three'
import { GAMES, type Zone } from '@/lib/games'
import type { StallState } from './fairTypes'

type Uniforms = { uMute: { value: number } }
type Parts = Record<string, THREE.Object3D>
export type Stall = { i: number; zone: Zone; group: THREE.Group; u: Uniforms; parts: Parts; kick: number; pop: number; mute: number; state: StallState; spin: number; dt: number }

/** Gian chưa mở thì nhạt màu đi theo uMute. */
export function tint(src: THREE.MeshStandardMaterial, u?: Uniforms) {
  const glass = src.name === 'Glass'
  const m = glass
    ? new THREE.MeshStandardMaterial({ color: 0xdff6ff, transparent: true, opacity: .26, roughness: .05, metalness: 0, envMapIntensity: 2.2, depthWrite: false })
    : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: src.roughness, metalness: src.metalness, side: src.name === 'Soft' ? THREE.DoubleSide : THREE.FrontSide })
  m.name = src.name
  if (u && !glass) m.onBeforeCompile = s => {
    s.uniforms.uMute = u.uMute
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uMute;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat lum = dot(diffuseColor.rgb, vec3(.3,.55,.15)); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(lum), vec3(.50,.58,.74), .45) * 1.05 + .05, uMute * .42);')
  }
  return m
}

export function createStalls(root: Map<string, THREE.Object3D>): Stall[] {
  return GAMES.map(({ zone }, i) => {
    const group = new THREE.Group(), model = root.get(`S${i + 1}`)!, u = { uMute: { value: 1 } }, parts: Parts = {}, cache = new Map<string, THREE.Material>()
    model.traverse(o => {
      const mesh = o as THREE.Mesh
      if (mesh.isMesh) {
        const src = mesh.material as THREE.MeshStandardMaterial
        if (!cache.has(src.name)) cache.set(src.name, tint(src, u))
        mesh.material = cache.get(src.name)!
        o.castShadow = src.name !== 'Glass'
        o.receiveShadow = true
        o.userData.stall = i
      }
      const k = o.name.match(/^S\d+_([a-z]+\d*)$/)
      if (k && k[1] !== 'm') {
        parts[k[1]] = o
        o.userData.home = o.position.clone()
      }
    })
    if (i === 2) model.rotation.y = -.62
    group.add(model)
    return { i, zone, group, u, parts, kick: 0, pop: 0, mute: 1, state: 'lock', spin: 0, dt: 0 }
  })
}

const home = (p: THREE.Object3D) => p.userData.home as THREE.Vector3
const dy = (p: THREE.Object3D, y: number) => { p.position.y = home(p).y + y }
/** p: bộ phận, t: giây, k: mức vừa bị chạm 0 đến 1, s: gian. */
export const ANIM: ((p: Parts, t: number, k: number, s: Stall) => void)[] = [
  (p, t, k, s) => { s.spin += s.dt * (.5 + k * 11); p.spin.rotation.z = -s.spin },
  (p, t, k) => {
    for (let i = 0; i < 8; i++) {
      const b = p['ball' + i], w = 1.6 + k * 5, a = t * w + i * 2.1, r = .40
      b.position.set(Math.cos(a * .7 + i) * r * Math.sin(i * 1.7 + t * .6 * w * .5), 1.38 + Math.sin(a * 1.13 + i * i) * .40, Math.sin(a * .8 + i * 2) * r * Math.cos(i + t * .3 * w * .5))
      b.rotation.set(a, a * .6, 0)
    }
  },
  (p, t, k) => {
    [p.a, p.b].forEach((r, i) => {
      const f = 5 + k * 6, h = Math.abs(Math.sin(t * f * .5 + i * 1.3))
      dy(r, h * (.20 + k * .15))
      r.position.x = home(r).x + (i ? .22 : -.22) + Math.sin(t * .8 + i * 1.2) * (.16 + k * .12)
      r.rotation.z = Math.cos(t * f + i * 2.6) * .12
    })
  },
  (p, t, k, s) => { s.spin += s.dt * (.7 + k * 9); dy(p.die, Math.sin(t * 1.8) * .09 + k * .35); p.die.rotation.set(s.spin * .6, s.spin, 0); p.stars.rotation.y = -t * .6; dy(p.stars, Math.sin(t * 1.3) * .06) },
  (p, t, k) => { dy(p.lion, Math.abs(Math.sin(t * (2 + k * 5))) * (.05 + k * .25)); p.lion.rotation.z = Math.sin(t * 2) * .05; p.capy.rotation.z = Math.sin(t * 2.4 + 1) * (.05 + k * .12); p.gira.rotation.z = Math.sin(t * 1.6) * (.06 + k * .12); dy(p.gira, k * .15 * Math.abs(Math.sin(t * 7))) },
  (p, t, k, s) => { s.spin += s.dt * (1.1 + k * 12); p.coin.rotation.y = s.spin; dy(p.coin, k * .5 * Math.abs(Math.sin(t * 4)) + Math.sin(t * 1.7) * .04) },
  (p, t, k) => { p.teu.rotation.z = Math.sin(t * (2.6 + k * 5)) * (.13 + k * .1); p.teu.rotation.y = Math.sin(t * 1.1) * .35; dy(p.teu, Math.sin(t * 3.1) * .05 + k * .2) },
  (p, t, k) => { const c = Math.max(0, Math.sin(t * .9)) ** 3; dy(p.bowl, .02 + c * .28 + k * .45); p.bowl.rotation.z = c * .22 + k * Math.sin(t * 16) * .15; p.bowl.position.x = k * Math.sin(t * 19) * .05 },
  (p, t, k) => { const c = (t * .42 + (k > .02 ? .3 : 0)) % 1, f = Math.min(1, c / .16); p.arrow.position.z = home(p.arrow).z + (1 - f) * 2.2; p.arrow.visible = c > .02 && c < .93; p.arrow.rotation.x = f === 1 ? Math.sin(c * 160) * .09 * Math.max(0, 1 - (c - .16) * 5) : 0 },
  (p, t) => {
    const c = (t * .38) % 1, g = c < .45 ? c / .45 : 1, h = home(p.ball), b = c > .82 ? 1 - (c - .82) / .18 : 1
    const lift = c < .45 ? Math.sin(g * 2.6) * .85 : Math.abs(Math.cos((c - .45) * 11)) * .35 * (1 - c)
    p.ball.position.set(h.x - .35 * g * b, h.y + lift * b, h.z - .95 * g * b)
    p.ball.rotation.x = -g * 9 * b
  },
  (p, t) => { const c = (t * .36) % 1, h = home(p.ring), f = Math.min(1, c / .5); p.ring.visible = c < .94; p.ring.position.set(h.x + .12 * f, h.y + Math.sin(f * Math.PI) * .75 - .25 * f, h.z - .75 * f); p.ring.rotation.set(-.4 * (1 - f), t * 6 * (1 - f), 0) },
]
