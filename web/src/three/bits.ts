import * as THREE from 'three'
import { isCalm } from './quality'

const PAPER = ['#ff5a68', '#ffd23f', '#39c97f', '#4aa8ff', '#ff8dc0', '#ffffff'].map(x => new THREE.Color(x))

/** Sao giấy nhiều màu: `spray` tung ra tại một chỗ, `fly` gọi mỗi khung hình. */
export function createBits(scene: THREE.Object3D, n: number) {
  const shape = new THREE.Shape(), calm = isCalm(), D = new THREE.Object3D()
  for (let i = 0; i <= 10; i++) { const r = i % 2 ? .07 : .15, a = i * Math.PI / 5; if (i) shape.lineTo(Math.sin(a) * r, Math.cos(a) * r); else shape.moveTo(0, r) }
  const mesh = new THREE.InstancedMesh(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), n)
  mesh.frustumCulled = false
  const bits = Array.from({ length: n }, () => ({ life: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0, s: 1 }))
  for (let i = 0; i < n; i++) mesh.setColorAt(i, PAPER[i % PAPER.length])
  scene.add(mesh)
  let next = 0
  return {
    spray(p: THREE.Vector3, count: number, power: number) {
      if (calm) return
      for (let i = 0; i < count; i++) {
        const a = Math.random() * 6.28, v = power * (.4 + Math.random())
        Object.assign(bits[next++ % n], { life: .7 + Math.random() * .6, x: p.x, y: p.y, z: p.z + .5, vx: Math.cos(a) * v, vy: Math.sin(a) * v + power * .6, vz: Math.random() * power * .5, r: Math.random() * 6, s: .6 + Math.random() * .9 })
      }
    },
    fly(dt: number) {
      bits.forEach((b, i) => {
        if (b.life > 0) {
          b.life -= dt
          b.vy -= 5 * dt
          b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.r += dt * 6
          D.position.set(b.x, b.y, b.z)
          D.rotation.set(b.r * .3, b.r * .6, b.r)
          D.scale.setScalar(b.s * Math.max(0, Math.min(1, b.life * 2.5)))
        } else D.scale.setScalar(0)
        D.updateMatrix()
        mesh.setMatrixAt(i, D.matrix)
      })
      mesh.instanceMatrix.needsUpdate = true
    },
  }
}
