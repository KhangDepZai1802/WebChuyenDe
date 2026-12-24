import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { MODELS } from './models'

const cache = new Map<keyof typeof MODELS, Promise<GLTF>>()

/** Mỗi model chỉ tải một lần. Ai dùng thì `scene.clone()`, đừng sửa bản gốc. */
export function loadModel(name: keyof typeof MODELS): Promise<GLTF> {
  let p = cache.get(name)
  if (!p) {
    p = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(MODELS[name])
    p.catch(() => cache.delete(name)) // rớt mạng thì lần sau tải lại
    cache.set(name, p)
  }
  return p
}
