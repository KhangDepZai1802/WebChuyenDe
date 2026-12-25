import * as THREE from 'three'
import { HUES } from '@/games/xi-ngau/look'
import { play } from '@/sound/sound'
import { any, clamp, createDiorama, DEG, UP, V3, wild } from '@/stall/diorama'
import { bounce, faceUp, FLAT, flightOf } from '@/stall/dieFaces'
import type { Live } from '@/stall/SceneSlot'
import type { PickView } from '@/stall/view'
import { createRacers, LANE, STAGE } from './racers'
import { GOAL } from './rules'

const BACK = -0.75, SIZE = 0.66, TRAY = 0.74, TOP = 0.1 * TRAY, HOPS = [[1.9, 0.72], [0.45, 0.36], [0.12, 0.2]] as const, FLY = flightOf(HOPS), TAU = Math.PI * 2
const P = (x: number, y: number, z: number) => new V3(x, y, z)

/** Sáu tay đua: xoay sân khấu để chọn, rồi đua trên cuộn giấy vẽ; xí ngầu ra số nào thì con đó chạy một bước. */
export async function createAnimalScene(host: HTMLElement, onLost: () => void): Promise<PickView & Live> {
  const tray = new V3(0, 0, 5.72), low = new V3()
  let mode: 'pick' | 'race' = 'race', champ = -1, tagged = false
  const d = await createDiorama(host, {
    model: 'animals', onLost, paper: 2.7, fov: 19, indoor: true,
    shot(look, w, h) {
      const play = look === 'play', wide = w >= h, picking = mode === 'pick', { hero, node, cannons } = d, won = champ >= 0
      for (const n of ['duong', 'khay', 'xi']) node(n).visible = !picking && (n === 'duong' || !won)
      node('mam').visible = picking
      for (const c of cannons) c.visible = !picking
      tray.z = play ? 5.72 : 6.75 // ở poster khay lùi xa hơn cho khỏi che số
      hero.visible = !picking
      hero.scale.setScalar(0.95)
      hero.position.set(!play ? (wide ? 3.6 : 2.5) : wide ? 3.7 : 2.2, 0, !play && wide ? 0.5 : wide ? 0.4 : -1.75)
      hero.rotation.y = -0.4
      size = play ? 0.95 : 1.05
      tagged = play && !picking && !won
      if (picking) {
        const box = host.getBoundingClientRect(), frame = canvas.closest('[data-tut="canh"]'), ask = frame?.querySelector('[data-hoi]')?.getBoundingClientRect(), faces = frame?.querySelector('[data-mat]')?.getBoundingClientRect(), dx = Math.min(1.7, 1 + (w / h - 0.6) * 1.1)
        return { see: [P(-dx, 0.45, 2.1), P(dx, 0.45, 2.1), P(0, 0.25, 3.05), P(-0.55, 2.36, 2.1), P(0.55, 2.36, 2.1)], up: 10 * DEG, inset: { top: ask ? Math.max(8, ask.bottom - box.y + 4) : h * 0.12, b: faces ? Math.max(8, box.bottom - faces.y + 4) : h * 0.24 } }
      }
      if (won) {
        const x = (champ - 2.5) * LANE
        return { see: [P(x - 1.25, 0, 3.6), P(x + 1.25, 0, 3.6), P(x, pack.list[champ].crown.y * size + 1.12, 3)], up: 14 * DEG, side: -x * 0.06, inset: play ? { top: 14, b: 26 } : wide ? { l: w * 0.46, top: 30, b: 50 } : undefined }
      }
      if (play) return { see: [P(-2.6, 1.05, BACK), P(-0.45, 1.62, BACK), P(2.6, 1.05, BACK), P(-2.95, 0, 3), P(2.95, 0, 3), P(-2.7, 0, 4.2), P(2.7, 0, 4.2), P(-0.7, 0, tray.z + 0.62), P(0.7, 0, tray.z + 0.62)], up: 33 * DEG, inset: { top: 8, b: 4 } }
      return wide
        ? { see: [P(-2.5, 0, 0.4), P(2.7, 0, 0.4), P(-2.2, 1.5, 0.9), P(4, 0, 0.9), P(3.7, 2, 0.5), P(-2.75, 0, 4.2), P(2.5, 0, 3.2), P(0, 0, 7.3), P(0, 1.95, 0.6)], up: 17 * DEG, side: 0.3, inset: { l: w * 0.4, top: 40, b: 10 } }
        : { see: [P(-2.6, 1.3, 0.6), P(2.6, 1.3, 0.6), P(-2.75, 0, 4), P(2.75, 0, 4), P(0, 0, 7.1), P(0, 1.95, 0.4)], up: 24 * DEG }
    },
  })
  const { calm, canvas, camera, node, scene, sun } = d, road = node('duong'), crown = node('mien')
  let size = 0.95
  for (const [name, x, z] of [['cannon_l', -2.7, 2.3], ['cannon_r', 3.15, 2.8]] as const) node(name).position.set(x, 0.1, z)
  road.position.set(0, 0, BACK)
  node('mam').position.set(0, 0.42, 0.6)
  const pack = createRacers(d, road)
  const spot = new THREE.SpotLight(0xfff3d0, 0, 14, 0.32, 0.7, 1.1)
  scene.add(spot, spot.target, crown)

  // ---------- sân khấu xoay ----------
  let spin = 0, spinTo = 0, front = 0, faceNo = 0, crownAt = -1, on: Parameters<PickView['choose']>[0] | null = null
  const nearest = (want: number) => want + Math.round((spinTo - want) / TAU) * TAU
  /** Xoay theo đường ngắn nhất, con ra trước biểu diễn một trò. */
  function face(i: number) {
    spinTo = nearest(-i * STAGE)
    front = i
    on?.front(i)
    const me = ++faceNo
    d.at(0.35, () => { if (me === faceNo && mode === 'pick') pack.trick(i) })
  }

  // ---------- xí ngầu tung vào khay ----------
  const cube = node('xi'), saucer = node('khay'), pos = new V3(), shown = new V3(), axis = new V3(0, 1, 0), rest = new THREE.Quaternion(), look = new THREE.Quaternion(), turn = new THREE.Quaternion()
  let n = 6, turns = 0, toss: { t: number; hop: number; done(): void } | null = null, lift = 0, want = 0, hopAt = 0, invited: (() => void) | null = null
  const settle = () => rest.setFromAxisAngle(UP, 0.35 + wild(0.5)).multiply(faceUp(n))
  settle()
  scene.add(cube, saucer)
  saucer.scale.setScalar(TRAY)
  function launch(k: number, done: () => void) {
    want = lift = 0
    n = k
    settle()
    axis.set(wild(2), wild(0.8), wild(2) || 1).normalize()
    turns = 13 + Math.random() * 4
    toss = { t: 0, hop: 0, done }
    d.busy = true
  }
  function dieTick(dt: number, now: number) {
    let y = 0, k = 1
    if (toss) {
      toss.t += dt
      k = clamp(toss.t / FLY)
      const b = bounce(HOPS, toss.t)
      y = b.y
      if (b.hop > toss.hop) {
        toss.hop = b.hop
        play('lac')
        low.set(tray.x, TOP + 0.1, tray.z)
        d.sparkle(low.clone(), 12 / b.hop, any(HUES)[0], 1.7)
        if (b.hop === 1 && !calm) d.ring(low, 1.1, 0xffe14a)
      }
      if (toss.t > FLY + 0.08) {
        const { done } = toss
        toss = null
        d.busy = false
        done()
      }
    }
    if (invited && !calm && now - hopAt < 0.39) y = Math.max(0, Math.sin((now - hopAt) * 8)) * 0.16
    if (now > hopAt + 1.8) hopAt = now
    lift += (want - lift) * (1 - Math.exp(-dt * 11))
    pos.set(tray.x, TOP + SIZE / 2 + y, tray.z)
    let s = SIZE
    turn.setFromAxisAngle(axis, (1 - k) ** 2 * turns).multiply(rest)
    shown.set(tray.x, 0.52, tray.z + 0.06)
    if (lift > 0.002) { // quay mặt về phía em ngay tại khay, không che làn nào
      pos.lerp(shown, lift)
      s += lift * (canvas.clientHeight < 280 ? 0.2 : 0.08)
      turn.slerp(look.setFromRotationMatrix(camera.matrixWorld).multiply(FLAT).multiply(faceUp(n)), lift)
    }
    cube.position.copy(pos)
    cube.quaternion.copy(turn)
    cube.scale.setScalar(s)
    saucer.position.copy(tray)
  }

  let sum: HTMLElement | null = null, dragged = false
  d.run((dt, now) => {
    const e = calm ? 1 : 1 - Math.exp(-dt * 5), picking = mode === 'pick'
    if (!calm) for (let i = 1; i <= 4; i++) node(`la${i}`).rotation.set(Math.cos(now * 0.7 + i) * 0.03, node(`la${i}`).rotation.y, Math.sin(now * 0.8 + i * 1.4) * 0.05)
    spin += (spinTo - spin) * (1 - Math.exp(-dt * (calm ? 60 : 8)))
    node('mam').rotation.y = spin
    for (const r of pack.list) {
      if (picking) {
        const a = spin + r.i * STAGE, f = clamp((Math.cos(a) - 0.5) * 2)
        r.face = a - 0.42 * f
        r.o.position.set(Math.sin(a) * 1.55, 0.465, 0.6 + Math.cos(a) * 1.55)
        r.size = (0.82 + 0.28 * f * f * (3 - 2 * f)) * (r.i === 2 ? 0.92 : 1)
      } else {
        r.face = 0
        r.o.position.set((r.i - 2.5) * LANE, 0.075, BACK + r.z)
        r.size = size
      }
      pack.pose(r, dt, now, crownAt >= 0 && r.i === champ, picking && r.i === front)
      r.tag.visible = tagged
      r.tag.position.set(r.o.position.x, 0.2, r.o.position.z + 0.55)
    }
    const star = picking ? pack.list[front] : champ >= 0 ? pack.list[champ] : null, dim = picking ? 0.42 : star ? 0.3 : 0
    spot.intensity += ((star ? 26 : 0) - spot.intensity) * e
    if (star) {
      spot.target.position.copy(star.o.position)
      spot.position.set(star.o.position.x * 0.6, 6.5, star.o.position.z + 2.6)
    }
    sun.intensity += (2.1 * (1 - dim) - sun.intensity) * e
    scene.environmentIntensity += (0.6 * (1 - dim * 0.8) - scene.environmentIntensity) * e
    crown.visible = champ >= 0 && crownAt >= 0
    if (crown.visible) {
      const r = pack.list[champ], t = clamp((now - crownAt) / 0.55), b = calm ? 1 : 1 - (1 - t) ** 2
      crown.position.copy(r.crown)
      crown.position.y += (1 - b) * 1.5
      r.o.updateMatrixWorld()
      r.o.localToWorld(crown.position)
      crown.quaternion.copy(r.o.quaternion)
      crown.rotateY((1 - b) * 9)
      crown.scale.setScalar(r.size * 1.05)
    }
    dieTick(dt, now)
    if (sum) d.pin(sum, low.copy(shown).setX(shown.x + 0.55), 0, true)
  })

  // ---------- chạm và vuốt ----------
  const near = (e: MouseEvent) => {
    const [x, y] = d.project(pos)
    return Math.hypot(e.clientX - x, e.clientY - y) < Math.max(56, canvas.clientHeight * 0.22)
  }
  const under = (e: MouseEvent) => {
    let best = -1, far = canvas.clientHeight * 0.22
    for (const r of pack.list) {
      if (mode === 'pick' && Math.cos(spin + r.i * STAGE) < -0.2) continue
      const [x, y] = d.project(r.o.localToWorld(low.set(0, 0.8, 0))), q = Math.hypot(e.clientX - x, e.clientY - y)
      if (q < far) { far = q; best = r.i }
    }
    return best
  }
  let grab: { id: number; x: number; from: number } | null = null
  canvas.style.touchAction = 'pan-y'
  canvas.addEventListener('pointerdown', e => {
    dragged = false
    if (!on) return
    grab = { id: e.pointerId, x: e.clientX, from: spinTo }
    canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove', e => {
    if (grab && e.pointerId === grab.id && on) {
      const far = e.clientX - grab.x
      if (Math.abs(far) > 8) dragged = true
      if (dragged) spinTo = grab.from + far / canvas.clientWidth * 3.2
    }
    if (e.pointerType === 'mouse') canvas.style.cursor = on ? 'grab' : invited && near(e) ? 'pointer' : ''
  })
  const drop = (e: PointerEvent) => {
    if (!grab || e.pointerId !== grab.id) return
    const { x, from } = grab, far = e.clientX - x
    grab = null
    if (!on || !dragged) return
    const to = Math.abs(far) > 40 && Math.round((spinTo - from) / STAGE) === 0 ? from + Math.sign(far) * STAGE : spinTo // vuốt ngắn cũng qua con kế bên
    face(((Math.round(-to / STAGE) % 6) + 6) % 6)
  }
  canvas.addEventListener('pointerup', drop)
  canvas.addEventListener('pointercancel', drop)
  canvas.addEventListener('click', e => {
    if (dragged) return
    if (invited && near(e)) return invited()
    const i = under(e)
    if (i < 0) return
    if (on && i !== front) face(i)
    else if (pack.list[i].t > 1 && d.now - pack.list[i].trickAt > 1.3 && champ < 0) pack.trick(i)
  })

  function race(steps: readonly number[]) {
    mode = 'race'
    on = null
    champ = crownAt = -1
    toss = null
    d.busy = false
    want = lift = 0
    pack.put(steps)
    d.reframe()
  }
  function finish(i: number, medals: number) {
    champ = i
    d.reframe(false)
    const r = pack.list[i]
    d.at(0.35, () => { crownAt = d.now })
    d.at(0.9, () => {
      d.boom(2.6, 1.4)
      pack.trick(i)
      d.sparkle(r.o.position.clone().setY(1.6), 26, '#ffd23a', 2.8)
      if (medals) d.prize(r.o.position.clone().setY(1.1), new V3(r.o.position.x * 0.9, r.crown.y * size + 0.62, r.o.position.z + 0.3), medals)
    })
  }
  return {
    wave: s => d.act('Wave', s),
    cheer() {
      d.boom(3)
      const best = pack.list.findIndex(r => r.step === GOAL)
      if (best >= 0) pack.trick(best)
    },
    sync(tally, guess, k) {
      race(tally)
      front = Math.max(0, guess)
      if (!k) return
      n = k
      settle()
      want = lift = 1
    },
    choose(api) {
      race([0, 0, 0, 0, 0, 0])
      mode = 'pick'
      on = api
      spin = -Math.PI * 1.2
      spinTo = 0
      d.reframe()
      face(0)
    },
    hint(i) { if (i !== null && on) face(i) },
    hail(i, say) {
      const again = mode !== 'pick' // cảnh mới thay cho cảnh vừa mất
      on = null
      mode = 'pick'
      front = i
      faceNo++
      spinTo = nearest(-i * STAGE)
      if (again) {
        spin = spinTo
        d.reframe()
      }
      d.at(0.1, () => {
        pack.trick(i)
        d.ring(low.set(0, 0.5, 2.15), 2, HUES[i][0])
        d.sparkle(new V3(0, 1.4, 2.4), 34, HUES[i][0], 3)
        say.shout()
      })
      d.at(1.25, say.wipe)
      d.at(calm ? 1.4 : 1.8, () => { // lá che kín màn: đổi sang đường đua
        d.drops.clear()
        d.stars.clear()
        race([0, 0, 0, 0, 0, 0])
        for (const r of pack.list) d.at(0.45 + r.i * 0.1, () => {
          r.landAt = d.now
          if (r.i === i) pack.trick(i)
        })
        d.at(calm ? 0.2 : 1, say.done)
      })
    },
    ask(f) {
      invited = f
      hopAt = d.now
      canvas.style.cursor = ''
    },
    area() {
      const r = canvas.getBoundingClientRect(), [x, y] = d.project(low.copy(tray).setY(0.3)), [edge] = d.project(low.setX(tray.x + 0.55)), s = edge - x
      return mode === 'race' && r.width ? new DOMRect(x - s, y - s, s * 2, Math.min(s * 2, r.bottom - y + s)) : null
    },
    roll: (k, done) => launch(k, () => {
      want = 1
      d.at(0.25, done)
    }),
    follow(el) { sum = el },
    dash(row, done) {
      d.at(0.3, () => {
        want = 0
        pack.run(row, done)
        play('vut')
      })
    },
    finish: (row, { medals }) => finish(row, medals),
    back() {
      champ = crownAt = -1
      d.reframe(false)
      d.act('Wave', 2)
    },
    demo() { // cuộc đua gay cấn, capybara chậm mà chắc về nhất
      const rolls = [6, 1, 4, 2, 6, 1]
      const next = (k: number) => launch(rolls[k], () => {
        want = 1
        d.at(0.55, () => {
          want = 0
          const r = pack.list[rolls[k] - 1]
          pack.run(r.i, () => {
            if (r.step < GOAL) return d.at(0.25, () => next(k + 1))
            finish(r.i, 3)
            if (!calm) d.at(5, loop)
          })
        })
      })
      const loop = () => {
        race([3, 2, 3, 2, 4, 1])
        d.act('Wave', 2.4)
        d.at(0.9, () => next(0))
      }
      loop()
    },
    show(next) {
      sum = invited = null
      mode = 'race'
      on = null
      champ = crownAt = -1
      toss = null
      want = lift = 0
      pack.put([0, 0, 0, 0, 0, 0])
      d.show(next)
    },
    dispose: d.dispose,
  }
}
