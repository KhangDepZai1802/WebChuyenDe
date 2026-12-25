import * as THREE from 'three'
import { play } from '@/sound/sound'
import { clamp, createDiorama, DEG, ease, out3, plate, V3, wild } from '@/stall/diorama'
import type { Live } from '@/stall/SceneSlot'
import { createCrowd, seatsBehind } from '@/stall/stadium'
import type { KickView } from './look'
import type { Kick } from './rules'

// Khớp với model (design/tro-10-luan-luu/build.py): nửa bề rộng, chiều cao, vạch khung thành, lưới sâu bao nhiêu, chấm phạt đền.
const W = 2.45, H = 2.15, GOAL = -1.6, DEEP = 1.05, SPOT = new V3(0, 0.27, 2.6), FRONT = new V3(0, 0, 1)
const P = (x: number, y: number, z: number) => new V3(x, y, z)
/** Lưới lùi sau vạch bao nhiêu ở độ cao `y`. */
const sag = (y: number) => (y > H - 0.06 ? DEEP * 0.55 * (H - y) / 0.06 : DEEP - DEEP * 0.45 * y / (H - 0.06))

/** Lưới ba mặt co giãn: bóng chạm vào thì phồng ra sau rồi rung lại. */
function createNet(scene: THREE.Scene, calm: boolean) {
  const map = plate(64, 64, x => {
    x.strokeStyle = '#fff'
    x.lineWidth = 7
    x.strokeRect(0, 0, 64, 64)
  })
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  const back = (u: number, v: number): [number, number, number] => {
    const k = v * 1.18, x = (u - 0.5) * 2 * W, y = k * (H - 0.06)
    return k < 1 ? [x, y, GOAL - sag(y)] : [x, H - 0.06 + (k - 1) / 0.18 * 0.06, GOAL - DEEP * 0.55 * (1 - (k - 1) / 0.18)]
  }
  const side = (x: number) => (u: number, v: number): [number, number, number] => [x, v * (H - 0.05), GOAL - u * sag(v * (H - 0.06))]
  const faces = ([[back, 30, 20, 26, 14], [side(-W), 6, 14, 5, 11], [side(W), 6, 14, 5, 11]] as const).map(([at, a, b, ru, rv]) => {
    const g = new THREE.PlaneGeometry(1, 1, a, b), p = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv
    for (let i = 0; i < p.count; i++) p.setXYZ(i, ...at(uv.getX(i), uv.getY(i)))
    for (let i = 0; i < p.count; i++) uv.setXY(i, uv.getX(i) * ru, uv.getY(i) * rv)
    scene.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false })))
    return { p, rest: (p.array as Float32Array).slice() }
  })
  const hit = new V3()
  let at = -9, moving = false
  return {
    bulge(p: THREE.Vector3, now: number) {
      hit.copy(p)
      at = now
    },
    calmDown() { at = -9 },
    tick(now: number) {
      const t = now - at, on = t < 2.2
      if (!on && !moving) return
      moving = on
      const e = on ? 0.42 * Math.exp(-t * 2.6) * Math.cos(t * 11) * Math.min(1, t * 14) * (calm ? 0.4 : 1) : 0
      for (const { p, rest } of faces) {
        for (let i = 0; i < p.count; i++) {
          const x = rest[i * 3], y = rest[i * 3 + 1], z = rest[i * 3 + 2], q = Math.exp(-((x - hit.x) ** 2 + (y - hit.y) ** 2 + (z - hit.z) ** 2) / 0.55) * e
          p.setXYZ(i, x, y + q * 0.15, z - q)
        }
        p.needsUpdate = true
      }
    },
  }
}

