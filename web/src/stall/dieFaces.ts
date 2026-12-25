import * as THREE from 'three'
import { UP, V3 } from './diorama'

const RX = new V3(1, 0, 0)
/** Mặt nào ở hướng nào khi xí ngầu chưa xoay. */
const FACE: Record<number, [number, number, number]> = { 1: [0, 1, 0], 6: [0, -1, 0], 2: [0, 0, 1], 5: [0, 0, -1], 3: [1, 0, 0], 4: [-1, 0, 0] }
/** Xoay sao cho mặt `n` chấm nằm trên. */
export const faceUp = (n: number) => n === 1 ? new THREE.Quaternion() : n === 6 ? new THREE.Quaternion().setFromAxisAngle(RX, Math.PI) : new THREE.Quaternion().setFromUnitVectors(new V3(...FACE[n]), UP)
/** Mặt trên quay về phía người nhìn. */
export const FLAT = new THREE.Quaternion().setFromAxisAngle(RX, Math.PI / 2)
type Hops = readonly (readonly [high: number, secs: number])[]
export const flightOf = (hops: Hops) => hops.reduce((a, h) => a + h[1], 0)
/** Đang ở lần nảy thứ mấy và cao bao nhiêu sau `t` giây. */
export function bounce(hops: Hops, t: number): { hop: number; y: number } {
  for (let hop = 0; hop < hops.length; hop++) {
    const [high, secs] = hops[hop]
    if (t < secs) return { hop, y: 4 * high * (t / secs) * (1 - t / secs) }
    t -= secs
  }
  return { hop: hops.length, y: 0 }
}
