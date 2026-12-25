import * as THREE from 'three'
import { clamp, out3, V3, wild } from '@/stall/diorama'

type Path = (t: number, v: THREE.Vector3) => THREE.Vector3
export type Bolt = { path: Path; w?: number; amp?: number; life?: number; n?: number; /** 0 là sét vàng cam của Thỏ Chẵn, 1 là tia bạc xanh của Thỏ Lẻ. */ kind?: number; soft?: boolean }
type Live = Required<Bolt> & { age: number; next: number; jit: THREE.Vector3[] | null }
const MAX = 2600

/** Tia điện: mỗi tia là một dải mỏng luôn quay mặt về máy quay, lõi trắng, thân màu, viền đậm để nổi trên nền sáng. */
export function createZap(scene: THREE.Scene) {
  const geometry = new THREE.BufferGeometry(), P = new Float32Array(MAX * 9), K = new Float32Array(MAX * 9)
  const pos = new THREE.BufferAttribute(P, 3), kind = new THREE.BufferAttribute(K, 3)
  geometry.setAttribute('position', pos)
  geometry.setAttribute('k', kind)
  const mesh = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: 'attribute vec3 k; varying vec3 v; void main() { v = k; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 v; void main() {
      float d = abs(v.x); vec3 mid = v.y < .5 ? vec3(1., .62, .02) : vec3(.30, .72, 1.), rim = v.y < .5 ? vec3(1., .13, 0.) : vec3(.04, .19, .95);
      vec3 c = mix(mid, rim, smoothstep(.42, .72, d)); c = mix(vec3(1.), c, smoothstep(.20, .36, d));
      gl_FragColor = vec4(c, v.z * smoothstep(1., .55, d));
      #include <colorspace_fragment>
    }`,
  }))
  mesh.frustumCulled = false
  mesh.renderOrder = 5
  scene.add(mesh)
  let list: Live[] = []
  const dir = new V3(), eye = new V3()
  return {
    add(o: Bolt) { if (list.length < 90) list.push({ w: 0.03, amp: 0.08, life: 0.15, n: 9, kind: 0, soft: false, ...o, age: 0, next: 0, jit: null }) },
    clear() { list = [] },
    tick(dt: number, now: number, camera: THREE.Camera) {
      let c = 0
      const put = (p: THREE.Vector3, s: THREE.Vector3, w: number, e: number, kind: number, alpha: number) => {
        P.set([p.x + s.x * w * e, p.y + s.y * w * e, p.z + s.z * w * e], c * 3)
        K.set([e, kind, alpha], c * 3)
        c++
      }
      list = list.filter(z => (z.age += dt) < z.life)
      mesh.visible = list.length > 0
      for (const z of list) {
        if (!z.jit || now > z.next) {
          z.next = now + 0.045
          z.jit = Array.from({ length: z.n + 1 }, (_, i) => new V3(wild(2), wild(2), wild(2)).multiplyScalar(z.amp * (i && i < z.n ? 1 : 0.15)))
        }
        const pts = z.jit.map((j, i) => z.path(i / z.n, new V3()).add(j)), alpha = Math.min(1, (z.life - z.age) / (z.life * 0.5))
        const sides = pts.map((p, i) => {
          dir.copy(pts[Math.min(z.n, i + 1)]).sub(pts[Math.max(0, i - 1)])
          return new V3().crossVectors(dir, eye.copy(camera.position).sub(p)).normalize()
        })
        const wide = (i: number) => z.w * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, i / z.n * 0.92 + 0.08))) * (z.soft ? 1 : 0.6 + 0.4 * alpha)
        for (let i = 0; i < z.n && c + 6 <= MAX * 3; i++) for (const [j, e] of [[0, -1], [1, -1], [1, 1], [0, -1], [1, 1], [0, 1]]) put(pts[i + j], sides[i + j], wide(i + j), e, z.kind, alpha)
      }
      geometry.setDrawRange(0, c)
      pos.needsUpdate = kind.needsUpdate = true
    },
  }
}

const DROPS = 46
/** Vòng chấn động trên sàn, và giọt nước đứng yên giữa không trung khi Thỏ Lẻ lướt qua. Đi theo thỏ sang cảnh khác nên `home` là chỗ gắn vào. */
export function createSplash(home: THREE.Object3D) {
  const rings = Array.from({ length: 3 }, () => {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.78, 1, 48), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide }))
    m.rotation.x = -Math.PI / 2
    m.visible = false
    home.add(m)
    return { m, age: 9, size: 1 }
  })
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 9), new THREE.MeshStandardMaterial({ color: 0xc4e6ff, metalness: 0.35, roughness: 0.06, envMapIntensity: 1.6 }), DROPS)
  const wet = Array.from({ length: DROPS }, () => ({ age: 9, p: new V3(), v: new V3(), s: 0.02 })), o = new THREE.Object3D()
  drops.frustumCulled = false
  home.add(drops)
  let ringAt = 0, dropAt = 0, hang = 0
  return {
    wave(at: THREE.Object3D, side: number, size: number, y: number) {
      const r = rings[ringAt++ % rings.length]
      at.parent!.add(r.m)
      r.m.position.set(at.position.x, y, at.position.z)
      r.m.material.color.set(side ? 0xd6f0ff : 0xffe14a)
      r.age = 0
      r.size = size
    },
    drop(at: THREE.Object3D, spread: number) {
      const d = wet[dropAt++ % DROPS], { x, y, z } = at.position
      at.parent!.add(drops)
      d.age = 0
      d.s = 0.018 + Math.random() * 0.034
      d.p.set(x + wild(spread), 0.18 + Math.random() * 1.15 + y * 0.5, z + wild(0.9))
      d.v.set(wild(0.25), 0.1, wild(0.25))
    },
    /** Giữ giọt nước lơ lửng thêm `s` giây. */
    freeze(s: number) { hang = s },
    clear() {
      hang = 0
      for (const x of [...rings, ...wet]) x.age = 9
    },
    tick(dt: number) {
      hang = Math.max(0, hang - dt)
      for (const r of rings) {
        r.age += dt
        const k = clamp(r.age / 0.5)
        r.m.visible = k < 1
        r.m.scale.setScalar(0.2 + r.size * out3(k))
        r.m.material.opacity = 0.9 * (1 - k)
      }
      if (!(drops.visible = wet.some(d => (d.age += dt) < 1.8) || hang > 0)) return
      wet.forEach((d, i) => {
        if (!hang) d.v.y -= 5 * dt
        d.p.addScaledVector(d.v, hang ? dt * 0.12 : dt)
        o.position.copy(d.p)
        o.scale.setScalar(d.age < 1.8 && d.p.y > 0.1 ? d.s * Math.min(1, d.age * 14) : 0)
        o.updateMatrix()
        drops.setMatrixAt(i, o.matrix)
      })
      drops.instanceMatrix.needsUpdate = true
    },
  }
}
