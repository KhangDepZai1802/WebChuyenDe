import * as THREE from 'three'
import { clamp, type Diorama, plate } from './diorama'

const SHIRTS = [0xf0535f, 0xffc62e, 0x3fbf75, 0x4aa3f2, 0xff93b8, 0xa578e6, 0xff9d4d, 0xfff3dc, 0x8fd3f7, 0xc98f5b], FURS = [0xffe0bd, 0xfff1df, 0xd9a878, 0xffd1dc, 0xcfe6ff, 0xe9dcff, 0xd8f5cf]

function face() {
  return plate(128, 128, x => {
    const dot = (color: string, dx: number, y: number, rx: number, ry: number) => {
      x.fillStyle = color
      for (const s of [-1, 1]) {
        x.beginPath()
        x.ellipse(64 + s * dx, y, rx, ry, 0, 0, 7)
        x.fill()
      }
    }
    dot('#2a2140', 25, 56, 9, 12)
    x.fillStyle = '#fff'
    for (const s of [-1, 1]) {
      x.beginPath()
      x.arc(61 + s * 25, 51, 3.6, 0, 7)
      x.fill()
    }
    dot('#ff8fa3', 43, 76, 9, 6)
    x.fillStyle = '#8c2740'
    x.beginPath()
    x.arc(64, 74, 13, 0, Math.PI)
    x.fill()
  })
}
function ears() {
  const [a, b] = [-0.13, 0.13].map(x => new THREE.SphereGeometry(0.068, 7, 5).translate(x, 0.72, 0)), g = new THREE.BufferGeometry(), n = a.attributes.position.count
  for (const name of ['position', 'normal']) g.setAttribute(name, new THREE.BufferAttribute(new Float32Array([...a.attributes[name].array, ...b.attributes[name].array]), 3))
  return g.setIndex([...a.index!.array, ...[...b.index!.array].map(i => i + n)])
}

export type Seat = { x: number; y: number; z: number; /** Ngồi quay về đâu. */ turn?: number }
/** Chỗ ngồi trên khán đài sau sân: `rows` hàng, hàng đầu cách sân `back`. */
export const seatsBehind = (rows: number, back: number): Seat[] => Array.from({ length: rows }, (_, i) => Array.from({ length: 29 }, (_, j) => -8 + (i % 2) * 0.28 + j * 0.56)
  .filter(x => Math.abs(Math.sin(x * 12.9 + i * 4.1)) > 0.13)
  .map(x => ({ x: x + Math.sin(x * 31) * 0.05, y: 0.63 + i * 0.52, z: -(back + i * 0.62 + 0.1) }))).flat()

/** Khán giả thú con ngồi kín khán đài. */
export function createCrowd(d: Diorama, places: readonly Seat[]) {
  const seats = places.map(s => ({ ...s, f: Math.random() * 6.3, v: 6.4 + Math.random() * 3.2, h: 0.16 + Math.random() * 0.16 }))
  const cloth = () => new THREE.MeshStandardMaterial({ roughness: 0.75 }), head = (g: THREE.BufferGeometry) => g.scale(1.06, 0.95, 0.98).translate(0, 0.56, 0)
  const parts = ([
    [new THREE.CapsuleGeometry(0.17, 0.16, 3, 10).translate(0, 0.22, 0), cloth()],
    [head(new THREE.SphereGeometry(0.185, 13, 9)), cloth()],
    [ears(), cloth()],
    [head(new THREE.SphereGeometry(0.188, 8, 6, Math.PI / 2 - 0.72, 1.44, Math.PI / 2 - 0.62, 1.24)), new THREE.MeshBasicMaterial({ map: face(), transparent: true })],
  ] as const).map(([g, m]) => {
    const mesh = new THREE.InstancedMesh(g, m, seats.length)
    mesh.frustumCulled = false
    d.scene.add(mesh)
    return mesh
  })
  const [body, skull, ear] = parts, tint = new THREE.Color(), o = new THREE.Object3D()
  seats.forEach((_, i) => {
    body.setColorAt(i, tint.set(SHIRTS[(i * 7 + 3) % 10]))
    tint.set(FURS[(i * 5 + (i >> 2)) % 7])
    skull.setColorAt(i, tint)
    ear.setColorAt(i, tint)
  })
  let from = -9, long = 0, placed = false
  return {
    /** Cả khán đài nhảy lên reo trong `secs` giây. */
    cheer(secs: number) {
      from = d.now
      long = secs
    },
    tick() {
      if (d.calm && placed) return
      placed = true
      const { now } = d, e = clamp((from + long - now) / 0.4)
      seats.forEach((s, i) => {
        const up = Math.abs(Math.sin(now * s.v + s.f)) * s.h * e
        o.position.set(s.x, s.y + up, s.z)
        o.rotation.set(0, (s.turn ?? 0) + Math.sin(now * 0.7 + s.f) * 0.22, Math.sin(now * 1.6 + s.f) * (0.05 + e * 0.12))
        o.scale.set(1, 1 + Math.sin(now * 2.2 + s.f) * 0.02 + up * 0.4, 1)
        o.updateMatrix()
        for (const p of parts) p.setMatrixAt(i, o.matrix)
      })
      for (const p of parts) p.instanceMatrix.needsUpdate = true
    },
  }
}