/** Khung thành: Tí Nghé sút, thủ môn gấu trúc bay người. */
export async function createGoalScene(host: HTMLElement, onLost: () => void): Promise<KickView & Live> {
  let running = true // Tí Nghé chạy đà, hay đứng chào ở poster ngang
  const runUp = new V3(-1.3, 0, 2.7), plant = new V3(-0.52, 0, 2.72)
  const d = await createDiorama(host, {
    model: 'goal', onLost, paper: 2.6,
    shot(look, w, h) {
      const play = look === 'play', wide = w >= h
      for (const c of d.cannons) c.visible = false
      node('co1').visible = play
      running = play || !wide
      d.hero.scale.setScalar(play ? (w / h > 1.1 ? 0.56 : 0.5) : running ? 0.62 : 0.92)
      if (!running) {
        d.hero.position.set(-2.9, 0, 1)
        d.hero.rotation.set(0, 0.45, 0)
      }
      if (play) return { see: [P(-W - 0.15, 0.1, GOAL), P(W + 0.15, 0.1, GOAL), P(0, H + 0.42, GOAL), P(-1.72, 0, 2.9), P(1.72, 0, 2.9)], up: 13 * DEG, inset: { top: 4, b: 4 } }
      return wide
        ? { see: [P(-3.4, 0, 1), P(W + 0.1, 0, GOAL), P(W + 0.1, H + 0.1, GOAL), P(-W, H + 0.1, GOAL), P(0.3, 0, 3)], up: 9 * DEG, side: -0.2 }
        : { see: [P(-W - 0.1, 0.1, GOAL), P(W + 0.1, 0.1, GOAL), P(0, H + 0.1, GOAL), P(-1.2, 0, 3.1), P(0.6, 0, 3.2)], up: 9 * DEG }
    },
  })
  const { node, scene, canvas, calm } = d, still = calm ? 0 : 1, crowd = createCrowd(d, seatsBehind(5, 6)), net = createNet(scene, calm)

  // ---------- ba vòng ngắm trong khung thành ----------
  const mark = plate(256, 256, x => {
    x.lineCap = 'round'
    x.fillStyle = 'rgba(255,238,150,.22)'
    x.beginPath()
    x.arc(128, 128, 112, 0, 7)
    x.fill()
    x.setLineDash([38, 30])
    for (const [width, color] of [[34, 'rgba(34,51,107,.55)'], [20, '#fff']] as const) {
      x.lineWidth = width
      x.strokeStyle = color
      x.beginPath()
      x.arc(128, 128, 106, 0, 7)
      x.stroke()
    }
  })
  const aims = [-1.62, 0, 1.62].map((x, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 1.24), new THREE.MeshBasicMaterial({ map: mark, transparent: true, depthWrite: false, toneMapped: false }))
    m.position.set(x, i === 1 ? 0.62 : 1.08, i === 1 ? -0.8 : -1.5)
    m.renderOrder = 9
    m.visible = false
    scene.add(m)
    return m
  })
  let pick: ((to: number) => void) | null = null, hot: number | null = null
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(FRONT, 1.5), at = new V3()
  function wayAt(e: MouseEvent) {
    const r = canvas.getBoundingClientRect()
    ray.setFromCamera(new THREE.Vector2((e.clientX - r.x) / r.width * 2 - 1, 1 - (e.clientY - r.y) / r.height * 2), d.camera)
    if (!ray.ray.intersectPlane(plane, at) || Math.abs(at.x) > W + 0.3 || at.y < -0.1 || at.y > H + 0.4) return null
    return at.x < -0.8 ? 0 : at.x > 0.8 ? 2 : 1
  }
  canvas.addEventListener('pointermove', e => {
    if (!pick || e.pointerType === 'touch') return
    hot = wayAt(e)
    canvas.style.cursor = hot === null ? '' : 'pointer'
  })
  canvas.addEventListener('click', e => {
    const to = pick && wayAt(e)
    if (to !== null) pick?.(to)
  })

  // ---------- thủ môn: chờ thì nhún và vẫy găng, rồi bay, chặn được thì mừng, thua thì cúi đầu ----------
  const panda = node('gau'), eyes = node('gau_mat'), head = node('gau_dau'), hands = [node('gau_tay_l'), node('gau_tay_r')], ears = [node('gau_tai_l'), node('gau_tai_r')], ball = node('bong'), eyeX = eyes.position.x
  const dive = { side: 0, at: -99, saved: false, back: -99 }
  let blink = 2
  function moveKeeper(now: number) {
    const t = now - dive.at, idle = t < 0 || t > 90, { side, saved } = dive, up = dive.back > dive.at
    let x = 0, y = 0, tilt = 0, tall = 1
    if (idle) {
      const s = Math.sin(now * 2.1)
      x = s * 0.22 * still
      y = Math.abs(Math.sin(now * 4.2)) * 0.07 * still
      tilt = -s * 0.05 * still
      tall = 1 - Math.abs(Math.cos(now * 4.2)) * 0.03 * still
    } else {
      const k = out3(clamp(t / 0.42)), fall = clamp((t - 0.46) / 0.34) ** 2, hop = Math.sin(clamp(t / 0.62) * Math.PI)
      if (side) {
        x = side * (0.18 * k + 0.12 * fall)
        y = 0.4 * Math.sin(Math.min(1, t / 0.46) * Math.PI / 2) * (1 - fall) + 0.3 * fall
        tilt = -side * (0.88 * k + 0.62 * fall)
      } else {
        y = hop * 0.42
        tall = 1 + 0.05 * hop - (saved ? 0 : clamp((t - 0.8) / 0.3) * 0.1)
        if (saved && t > 0.8) y += Math.abs(Math.sin((t - 0.8) * 7)) * 0.22 * still * clamp((2.6 - t) / 0.5)
      }
      const v = clamp((now - dive.back) / 0.45)
      if (up && v > 0) {
        const e = ease(v)
        x *= 1 - e
        tilt *= 1 - e
        y = y * (1 - e) + Math.sin(e * Math.PI) * 0.25
        if (v >= 1) dive.at = -99
      }
    }
    const reach = idle ? 0 : out3(clamp(t / 0.3)) * (1 - clamp((t - 0.9) / 0.5)), sad = idle || saved ? 0 : clamp((t - 0.9) / 0.4) * (1 - (up ? clamp((now - dive.back) / 0.4) : 0)), glad = !idle && saved && t > 0.9
    hands.forEach((o, i) => {
      o.rotation.z = (i ? -1 : 1) * ((Math.sin(now * 4.2 + i * 1.2) * 0.16 + (glad ? Math.sin(now * 13) * 0.2 : 0)) * still + reach * 0.42 - sad * 1.15)
      o.rotation.x = Math.sin(now * 2.1 + i) * 0.08 * still
    })
    head.rotation.set(sad * 0.34 + Math.sin(now * 4.2) * 0.02 * still, 0, Math.sin(now * 2.1 + 0.5) * 0.07 * still - tilt * 0.28)
    ears.forEach((o, i) => { o.rotation.z = (i ? -1 : 1) * Math.max(0, Math.sin(now * 2.7 + i * 0.5) - 0.75) * 1.1 * still })
    if (now > blink) blink = now + 1.8 + Math.random() * 2.6
    eyes.scale.y = blink - now < 0.13 && !calm ? 0.1 : 1
    eyes.position.x = eyeX + Math.max(-0.018, Math.min(0.018, (ball.position.x - x) * 0.02))
    panda.position.set(x, y, GOAL + 0.3)
    panda.rotation.z = tilt
    panda.scale.set(2 - tall, tall, 2 - tall).multiplyScalar(0.97)
  }

  // ---------- bóng: bay tới đích, rồi rơi trong lưới hoặc nảy ra ----------
  const shot = { mode: 'rest' as 'rest' | 'fly' | 'drop' | 'place', t: 0, to: new V3(), v: new V3(), bend: 0, goal: false }, was = new V3(), axis = new V3()
  function moveBall(dt: number, now: number) {
    was.copy(ball.position)
    if (shot.mode === 'fly') {
      const k = clamp((now - shot.t) / 0.52), arc = Math.sin(k * Math.PI)
      ball.position.lerpVectors(SPOT, shot.to, k)
      ball.position.y += arc * 0.34
      ball.position.x += arc * shot.bend * 0.28
      if (k >= 1) {
        shot.mode = 'drop'
        if (shot.goal) {
          net.bulge(shot.to, now)
          shot.v.set(shot.to.x * -0.12, 0.3, 0.9)
        } else shot.v.set(shot.bend * 0.9 + wild(0.3), 2.6, 3)
      }
    } else if (shot.mode === 'drop') {
      const { v } = shot, p = ball.position, f = Math.exp(-dt * 0.9)
      v.y -= 9 * dt
      p.addScaledVector(v, dt)
      v.x *= f
      v.z *= f
      if (p.y < 0.27) {
        p.y = 0.27
        v.y = Math.abs(v.y) > 0.6 ? Math.abs(v.y) * 0.52 : 0
        v.x *= 0.8
        v.z *= 0.8
      }
      if (shot.goal) {
        p.z = Math.max(p.z, GOAL - sag(Math.min(H, p.y)) + 0.3)
        if (p.z > GOAL - 0.3) {
          p.z = GOAL - 0.3
          v.z *= -0.4
        }
      }
    } else if (shot.mode === 'place') {
      const k = clamp((now - shot.t) / 0.5)
      ball.position.copy(SPOT)
      ball.position.y += (1 - k) ** 2 * 1.4 + Math.abs(Math.sin(k * 6)) * 0.12 * (1 - k)
      ball.scale.setScalar(out3(clamp(k * 2.5)))
      if (k >= 1) shot.mode = 'rest'
      return
    }
    was.sub(ball.position)
    const far = Math.hypot(was.x, was.z)
    if (far > 1e-4) ball.rotateOnWorldAxis(axis.set(-was.z, 0, was.x).normalize(), Math.min(0.5, far / 0.27))
  }
  function place() {
    Object.assign(shot, { mode: 'place', t: d.now })
    if (dive.at > 0) dive.back = d.now
  }

  // ---------- Tí Nghé chạy đà rồi sút ----------
  let runAt = -9
  function moveHero(now: number) {
    if (!running) return
    const t = now - runAt, go = clamp(t / 0.36), back = clamp((t - 0.5) / 0.34), swing = clamp((t - 0.28) / 0.12) * clamp((0.62 - t) / 0.2)
    d.hero.position.lerpVectors(runUp, plant, ease(go) * (1 - ease(back)))
    d.hero.position.y = go < 1 ? Math.abs(Math.sin(go * Math.PI * 2)) * 0.1 : 0
    d.hero.rotation.set(-0.3 * swing, 0.75 + 1.7 * clamp(t / 0.16) * (1 - ease(back)), 0, 'YXZ')
  }

  d.run((dt, now) => {
    crowd.tick()
    moveKeeper(now)
    moveBall(dt, now)
    net.tick(now)
    moveHero(now)
    aims.forEach((m, i) => {
      m.visible = !!pick
      m.scale.setScalar((i === 1 ? 0.84 : 1) + (hot === i ? 0.1 : 0) + Math.sin(now * 3.4 - i * 0.7) * 0.04 * still)
      m.rotation.z = now * 0.35 * still
      m.material.opacity = hot === i ? 1 : 0.82
      m.material.color.set(hot === i ? 0xffe14a : 0xffffff)
    })
    for (const i of [1, 2]) {
      node(`co${i}`).scale.x = i === 1 ? -1 : 1
      node(`co${i}`).rotation.y = Math.sin(now * 1.9 + i) * 0.3 * still
    }
  })

  function strike({ to, dive: way }: Kick, done: () => void) {
    const side = to - 1, goal = to !== way
    runAt = d.now
    d.at(0.32, () => {
      play('da')
      Object.assign(shot, { mode: 'fly', t: d.now, bend: side, goal })
      Object.assign(dive, { side: way - 1, saved: !goal })
      d.at(0.08, () => { dive.at = d.now })
      if (goal) {
        shot.to.set(side ? side * (1.45 + Math.random() * 0.6) : wild(0.5), 0.5 + Math.random(), 0)
        shot.to.z = GOAL - sag(shot.to.y) + 0.16
      } else shot.to.set(side * 1.84, side ? 0.84 : 1.02, GOAL + (side ? 0.52 : 0.82))
      d.sparkle(SPOT.clone().setY(0.2), 6, '#d9f5a8', 1.2)
      d.at(0.52, () => {
        if (!goal) play('phap')
        d.ring(shot.to.clone().setZ(shot.to.z + 0.1), goal ? 1.1 : 0.7, goal ? 0xffe14a : 0xff8a5c, FRONT)
        d.sparkle(shot.to, goal ? 20 : 12, goal ? '#ffc62e' : '#ff8a5c', 2.2)
        done()
      })
    })
  }
  let turn = -1
  return {
    set(hist) {
      if (hist.length === turn) return
      turn = hist.length
      place()
    },
    ask(f) {
      pick = f
      hot = null
      canvas.style.cursor = ''
    },
    hint: to => { hot = to },
    play: strike,
    react({ to, dive: way }, medal) {
      if (to === way) return
      crowd.cheer(medal ? 2.4 : 1.6)
      if (!medal) return d.act('Cheer', 1.8)
      d.boom(1.8)
      d.prize(shot.to, new V3(0, 1.75, 1.2))
    },
    cheer() {
      crowd.cheer(2.6)
      d.boom(3)
    },
    wave: s => d.act('Wave', s),
    demo() { // vào lưới hai cú, rồi gấu trúc chặn được một cú
      const list: Kick[] = [{ to: 2, dive: 0 }, { to: 0, dive: 2 }, { to: 2, dive: 2 }]
      let k = 0
      const go = () => {
        const kick = list[k++ % list.length]
        strike(kick, () => {
          if (kick.to !== kick.dive) {
            crowd.cheer(2.2)
            d.boom(2)
          }
          if (!calm) d.at(2.4, () => {
            place()
            d.at(1.6, go)
          })
        })
      }
      d.act('Wave', 2)
      d.at(1.6, go)
    },
    show(look) {
      turn = -1
      runAt = -9
      Object.assign(dive, { at: -99, back: -99 })
      net.calmDown()
      shot.mode = 'rest'
      ball.position.copy(SPOT)
      ball.scale.setScalar(1)
      d.show(look)
    },
    dispose: d.dispose,
  }
}
