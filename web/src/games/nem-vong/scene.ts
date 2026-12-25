import * as THREE from 'three'
import { play } from '@/sound/sound'
import type { AnyMesh } from '@/stall/classroom'
import { clamp, createDiorama, DEG, out3, V3 } from '@/stall/diorama'
import type { Live } from '@/stall/SceneSlot'
import { createCrowd, seatsBehind } from '@/stall/stadium'
import { STRIPES, type TossView } from './look'
import { cupX, fly, GRAVITY, HAND, ITEMS, keepInside, landing, launch, needed, pilesOf, STACK, STEP, tierAt, TUBE, type Aim, type Ring, type Toss } from './rules'

const HOLD = new V3(HAND.x, HAND.y, HAND.z), WIDE = 0.445, DOTS = 16, COUNT = 10
const P = (x: number, y: number, z: number) => new V3(x, y, z)
/** peg: trên cọc. hand: trong tay. fly: đang bay. drop: lọt vào món. bounce: nảy ra. still: nằm yên. */
type Loop = { o: THREE.Mesh; mode: 'peg' | 'hand' | 'fly' | 'drop' | 'bounce' | 'still'; r: Ring; item: number; seat: number; from: THREE.Vector3; t: number; hops: number }

function stripes(color: string) {
  const g = new THREE.TorusGeometry(WIDE, TUBE, 14, 56).rotateX(Math.PI / 2), p = g.attributes.position, tint = new Float32Array(p.count * 3), a = new THREE.Color(color), b = new THREE.Color(0xffffff)
  for (let k = 0; k < p.count; k++) (Math.floor((Math.atan2(p.getZ(k), p.getX(k)) / (2 * Math.PI) + 1) * 8 + 0.001) % 2 ? b : a).toArray(tint, k * 3)
  return g.setAttribute('color', new THREE.BufferAttribute(tint, 3))
}

