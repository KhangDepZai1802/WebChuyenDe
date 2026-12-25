import type { BufferGeometry, Mesh, Object3D } from 'three'

/** Bản sao có lưới riêng. Hai cảnh cùng dùng chung một lưới thì cảnh này dọn đi, hình bên cảnh kia biến mất. */
export function ownCopy<T extends Object3D>(model: T): T {
  const copy = model.clone(true) as T, mine = new Map<BufferGeometry, BufferGeometry>()
  copy.traverse(o => {
    const m = o as unknown as Mesh
    if (!m.isMesh) return
    if (!mine.has(m.geometry)) mine.set(m.geometry, m.geometry.clone())
    m.geometry = mine.get(m.geometry)!
  })
  return copy
}
