import * as THREE from 'three'

const HUES = [0xf0414f, 0xffcb2e, 0x36b96b, 0x3c9cf0, 0xff8db4, 0x9a66e0]

/** Pháo giấy 3D bắn từ hai bên. `side` là khoảng cách từ giữa tới mỗi ống pháo. */
export function createPaper(scene: THREE.Scene, side: number, count = 220) {
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.1, 0.065), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.7 }), count)
  mesh.frustumCulled = false
  mesh.visible = false
  scene.add(mesh)
  const bits = Array.from({ length: count }, (_, i) => {
    mesh.setColorAt(i, new THREE.Color(HUES[i % HUES.length]))
    return { life: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Vector3(), w: new THREE.Vector3() }
  })
  const o = new THREE.Object3D(), spin = () => Math.random() * 9 - 4
  return {
    /** `z` dời chỗ nổ ra trước hay lùi vào trong. */
    boom(z = 0) {
      mesh.visible = true
      bits.forEach((b, i) => {
        const s = i % 2 ? 1 : -1
        b.life = 2.6 + Math.random() * 1.4
        b.p.set(s * side, 0.65, 1.1 + z)
        b.v.set(-s * (Math.random() * 2.2 - 0.3), 5.4 + Math.random() * 3.2, (Math.random() - 0.35) * 2)
        b.r.set(Math.random() * 6, Math.random() * 6, 0)
        b.w.set(spin(), spin(), spin())
      })
    },
    clear() {
      mesh.visible = false
    },
    tick(dt: number) {
      if (!mesh.visible) return
      let alive = false
      bits.forEach((b, i) => {
        b.life -= dt
        if (b.life > 0) {
          alive = true
          b.v.y -= 6.2 * dt
          b.v.multiplyScalar(1 - 1.1 * dt)
          b.v.y = Math.max(-1.5, b.v.y) // giấy nhẹ nên rơi chậm
          b.p.addScaledVector(b.v, dt)
          if (b.p.y < 0.03) { // nằm lại trên sàn
            b.p.y = 0.03
            b.v.set(0, 0, 0)
            b.w.set(0, 0, 0)
            b.r.x = Math.PI / 2
          }
          b.r.addScaledVector(b.w, dt)
        }
        o.position.copy(b.p)
        o.rotation.set(b.r.x, b.r.y, b.r.z)
        o.scale.setScalar(Math.max(0, Math.min(1, b.life * 2)))
        o.updateMatrix()
        mesh.setMatrixAt(i, o.matrix)
      })
      mesh.instanceMatrix.needsUpdate = true
      mesh.visible = alive
    },
  }
}
