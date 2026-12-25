import * as THREE from 'three'
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js'
import { ownCopy } from './copy'
import type { HeroClip } from './hero'

/** Tí Nghé đứng trong cảnh của một trò. */
export function createActor(gltf: GLTF) {
  const model = ownCopy(gltf.scene)
  model.traverse(o => { if ((o as THREE.Mesh).isMesh) o.castShadow = o.receiveShadow = true })
  const mixer = new THREE.AnimationMixer(model), actions = new Map(gltf.animations.map(c => [c.name, mixer.clipAction(c)])), pin = model.getObjectByName('spin')
  let current: THREE.AnimationAction | undefined, left = 0
  /** Làm một cử động; có `secs` thì xong quay về đứng yên. */
  function act(name: HeroClip, secs = 0) {
    left = secs
    const next = actions.get(name)
    if (!next || next === current) return
    next.reset().fadeIn(0.25).play()
    current?.fadeOut(0.25)
    current = next
  }
  act('Idle')
  return {
    model,
    act,
    tick(dt: number) {
      if (left > 0 && (left -= dt) <= 0) act('Idle')
      mixer.update(dt)
      if (pin) pin.rotation.z += dt * (current === actions.get('Idle') ? 3 : 8)
    },
    dispose() {
      mixer.stopAllAction()
    },
  }
}
