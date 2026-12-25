import * as THREE from 'three'
import { HUES } from '@/games/xi-ngau/look'
import { eachMesh } from '@/stall/classroom'
import { any, centered, clamp, DEG, ease, plate, V3, wild, type Diorama } from '@/stall/diorama'

export const LANE = 0.9, STEP = 0.78, STAGE = 60 * DEG
/** Bán kính bánh xe, chỗ đội vương miện, thời gian chạy một bước của từng con. */
const WHEELS = [[0.1, 0.1, 0.1, 0.1], [], [0.25], [0.135, 0.135, 0.135, 0.135], [0.195, 0.205], [0.075, 0.075, 0.075, 0.075]]
const CROWN = [[0, 1.405, -0.02], [0, 1.19, 0], [0, 1.6, -0.03], [0, 1.33, -0.06], [0, 1.37, -0.06], [0, 1.22, -0.045]] as const
const SECS = [0.5, 0.62, 0.55, 0.55, 0.62, 0.62], TOPS = ['cam', '', 'khan', 'toc', 'bom', 'luoi']
/** Vệt phía sau: bọt xà phòng, sóng, bụi, sao, khói, sao hồng. */
const TRAIL = [['#ffffff', '#dff4ff', '#8fd6f7'], ['#ffffff', '#6cc6f5', '#37a6ee'], ['#ffe9a8', '#ffffff'], ['#ffd93b', '#fff3b0'], ['#eef1fa', '#d5dbea'], ['#ff8db4', '#d9c2ff']]
const TRICK = 1.25
type Limb = { n: THREE.Object3D; y: number } | null

