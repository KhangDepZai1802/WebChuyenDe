import * as THREE from 'three'
import { clamp, UP, V3, wild } from '@/stall/diorama'
import type { Nums } from './rules'

const RX = new V3(1, 0, 0), SMALL = 0.62
/** Mặt nào ở hướng nào khi xí ngầu chưa xoay. */
const FACE: Record<number, [number, number, number]> = { 1: [0, 1, 0], 6: [0, -1, 0], 2: [0, 0, 1], 5: [0, 0, -1], 3: [1, 0, 0], 4: [-1, 0, 0] }
const faceUp = (n: number) => n === 1 ? new THREE.Quaternion() : n === 6 ? new THREE.Quaternion().setFromAxisAngle(RX, Math.PI) : new THREE.Quaternion().setFromUnitVectors(new V3(...FACE[n]), UP)
const FLAT = new THREE.Quaternion().setFromAxisAngle(RX, Math.PI / 2)
/** Ba lần nảy: cao bao nhiêu, trong bao lâu. */
const HOPS = [[2.5, 0.98], [0.62, 0.46], [0.17, 0.25]] as const, FLY = HOPS.reduce((a, h) => a + h[1], 0)

/** Hai xí ngầu trên khay: tung, nảy, rồi giơ ra trước ống kính cho em cộng. */
export function createDice(scene: THREE.Scene, model: THREE.Object3D, tray: THREE.Vector3, calm: boolean) {
  const dice = [-1, 1].map((s, i) => {
    const o = i ? model.clone() : model
    scene.add(o)
    return { o, s, n: i ? 5 : 2, home: new V3(tray.x + s * 0.39, 0.082 + SMALL / 2, tray.z + s * 0.06), rest: new THREE.Quaternion(), spin: UP.clone(), turns: 0, drift: new V3() }
  })
  let toss: { t: number; done(): void } | null = null, lift = 0, want = 0, hop = 2, inviting = false
  const settle = (d: typeof dice[number]) => d.rest.setFromAxisAngle(UP, d.s * 0.22 + wild(0.5)).multiply(faceUp(d.n))
  dice.forEach(settle)
  const face = new THREE.Quaternion(), look = new THREE.Quaternion(), side = new V3(), shown = new V3(), tmp = new V3()
  return {
    /** Giữa hai xí ngầu đang giơ ra, và hướng ngang màn hình. */
    shown, side,
    get rolling() { return !!toss },
    get lifted() { return lift > 0.5 },
    invite(on: boolean, now: number) {
      inviting = on
      hop = now
    },
    lift(on: boolean, now = false) {
      want = +on
      if (now) lift = want
    },
    reset() {
      toss = null
      want = lift = 0
    },
    set(nums: Nums) {
      dice.forEach((d, i) => {
        d.n = nums[i]
        settle(d)
      })
    },
    roll(nums: Nums, done: () => void) {
      want = 0
      toss = { t: 0, done }
      this.set(nums)
      for (const d of dice) {
        d.spin.set(wild(2), wild(1), wild(2) || 1).normalize()
        d.turns = 11 + Math.random() * 5
        d.drift.set(wild(0.5) + d.s * 0.25, 0, wild(0.5))
      }
    },
    tick(dt: number, now: number, camera: THREE.Camera) {
      if (toss) toss.t += dt / (calm ? 0.35 : 1)
      lift += (want - lift) * (1 - Math.exp(-dt * 9))
      side.setFromMatrixColumn(camera.matrixWorld, 0)
      shown.set(tray.x + 0.34, 0.98, tray.z + 0.55)
      look.setFromRotationMatrix(camera.matrixWorld)
      dice.forEach((d, i) => {
        let y = 0, k = 1
        if (toss) {
          let t = toss.t - i * 0.07
          k = clamp(t / FLY)
          for (const [h, s] of HOPS) {
            if (t < s) {
              if (t > 0) y = 4 * h * (t / s) * (1 - t / s)
              break
            }
            t -= s
          }
        } else if (inviting && !calm && now - hop < 0.7) y = Math.max(0, Math.sin((now - hop) * 9 - i * 1.2)) * 0.22
        d.o.position.copy(d.home)
        if (toss) d.o.position.addScaledVector(d.drift, Math.sin(Math.PI * k))
        d.o.position.y += y
        d.o.quaternion.setFromAxisAngle(d.spin, (1 - k) ** 2 * d.turns).multiply(d.rest)
        if (lift > 0.002) {
          d.o.position.lerp(tmp.copy(shown).addScaledVector(side, d.s * 0.52), lift)
          d.o.quaternion.slerp(face.copy(look).multiply(FLAT).multiply(faceUp(d.n)), lift)
        }
        d.o.scale.setScalar(SMALL + lift * 0.16)
      })
      if (now > hop + 1.9) hop = now
      if (toss && toss.t > FLY + 0.22) {
        const { done } = toss
        toss = null
        done()
      }
    },
  }
}
