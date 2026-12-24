import type { BufferGeometry, Material, Object3D, WebGLRenderer } from 'three'

/** Trả hết bộ nhớ đồ họa. Lưới và vật liệu dùng chung chỉ bị bỏ khỏi card đồ họa, dùng lại vẫn được. */
export function disposeAll(renderer: WebGLRenderer, ...roots: Object3D[]) {
  for (const root of roots) root.traverse(o => {
    const m = o as Object3D & { geometry?: BufferGeometry; material?: Material | Material[]; isInstancedMesh?: boolean; dispose?(): void }
    m.geometry?.dispose()
    for (const x of m.material ? [m.material].flat() : []) x.dispose()
    if (m.isInstancedMesh) m.dispose?.()
  })
  renderer.dispose()
  if (!renderer.getContext().isContextLost()) renderer.forceContextLoss() // trình duyệt chỉ cho mở số lượng có hạn
}
