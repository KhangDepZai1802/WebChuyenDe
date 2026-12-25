import * as THREE from 'three'
import { play } from '@/sound/sound'
import { eachMesh } from '@/stall/classroom'
import { centered, clamp, createDiorama, DEG, plate, UP, V3 } from '@/stall/diorama'
import type { Live } from '@/stall/SceneSlot'
import type { GuessView } from '@/stall/view'
import { createWater } from '@/stall/water'
import { SIDES } from './look'
import { PETALS, sideOf, type Faces } from './rules'

// Khớp với model (design/tro-08-dia-sen/build.py): đĩa ở DISH, mặt đĩa cao RIM; ếch ngồi ở HOME.
const DISH = new V3(0, 0, 1), RIM = 0.53, HOME = new V3(-0.92, 0.03, -0.42), PAD = new V3(DISH.x, RIM + 0.58, DISH.z), HIGH = 3.6
const TURN = Math.PI * 2 / PETALS
/** Hai lớp cánh của bông sen để chọn: số cánh, độ mở, cỡ. */
const LAYERS = [[8, 66, 1], [7, 40, 0.92]] as const
const BLINK = ['#ff8db5', '#ffd84a']

/** Đầm sen: chọn một bông, ếch nhún trên lá, năm cánh bay lên xếp hàng cho em đếm. */
export async function createLotusScene(host: HTMLElement, onLost: () => void): Promise<GuessView<Faces> & Live> {
  const d = await createDiorama(host, {
    model: 'lotus', onLost, paper: 2.6,
    shot(look, w, h) {
      const play = look === 'play', wide = w >= h, aside = !play && wide
      for (const c of d.cannons) c.visible = false
      d.hero.position.set(aside ? -2.95 : 0.72, 0, aside ? 1.75 : -0.62)
      d.hero.rotation.y = aside ? 0.32 : -0.1
      d.hero.scale.setScalar(aside ? 0.84 : 0.92)
      narrow = w / h < 0.8
      if (play) return { see: [new V3(-2.36, 0.1, 1.3), new V3(2.36, 0.1, 1.3), new V3(0, 0, 2.75), new V3(-2.3, 1.6, 0.7), new V3(2.3, 1.6, 0.7), new V3(0, 2.35, -0.5)], up: 17 * DEG, inset: { top: 4, b: 4 } }
      return wide
        ? { see: [new V3(-3.5, 0, 2.2), new V3(2.5, 0, 1.6), new V3(0, 0, 2.9), new V3(0, 2.6, 0)], up: 14 * DEG, side: -0.08 }
        : { see: [new V3(-2.3, 0.1, 1.3), new V3(2.3, 0.1, 1.3), new V3(0, 0, 2.9), new V3(0, 2.6, 0)], up: 14 * DEG }
    },
  })
  const { node, calm, canvas, scene } = d, w = calm ? 0 : 1, low = new V3()
  let narrow = false, open = false, wait: ((side: number) => void) | null = null
  const water = createWater(50, 22)
  water.mesh.position.set(0, -0.3, -0.6)
  scene.add(water.mesh)
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.425), new THREE.MeshStandardMaterial({ map: plate(760, 190, x => centered(x, 'Làng Sen', 150, '#ffd35c', [380, 108])), transparent: true, roughness: 0.5 }))
  sign.position.set(0, 2.35, -9.08)
  scene.add(sign)

  // ---------- hai bông sen để chọn: khép là nụ, chọn thì nở bung ----------
  const core = node('nhuy')
  const flowers = SIDES.map((s, i) => {
    const g = new THREE.Group(), src = node(`canh_${'hv'[i]}`), petals: { o: THREE.Object3D; wide: number }[] = [], heart = core.clone()
    g.position.set(i ? 1.86 : -1.86, 1, 0.72)
    src.position.set(0, 0, 0)
    eachMesh(src, m => {
      m.material = m.material.clone()
      m.material.vertexColors = false
      m.material.map = null
      m.material.color.set(i ? 0xfff6ea : 0xe5382f)
    })
    heart.position.set(0, -0.04, 0)
    g.add(heart)
    LAYERS.forEach(([n, wide, size], layer) => {
      for (let j = 0; j < n; j++) {
        const q = new THREE.Group(), o = src.clone()
        q.rotation.y = (j + layer * 0.5) / n * Math.PI * 2
        o.scale.setScalar(size)
        q.add(o)
        g.add(q)
        petals.push({ o, wide: wide * DEG })
      }
    })
    src.removeFromParent()
    const label = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.4), new THREE.MeshStandardMaterial({
      transparent: true, roughness: 0.6, map: plate(512, 256, x => {
        x.fillStyle = '#fffdf4'
        x.beginPath()
        x.roundRect(14, 24, 484, 208, 96)
        x.fill()
        x.lineWidth = 14
        x.strokeStyle = s.deep
        x.stroke()
        centered(x, s.name, 168, s.ink ?? s.deep, [256, 142])
      }),
    }))
    label.position.set(g.position.x, 0.35, g.position.z + 0.6)
    label.rotation.x = -0.08
    scene.add(g, label)
    return { g, petals, i, k: 0.3, to: 0.3, over: 0, pop: -9 }
  })
  core.visible = false

  // ---------- năm cánh để đếm ----------
  const sample = node('canhsen'), petals = Array.from({ length: PETALS }, (_, i) => {
    const o = sample.clone()
    scene.add(o)
    return { o, i, red: i % 2 === 0, up: false, since: -9, pop: -9, home: new V3(DISH.x + Math.sin(i * TURN + 0.5) * 0.44, RIM + 0.05, DISH.z + Math.cos(i * TURN + 0.5) * 0.44) }
  })
  sample.visible = false
  const lying = new THREE.Quaternion(), standing = new THREE.Quaternion(), spin = new THREE.Quaternion(), euler = new THREE.Euler()
  function petalTick(now: number) {
    for (const p of petals) {
      const t = now - p.since, gap = narrow ? 0.43 : 0.5
      let k = p.up ? clamp((t - p.i * 0.07) / 0.62) : 1 - clamp((t - p.i * 0.03) / 0.35)
      k = k * k * (3 - 2 * k)
      low.set((p.i - (PETALS - 1) / 2) * gap, 1.2 + Math.sin(now * 2 + p.i) * 0.02 * w, 1.75)
      p.o.position.lerpVectors(p.home, low, k)
      p.o.position.y += Math.sin(Math.PI * k) * 0.75 * (calm ? 0.2 : 1)
      lying.setFromEuler(euler.set(p.red ? -Math.PI / 2 : Math.PI / 2, 0, 0)).premultiply(spin.setFromAxisAngle(UP, p.i * TURN + 0.5))
      standing.setFromEuler(euler.set(-0.1, p.red ? 0 : Math.PI, 0))
      p.o.quaternion.slerpQuaternions(lying, standing, k)
      if (!calm && p.up && k > 0 && k < 1) p.o.quaternion.multiply(spin.setFromAxisAngle(UP, (1 - k) * Math.PI * 6))
      const pop = 1 + Math.sin(Math.PI * clamp((now - p.pop) / 0.36)) * 0.3
      p.o.scale.setScalar((0.94 + k * (narrow ? 0.06 : 0.16)) * (1 - k * 0.2) * pop)
      p.o.visible = leaf.y > 0.75 || p.up
    }
  }
  const lay = (f: Faces) => petals.forEach((p, i) => Object.assign(p, { red: f[i], up: false, since: -9 }))

  // ---------- lá sen úp và chú ếch ----------
  const leafModel = node('sen'), frogModel = node('ech'), eyes = node('ech_mat'), seat = node('la_ech'), leaf = { y: HIGH, to: HIGH }
  const frog = { from: HOME.clone(), to: HOME.clone(), t0: -9, secs: 0.5, high: 1, blink: 1, turn: 0.22, glad: -9 }
  let shake = -9
  scene.add(leafModel, frogModel, seat)
  seat.position.set(HOME.x, 0.02, HOME.z)
  seat.scale.setScalar(1.15)
  const jump = (to: THREE.Vector3, secs: number, high: number) => {
    frog.from.copy(frogModel.position)
    frog.to.copy(to)
    Object.assign(frog, { t0: d.now, secs, high })
  }
  function sit() {
    for (const v of [frogModel.position, frog.from, frog.to]) v.copy(HOME)
    frog.t0 = -9
  }
  function frogTick(dt: number, now: number) {
    const since = now - frog.t0, t = clamp(since / frog.secs), air = Math.sin(Math.PI * t), land = since >= frog.secs ? Math.max(0, 1 - (since - frog.secs) / 0.22) : 0, up = frog.to.y > 0.6, o = frogModel
    o.position.lerpVectors(frog.from, frog.to, t)
    o.position.y += air * frog.high + (now - frog.glad < 1.6 ? Math.abs(Math.sin((now - frog.glad) * 9)) * 0.16 * w : 0) + (open ? Math.max(0, Math.sin(now * 1.6)) ** 12 * 0.14 * w : 0)
    if (up && t >= 1) o.position.y = leafModel.position.y + 0.02 - Math.max(0, 0.12 - (now - shake) * 0.5) * w
    const s = 1.32 * (1 + 0.03 * Math.sin(now * 3) * w), tall = 1 + (air * 0.16 - land * 0.28) * (calm ? 0.4 : 1)
    o.scale.set(s * (2 - tall), s * tall, s * (2 - tall))
    frog.turn += ((up ? 0 : 0.22) - frog.turn) * (1 - Math.exp(-dt * 8))
    o.rotation.y = frog.turn
    if (now > frog.blink) frog.blink = now + 2 + Math.random() * 3
    eyes.scale.y = frog.blink - now < 0.12 && w ? 0.12 : 1
  }

  const boat = node('thuyen'), flies = [1, 2].map(i => ({ i, o: node(`chuon${i}`), wings: [node(`canh${i}l`), node(`canh${i}r`)] }))
  d.run((dt, now) => {
    water.time.value += dt * (calm ? 0.15 : 0.8)
    for (const f of flowers) {
      f.k += (f.to + f.over * 0.22 - f.k) * (1 - Math.exp(-dt * 6))
      const beat = open ? Math.max(0, Math.sin(now * 2.2 - f.i * 1.4)) ** 4 * 0.08 * w : 0
      for (const p of f.petals) p.o.rotation.x = 0.1 + p.wide * Math.min(1.12, f.k + beat)
      f.g.scale.setScalar(1.16 * (1 + Math.sin(Math.PI * clamp((now - f.pop) / 0.4)) * 0.18 + f.over * 0.06))
      f.g.rotation.set(Math.sin(now * 1.1 + f.i) * 0.04 * w, Math.sin(now * 0.5 + f.i) * 0.15 * w, Math.sin(now * 1.4 + f.i * 2) * 0.05 * w)
    }
    leaf.y += (leaf.to - leaf.y) * (1 - Math.exp(-dt * (leaf.to < 1 ? 11 : 5)))
    const r = Math.max(0, 1 - (now - shake) / 0.5) * w
    leafModel.position.set(DISH.x + (leaf.to > 2 ? (leaf.y - 1) * -0.35 * clamp(leaf.y - 1) : 0), leaf.y - r * 0.07, DISH.z)
    leafModel.scale.set(1.07 + r * 0.06, 1.04 - r * 0.22, 1.07 + r * 0.06)
    leafModel.rotation.set(0, Math.PI, leaf.y > 1.2 ? 0.5 * clamp(leaf.y - 1.2) : Math.sin(now * 38) * 0.05 * r)
    leafModel.visible = leaf.y < 3.5
    boat.rotation.z = Math.sin(now * 0.9) * 0.03 * w
    boat.position.y = -0.28 + Math.sin(now * 1.2) * 0.03 * w
    for (const { i, o, wings } of flies) {
      const a = now * (0.35 + i * 0.07) * w + i * 2.4
      o.position.set(Math.sin(a) * (1.9 + i * 0.3) + (i - 1.5) * 1.2, 1.9 + Math.sin(now * 1.7 + i) * 0.16 * w + i * 0.14, -0.9 + Math.cos(a * 1.3) * 0.7)
      o.rotation.y = a + 1.6
      o.scale.setScalar(0.9)
      wings.forEach((x, k) => { x.rotation.z = Math.sin(now * 46 + k * Math.PI) * 0.5 * w })
    }
    petalTick(now)
    frogTick(dt, now)
  })

  /** Che lá, ếch nhún ba nhịp cho cánh lật, giở lá ra rồi năm cánh bay lên. */
  function shuffle(f: Faces, done: () => void) {
    leaf.y = Math.min(leaf.y, 3.2)
    leaf.to = RIM + 0.56
    d.at(0.3, () => jump(PAD, 0.42, 0.9))
    d.at(0.74, () => petals.forEach((p, i) => { p.red = f[i] }))
    for (const t of [1.14, 1.54]) d.at(t - 0.3, () => jump(PAD, 0.3, 0.42))
    for (const t of [0.74, 1.14, 1.54]) d.at(t, () => {
      shake = d.now
      play('sot')
      d.sparkle(new V3(DISH.x, RIM + 0.5, DISH.z), 7, '#a5de72', 2)
      d.ring(low.set(DISH.x, RIM + 0.16, DISH.z), 1.5, 0xe4ffc9)
    })
    d.at(1.86, () => jump(HOME, 0.46, 0.9))
    d.at(2.05, () => { leaf.to = HIGH })
    d.at(2.28, () => {
      for (const p of petals) Object.assign(p, { up: true, since: d.now })
      d.sparkle(new V3(DISH.x, RIM + 0.3, DISH.z), 14, '#ffd23a', 2.6)
    })
    d.at(3.2, done)
  }
  const bloom = (i: number) => {
    flowers[i].to = 1
    flowers[i].pop = d.now
  }
  function rest() {
    leaf.to = HIGH
    for (const f of flowers) Object.assign(f, { to: 0.3, over: 0 })
    for (const p of petals) if (p.up) Object.assign(p, { up: false, since: d.now })
  }
  const hint = (side: number | null) => flowers.forEach(f => { f.over = f.i === side ? 1 : 0 })
  const under = (e: MouseEvent) => flowers.findIndex(f => {
    const [x, y] = d.project(low.copy(f.g.position).setY(0.85)), [edge] = d.project(low.setX(low.x + 0.75))
    return Math.hypot(e.clientX - x, (e.clientY - y) * 0.75) < Math.max(36, edge - x)
  })
  canvas.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return
    const i = open ? under(e) : -1
    canvas.style.cursor = i >= 0 ? 'pointer' : ''
    if (open) hint(i)
  })
  canvas.addEventListener('click', e => {
    if (!open) return
    const i = under(e)
    if (i >= 0) return wait?.(i)
    const [x, y] = d.project(low.copy(HOME).setY(0.4)) // chạm vào ếch thì ếch nhảy
    if (Math.hypot(e.clientX - x, e.clientY - y) < canvas.clientHeight * 0.12) jump(HOME, 0.5, 0.8)
  })
  return {
    ask(pick) {
      wait = pick
      open = !!pick
      if (!pick) { hint(null); canvas.style.cursor = '' }
    },
    hint,
    play(faces, guess, on) {
      bloom(guess)
      flowers[1 - guess].to = 0.12
      d.sparkle(flowers[guess].g.position.clone(), 16, BLINK[guess], 2.4)
      shuffle(faces, () => { // đếm từng cánh đỏ
        const red = petals.filter(p => p.red)
        if (!red.length) on.tell('Không có cánh đỏ nào')
        red.forEach((p, i) => d.at(i * 0.3, () => {
          p.pop = d.now
          play('giot')
          on.tell(`Cánh đỏ: ${i + 1}`)
          d.sparkle(p.o.position.clone(), 5, '#ff8a6a', 1.6)
        }))
        d.at(Math.max(0.6, red.length * 0.3 + 0.25), on.done)
      })
    },
    react({ row, guess, ok, medal }) {
      bloom(row)
      if (!ok) { flowers[guess].to = 0.2; return }
      d.glow()
      frog.glad = d.now
      const at = flowers[row].g.position
      d.sparkle(at.clone(), 20, '#ffd23a', 2.8)
      if (medal) {
        d.boom(2.6)
        d.prize(at, new V3(0, 2.05, 1.9))
      } else d.act('Cheer', 1.8)
    },
    rest,
    cheer() {
      d.boom(3)
      frog.glad = d.now
    },
    wave: s => d.act('Wave', s),
    demo() {
      const shows: Faces[] = [[1, 0, 1, 0, 1], [0, 0, 1, 0, 1], [1, 1, 1, 0, 1]].map(f => f.map(Boolean))
      let n = 0
      const go = () => {
        const f = shows[n++ % shows.length]
        shuffle(f, () => {
          petals.filter(p => p.red).forEach((p, k) => d.at(k * 0.2, () => { p.pop = d.now }))
          bloom(sideOf(f))
          d.glow()
          d.boom(2)
          frog.glad = d.now
          if (!calm) d.at(2.6, () => { rest(); d.at(1, go) })
        })
      }
      d.act('Wave', 2)
      d.at(1, go)
    },
    show(look) {
      rest()
      lay([true, false, true, false, true])
      leaf.y = HIGH
      sit()
      d.show(look)
    },
    dispose: d.dispose,
  }
}
