import * as THREE from 'three'
import { play } from '@/sound/sound'
import { any, centered, clamp, createDiorama, DEG, plate, V3 } from '@/stall/diorama'
import type { Live } from '@/stall/SceneSlot'
import type { GuessView } from '@/stall/view'
import { createWater } from '@/stall/water'
import type { Hand } from './rules'

// Khớp với model (design/tro-07-oan-tu-ti/build.py): chỗ chú Tễu, chỗ món của em, ba lá sen.
const TEU = new V3(-0.98, 0, 0.35), ME = new V3(1.12, 0, 0.55), PADS = [-1.3, 0, 1.3].map(x => new V3(x, 0.03, 2)), DEEP = -2.2
const P = (x: number, y: number, z: number) => new V3(x, y, z)
const nod = (t: number) => (t >= 0 && t < 0.34 ? Math.sin(Math.PI * t / 0.34) : 0)

/** Ao làng: chú Tễu múa rối nước, em chọn búa, kéo hay bao trên lá sen. */
export async function createTeuScene(host: HTMLElement, onLost: () => void): Promise<GuessView<Hand> & Live> {
  const boat = new THREE.Group()
  let yaw = -0.35
  const d = await createDiorama(host, {
    model: 'pond', onLost, paper: 2.6,
    shot(look, w, h) {
      const play = look === 'play', wide = w >= h, far = play && w / h > 1.15
      for (const c of d.cannons) c.visible = false
      if (!play && wide) boat.position.set(-3, 0, 0.9)
      else boat.position.set(far ? 2.62 : 1.85, 0, far ? -0.35 : -1.15)
      yaw = boat.position.x > 0 ? -0.4 : 0.4
      if (play) return { see: [P(-1.98, 0, 2.3), P(1.98, 0, 2.3), P(-1.9, 1.6, 0.3), P(far ? 3.35 : 1.9, 1.6, far ? -0.35 : 0.3), P(0, -0.05, 2.75), P(0, 2.32, 0)], up: 15 * DEG, inset: { top: 4, b: 4 } }
      return wide
        ? { see: [P(-3.9, 0, 1.4), P(2.1, 0, 2.2), P(0, 0, 2.6), P(0, 2.7, 0)], up: 11 * DEG, side: -0.1 }
        : { see: [P(-2, 0, 2.3), P(2, 0, 2.3), P(0, -0.05, 2.75), P(0, 2.9, 0)], up: 11 * DEG }
    },
  })
  const { node, calm, canvas, scene, hero } = d, w = calm ? 0 : 1, low = new V3()
  const water = createWater(46, 17)
  water.mesh.position.set(0, 0, 0.6)
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.46), new THREE.MeshStandardMaterial({ map: plate(920, 184, x => centered(x, 'Múa Rối Nước', 138, '#ffd35c', [460, 104])), transparent: true, roughness: 0.5 }))
  sign.position.set(0, 2.2, -1.79)
  const tub = node('thung')
  boat.add(tub, hero)
  tub.position.set(0, 0.12, 0)
  hero.position.set(0, 0.02, 0)
  hero.scale.setScalar(0.86)
  scene.add(water.mesh, sign, boat)

  // ---------- hai con rối và ba món trên lá ----------
  const wrist = node('teu_co'), cap = node('sen'), face = node('teu_dau')
  const teu = { o: node('teu'), arm: node('teu_tay'), eyes: node('teu_mat'), hands: [0, 1, 2].map(k => node(`tv${k}`)), y: 0, yTo: 0, fall: 0, fallTo: 0, shown: 0, pop: -9, blink: 1, laugh: -9, hat: 0 }
  const me = { o: new THREE.Group(), hands: [0, 1, 2].map(k => node(`ev${k}`)), y: DEEP, yTo: DEEP, shown: 0, pop: -9, lunge: -9, sad: -9 }
  scene.add(teu.o, me.o)
  me.o.add(node('sao'))
  node('sao').position.set(0, 0, 0)
  for (const [box, hands] of [[wrist, teu.hands], [me.o, me.hands]] as const) for (const o of hands) {
    box.add(o)
    o.position.set(0, 0, 0)
  }
  face.add(cap)
  cap.position.set(0.02, 0.8, 0)
  const pads = PADS.map((p, k) => {
    const leaf = node(`la${k + 1}`), o = me.hands[k].clone()
    scene.add(leaf, o)
    return { k, leaf, o, p, over: 0, up: true, deep: 0, phase: k * 1.9 }
  })
  const ducks = [node('vit1'), node('vit2')], carp = node('ca'), flags = [node('co1'), node('co2')], fish = { t: -9, wet: true, x: 0, z: 0 }
  scene.add(...ducks, carp)
  let rolling = false, open = false, beat = -9, wait: ((k: number) => void) | null = null

  function splash(p: THREE.Vector3, n = 26, v = 3) {
    for (let k = 0; k < (calm ? 4 : n); k++) {
      const a = Math.random() * 6.3, r = 0.25 + Math.random() * 0.8
      d.drops.add({ p: new V3(p.x + Math.cos(a) * 0.18, 0.05, p.z + Math.sin(a) * 0.18), v: new V3(Math.cos(a) * r, v * (0.45 + Math.random() * 0.7), Math.sin(a) * r), g: 7, life: 1.1, s: 0.03 + Math.random() * 0.055, c: any(['#ffffff', '#c9f3fa', '#7fdcea']) })
    }
    d.ring(low.set(p.x, 0.05, p.z), 1.3, 0xe6fbff)
  }
  function jumpFish(x: number, z: number) {
    Object.assign(fish, { t: d.now, wet: false, x, z })
    splash(new V3(x - 0.75, 0, z), 14, 2)
  }
  const show = (who: { shown: number; pop: number }, k: number) => Object.assign(who, { shown: k, pop: d.now })

  function scenery(dt: number, now: number) {
    water.time.value += dt * (calm ? 0.15 : 1)
    boat.rotation.set(Math.sin(now * 1.1) * 0.03 * w, yaw, Math.sin(now * 0.9 + 1) * 0.05 * w)
    boat.position.y = Math.sin(now * 1.3) * 0.03 * w
    ducks.forEach((o, i) => {
      const a = now * 0.16 * w + i * 0.5, R = 3.3 - i * 0.3
      o.position.set(Math.cos(a) * R, 0.02 + Math.sin(now * 2 + i) * 0.015 * w, -0.35 + Math.sin(a) * 0.9)
      o.rotation.y = Math.atan2(-Math.sin(a) * R, Math.cos(a) * 0.9)
      o.scale.setScalar(i ? 0.62 : 0.95)
    })
    flags.forEach((o, i) => { o.rotation.set(o.rotation.x, Math.sin(now * 1.7 + i + 1) * 0.28 * w, Math.sin(now * 2.3 + (i + 1) * 2) * 0.04 * w) })
    const f = now - fish.t
    carp.visible = f >= 0 && f < 1 && !calm
    if (carp.visible) {
      carp.position.set(fish.x + (f - 0.5) * 1.5, 4.83 * f * (1 - f) - 0.1, fish.z)
      carp.rotation.set((f - 0.5) * 2.1, Math.PI / 2, 0, 'YXZ')
    }
    if (f >= 1 && !fish.wet) {
      fish.wet = true
      splash(new V3(fish.x + 0.75, 0, fish.z), 14, 2)
    }
  }
  function puppets(dt: number, now: number) {
    const b = nod(now - beat) * (calm ? 0.4 : 1), q = now - teu.laugh, ha = q < 1.1 ? Math.abs(Math.sin(q * 13)) * 0.1 * w : 0
    // chú Tễu: ngã ngửa xuống nước khi thua, trồi lên đội lá sen
    teu.fall += (teu.fallTo - teu.fall) * (1 - Math.exp(-dt * (teu.fallTo ? 7 : 5)))
    teu.y += (teu.yTo - teu.y) * (1 - Math.exp(-dt * 7))
    teu.o.position.set(TEU.x, teu.y + Math.sin(now * 1.8) * 0.03 * w + b * 0.1 + ha, TEU.z - teu.fall * 0.3)
    teu.o.rotation.set(-teu.fall * 1.05, 0.2, Math.sin(now * 1.4) * 0.035 * w)
    teu.o.scale.setScalar(1.12)
    teu.arm.rotation.z = -0.16 + Math.sin(now * 2) * 0.04 * w + (rolling ? -0.35 + b * 0.55 : 0)
    face.rotation.set(-ha * 1.6, 0.06 * Math.sin(now * 0.9) * w, Math.sin(now * 1.5) * 0.06 * w)
    if (now > teu.blink) teu.blink = now + 2 + Math.random() * 3
    teu.eyes.scale.y = teu.blink - now < 0.13 && w ? 0.12 : 1
    cap.visible = teu.hat > now
    const swell = (pop: number) => 1 + Math.sin(Math.PI * clamp((now - pop) / 0.3)) * 0.35 * w
    teu.hands.forEach((o, k) => {
      o.visible = k === teu.shown
      o.scale.setScalar(1.25 * swell(teu.pop))
    })
    wrist.rotation.z = 0.16 - teu.arm.rotation.z * 0.6
    // món của em trên sào tre
    me.y += (me.yTo - me.y) * (1 - Math.exp(-dt * 9))
    const lunge = now - me.lunge, l = lunge >= 0 && lunge < 0.7 ? Math.sin(Math.PI * lunge / 0.7) : 0, down = now - me.sad, sad = down < 1.5 ? clamp(down / 0.4) : 0
    me.o.position.set(ME.x - l * 0.85, 1.02 + me.y + b * 0.22 + Math.sin(now * 2.1 + 1) * 0.025 * w - sad * 0.25, ME.z)
    me.o.rotation.set(0, -0.18, l * 0.45 + Math.sin(now * 1.7) * 0.04 * w - sad * 0.55 - (rolling ? b * 0.3 : 0))
    me.o.visible = me.y > -2
    me.hands.forEach((o, k) => {
      o.visible = k === me.shown
      o.scale.setScalar(1.5 * swell(me.pop))
    })
    for (const p of pads) {
      p.deep += (+!p.up - p.deep) * (1 - Math.exp(-dt * 8))
      const y = Math.sin(now * 1.6 + p.phase) * 0.02 * w, hop = open ? Math.max(0, Math.sin(now * 2.4 - p.k * 0.8)) ** 6 * 0.1 * w : 0
      p.leaf.position.set(p.p.x, p.p.y + y, p.p.z)
      p.leaf.rotation.set(Math.sin(now * 1.2 + p.phase) * 0.04 * w, p.k * 0.7, 0)
      p.o.visible = p.deep < 0.97
      p.o.scale.setScalar((1.12 + p.over * 0.16) * (1 - p.deep * 0.9))
      p.o.position.set(p.p.x, p.p.y + 0.11 + y + hop - p.deep * 0.5, p.p.z)
      p.o.rotation.set(-0.12, 0, Math.sin(now * 2 + p.phase) * 0.06 * w)
    }
  }
  d.run((dt, now) => {
    scenery(dt, now)
    puppets(dt, now)
  })

  // ---------- chạm thẳng vào lá sen hay chú Tễu ----------
  const under = (e: MouseEvent) => pads.findIndex(p => {
    const [x, y] = d.project(low.copy(p.p).setY(0.38)), [edge] = d.project(low.setX(low.x + 0.6))
    return Math.hypot(e.clientX - x, e.clientY - y) < Math.max(34, edge - x)
  })
  const hint = (k: number | null) => { for (const p of pads) p.over = +(p.k === k) }
  canvas.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return
    const k = open ? under(e) : -1
    canvas.style.cursor = k >= 0 ? 'pointer' : ''
    if (open) hint(k)
  })
  canvas.addEventListener('click', e => {
    const k = open ? under(e) : -1
    if (k >= 0) return wait?.(k)
    const [x, y] = d.project(low.copy(TEU).setY(1.1))
    if (Math.hypot(e.clientX - x, e.clientY - y) < canvas.clientHeight * 0.18 && d.now - teu.laugh > 1.2 && !teu.fallTo) teu.laugh = d.now
  })

  function calmDown() {
    teu.fallTo = teu.yTo = 0
    me.yTo = DEEP
    rolling = false
    for (const p of pads) p.up = true
  }
  /** Chú Tễu ngã tòm xuống ao rồi trồi lên. */
  function dunk(back: number) {
    me.lunge = d.now
    d.at(0.26, () => {
      teu.fallTo = 1
      teu.yTo = -1.35
    })
    d.at(0.48, () => {
      play('tom')
      splash(TEU, 46, 4)
    })
    d.at(0.6, () => jumpFish(0, -0.6))
    d.at(back, () => {
      teu.hat = d.now + 3
      teu.fallTo = teu.yTo = 0
      splash(TEU, 20, 2.4)
    })
  }
  return {
    ask(pick) {
      wait = pick
      open = !!pick
      if (!pick) {
        hint(null)
        canvas.style.cursor = ''
      }
    },
    hint,
    play(hand, mine, on) {
      calmDown()
      rolling = true
      for (const p of pads) p.up = false
      splash(PADS[mine], 18, 2.4)
      Object.assign(teu, { shown: 0, pop: -9, hat: 0 })
      Object.assign(me, { shown: 0, pop: -9, yTo: 0 })
      d.at(0.12, () => splash(ME, 26, 2.8))
      ;['Oẳn', 'Tù', 'Tì!'].forEach((t, i) => d.at(0.42 + i * 0.38, () => {
        beat = d.now
        play('trong')
        on.cry(t)
        d.ring(low.set(TEU.x, 0.05, TEU.z), 0.9, 0xe6fbff)
      }))
      d.at(1.6, () => {
        rolling = false
        show(teu, hand)
        show(me, mine)
        d.sparkle(wrist.getWorldPosition(new V3()), 12, '#ffd23a', 2)
        d.sparkle(me.o.position.clone(), 12, '#ffd23a', 2)
        d.at(0.42, on.done)
      })
    },
    react({ ok, medal }) {
      if (!ok) {
        teu.laugh = me.sad = d.now
        return d.at(0.5, () => splash(ME, 16, 2))
      }
      d.glow()
      dunk(medal ? 2.1 : 1.25)
      if (medal) d.at(0.35, () => {
        d.boom(2.2)
        d.prize(me.o.position, new V3(0, 1.95, 1.5))
      })
      else d.act('Cheer', 1.6)
    },
    rest: calmDown,
    cheer() {
      d.boom(3)
      teu.laugh = d.now
    },
    wave: s => d.act('Wave', s),
    demo() { // mỗi vòng em ra món thắng, chú Tễu ngã tòm xuống ao
      let k = 0
      const go = () => {
        show(teu, 0)
        show(me, 0)
        teu.pop = me.pop = -9
        rolling = true
        for (let i = 0; i < 3; i++) d.at(0.1 + i * 0.38, () => { beat = d.now })
        d.at(1.3, () => {
          rolling = false
          show(teu, (k + 1) % 3)
          show(me, k)
        })
        d.at(1.9, () => {
          dunk(1.6)
          d.at(0.4, () => {
            d.boom(2)
            d.glow()
          })
          if (!calm) d.at(3.6, () => {
            k = (k + 1) % 3
            go()
          })
        })
      }
      d.act('Wave', 2)
      me.y = me.yTo = 0
      d.at(1, go)
    },
    show(look) {
      calmDown()
      Object.assign(teu, { fall: 0, y: 0, hat: 0, shown: 0 })
      me.y = DEEP
      d.show(look)
    },
    dispose: d.dispose,
  }
}
