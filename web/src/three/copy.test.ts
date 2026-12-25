import * as THREE from 'three'
import { expect, test } from 'vitest'
import { ownCopy } from './copy'

test('dọn một bản Tí Nghé thì bản đang đứng ở cảnh khác không mất theo', () => {
  const model = new THREE.Group()
  model.add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial()))
  model.children[0].name = 'dau'
  const a = ownCopy(model).children[0] as THREE.Mesh, b = ownCopy(model).children[0] as THREE.Mesh
  let gone = false
  b.geometry.addEventListener('dispose', () => { gone = true })
  a.geometry.dispose()
  expect(gone).toBe(false)
  expect([a.name, b.geometry.attributes.position.count]).toEqual(['dau', 24])
})
