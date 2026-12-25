import * as THREE from 'three'
import { play } from '@/sound/sound'
import { any, centered, clamp, createDiorama, DEG, plate, UP, V3, wild } from '@/stall/diorama'
import type { Live } from '@/stall/SceneSlot'
import type { GuessView } from '@/stall/view'
import { SIDES } from './look'
import type { Side } from './rules'

// Khớp với model (design/tro-06-sap-ngua/build.py): mặt trống nghiêng TILT, mặt trống đồng ở BRONZE.
const TILT = 55 * DEG, BRONZE = new V3(0, 0.66, 1.05), FACE = new V3(0, Math.cos(TILT), Math.sin(TILT))
/** Ba lần nảy: cao bao nhiêu, trong bao lâu. */
const HOPS = [[2.15, 0.98], [0.38, 0.4], [0.08, 0.18]] as const, FLY = 1.56
const SHOWN = new V3(0, 1.72, 1.9), RX = new V3(1, 0, 0)

const picture = (svg: string) => new Promise<HTMLImageElement>((ok, bad) => {
  const i = new Image()
  i.onload = () => ok(i)
  i.onerror = bad
  i.src = 'data:image/svg+xml,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" '))
})

/** Sân đình: hai trống để đoán, đồng xu bật tung từ trống đồng. */
export async function createCoinScene(host: HTMLElement, onLost: () => void): Promise<GuessView<Side> & Live> {
  const d = await createDiorama(host, {
    model: 'coin', onLost, paper: 2.6,
    shot(look, w, h) {
      const play = look === 'play', wide = w >= h
      for (const c of d.cannons) c.visible = play
      d.hero.position.set(play || !wide ? 0 : -2.9, 0, play ? -0.55 : wide ? 0.5 : -0.7)
      d.hero.scale.setScalar(play ? 0.92 : 1)
      d.hero.rotation.y = !play && wide ? 0.35 : 0
      if (play) return { see: [new V3(-2.32, 0.1, 1.9), new V3(2.32, 0.1, 1.9), new V3(-2.2, 1.7, 1.6), new V3(2.2, 1.7, 1.6), new V3(0, 0, 2), new V3(0, w / h < 0.95 ? 3.3 : 3.1, 0.4)], up: 13 * DEG, inset: { top: 4, b: 6 } }
      return wide
        ? { see: [new V3(-3.4, 0, 0.9), new V3(2.7, 0, 1.9), new V3(0, 0, 2.2), new V3(0, 3.4, 0.5)], up: 9 * DEG, side: -0.12 }
        : { see: [new V3(-2.35, 0.1, 1.9), new V3(2.35, 0.1, 1.9), new V3(0, 0, 2.2), new V3(0, 3.5, 0.5)], up: 9 * DEG }
    },
  })
  const { node, calm, canvas } = d, pictures = await Promise.all(SIDES.map(s => picture(s.icon)))
  d.cannons[0].position.set(-2.7, 0.1, 2.3)
  d.cannons[1].position.set(3.15, 0.1, 2.8)

  // ---------- hai trống ----------
  const drums = SIDES.map((s, i) => {
    const map = plate(512, 512, x => {
      x.strokeStyle = s.color
      x.lineWidth = 12
      x.beginPath()
      x.arc(256, 256, 232, 0, 7)
      x.stroke()
      x.drawImage(pictures[i], 146, 62, 220, 220)
      centered(x, s.name, 150, s.deep, [256, 372])
    })
    const k = 'lr'[i], skin = node(`mat_${k}`), stick = node(`dui_${k}`), label = new THREE.Mesh(new THREE.CircleGeometry(0.5, 48), new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 }))
    skin.add(label)
    label.rotation.x = -(Math.PI / 2 - TILT)
    label.position.copy(FACE).multiplyScalar(0.045)
    label.receiveShadow = true
    return { i, o: node(`trong_${k}`), skin, stick, skin0: skin.position.clone(), stick0: stick.quaternion.clone(), hit: -9, wind: 0, over: 0, on: null as (() => void) | null }
  })
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.46), new THREE.MeshStandardMaterial({ map: plate(760, 184, x => centered(x, 'Hội Làng', 150, '#ffd35c', [380, 104])), transparent: true, roughness: 0.5 }))
  sign.position.set(0, 2.5, -3.335)
  d.scene.add(sign)

  const low = new V3(), axis = new V3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), bronze = node('dong'), coin = node('xu')
  const flags = [1, 2, 3, 4].map(i => node(`co${i}`)), hens = [1, 2, 3].map(i => node(`ga${i}`))
  let bronzeHit = -9, open = false, wait: ((side: number) => void) | null = null

  /** Dùi giơ lên rồi nện xuống, `on` chạy đúng lúc chạm mặt trống. */
  function strike(i: number, on?: () => void) {
    const m = drums[i]
    m.wind = d.now
    m.on = () => {
      play('trong')
      low.copy(m.o.position).addScaledVector(FACE, 0.55)
      d.ring(low, 1, SIDES[i].color, FACE)
      d.sparkle(low.clone(), 16, SIDES[i].color, 2)
      on?.()
    }
  }
  function drumTick(now: number) {
    for (const m of drums) {
      const t = now - m.hit, amp = Math.exp(-t * 7), shake = calm || t > 2 ? 0 : Math.sin(t * 55) * amp, beat = open && !calm ? Math.max(0, Math.sin(now * 5 + m.i * Math.PI)) * 0.022 : 0
      m.skin.scale.setScalar(1 + shake * 0.05)
      m.skin.position.copy(m.skin0).addScaledVector(FACE, shake * 0.05)
      m.o.scale.setScalar(1 + beat + m.over * 0.05 + (t < 1 ? amp * 0.05 : 0))
      const wind = m.wind ? clamp((now - m.wind) / 0.16) : 1, up = open || t > 0.5 ? 0.95 + (calm ? 0 : Math.sin(now * 3 + m.i * 2) * 0.06) + m.over * 0.15 : 0.95 * Math.min(1, t * 3.2)
      axis.set(1, 0, m.i ? 0.75 : -0.75).normalize()
      m.stick.quaternion.setFromAxisAngle(axis, wind < 1 ? -1.25 * (1 - wind) : -up).multiply(m.stick0)
      if (m.wind && wind >= 1) {
        m.wind = 0
        m.hit = now
        const on = m.on
        m.on = null
        on?.()
      }
    }
    const g = now - bronzeHit
    bronze.scale.y = 1 - (calm || g > 1 ? 0 : Math.exp(-g * 9) * Math.cos(g * 40) * 0.06)
  }

  // ---------- đồng xu ----------
  const xu = { side: 1 as Side, want: 0, lift: 0, yaw: 0 }
  let toss: { t: number; hop: number; spins: number; then(): void } | null = null
  function launch(side: Side, then: () => void) {
    toss = { t: 0, hop: 0, spins: xu.side === side ? 8 : 7, then }
    Object.assign(xu, { side, want: 0, lift: 0, yaw: wild(0.5) })
  }
  function coinTick(dt: number, now: number) {
    let y = 0, turn = 0, tilt = 0
    if (toss) {
      toss.t += dt
      let t = toss.t, h = 0
      for (; h < HOPS.length; h++) {
        const [height, secs] = HOPS[h]
        if (t < secs) { y = 4 * height * (t / secs) * (1 - t / secs); break }
        t -= secs
      }
      const k = clamp(toss.t / HOPS[0][1])
      turn = -(1 - k) * toss.spins * Math.PI
      if (h > 0) tilt = Math.exp(-(toss.t - HOPS[0][1]) * 3.4) * 0.5 // lảo đảo rồi nằm yên
      if (h > toss.hop) {
        toss.hop = h
        if (h < 3) {
          low.copy(BRONZE).setY(BRONZE.y + 0.04)
          play('keng')
          d.ring(low, [0, 1.4, 0.9][h], 0xffe08a)
          d.sparkle(low.clone(), 14 / h, '#ffd23a', 1.8)
          bronzeHit = now
        }
      }
      if (!calm && k < 0.55 && Math.random() < 0.5) d.stars.add({ p: coin.position, v: low.set(wild(0.5), -0.3, wild(0.5)), g: 0.6, life: 0.7, s: 0.05 + Math.random() * 0.04, c: any(['#ffd23a', '#fff6c8', SIDES[xu.side].color]) })
      if (toss.t > FLY + 0.1) {
        const { then } = toss
        toss = null
        then()
      }
    }
    xu.lift += (xu.want - xu.lift) * (1 - Math.exp(-dt * 9))
    coin.position.copy(BRONZE)
    coin.position.y += 0.045 + y + tilt * 0.18
    coin.quaternion.setFromAxisAngle(UP, xu.yaw).multiply(q2.setFromAxisAngle(RX, xu.side ? 0 : Math.PI))
    if (turn) coin.quaternion.premultiply(q2.setFromAxisAngle(RX, turn))
    if (tilt) coin.quaternion.premultiply(q2.setFromAxisAngle(axis.set(Math.cos(now * 26), 0, Math.sin(now * 26)), tilt * 0.5))
    if (xu.lift > 0.002) { // bay tới gần cho em xem mặt vừa ra
      coin.position.lerp(SHOWN, xu.lift)
      coin.quaternion.slerp(q1.copy(d.camera.quaternion).multiply(q2.setFromAxisAngle(RX, xu.side ? Math.PI / 2 : -Math.PI / 2)), xu.lift)
      if (!calm) coin.rotateZ(Math.sin(now * 2.2) * 0.1 * xu.lift)
    }
    coin.scale.setScalar(1 + xu.lift * 0.3)
  }

  d.run((dt, now) => {
    if (!calm) {
      flags.forEach((o, i) => o.rotation.set(o.rotation.x, Math.sin(now * 1.7 + i + 1) * 0.28, Math.sin(now * 2.3 + (i + 1) * 2) * 0.04))
      hens.forEach((o, i) => { o.rotation.x = Math.max(0, Math.sin(now * 1.3 + (i + 1) * 2.1)) ** 8 * Math.abs(Math.sin(now * 9)) * 0.7 })
    }
    drumTick(now)
    coinTick(dt, now)
  })

  // ---------- chạm thẳng vào trống ----------
  const under = (e: PointerEvent | MouseEvent) => drums.findIndex(m => {
    const [x, y] = d.project(low.copy(m.o.position).addScaledVector(FACE, 0.4)), [edge] = d.project(low.setX(low.x + 0.68))
    return Math.hypot(e.clientX - x, e.clientY - y) < Math.max(34, Math.abs(edge - x))
  })
  const hint = (side: number | null) => drums.forEach(m => { m.over = m.i === side ? 1 : 0 })
  canvas.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return
    const i = open ? under(e) : -1
    canvas.style.cursor = i >= 0 ? 'pointer' : ''
    if (open) hint(i)
  })
  canvas.addEventListener('click', e => {
    const i = under(e)
    if (i >= 0) wait?.(i)
  })
  function reset() {
    toss = null
    xu.want = xu.lift = 0
    for (const m of drums) Object.assign(m, { wind: 0, on: null, over: 0 })
  }
  return {
    ask(pick) {
      wait = pick
      open = !!pick
      if (!pick) { hint(null); canvas.style.cursor = '' }
    },
    hint,
    play(side, guess, on) {
      reset()
      strike(guess, () => {
        on.cry('Tùng!')
        launch(side, () => {
          xu.want = 1
          d.at(0.42, on.done)
        })
      })
    },
    react({ row, ok, medal }) {
      if (!ok) return
      d.glow()
      drums[row].hit = d.now
      d.sparkle(coin.position.clone(), 26, '#ffd23a', 2.8)
      if (medal) {
        d.boom(2.6)
        d.prize(coin.position, new V3(0, 2.55, 2))
      } else d.act('Cheer', 1.6)
    },
    rest() { xu.want = 0 },
    cheer: () => d.boom(3),
    wave: s => d.act('Wave', s),
    demo() {
      let side: Side = 1
      const go = () => {
        d.act('Wave', 1.4)
        strike(side, () => launch(side, () => {
          xu.want = 1
          d.at(0.4, () => { d.glow(); d.boom(2.2); d.sparkle(coin.position.clone(), 26, '#ffd23a', 2.8) })
          if (!calm) d.at(3, () => {
            xu.want = 0
            side = side ? 0 : 1
            d.at(1, go)
          })
        }))
      }
      d.act('Wave', 2)
      d.at(0.8, go)
    },
    show(look) {
      reset()
      d.show(look)
    },
    dispose: d.dispose,
  }
}