/** Sáu tay đua: mỗi con một cách chạy và một trò biểu diễn riêng; thân, tai, đuôi trễ theo đà chạy. */
export function createRacers(d: Diorama, board: THREE.Object3D) {
  const { calm, node, set, scene, drops, stars } = d, tmp = new V3()
  /** Lông nhung: sáng dịu ở viền, không bóng như nhựa. */
  const velvet = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.82, metalness: 0, sheen: 1, sheenRoughness: 0.42, sheenColor: new THREE.Color(0xffe9d2).multiplyScalar(0.55) })
  const number = (i: number, round: boolean) => plate(128, 128, x => {
    if (round) for (const [r, c] of [[62, '#fff'], [52, HUES[i][0]]] as const) {
      x.fillStyle = c
      x.beginPath()
      x.arc(64, 64, r, 0, 7)
      x.fill()
    }
    centered(x, String(i + 1), round ? 84 : 118, round && i === 2 ? '#4a2f00' : '#fff', [64, 70])
  })
  const list = HUES.map(([hue], i) => {
    const part = (name: string) => node(`v${i + 1}_${name}`), limb = (name: string): Limb => { const n = set.getObjectByName(`v${i + 1}_${name}`); return n ? { n, y: n.position.y } : null }
    const o = node(`v${i + 1}`), ride = part('xe'), body = part('than'), head = part('dau'), eyes = part('mat')
    const extra = { arms: [limb('tay_l'), limb('tay_r')], ears: [limb('tai_l'), limb('tai_r')], tail: limb('duoi'), top: TOPS[i] ? limb(TOPS[i]) : null }
    scene.add(o)
    o.position.set(0, 0, 0)
    o.updateMatrixWorld(true)
    const wheels = WHEELS[i].map((r, j) => {
      const b = part(`b${j + 1}`)
      ride.attach(b)
      return { b, r }
    })
    eachMesh(o, m => { if (m.material.name === 'Nhung') m.material = velvet })
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshStandardMaterial({ map: number(i, false), transparent: true, roughness: 0.6 })) // mặt nghiêng của bảng số đầu làn
    plaque.rotation.x = -32 * DEG
    plaque.position.set((i - 2.5) * LANE, 0.16 + Math.sin(32 * DEG) * 0.078, 4.93 + Math.cos(32 * DEG) * 0.078)
    board.add(plaque)
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: number(i, true), depthTest: false, toneMapped: false }))
    tag.renderOrder = 5
    tag.scale.setScalar(0.34)
    scene.add(tag)
    return {
      i, o, ride: { n: ride, y: ride.position.y }, body: { n: body, y: body.position.y }, head: { n: head, y: head.position.y }, eyes, wheels, hue, tag, ...extra,
      lag: 0, lagV: 0, z: 0, step: 0, t: 9, from: 0, to: 0, landed: true, landAt: -9, then: null as (() => void) | null, trickAt: -9, blink: 1 + Math.random() * 3, phase: i * 1.7, face: 0, size: 1, crown: new V3(...CROWN[i]),
    }
  })
  type Racer = typeof list[number]
  const roll = (r: Racer, far: number) => { for (const w of r.wheels) w.b.rotation.x += far / w.r }
  function puff(r: Racer, hard = false) {
    const back = new V3(0, 0, -1).applyQuaternion(r.o.quaternion), starry = r.i === 3 || r.i === 5
    for (let k = calm ? 0 : hard ? 3 : 1; k > 0; k--) {
      const p = r.o.localToWorld(new V3(wild(0.3), r.i === 0 ? 0.5 : 0.1, -0.45)), v = back.clone().multiplyScalar(0.5 + Math.random() * 0.8).add(tmp.set(wild(0.9), 0.5 + Math.random() * (r.i < 2 ? 1.3 : 0.6), 0))
      ;(starry ? stars : drops).add({ p, v, g: r.i === 1 ? 4 : r.i === 0 ? -0.3 : 0.2, drag: 1.4, life: 0.5 + Math.random() * 0.5, s: (starry ? 0.05 : 0.045 + Math.random() * 0.05) * r.o.scale.x, c: any(TRAIL[r.i]) })
    }
  }
  /** `r.o.position` đã đặt sẵn mặt đất; `glad` là con đang đội vương miện, `lively` là con đang vẫy tay. */
  function pose(r: Racer, dt: number, now: number, glad: boolean, lively: boolean) {
    const { i } = r, go = clamp(r.t / SECS[i]), moving = r.t < SECS[i] + 0.001, since = now - r.trickAt, on = since < TRICK
    let y = 0, rx = 0, rz = 0, body = 0, flip = 0, tall = 1
    if (r.t < 9) {
      r.t += dt
      const z = r.from + (r.to - r.from) * ease(go)
      if (moving) {
        roll(r, (z - r.z) * 1.6)
        puff(r, true)
      }
      r.z = z
      if (go >= 1 && !r.landed) {
        r.landed = true
        r.landAt = now
        if (!calm) d.ring(r.o.position, 0.75, r.hue)
        const { then } = r
        r.then = null
        then?.()
      }
    }
    const k = moving && r.t < 9 ? go : on ? clamp(since / TRICK) : 0, a = Math.sin(Math.PI * k)
    if (!calm && k > 0 && k < 1) {
      if (i === 0) { rz = Math.sin(k * 19) * 0.07; body = Math.abs(Math.sin(k * 12)) * 0.05; if (on) puff(r, true) }
      if (i === 1) { rx = -0.2 * a; rz = Math.sin(k * 6.28) * 0.14; y = a * (on ? 0.1 : 0.08); if (on) puff(r, true) }
      if (i === 2) { rz = Math.sin(k * 12.6) * 0.15; body = Math.abs(Math.sin(k * 15)) * 0.04; if (on) roll(r, Math.sin(k * 6.28) * dt * 3) }
      if (i === 3) { y = Math.abs(Math.sin(k * Math.PI * (on ? 3 : 1))) * 0.26; rx = Math.sin(k * 6.28) * -0.14; if (on) { roll(r, dt * 2); if (Math.random() < 0.5) puff(r) } }
      if (i === 4) { rx = -0.55 * Math.max(0, Math.sin(Math.PI * Math.min(1, k * 1.15))) ** 0.7; if (on) { roll(r, dt * 4); puff(r) } }
      if (i === 5) { y = a * 0.46; flip = Math.PI * 2 * ease(clamp((k - 0.12) / 0.72)); body = a * 0.2 }
    }
    const q = now - r.landAt, w = calm ? 0 : 1
    if (w && q < 0.5) tall = 1 - 0.1 * Math.exp(-q * 8) * Math.cos(q * 26)
    const idle = Math.sin(now * 2.6 + r.phase) * w, rev = i === 4 || i === 3 ? Math.sin(now * 34) * 0.0035 * w : 0
    if (i === 4 && rx) y += 0.2 * Math.sin(-rx) // bánh sau vẫn chạm đất khi bốc đầu
    r.o.rotation.set(rx, r.face, rz + (i === 2 ? idle * 0.035 : 0), 'YXZ')
    r.o.scale.set(r.size / Math.sqrt(tall), r.size * tall, r.size / Math.sqrt(tall))
    r.o.position.y += (y + rev) * r.size
    r.ride.n.rotation.z = flip
    r.ride.n.position.y = r.ride.y + (flip ? body * 0.1 : 0) + (i === 1 ? idle * 0.01 : 0)
    r.body.n.position.y = r.body.y + body + (idle + 1) * 0.006 + (i === 1 ? idle * 0.012 : 0)
    r.body.n.rotation.z = i === 1 ? idle * 0.05 : i === 5 ? Math.sin(now * 1.9) * 0.03 * w : 0
    r.head.n.rotation.z = Math.sin(now * 1.5 + r.phase) * 0.06 * w + (glad ? Math.sin(now * 7) * 0.08 * w : 0)
    r.head.n.rotation.x = (moving && r.t < 9 ? -0.08 : 0) + idle * 0.02
    if (now > r.blink) r.blink = now + 1.6 + Math.random() * 2.8
    r.eyes.scale.y = r.blink - now < 0.13 && w ? 0.12 : 1
    if (calm) { r.lag = 0; return }

    // thân thở phập phồng; đầu, tai, đuôi, tay trễ theo đà chạy như lò xo
    const want = moving && r.t < 9 ? -0.3 * Math.cos(go * Math.PI) : 0, h = Math.min(dt, 0.05) / 3
    for (let n = 0; n < 3; n++) {
      r.lagV += ((want - r.lag) * 170 - r.lagV * 9) * h
      r.lag += r.lagV * h
    }
    const beat = now * 5.2 + r.phase, breath = Math.sin(beat) * 0.022 + (on ? Math.sin(since * 15) * 0.05 * (1 - since / TRICK) : 0), L = r.lag, joy = on || glad ? 1 : 0, wave = lively || !!joy
    r.body.n.scale.set(1 - breath * 0.55, 1 + breath, 1 - breath * 0.55)
    r.head.n.rotation.x += L * 0.55
    r.head.n.rotation.z += Math.sin(beat * 0.5) * 0.035
    r.head.n.position.y = r.head.y + Math.sin(beat - 0.7) * 0.01
    r.ears.forEach((e, n) => {
      if (!e) return
      e.n.rotation.z = (n ? -1 : 1) * (Math.max(0, Math.sin(now * 1.9 + r.phase + n * 0.35) - 0.82) * 2.4 + L * 0.5 + joy * Math.sin(now * 13) * 0.16)
      e.n.rotation.x = L * 0.9
    })
    if (r.tail) r.tail.n.rotation.set(L * 0.6, Math.sin(now * (joy ? 11 : 3.4) + r.phase) * (joy ? 0.45 : 0.26), r.tail.n.rotation.z)
    r.arms.forEach((e, n) => {
      if (!e) return
      if (i === 1 || i === 2) e.n.rotation.z = (n ? 1 : -1) * (Math.sin(now * (wave ? 9 : 3) + n * 1.4) * (wave ? 0.34 : 0.1) + (wave ? 0.3 : 0) + L * 0.5)
      else e.n.rotation.x = Math.sin(beat * (i === 3 ? 1.6 : 0.8) + n * Math.PI) * (i === 3 ? 0.09 : 0.04) - (joy && n ? Math.max(0, Math.sin(Math.min(1, since / 1.2) * Math.PI)) * (i === 0 ? 1.5 : i === 4 ? 0.9 : 0.5) : 0)
    })
    const t = r.top
    if (!t) return
    if (i === 0) { t.n.position.y = t.y + Math.abs(Math.sin(beat * 0.5)) * 0.012 + Math.max(0, L) * 0.3 + joy * Math.abs(Math.sin(since * 9)) * 0.13 * (1 - Math.min(1, since / TRICK)); t.n.rotation.z = Math.sin(beat * 0.5) * 0.1 }
    if (i === 2) t.n.rotation.x = -0.1 - Math.abs(L) * 1.6 + Math.sin(beat) * 0.08
    if (i === 3) { t.n.rotation.z = Math.sin(beat) * 0.14; t.n.rotation.x = L * 1.4 }
    if (i === 4) { t.n.rotation.z = Math.sin(now * 1.7) * 0.05; const g = 1 + breath * 1.6 + joy * 0.05; t.n.scale.set(g, g, 1) }
    if (i === 5) { const g = Math.sin(now * 2.2 + 1) > 0.55 || joy ? 1 : 0.35; t.n.scale.z += (g - t.n.scale.z) * Math.min(1, dt * 16); t.n.rotation.y = joy * Math.sin(now * 26) * 0.18 }
  }
  return {
    list, pose,
    trick(i: number) { list[i].trickAt = d.now },
    /** Chạy thêm một bước. */
    run(i: number, then: () => void) {
      const r = list[i]
      Object.assign(r, { from: r.step * STEP, to: (r.step + 1) * STEP, step: r.step + 1, t: 0, landed: false, then })
    },
    put(steps: readonly number[]) { for (const r of list) Object.assign(r, { step: steps[r.i], z: steps[r.i] * STEP, t: 9, landed: true, then: null, trickAt: -9, landAt: -9 }) },
  }
}
