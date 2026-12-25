import * as THREE from 'three'
import { play } from '@/sound/sound'
import { eachMesh } from '@/stall/classroom'
import { bounce, faceUp, FLAT, flightOf } from '@/stall/dieFaces'
import { clamp, out3, UP, V3, wild, type Diorama } from '@/stall/diorama'

const SCALE = 0.74, SIZE = 0.66, TOP = 0.8 * SCALE, PRESS = 0.24, HOPS = [[1.9, 1.04], [0.5, 0.54], [0.15, 0.3]] as const, FLY = flightOf(HOPS)

/** Xí ngầu bí ẩn: bệ lò xo phóng lên, rơi xuống, giơ ra rồi lớp vỏ dấu hỏi tan dần để lộ mặt chấm. */
export function createMystery(d: Diorama, pad: THREE.Vector3) {
  const { calm, camera, node, scene, stars } = d, base = node('be'), plank = node('dia'), spring = node('lo_xo'), real = node('xi'), shell = node('xi_la')
  const melt = { value: 0 }, tint = { value: new THREE.Color(0) }, low = new V3()
  for (const [o, side] of [[real, '>'], [shell, '<']] as const) {
    eachMesh(o, m => {
      m.material = m.material.clone()
      m.material.onBeforeCompile = s => {
        s.uniforms.uMelt = melt
        s.uniforms.uTint = tint
        s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vL; void main() { vL = position;')
        s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec3 vL; uniform float uMelt; uniform vec3 uTint;
          float swirl() { vec3 p = vL * 5.; p += .55 * sin(p.yzx * 1.7 + 1.3); return .5 + .27 * (sin(p.x + 1.1) + .5 * sin(p.y * 1.9 + p.z)) + .10 * sin(p.z * 3.1 + p.x); }
          void main() { float k_ = swirl() * .86 + .05 - uMelt; if (k_ ${side} 0.) discard;`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          totalEmissiveRadiance += ${o === shell ? 'uTint + ' : ''}vec3(1., .78, .25) * 2.2 * smoothstep(.07, .0, abs(k_)) * step(.002, uMelt) * step(uMelt, .998);`)
      }
      m.material.customProgramCacheKey = () => `bi-an-${side}`
      if (o === shell) m.castShadow = false
    })
    scene.add(o)
  }
  scene.add(base)
  base.scale.setScalar(SCALE)
  const glow = new THREE.PointLight(0xffc233, 0, 4.2, 1.3)
  scene.add(glow)
  const pos = new V3(), shown = new V3(), axis = new V3(0, 1, 0), rest = new THREE.Quaternion(), look = new THREE.Quaternion(), turn = new THREE.Quaternion()
  let n = 6, turns = 0, toss: { t: number; hop: number; gone: boolean; done(): void } | null = null, lift = 0, want = 0, shake = 0, hopAt = 0, meltTo = 0, off = 0, offV = 0, puffAt = 0, inviting = false
  const settle = () => rest.setFromAxisAngle(UP, 0.35 + wild(0.5)).multiply(faceUp(n))
  settle()
  return {
    pos, shown, size: SIZE,
    show(on: boolean) { base.visible = on },
    invite(on: boolean) {
      inviting = on
      hopAt = d.now
    },
    reset() {
      toss = null
      want = lift = meltTo = melt.value = shake = 0
      d.busy = false
    },
    /** Giơ sẵn mặt `k` chấm ra. */
    open(k: number) {
      n = k
      settle()
      lift = want = melt.value = meltTo = 1
    },
    launch(k: number, done: () => void) {
      want = 0
      n = k
      settle()
      axis.set(wild(2), wild(0.8), wild(2) || 1).normalize()
      turns = 15 + Math.random() * 5
      toss = { t: 0, hop: 0, gone: false, done }
      d.busy = true
    },
    /** Giơ lên, run run rồi vỏ tan ra. */
    reveal(done: () => void) {
      want = 1
      d.at(0.42, () => {
        if (!calm) shake = 0.3
        this.flash('#c79bff', 5)
      })
      d.at(0.7, () => {
        meltTo = 1
        play('keng')
        d.sparkle(pos.clone(), 26, '#ffd23a')
        d.ring(pos, 1.6, 0xffffff)
      })
      d.at(1.38, done)
    },
    hide() {
      want = 0
      d.at(0.25, () => { meltTo = 0 })
    },
    flash(c: THREE.ColorRepresentation, v = 9) {
      glow.color.set(c)
      glow.intensity = calm ? 0 : v
    },
    tick(dt: number, now: number) {
      let y = 0, k = 1
      if (toss) {
        toss.t += dt
        const t = toss.t - PRESS
        k = clamp(t / FLY)
        if (t < 0) {
          off = -0.3 * SCALE * out3(clamp(toss.t / PRESS))
          offV = 0
        } else {
          if (!toss.gone) {
            toss.gone = true
            play('vut')
            offV = 7
            d.ring(low.set(pad.x, TOP + 0.05, pad.z), 1.5, 0xffe14a)
            d.sparkle(low.clone(), 16, '#ffd23a')
          }
          const b = bounce(HOPS, t)
          y = b.y
          if (b.hop > toss.hop) {
            toss.hop = b.hop
            play('lac')
            offV = -[0, 3.4, 1.7, 0.8][b.hop]
            if (b.hop < 3) d.sparkle(low.set(pad.x, TOP + 0.1, pad.z).clone(), 10 / b.hop, '#ffd23a', 1.6)
          }
          if (!calm && k < 0.5 && now > puffAt) {
            puffAt = now + 0.03
            stars.add({ p: pos, v: new V3(wild(0.5), -0.4, wild(0.5)), g: 0.6, life: 0.75, s: 0.06 + Math.random() * 0.05, c: ['#ffd23a', '#c79bff', '#ffffff'][Math.floor(Math.random() * 3)] })
          }
        }
        if (toss.t > PRESS + FLY + 0.15) {
          const { done } = toss
          toss = null
          d.busy = false
          done()
        }
      }
      if (!toss || toss.t > PRESS) {
        offV += (-190 * off - 13 * offV) * dt
        off = Math.max(-0.32, Math.min(0.2, off + offV * dt))
      }
      if (inviting && !calm && now - hopAt < 0.39) y = Math.max(0, Math.sin((now - hopAt) * 8)) * 0.14
      if (now > hopAt + 2) hopAt = now
      base.position.copy(pad)
      plank.position.y = 0.7 + off / SCALE
      spring.scale.y = Math.max(0.25, (0.48 + off / SCALE) / 0.48)
      lift += (want - lift) * (1 - Math.exp(-dt * 9))
      melt.value = meltTo > melt.value ? Math.min(meltTo, melt.value + dt * 1.6) : Math.max(meltTo, melt.value - dt * 1.6)
      tint.value.multiplyScalar(Math.exp(-dt * 2.2))
      pos.set(pad.x, TOP + SIZE / 2 + y + (y > 0 ? 0 : off), pad.z)
      let s = SIZE
      turn.setFromAxisAngle(axis, (1 - k) ** 2 * turns).multiply(rest)
      if (lift > 0.002) {
        pos.lerp(shown.set(pad.x + 0.3, 1.42, pad.z + 0.95), lift)
        s += lift * 0.3
        turn.slerp(look.setFromRotationMatrix(camera.matrixWorld).multiply(FLAT).multiply(faceUp(n)), lift)
      }
      if (shake > 0) {
        shake -= dt
        pos.x += wild(0.05)
        pos.y += wild(0.05)
        s *= 1 + Math.sin(now * 40) * 0.03
      }
      for (const o of [real, shell]) {
        o.position.copy(pos)
        o.quaternion.copy(turn)
        o.scale.setScalar(s)
      }
      real.visible = base.visible && melt.value > 0
      shell.visible = base.visible && melt.value < 1
      glow.position.set(pos.x, pos.y + 0.2, pos.z + 0.9)
      glow.intensity *= Math.exp(-dt * 2.5)
    },
  }
}
