import * as THREE from 'three'
import { play } from '@/sound/sound'
import { eachMesh } from '@/stall/classroom'
import { clamp, createDiorama, DEG, ease, out3, V3, wild } from '@/stall/diorama'
import type { Live } from '@/stall/SceneSlot'
import type { PickView } from '@/stall/view'
import { createMystery } from './mystery'
import { createTubes } from './tubes'

const TAN = Math.tan(15 * DEG)
/** Đồ treo trên tường và trên trần, dời theo góc phòng ở poster ngang. */
const HUNG = ['room', 'sao', 'ht1', 'ht2', 'ht3', 'ht4', 'ht5']

/** Góc thí nghiệm: chọn một ống làm số bí ẩn, bệ lò xo phóng xí ngầu, ra số nào thì ống đó dâng một nấc nước. */
export async function createDiceScene(host: HTMLElement, onLost: () => void): Promise<PickView & Live> {
  const pad = new V3(-0.85, 0, 0.95)
  let shift = 0, picking = false, dim = 0, dimTo = 0, guess = -1, starAt = 0, place: ((b: ReturnType<typeof tubes.boxes>) => void) | null = null
  const d = await createDiorama(host, {
    model: 'dice', onLost, paper: 2.7, fov: 30, indoor: true,
    shot(look, w, h, free) {
      const wide = w >= h, play = look === 'play', { hero } = d
      shift = !play && wide ? 1.25 : 0
      for (const { o, x } of hung) o.position.x = x + shift
      const [W, H, cx, cy, up] = play ? (picking ? [wide ? 6.4 : 2.9, 4.2, -0.3, 1.75, 0.12] : w / h > 1.75 ? [4.6, 3.6, -0.3, 1.52, 0.3] : wide ? [4.5, 3.8, -0.3, 1.6, 0.3] : [4.3, 3.75, -0.32, 1.58, 0.3]) : wide ? [9.6, 5.2, 0, 1.6, 0.2] : [5.6, 7, 0.1, 1.3, 0.24]
      let dist = Math.max(H / 2 / TAN, W / 2 / TAN / (w / h)), x = cx, y = cy
      if (!play && wide) x = -dist * TAN * w / h * 0.25
      if (!play && !wide) { // chừa chỗ cho tên trò và câu luật
        dist = Math.max(4.6 * h / Math.max(60, h - free.top - free.b) / 2 / TAN, W / 2 / TAN / (w / h))
        y = 1.25 - (0.5 - (free.top + h - free.b) / 2 / h) * 2 * TAN * dist
      }
      if (!play && wide) { pad.set(0.75, 0, 1); hero.position.set(3.5, 0, 0.1); hero.scale.setScalar(1) }
      else { pad.set(play ? -1.05 : -0.85, 0, 1); hero.position.set(play ? 0.95 : 2.45, 0, play ? 1 : 0.2); hero.scale.setScalar(play ? 0.72 : 0.95) }
      hero.rotation.y = -0.35
      hero.visible = !picking
      die.show(!picking)
      return { from: new V3(x + 0.1, y + dist * up, dist + 0.6), to: new V3(x, y, 0.3) }
    },
  })
  const { calm, canvas, node, scene, sun, stars } = d, low = new V3(), tip = new V3()
  const hung = HUNG.map(n => ({ o: node(n), x: node(n).position.x }))
  const sky = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), goal = node('dau')
  eachMesh(node('sao'), m => { (m as THREE.Mesh).material = sky; m.castShadow = false })
  for (const [name, x, z] of [['cannon_l', -2.7, 2.3], ['cannon_r', 3.15, 2.8]] as const) node(name).position.set(x, 0.1, z)
  const die = createMystery(d, pad), tubes = createTubes(d, () => shift, () => {
    const ask = canvas.closest('[data-tut="canh"]')?.querySelector<HTMLElement>('[data-hoi]')
    return (ask ? ask.offsetTop + ask.offsetHeight : 50) + 12
  })

  // ---------- giọt màu bay từ xí ngầu vào ống ----------
  const bead = new THREE.Mesh(new THREE.SphereGeometry(0.105, 24, 18), new THREE.MeshStandardMaterial({ roughness: 0.15, emissiveIntensity: 0.45 })), trip = { t: 9, from: new V3(), row: -1, done() {} }
  scene.add(bead)
  function drip(row: number, done: () => void) {
    Object.assign(trip, { t: 0, row, done })
    trip.from.copy(die.pos)
    bead.material.color.copy(tubes.hueOf(row))
    bead.material.emissive.copy(tubes.hueOf(row))
    d.sparkle(die.pos.clone(), 8, tubes.hueOf(row), 1.4)
  }
  function beadTick(dt: number) {
    bead.visible = trip.row >= 0
    if (trip.row < 0) return
    trip.t += dt
    tubes.mouth(trip.row, tip)
    const a = clamp(trip.t / 0.62), b = clamp((trip.t - 0.62) / 0.3)
    if (b <= 0) {
      bead.position.lerpVectors(trip.from, tip, ease(a))
      bead.position.y += Math.sin(Math.PI * a) * 0.55 + 0.16 * a
      bead.scale.setScalar(0.5 + 0.5 * out3(Math.min(1, a * 2.5)))
      if (!calm && Math.random() < 0.6) stars.add({ p: bead.position, v: new V3(wild(0.3), wild(0.3), wild(0.3)), g: 0.3, life: 0.5, s: 0.04, c: tubes.hueOf(trip.row) })
    } else {
      tubes.surface(trip.row, low)
      bead.position.copy(tip)
      bead.position.y += 0.16
      bead.position.y += (low.y - bead.position.y) * b * b
      bead.scale.set(0.82, 1.12, 0.82)
    }
    if (b < 1) return
    const { row, done } = trip
    trip.row = -1
    d.ring(low, 0.5, tubes.hueOf(row))
    tubes.drop(row)
    play('giot')
    done()
  }
  /** Sao vàng đứng trên miệng ống mang số bí ẩn. */
  function starTick(now: number) {
    goal.visible = guess >= 0 && !picking && now >= starAt
    if (!goal.visible) return
    const k = clamp((now - starAt) / 0.5), b = calm ? 1 : 1 - (1 - k) ** 2
    tubes.mouth(guess, low)
    goal.position.set(low.x, low.y + 0.24 + (1 - b) * 1.3 + (calm ? 0 : Math.sin(now * 2.4) * 0.03), low.z + 0.02)
    goal.rotation.y = calm ? 0 : Math.sin(now * 1.6) * 0.5 + (1 - b) * 7
    goal.scale.setScalar(now - tubes.list[guess].hopAt < 0.6 ? 1.25 : 1)
  }
  scene.add(goal)

  let sum: HTMLElement | null = null, toss: (() => void) | null = null
  d.run((dt, now) => {
    dim += (dimTo - dim) * (1 - Math.exp(-dt * 5))
    sun.intensity = 2.1 * (1 - 0.72 * dim)
    scene.environmentIntensity = 0.6 * (1 - 0.55 * dim)
    sky.color.setScalar(1 + dim * 0.6 + Math.sin(now * 3) * 0.12)
    if (!calm) for (let i = 1; i <= 5; i++) node(`ht${i}`).rotation.set(Math.cos(now * 0.7 + i) * 0.03, 0, Math.sin(now * 0.8 + i * 1.4) * 0.045)
    die.tick(dt, now)
    tubes.tick(dt, now, dim)
    beadTick(dt)
    starTick(now)
    if (!sum) return
    const tight = canvas.clientHeight < 230
    low.copy(die.shown)
    if (tight) low.x += 1.1
    else low.y -= 0.74
    d.pin(sum, low, tight ? -20 : 0)
  })
  const tell = () => { if (picking) place?.(tubes.boxes()) }, watch = new ResizeObserver(tell)
  watch.observe(canvas)

  /** Trở về phòng, sáu ống đứng trên kệ. */
  function home(row: number) {
    picking = false
    guess = row
    dimTo = 0
    trip.row = -1
    starAt = d.now
    d.reframe()
    tubes.put('home')
  }
  const near = (e: MouseEvent) => {
    const [x, y] = d.project(die.pos)
    return Math.hypot(e.clientX - x, e.clientY - y) < Math.max(60, canvas.clientHeight * 0.24)
  }
  canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') canvas.style.cursor = toss && near(e) ? 'pointer' : '' })
  canvas.addEventListener('click', e => {
    if (toss && near(e)) return toss()
    if (!picking) for (const t of tubes.list) {
      const [x, y] = d.project(low.copy(t.o.position).setY(t.o.position.y + 0.4))
      if (Math.hypot(e.clientX - x, e.clientY - y) >= canvas.clientHeight * 0.07) continue
      tubes.jump(t.i)
      tubes.foam(t.i, 0.1)
    }
  })
  function finish(row: number, medals: number) {
    tubes.foam(row, 1.1)
    die.flash(tubes.hueOf(row), 12)
    d.boom(2.6)
    if (medals) d.prize(tubes.mouth(row, new V3()), new V3(shift - 0.3, 1.75, 2))
  }
  return {
    wave: s => d.act('Wave', s),
    cheer() {
      d.boom(3)
      const top = Math.max(...tubes.list.map(t => t.level))
      tubes.list.filter(t => t.level === top).forEach((t, k) => d.at(k * 0.15, () => {
        tubes.jump(t.i, 1.2)
        tubes.foam(t.i, 0.5)
      }))
    },
    sync(tally, row, n) {
      home(row)
      tubes.fill(tally)
      die.reset()
      if (n) die.open(n)
    },
    choose(on) {
      picking = true
      guess = -1
      dimTo = 1
      place = on.place
      die.reset()
      d.reframe()
      tubes.fill([0, 0, 0, 0, 0, 0])
      tubes.put('home')
      requestAnimationFrame(tell)
      for (let i = 0; i < 6; i++) d.at(0.15 + i * 0.07, () => {
        if (!i) tell()
        tubes.go(i, 'form', 0.75, 0.5, 1)
      })
    },
    hint(i) { for (const t of tubes.list) t.over = +(t.i === i) },
    hail(i, on) {
      place = null
      if (!picking) { // cảnh mới thay cho cảnh vừa mất
        picking = true
        d.reframe()
        tubes.layout()
        tubes.put('form')
      }
      for (const t of tubes.list) {
        t.over = 0
        if (t.i !== i) d.at(Math.random() * 0.2, () => tubes.go(t.i, 'home', 0.7, 0.6))
      }
      tubes.go(i, 'mid', 0.55, 0.2, 1)
      d.at(0.55, () => {
        tubes.jump(i, 1.4)
        tubes.foam(i, 0.5)
        d.sparkle(tubes.mouth(i, low).clone(), 30, tubes.hueOf(i), 3)
        d.ring(tubes.list[i].o.position, 2.2, tubes.hueOf(i))
        on.shout()
      })
      d.at(1.55, on.wipe)
      d.at(calm ? 1.7 : 2.08, () => { // màn đầy màu nước: đổi sang phòng, sao vàng rơi xuống ống của em
        home(i)
        starAt = d.now + 0.55
        d.drops.clear()
        stars.clear()
        d.at(1.05, () => {
          tubes.jump(i)
          d.sparkle(tubes.mouth(i, low).clone(), 16, '#ffd23a', 1.8)
        })
        d.at(calm ? 0.3 : 1.5, on.done)
      })
    },
    ask(f) {
      toss = f
      die.invite(!!f)
      canvas.style.cursor = ''
    },
    area() {
      if (picking) return null
      const r = canvas.getBoundingClientRect(), [x, y] = d.project(low.set(pad.x, 0.75, pad.z)), [edge] = d.project(low.setX(pad.x + 0.62)), s = edge - x
      return r.width ? new DOMRect(x - s, y - s, s * 2, Math.min(s * 2, r.bottom - y + s)) : null
    },
    roll(n, done) {
      dimTo = 0.3
      die.launch(n, () => die.reveal(() => {
        dimTo = 0
        d.at(0.3, done)
      }))
    },
    follow(el) { sum = el },
    dash(row, done) {
      d.at(0.5, () => {
        die.hide()
        drip(row, () => d.at(row === guess ? 0.05 : 0.5, done))
      })
    },
    finish: (row, { medals }) => finish(row, medals),
    back() {},
    demo() {
      const loop = () => {
        guess = 3
        dimTo = 0.1
        starAt = 0
        trip.row = -1
        d.act('Wave', 2.4)
        tubes.put('home')
        tubes.fill([1, 2, 1, 2, 3, 1])
        die.reset()
        d.at(0.9, () => die.launch(4, () => die.reveal(() => {
          dimTo = 0
          d.at(0.7, () => {
            die.hide()
            drip(3, () => {
              finish(3, 0)
              d.prize(tubes.mouth(3, new V3()), new V3(pad.x + 0.5, 1.95, 1.9))
              if (!calm) d.at(4, loop)
            })
          })
        })))
      }
      loop()
    },
    show(look) {
      picking = false
      guess = -1
      sum = toss = place = null
      trip.row = -1
      dimTo = 0
      die.reset()
      d.show(look)
      tubes.put('home')
      tubes.fill([0, 0, 0, 0, 0, 0])
    },
    dispose() {
      watch.disconnect()
      d.dispose()
    },
  }
}
