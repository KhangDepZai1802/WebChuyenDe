import * as THREE from 'three'
import { play } from '@/sound/sound'
import { centered, clamp, createDiorama, DEG, plate, UP, V3, wild } from '@/stall/diorama'
import type { Live } from '@/stall/SceneSlot'
import { createCrowd, type Seat } from '@/stall/stadium'
import { RINGS, type BowView } from './look'
import { FAR, HEIGHT, METRE, path, RADIUS, rangeOf, type Aim, type Flight, type Shot } from './rules'

// Khớp với model (design/tro-09-cung-thu/build.py): cung đứng ở đây, tên chĩa về phía trong.
const BOW = new V3(0, 0.98, 2.75), INTO = new V3(0, 0, -1), OUT = new V3(0, 0, 1), TIPS = [-1, 1].map(s => new V3(s * 1.24, 0, 0.28)), FOV = 24, DOTS = 13
const P = (x: number, y: number, z: number) => new V3(x, y, z)
type Arrow = { o: THREE.Object3D; mode: 'off' | 'fly' | 'stuck'; f: Flight; far: number; hit: boolean; end: number; t: number; secs: number; q: THREE.Quaternion; done(): void }

/** Sân bắn cung nhìn từ sau cây cung: kéo cung, tên bay, máy quay bay theo. */
export async function createBowScene(host: HTMLElement, onLost: () => void): Promise<BowView & Live> {
  const d = await createDiorama(host, {
    model: 'archery', onLost, paper: 2.6, fov: FOV,
    shot(look, w, h) {
      const wide = w >= h, play = look === 'play'
      for (const c of d.cannons) c.visible = false
      if (play) {
        d.hero.position.set(w / h > 1.25 ? -2.3 : -1.5, 0, 0.7)
        d.hero.rotation.y = 0.45
        d.hero.scale.setScalar(0.52)
        return null
      }
      d.camera.fov = FOV
      d.camera.updateProjectionMatrix()
      d.hero.position.set(wide ? -2.5 : 1.75, 0, wide ? 0.4 : -0.75)
      d.hero.rotation.y = wide ? 0.35 : -0.25
      d.hero.scale.setScalar(wide ? 0.92 : 0.74)
      return wide
        ? { see: [P(-3.1, 0, 0.4), P(1.9, 0.4, -1.6), P(0, 3.2, -1.6), P(1.1, 0.6, 2.6), P(-1.1, 0.6, 2.6)], up: 8 * DEG, side: -0.16 }
        : { see: [P(-1.7, 0.3, -1.4), P(1.9, 0.1, -0.9), P(0, 3.1, -1.6), P(-1.2, 0.55, 2.9), P(1.2, 0.55, 2.9)], up: 8 * DEG }
    },
  })
  const { node, scene, calm, camera } = d, still = calm ? 0 : 1, m4 = new THREE.Matrix4(), tmp = new V3(), o = new THREE.Object3D()

  // ---------- khán đài ba mặt sân ----------
  const stand = node('khan'), seats: Seat[] = []
  ;[[0, 0, -8.6], [-Math.PI / 2, 3.1, -4.6], [Math.PI / 2, -3.1, -4.6]].forEach(([turn, x, z], side) => {
    const s = side ? stand.clone() : stand
    if (side) stand.parent!.add(s)
    s.position.set(x, 0, z)
    s.rotation.y = turn
    for (let i = 0; i < 4; i++) for (let u = -6.8 + (i % 2) * 0.34; u < 6.9; u += side ? 0.86 : 0.68) {
      if (Math.abs(Math.sin(u * 12.9 + i * 4.1 + side)) <= 0.16) continue
      const a = u + Math.sin(u * 31) * 0.05, b = -(5.7 + i * 0.62)
      seats.push({ x: x + a * Math.cos(turn) + b * Math.sin(turn), y: 0.63 + i * 0.52, z: z - a * Math.sin(turn) + b * Math.cos(turn), turn })
    }
  })
  const crowd = createCrowd(d, seats)
  Object.assign(d.sun.shadow.camera, { top: 9, bottom: -9 })
  d.sun.shadow.camera.updateProjectionMatrix()

  // ---------- bia trên giá, hai lá cờ gió, biển mét ----------
  const rack = node('gia'), flags = [node('co1'), node('co2')], board = { z: BOW.z - FAR, shook: -9 }
  scene.updateMatrixWorld(true)
  for (const f of flags) rack.attach(f)
  for (const m of [10, 15]) {
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.5), new THREE.MeshStandardMaterial({
      roughness: 0.6, transparent: true,
      map: plate(256, 130, x => {
        for (const [inset, r, color] of [[2, 34, '#fff'], [12, 26, '#22336b']] as const) {
          x.fillStyle = color
          x.beginPath()
          x.roundRect(inset, inset, 256 - inset * 2, 130 - inset * 2, r)
          x.fill()
        }
        centered(x, `${m} m`, 78, '#ffe27a', [128, 71])
      }),
    }))
    sign.position.set(2.75, 0.44, BOW.z - m * METRE)
    sign.rotation.y = -0.3
    sign.castShadow = true
    scene.add(sign)
  }

  // ---------- cung, dây cung, tên ----------
  const bow = new THREE.Group(), frame = node('cung'), wood = node('ten'), limbs = [node('canh_t'), node('canh_p')], thread = new THREE.MeshStandardMaterial({ color: 0xfffbe8, roughness: 0.5 })
  const cords = TIPS.map(() => new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 1, 7), thread)), ready = wood.clone()
  wood.removeFromParent()
  for (const x of [frame, ready]) x.position.set(0, 0, 0)
  bow.add(frame, ready, ...cords)
  scene.add(bow)
  const arrows = Array.from({ length: 10 }, (): Arrow => {
    const a = wood.clone()
    a.visible = false
    scene.add(a)
    return { o: a, mode: 'off', f: { range: 0, yaw: 0, wind: 0 }, far: FAR, hit: false, end: 0, t: 0, secs: 1, q: new THREE.Quaternion(), done() {} }
  })
  const want: Aim = { p: 0, yaw: 0 }
  let pulling = 0, drawn = 0, loosed = -9, wind = 0, breeze = 0, turn = -1, follow: Arrow | null = null, cut = true, tan = 0.325
  const place = (a: Arrow, s: number, out: THREE.Vector3) => {
    const at = path(a.f, s / a.far, a.far)
    return out.set(at.x, at.y, BOW.z - at.s)
  }
  /** Đặt mũi tên vào chỗ sau khi bay `s`, đầu tên theo hướng bay. */
  function pose(a: Arrow, s: number) {
    place(a, s, a.o.position)
    a.o.quaternion.setFromUnitVectors(INTO, place(a, s + 0.06, tmp).sub(a.o.position).normalize())
  }
  function stick(a: Arrow) {
    a.mode = 'stuck'
    if (a.hit) {
      rack.position.z = board.z
      rack.updateMatrixWorld(true)
      rack.attach(a.o)
    }
    a.q.copy(a.o.quaternion)
  }
  function loose(a: Arrow, f: Flight, far: number, done: () => void) {
    const end = path(f, 1, far), dx = end.x, dy = end.y - HEIGHT
    scene.attach(a.o)
    a.o.scale.setScalar(1)
    a.o.visible = true
    Object.assign(a, { mode: 'fly', f, far, t: d.now, secs: 0.5 + far * 0.036, hit: Math.hypot(dx, dy) <= RADIUS, end: far + 0.02, done })
    if (!a.hit) { // bay tiếp tới khi chạm cỏ
      let s = 0.5
      while (s < 24 && path(f, s / far, far).y > 0.06) s += 0.05
      a.end = Math.abs(s - far) < 0.3 ? far - 0.25 : s
    }
    pulling = 0
    loosed = d.now
    play('cung')
  }
  function clearArrow(a: Arrow) {
    a.mode = 'off'
    a.o.visible = false
  }

  // ---------- chấm chỉ nửa đầu đường bay, vệt gió ----------
  const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 12, 9), new THREE.MeshBasicMaterial({ toneMapped: false }), DOTS)
  dots.frustumCulled = false
  for (let i = 0; i < DOTS; i++) dots.setColorAt(i, new THREE.Color(i % 2 ? 0xffffff : 0xffd21f))
  scene.add(dots)
  const streaks = Array.from({ length: 12 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.026), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }))
    m.position.y = 0.7 + (i * 37 % 12) / 12 * 2.6
    scene.add(m)
    return { m, u: i / 12, deep: i / 12 }
  })

  const look = new V3()
  /** Đứng sau cung, bay theo tên, rồi đứng ngắm bia. */
  function drive(dt: number) {
    const a = camera.aspect
    let fov = Math.max(0.325, 0.3 / a) * (1 - 0.055) * (1 - 0.07 * drawn), pace = 5
    if (follow && !(calm && follow.mode === 'fly')) {
      const p = follow.o.getWorldPosition(tmp)
      if (follow.mode === 'fly') {
        d.aim.p.set(p.x * 0.8, Math.max(1, p.y + 0.55), p.z + 3)
        look.set(p.x * 0.6, p.y * 0.7 + HEIGHT * 0.3, p.z - 3)
        pace = 9
      } else if (follow.hit) {
        d.aim.p.set(0, 1.95, board.z + 5.6)
        look.set(0, 1.42, board.z)
      } else {
        d.aim.p.set(p.x * 0.7, 1.9, p.z + 5)
        look.set(p.x, 0.5, p.z)
      }
      fov = Math.max(0.325, 0.32 / a)
    } else {
      d.aim.p.set(want.yaw * -1.2, 1.95 + drawn * 0.04, 6.5 + drawn * 0.12)
      look.set(Math.tan(want.yaw) * 2.5, 1.36, board.z)
    }
    d.aim.q.setFromRotationMatrix(m4.lookAt(d.aim.p, look, UP))
    d.pace = pace
    tan = cut ? fov : tan + (fov - tan) * (1 - Math.exp(-dt * 5))
    if (cut) {
      d.eye.p.copy(d.aim.p)
      d.eye.q.copy(d.aim.q)
      cut = false
    }
    camera.fov = Math.atan(tan) * 2 / DEG
    camera.updateProjectionMatrix()
  }
  function moveBow(dt: number, now: number, play: boolean) {
    drawn += (pulling - drawn) * (1 - Math.exp(-dt * (pulling ? 22 : 40)))
    if (!play) want.yaw *= 0.9
    bow.quaternion.slerp(o.quaternion.setFromEuler(o.rotation.set(0.1 + drawn * 0.16, -want.yaw, 0, 'YXZ')), 1 - Math.exp(-dt * 16))
    const g = now - loosed, nock = look.set(0, 0, 0.3 + drawn * 0.78 + (g < 0.5 ? Math.sin(g * 60) * 0.05 * Math.exp(-g * 9) * still : 0))
    cords.forEach((m, i) => {
      tmp.subVectors(nock, TIPS[i])
      m.position.addVectors(nock, TIPS[i]).multiplyScalar(0.5)
      m.scale.set(1, tmp.length(), 1)
      m.quaternion.setFromUnitVectors(UP, tmp.normalize())
    })
    ready.position.set(0, 0.04, nock.z - 1.13)
    ready.visible = !follow && arrows.every(a => a.mode !== 'fly')
    limbs.forEach((l, i) => { l.rotation.y = (i ? 1 : -1) * drawn * 0.16 })
    bow.position.set(0, BOW.y + Math.sin(now * 1.7) * 0.012 * still, BOW.z + (g < 0.3 ? Math.sin(g / 0.3 * Math.PI) * 0.12 * still : 0))
    bow.visible = !play || !follow || calm && follow.mode === 'fly' || follow.o.getWorldPosition(tmp).z > 0.5
  }
  function moveArrows(now: number) {
    for (const a of arrows) {
      if (a.mode === 'fly') {
        const s = Math.min(a.end, a.far * (now - a.t) / a.secs)
        pose(a, s)
        if (s < a.end) continue
        stick(a)
        a.t = now
        if (a.hit) {
          board.shook = now
          play('phap')
        }
        a.done()
      } else if (a.mode === 'stuck') {
        const t = now - a.t, e = Math.exp(-t * 5) * still
        a.o.quaternion.copy(a.q)
        if (t > 1.4) continue
        a.o.rotateX(Math.sin(t * 42) * 0.1 * e)
        a.o.rotateY(Math.cos(t * 38) * 0.07 * e)
      }
    }
  }
  function moveWind(dt: number, now: number, play: boolean) {
    breeze += (wind - breeze) * (1 - Math.exp(-dt * 3))
    const force = Math.abs(breeze), way = Math.sign(breeze) || 1, k = clamp(force / 1.6)
    flags.forEach((f, i) => {
      f.scale.x = way
      f.rotation.z = way * (-(1 - k) * 1.15 + Math.sin(now * (3 + force * 2.2) + i) * 0.07 * k * still)
      f.rotation.y = Math.sin(now * (3.4 + force * 2.5) + i * 2) * (0.1 + 0.1 * k) * still
    })
    for (const s of streaks) {
      s.m.visible = play && force > 0.3 && !calm
      if (!s.m.visible) continue
      s.u += dt * (0.16 + force * 0.16)
      if (s.u > 1) {
        s.u -= 1
        s.m.position.y = 0.6 + Math.random() * 2.8
        s.deep = Math.random()
      }
      s.m.position.x = way * (s.u * 9 - 4.5)
      s.m.position.z = 2 + (board.z - 2) * s.deep
      s.m.scale.x = 0.7 + force * 0.5
      s.m.material.opacity = Math.sin(s.u * Math.PI) * (0.28 + force * 0.14)
    }
  }
  function moveDots(now: number) {
    dots.visible = pulling > 0 && d.look === 'play'
    if (!dots.visible) return
    const f = { range: rangeOf(want.p), yaw: want.yaw, wind: 0 }, L = f.range * METRE * 0.52
    for (let i = 0; i < DOTS; i++) {
      const at = path(f, (0.55 + (L - 0.55) * ((i + (calm ? 0.5 : now * 1.6 % 1)) / DOTS)) / FAR)
      o.position.set(at.x, at.y, BOW.z - at.s)
      o.rotation.set(0, 0, 0)
      o.scale.setScalar(1.25 - i / DOTS * 0.55)
      o.updateMatrix()
      dots.setMatrixAt(i, o.matrix)
    }
    dots.instanceMatrix.needsUpdate = true
  }
  d.run((dt, now) => {
    const play = d.look === 'play', t = now - board.shook
    if (play) drive(dt)
    crowd.tick()
    rack.position.set(0, 0, board.z)
    rack.rotation.x = t < 0.8 ? -Math.sin(t * 26) * 0.035 * Math.exp(-t * 6) * still : 0
    d.sun.position.z = 6.5 + board.z * 0.5
    d.sun.target.position.z = board.z * 0.5
    d.sun.target.updateMatrixWorld()
    moveBow(dt, now, play)
    moveArrows(now)
    moveWind(dt, now, play)
    moveDots(now)
  })

  function burst(at: THREE.Vector3, row: number) {
    const bull = row === 0
    d.ring(at.setZ(board.z + 0.1), bull ? 1.3 : 0.6, bull ? 0xffe14a : 0xffffff, OUT)
    d.sparkle(at, bull ? 26 : 8, RINGS[row], bull ? 2.6 : 1.6)
  }
  function relax() {
    pulling = 0
    want.p = want.yaw = 0
  }
  return {
    set(hist, cond) {
      if (hist.length === turn) return
      if (turn < 0) hist.forEach((h, i) => { // cảnh mới dựng lại: cắm sẵn các mũi đã bắn
        const a = arrows[i]
        Object.assign(a, { f: h, far: FAR, hit: h.row < 5, t: -9 })
        if (!a.hit) return
        scene.attach(a.o)
        a.o.visible = true
        pose(a, FAR + 0.02)
        stick(a)
      })
      for (const a of arrows) if (!a.hit) clearArrow(a)
      turn = hist.length
      wind = cond
      follow = null
      relax()
    },
    aim(a) {
      if (!a) return relax()
      Object.assign(want, a)
      pulling = Math.max(0.05, a.p)
    },
    clock: () => 0,
    play(shot, done) {
      const a = arrows[turn]
      want.yaw = shot.yaw
      loose(a, shot, FAR, () => {
        const at = a.o.getWorldPosition(new V3())
        if (shot.row < 5) burst(at, shot.row)
        else for (let k = 0; k < 9; k++) d.drops.add({ p: at, v: new V3(wild(2), 1.6 + Math.random(), wild(1.4)), g: 7, s: 0.045, life: 0.8, c: k % 2 ? '#6fbf46' : '#a5e070' })
        done()
      })
      follow = a
    },
    react({ row }: Shot, medal) {
      if (row === 0 || medal) {
        crowd.cheer(2.2)
        d.act('Cheer', 2)
      } else if (row < 3) crowd.cheer(0.9)
      if (!medal) return
      d.boom(2, board.z + 1.2)
      d.prize((follow?.o ?? bow).getWorldPosition(new V3()), new V3(0, 2.15, board.z + 2.2))
    },
    cheer() {
      crowd.cheer(2.6)
      d.boom(3, board.z + 1.2)
    },
    wave: s => d.act('Wave', s),
    demo() { // ba mũi liền vào bia, mũi cuối trúng hồng tâm
      const list = [[14.4, 0.055, 1], [16.4, -0.05, 2], [15.1, 0, 0]], far = BOW.z + 1.6
      let i = 0
      board.z = -1.6
      wind = 1
      const go = () => {
        const [range, yaw, row] = list[i]
        pulling = 0.75
        d.at(0.8, () => loose(arrows[i], { range: range / 15 * far / METRE, yaw, wind: 0 }, far, () => {
          burst(arrows[i].o.getWorldPosition(new V3()), row)
          if (++i < list.length) return d.at(0.8, go)
          d.boom(2.6)
          crowd.cheer(2.6)
          if (!calm) d.at(3.2, () => {
            arrows.forEach(clearArrow)
            i = 0
            d.at(1, go)
          })
        }))
      }
      d.act('Wave', 2)
      d.at(1.2, go)
    },
    show(look) {
      turn = -1
      wind = breeze = 0
      follow = null
      cut = true
      board.z = BOW.z - FAR
      relax()
      for (const a of arrows) {
        clearArrow(a)
        a.hit = false
      }
      d.pace = 5
      d.show(look)
    },
    dispose: d.dispose,
  }
}