/** Quầy ném vòng: ba bậc vịt, chai, cúp; kéo ngược để ném. Cảnh chạy đúng các nhịp bay của luật nên luôn khớp kết quả. */
export async function createTossScene(host: HTMLElement, onLost: () => void): Promise<TossView & Live> {
  const peg = new V3(-1.95, 0, 2.05), home = { p: new V3(), into: new V3(), now: new V3() }
  const d = await createDiorama(host, {
    model: 'toss', onLost, paper: 2.6,
    shot(look, w, h) {
      const play = look === 'play', wide = w >= h, right = !play && wide
      for (const c of d.cannons) c.visible = false
      d.hero.scale.setScalar(play ? 0.54 : 0.62)
      d.hero.position.set(right ? 1.72 : -1.86, 0, play ? 2.05 : 1.75)
      d.hero.rotation.set(0, right ? -0.35 : 0.4, 0)
      peg.x = right ? -1.72 : 1.72
      node('coc_vong').position.copy(peg)
      for (const l of loops) if (l.mode === 'peg') l.o.position.x = peg.x
      if (play) return { see: [P(-2.3, 0.3, 0.85), P(2.3, 0.3, 0.85), P(1.6, 2.85, -0.95), P(-1.6, 2.85, 0.25), P(-1.2, 0.22, 3.1), P(1.2, 0.22, 3.1)], up: 13 * DEG, inset: { top: 4, b: 4, r: Math.min(62, w * 0.13) } }
      return wide
        ? { see: [P(-2.7, 0, 0.9), P(2.6, 0, 0.9), P(0, 3.95, 0.5), P(2.5, 0, 2.7), P(0, 0, 2.7)], up: 8 * DEG, side: -0.16 }
        : { see: [P(-2.4, 0.2, 0.25), P(2.4, 0.2, 0.25), P(0, 3.5, 0.9), P(2.3, 0, 2.3), P(-1.8, 0, 2.6)], up: 8 * DEG }
    },
  })
  const { node, scene, calm } = d, still = calm ? 0 : 1, soft = calm ? 0.35 : 1, crowd = createCrowd(d, seatsBehind(4, 5.6)), o3 = new THREE.Object3D(), tmp = new V3()

  // ---------- ba vịt, hai chai, một cúp ----------
  const seen = new Set<string>(), things = ITEMS.map((item, i) => {
    const name = ['vit', 'chai', 'cup'][item.kind], first = node(name), o = seen.has(name) ? first.clone() : first
    if (o !== first) first.parent!.add(o)
    seen.add(name)
    o.position.x = item.x
    return { item, o, hit: -9, lean: 0, phase: i * 1.7 }
  })
  node('cup').traverse(o => {
    const m = o as AnyMesh
    if (m.isMesh) m.material = Object.assign(m.material.clone(), { emissive: new THREE.Color(0x5c3c06), metalness: 0, roughness: 0.22 })
  })

  // ---------- mười chiếc vòng sọc ----------
  const coat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38 }), shapes = STRIPES.map(stripes)
  const loops = Array.from({ length: COUNT }, (_, i): Loop => {
    const o = new THREE.Mesh(shapes[i % shapes.length], coat)
    o.castShadow = o.receiveShadow = true
    scene.add(o)
    return { o, mode: 'peg', r: launch({ p: 0, yaw: 0 }), item: -1, seat: 0, from: new V3(), t: 0, hops: 0 }
  })
  function toPeg(i: number) {
    const l = loops[i]
    l.mode = 'peg'
    l.o.position.set(peg.x, 0.15 + (COUNT - 1 - i) * 0.088, peg.z)
    l.o.rotation.set(0, i * 0.7, 0)
  }
  function toHand(i: number) {
    const l = loops[i]
    l.mode = 'hand'
    l.from.copy(l.o.position)
    l.t = d.now
  }

  // ---------- đường bay báo trước: chấm sáng và vòng đỏ dưới món đồ ----------
  const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.052, 12, 9), new THREE.MeshBasicMaterial({ toneMapped: false }), DOTS)
  dots.frustumCulled = false
  for (let i = 0; i < DOTS; i++) dots.setColorAt(i, new THREE.Color(i % 2 ? 0xffffff : 0xffd21f))
  const spot = new THREE.Group()
  ;([[0.075, 0xffffff, 0.95], [0.04, 0xff4f5e, 1]] as const).forEach(([w, color, opacity], i) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(WIDE - w, WIDE + w, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false }))
    m.position.y = i * 0.004
    m.renderOrder = 2 + i
    spot.add(m)
  })
  scene.add(dots, spot)

  const want: Aim = { p: 0, yaw: 0 }
  let pulling = 0, drawn = 0, clock = 0, carry = 0, near = 0, closer = false, turn = -1, piles = pilesOf([])
  let flight: { i: number; from: number; steps: number; done(item: number | null): void } | null = null

  function preview(now: number) {
    const at = pulling > 0 && d.look === 'play' ? landing(want) : null
    dots.visible = spot.visible = !!at
    if (!at) return
    const v = launch(want)
    spot.position.set(at.x, at.y + 0.05, Math.max(-1.62, at.z))
    spot.scale.setScalar(1 + Math.sin(now * 6) * 0.04 * still)
    for (let i = 0; i < DOTS; i++) {
      const t = at.t * ((i + (calm ? 0.5 : now * 1.4 % 1)) / DOTS) + 0.06
      o3.position.set(v.x + v.vx * t, v.y + v.vy * t - GRAVITY * t * t / 2, v.z + v.vz * t)
      o3.scale.setScalar(1.3 - i / DOTS * 0.6)
      o3.updateMatrix()
      dots.setMatrixAt(i, o3.matrix)
    }
    dots.instanceMatrix.needsUpdate = true
  }
  /** Một nhịp bay, đúng nhịp của luật. */
  function flyOn() {
    const f = flight!, l = loops[f.i]
    clock = f.from + ++f.steps * STEP
    const met = fly(l.r, clock, piles)
    if (!met) return
    flight = null
    l.t = d.now
    if (met.type === 'in') {
      const thing = things[met.item]
      l.mode = 'drop'
      l.item = met.item
      l.seat = thing.item.seat + piles[met.item]++ * STACK
      l.from.set(l.r.x, l.r.y, l.r.z).sub(thing.o.position.setX(xOf(met.item)))
      thing.hit = d.now + 0.22
      play('keng')
      return f.done(met.item)
    }
    l.mode = 'bounce'
    l.hops = 0
    if (met.type === 'touch') {
      const thing = things[met.item], dx = l.r.x - xOf(met.item)
      thing.hit = d.now
      play('phap')
      thing.lean = Math.sign(dx) || 1
      Object.assign(l.r, { vx: dx * 2.2, vy: 1.9, vz: 1.9 + Math.random() * 0.8 })
    }
    d.at(0.38, () => f.done(null))
  }
  /** Vòng nảy lung tung rồi nằm yên. */
  function tumble(l: Loop) {
    const { r } = l
    r.vy -= GRAVITY * STEP
    r.x += r.vx * STEP
    r.y += r.vy * STEP
    r.z += r.vz * STEP
    keepInside(r)
    const floor = tierAt(r.z) + TUBE
    if (r.y >= floor) return
    if (floor - r.y > 0.16 && r.vz < 0) { // đập vào mặt trước của bậc
      r.vz = 1.1
      r.z += 0.06
      return
    }
    r.y = floor
    l.hops++
    r.vy = Math.abs(r.vy) * 0.34
    r.vx *= 0.5
    r.vz *= 0.45
    if (r.vy >= 0.5 && l.hops <= 5) return
    const on = things.find(t => Math.abs(t.item.y - (r.y - TUBE)) < 0.3 && Math.hypot(r.x - t.o.position.x, r.z - t.item.z) < 0.8)
    if (on && l.hops < 9) return void Object.assign(r, { vx: (r.x > on.o.position.x ? 1 : -1) * 0.5, vy: 1.6, vz: 1.7 })
    l.mode = 'still'
    r.y += loops.filter(q => q !== l && q.mode === 'still' && Math.hypot(q.r.x - r.x, q.r.z - r.z) < 0.9 && Math.abs(q.r.y - r.y) < 0.3).length * 0.092
  }
  const xOf = (i: number) => (ITEMS[i].kind === 2 ? cupX(clock) : ITEMS[i].x)

  function moveLoops(dt: number, now: number) {
    carry += dt
    let steps = Math.floor(carry / STEP)
    carry -= steps * STEP
    if (!flight) clock += dt
    while (steps--) {
      if (flight) flyOn()
      for (const l of loops) if (l.mode === 'bounce') tumble(l)
    }
    for (const l of loops) {
      const { o, r } = l, t = now - l.t
      if (l.mode === 'hand') {
        const k = out3(clamp(t / 0.35))
        tmp.set(HOLD.x - want.yaw * drawn, HOLD.y - 0.3 * drawn + Math.sin(now * 2.2) * 0.02 * soft, HOLD.z + 0.62 * drawn)
        if (k < 1) {
          o.position.lerpVectors(l.from, tmp, k)
          o.position.y += Math.sin(k * Math.PI) * 0.4
        } else o.position.lerp(tmp, 1 - Math.exp(-dt * 24))
        o.rotation.set(0.42 + drawn * 0.35, now * 0.8 * soft, 0)
      } else if (l.mode === 'fly' || l.mode === 'bounce') {
        o.position.set(r.x, r.y, r.z)
        if (l.mode === 'fly') o.rotation.set(-0.3 * soft + Math.sin(now * 14) * 0.06 * soft, o.rotation.y + dt * 11 * soft, 0)
        else o.rotation.set(o.rotation.x + dt * 5 * soft, o.rotation.y + dt * 3, o.rotation.z + dt * 2 * soft)
      } else if (l.mode === 'still') {
        const k = 1 - Math.exp(-dt * 14), flat = (a: number) => a - (a - Math.round(a / Math.PI) * Math.PI) * k
        o.position.set(r.x, r.y, r.z)
        o.rotation.set(flat(o.rotation.x), o.rotation.y, flat(o.rotation.z))
      } else if (l.mode === 'drop') {
        const k = clamp(t / 0.3), e = Math.exp(-Math.max(0, t - 0.3) * 7) * soft * k, at = things[l.item].o.position
        o.position.set(at.x + l.from.x * (1 - k), at.y + l.from.y + (l.seat - l.from.y) * k * k, at.z + l.from.z * (1 - k))
        o.rotation.set(Math.sin(t * 34) * 0.16 * e, o.rotation.y, Math.cos(t * 30) * 0.14 * e)
      }
    }
  }
  function moveThings(now: number) {
    things.forEach((t, i) => {
      const s = now - t.hit, e = s >= 0 && s < 1 ? Math.exp(-s * 5) * soft : 0, duck = t.item.kind === 0
      t.o.position.x = xOf(i)
      t.o.scale.set(1 + Math.sin(s * 24) * 0.07 * e, 1 - Math.sin(s * 24) * 0.09 * e, 1 + Math.sin(s * 24) * 0.07 * e)
      t.o.rotation.z = t.lean * Math.sin(s * 20) * 0.12 * e + (duck ? Math.sin(now * 1.7 + t.phase) * 0.03 * soft : 0)
      t.o.rotation.y = duck ? Math.sin(now * 0.9 + t.phase) * 0.16 * soft : 0
    })
  }
  d.run((dt, now) => {
    if (d.look === 'play') { // vòng bay thì máy quay nhích lại gần
      if (!d.aim.p.equals(home.now)) { // khung vừa canh lại góc máy
        home.p.copy(d.aim.p)
        home.into.set(0, 0, -1).applyQuaternion(d.aim.q)
      }
      near += ((closer ? 1 : 0) - near) * (1 - Math.exp(-dt * 3.5))
      home.now.copy(d.aim.p.copy(home.p).addScaledVector(home.into, near * 2.6 * still))
    }
    drawn += (pulling - drawn) * (1 - Math.exp(-dt * 20))
    crowd.tick()
    moveThings(now)
    moveLoops(dt, now)
    preview(now)
    for (const i of [1, 2]) {
      node(`co${i}`).scale.x = i === 1 ? -1 : 1
      node(`co${i}`).rotation.y = Math.sin(now * 1.9 + i) * 0.3 * still
    }
  })

  function throwIt(i: number, aim: Aim, from: number, done: (item: number | null) => void) {
    const l = loops[i]
    play('vut')
    l.mode = 'fly'
    l.r = launch(aim)
    clock = from
    carry = 0
    flight = { i, from, steps: 0, done }
    closer = true
    relax()
  }
  function relax() {
    pulling = 0
    want.p = want.yaw = 0
  }
  function reset() {
    flight = null
    closer = false
    near = 0
    piles = pilesOf([])
    relax()
    loops.forEach((_, i) => toPeg(i))
  }
  /** Trúng món số mấy: vòng sáng, sao bay. */
  function shine(item: number) {
    d.at(0.26, () => {
      const at = things[item].o.position
      d.ring(tmp.copy(at).setY(at.y + 0.06), 0.95, 0xffe14a)
      d.sparkle(at.clone().setY(at.y + 0.7), 18, '#ffc62e', 2.2)
    })
  }
  return {
    set(hist) {
      if (hist.length === turn) return
      if (turn < 0) { // cảnh mới dựng lại: đặt sẵn các vòng đã ném
        const count = pilesOf([])
        hist.forEach(({ item }, i) => {
          const l = loops[i]
          if (item !== null) return void Object.assign(l, { mode: 'drop', item, seat: ITEMS[item].seat + count[item]++ * STACK, t: -9 })
          Object.assign(l.r, { x: (i % 2 ? 1 : -1) * (0.6 + i * 0.05), y: TUBE + 0.01, z: 1.35 })
          l.o.rotation.set(0, i, 0)
          l.mode = 'still'
        })
      }
      turn = hist.length
      piles = pilesOf(hist)
      closer = false
      relax()
      if (turn < COUNT) toHand(turn)
    },
    aim(a) {
      if (!a) return relax()
      Object.assign(want, a)
      pulling = Math.max(0.05, a.p)
    },
    clock: () => clock,
    play: (toss: Toss, done) => throwIt(turn, toss, toss.clock, item => {
      if (item !== null) shine(item)
      done()
    }),
    react({ item }, medal) {
      if (item === null) return
      crowd.cheer(medal ? 2.2 : 1.2)
      if (!medal) return d.act('Cheer', 1.8)
      const at = things[item].o.position
      d.boom(1.8)
      d.prize(at.clone().setY(at.y + 0.8), new V3(0, 2, 1.3))
    },
    cheer() {
      crowd.cheer(2.6)
      d.boom(3)
    },
    wave: s => d.act('Wave', s),
    demo() { // lần lượt lọt vào vịt, chai, cúp
      const list = [1, 3, 5]
      let i = 0
      const go = () => {
        if (i >= list.length) {
          reset()
          i = 0
          return d.at(1.2, go)
        }
        const n = i++, item = list[n]
        toHand(n)
        d.at(0.6, () => { pulling = 0.6 })
        d.at(1.2, () => throwIt(n, needed(ITEMS[item], clock), clock, hit => {
          if (hit !== null) shine(hit)
          crowd.cheer(n === 2 ? 2.6 : 0.9)
          if (n === 2) d.boom(2.6)
          if (!calm || n < 2) d.at(n === 2 ? 3.4 : 1, go)
        }))
      }
      d.act('Wave', 2)
      d.at(1.2, go)
    },
    show(look) {
      turn = -1
      reset()
      d.show(look)
    },
    dispose: d.dispose,
  }
}
