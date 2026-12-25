import * as THREE from 'three'
import { play } from '@/sound/sound'
import type { Live } from '@/stall/SceneSlot'
import { createClassroom, eachMesh, type AnyMesh } from '@/stall/classroom'
import { isCalm } from '@/three/quality'
import { POOL } from './rules'
import type { BoxView } from './view'

const V3 = THREE.Vector3
// Khớp với model: chuông kính tâm C, bán kính R, sàn ở FLOOR, miệng ở TOP (design/tro-02-boc-banh/build.py).
const C = new V3(0, 1.82, 0), R = 1.25, FLOOR = 1.12, TOP = 3, BALL = 0.3
const SHOW = new V3(0, 1.9, 2.25), BIG = 1.75
const HUES = [0x2f86f0, 0xf23b4b, 0x8a4fe0, 0xffc928]
const EMPTY = -1.3, FULL = 1.3 // mức màu dâng trong quả banh
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2)
const wild = (n: number) => (Math.random() - 0.5) * n

/** Mặt banh xám có dấu hỏi trắng. */
async function questionMark(anisotropy: number) {
  const c = document.createElement('canvas'), x = c.getContext('2d')!
  c.width = c.height = 256
  x.fillStyle = '#8d95b0'
  x.fillRect(0, 0, 256, 256)
  x.font = '800 225px "Baloo 2 Variable", sans-serif'
  await document.fonts.load(x.font, '?').catch(() => {})
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.fillStyle = '#fff'
  x.fillText('?', 128, 146)
  return Object.assign(new THREE.CanvasTexture(c), { colorSpace: THREE.SRGBColorSpace, anisotropy: Math.min(4, anisotropy) })
}
/** Khối lập phương thổi tròn: sáu mặt đều có dấu hỏi, lăn kiểu gì cũng thấy. */
function ballShape() {
  const g = new THREE.BoxGeometry(1, 1, 1, 12, 12, 12), p = g.attributes.position, n = g.attributes.normal, v = new V3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize()
    n.setXYZ(i, v.x, v.y, v.z)
    p.setXYZ(i, v.x * BALL, v.y * BALL, v.z * BALL)
  }
  return g
}
function paint(map: THREE.Texture) {
  const u = { uLevel: { value: EMPTY }, uTint: { value: new THREE.Color() }, uHot: { value: 0 }, uTime: { value: 0 } }
  const m = new THREE.MeshStandardMaterial({ map, roughness: 0.26 })
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vUp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvUp = normalize(mat3(modelMatrix) * normal);')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vUp; uniform float uLevel, uHot, uTime; uniform vec3 uTint;')
      // màu dâng từ dưới lên như rót nước, mép nước gợn sóng
      .replace('#include <map_fragment>', `#include <map_fragment>
        float h = uLevel - vUp.y + .05 * sin(vUp.x * 8. + uTime * 6.) + .03 * sin(vUp.z * 11. - uTime * 5.);
        diffuseColor.rgb = mix(diffuseColor.rgb, uTint, smoothstep(-.015, .015, h));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.), .75 * smoothstep(.07, .0, abs(h)) * step(-1.15, uLevel) * step(uLevel, 1.15));`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1., .8, .3) * uHot * (.12 + .9 * pow(1. - abs(dot(normalize(vViewPosition), normal)), 1.6));')
  }
  return { m, u }
}
/** Kính: nhìn thẳng thì trong, nhìn nghiêng thì trắng, giữ lại đốm sáng. */
function glass() {
  const m = new THREE.MeshStandardMaterial({ color: 0xf4fdff, transparent: true, roughness: 0.06, depthWrite: false, envMapIntensity: 1.5 })
  m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'diffuseColor.a = mix(.05, .62, pow(1. - abs(dot(normalize(vViewPosition), normal)), 2.4)) + .5 * smoothstep(1.2, 2.4, max(outgoingLight.r, outgoingLight.b));\n#include <opaque_fragment>')
  }
  return m
}

type Ball = { mesh: AnyMesh; u: ReturnType<typeof paint>['u']; p: THREE.Vector3; v: THREE.Vector3; w: THREE.Vector3 }

/** Lớp học có máy bốc banh. Banh văng theo va chạm thật. */
export async function createBoxScene(host: HTMLElement, onLost: () => void): Promise<BoxView & Live> {
  const room = await createClassroom(host, {
    model: 'balls',
    onLost,
    lift: 0.13,
    tall: [4.1, 1.55],
    framing(look, aspect, height) {
      const wide = aspect >= 1
      if (look === 'play') return {
        see: !wide ? [4.1, 4, 0.15, 1.98] : height < 330 ? [4.6, 3.55, 0.4, 1.8] : aspect > 1.5 ? [5.6, 3.9, 0.5, 1.95] : [5.2, 4.3, 0.5, 1.95],
        hero: [wide ? 2.3 : 1.66, 1, wide ? 0.92 : 0.66, -0.42],
      }
      return wide ? { see: [8.6, 4.7, 0, 2.05], hero: [2.25, 0.9, 1, -0.42] } : { see: [4.1, 7.6, 0, 1.6], hero: [-1.2, 2, 0.8, 0.38] }
    },
    prize: k => [SHOW.x, SHOW.y + k, SHOW.z + 0.1 + k * 0.35, 0.15 + k * 0.6],
  })
  const { canvas, camera } = room, calm = isCalm()
  const machine = room.node('may'), lid = room.node('lid'), knob = room.node('knob'), knobAxis = new V3(0.669, 0, 0.743), clear = glass()
  eachMesh(room.set, m => {
    if (m.material.name !== 'Glass') return
    m.material = clear
    m.castShadow = m.receiveShadow = false
    m.renderOrder = 5
  })
  // cảnh hội chợ ngoài cửa sổ: nắng trong phòng chiếu từ trước ra sau nên không cho đổ bóng, kẻo trời bị tối
  const outside = room.node('ngoai'), wheel = room.node('dq_out'), balloon = room.node('kk_out'), stars = [room.node('star_1'), room.node('star_2')], high = balloon.position.y
  eachMesh(outside, m => {
    m.castShadow = m.receiveShadow = false
    m.material = Object.assign(m.material.clone(), { envMapIntensity: 2.1 }) // ngoài trời sáng hơn trong phòng
  })
  const mark = await questionMark(room.maxAnisotropy), shape = ballShape()
  const balls = POOL.map((_, i): Ball => {
    const { m, u } = paint(mark), mesh: AnyMesh = new THREE.Mesh(shape, m), a = i * 2 * Math.PI / 7, r = i ? 0.72 : 0
    mesh.castShadow = mesh.receiveShadow = true
    room.scene.add(mesh)
    return { mesh, u, p: new V3(r * Math.sin(a), FLOOR + BALL, r * Math.cos(a)), v: new V3(), w: new V3() }
  })

  let now = 0, shakeTill = -1, rattleAt = 0, kickAt = 0, hopAt = 0, settle: { at: number; done(): void } | null = null
  let taken: Ball | null = null, trip: { t: number; secs: number; path: THREE.CatmullRomCurve3; turn: THREE.Quaternion; out: boolean; done(): void } | null = null
  let fill: { t: number; secs: number; done(): void } | null = null, onHome: (() => void) | null = null
  let pick: ((at: number) => void) | null = null, hot: number | null = null, lidOpen = 0, wantLid = 0
  const tmp = new V3(), axis = new V3(), turn = new THREE.Quaternion(), face = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, 0, 0))

  function bounce(dt: number) {
    if (now < shakeTill && now > kickAt) {
      kickAt = now + 0.11
      for (const b of balls) if (Math.random() < 0.75) {
        b.v.add(tmp.set(wild(9), Math.random() * 8 - 0.9, wild(9)))
        b.w.set(wild(16), wild(16), wild(16))
      }
    }
    const inside = balls.filter(b => b !== taken), h = dt / 4, low = FLOOR + BALL, reach = R - BALL - 0.02
    for (let n = 0; n < 4; n++) {
      for (const b of inside) {
        b.v.y -= 11 * h
        b.v.multiplyScalar(1 - 0.25 * h).clampLength(0, 8)
        b.p.addScaledVector(b.v, h)
        if (b.p.y < low) {
          b.p.y = low
          if (b.v.y < 0) b.v.y *= b.v.y < -0.7 ? -0.5 : 0
          b.v.x *= 1 - 1.6 * h
          b.v.z *= 1 - 1.6 * h
          b.w.lerp(tmp.set(b.v.z / BALL, 0, -b.v.x / BALL), 0.3) // lăn theo hướng đi
        }
        const d = tmp.copy(b.p).sub(C).length()
        if (d > reach) {
          tmp.divideScalar(d)
          b.p.copy(C).addScaledVector(tmp, reach)
          const out = b.v.dot(tmp)
          if (out > 0) b.v.addScaledVector(tmp, -1.55 * out)
        }
      }
      for (let i = 0; i < inside.length; i++) for (let j = i + 1; j < inside.length; j++) {
        const a = inside[i], b = inside[j], d = tmp.copy(b.p).sub(a.p).length() || 0.001
        if (d >= BALL * 2) continue
        tmp.divideScalar(d)
        a.p.addScaledVector(tmp, d / 2 - BALL)
        b.p.addScaledVector(tmp, BALL - d / 2)
        const closing = b.v.dot(tmp) - a.v.dot(tmp)
        if (closing < 0) {
          a.v.addScaledVector(tmp, closing * 0.78)
          b.v.addScaledVector(tmp, -closing * 0.78)
        }
      }
    }
    for (const b of inside) {
      const s = b.w.length()
      if (s > 0.05) b.mesh.quaternion.premultiply(turn.setFromAxisAngle(axis.copy(b.w).divideScalar(s), s * dt))
      b.mesh.position.copy(b.p)
      b.mesh.scale.setScalar(1)
    }
  }
  const fly = (b: Ball, secs: number, out: boolean, points: THREE.Vector3[], done: () => void) => {
    wantLid = 1
    trip = { t: 0, secs, out, path: new THREE.CatmullRomCurve3(points), turn: b.mesh.quaternion.clone(), done }
  }
  /** Thả ngay quả đang cầm vào hộp. */
  function drop() {
    if (!taken) return
    taken.p.set(0, 2.2, 0)
    taken.v.set(0, -2, 0)
    taken.u.uLevel.value = EMPTY
    taken = trip = fill = null
    wantLid = 0
    delete canvas.dataset.mau
  }
  function rest() {
    if (!taken || (trip && !trip.out)) return
    fill = null
    delete canvas.dataset.mau
    fly(taken, calm ? 0.4 : 0.85, false, [taken.p.clone(), new V3(0, TOP + 0.8, 0.9), new V3(0, TOP + 0.1, 0), new V3(0, 2.2, 0)], () => {
      drop()
      const next = onHome
      onHome = null
      next?.()
    })
  }
  function ask(f: typeof pick) {
    pick = f
    hot = null
    hopAt = now + 1.2
    canvas.style.cursor = ''
  }

  room.run((dt, t) => {
    now = t
    const shaking = now < shakeTill
    if (shaking && now > rattleAt) {
      rattleAt = now + 0.1 + Math.random() * 0.07
      play('lac')
    }
    if (settle && now >= settle.at) {
      const { done } = settle
      settle = null
      done()
    }
    if (pick && !calm && now > hopAt) { // thỉnh thoảng một quả nhún lên mời em chọn
      hopAt = now + 1.6
      const b = balls[Math.floor(Math.random() * balls.length)]
      if (b.p.y < FLOOR + BALL + 0.05) {
        b.v.y = 2.5
        b.w.set(0, wild(8), 0)
      }
    }
    bounce(dt)
    if (trip && taken) {
      const { out, path, secs } = trip, k = ease(trip.t = Math.min(1, trip.t + dt / secs))
      path.getPoint(k, taken.p)
      taken.mesh.position.copy(taken.p)
      taken.mesh.scale.setScalar(out ? 1 + (BIG - 1) * Math.max(0, k - 0.4) / 0.6 : BIG + (1 - BIG) * Math.min(1, k * 1.8))
      if (!out) taken.u.uLevel.value = Math.min(taken.u.uLevel.value, FULL - (FULL - EMPTY) * Math.min(1, trip.t * 1.6))
      taken.mesh.quaternion.slerpQuaternions(trip.turn, face, k)
      if (trip.t === 1) {
        const { done } = trip
        trip = null
        done()
      }
    } else if (taken) {
      taken.mesh.position.copy(SHOW).y += Math.sin(now * 2.2) * 0.04
      taken.mesh.rotation.set(0.12, Math.sin(now * 1.1) * 0.22, 0)
    }
    if (fill && taken) {
      fill.t = Math.min(1, fill.t + dt / fill.secs)
      taken.u.uLevel.value = EMPTY + (FULL - EMPTY) * ease(fill.t)
      if (fill.t === 1) {
        const { done } = fill
        fill = null
        done()
      }
    }
    balls.forEach((b, i) => {
      b.u.uTime.value = now
      b.u.uHot.value += (Number(i === hot) - b.u.uHot.value) * (1 - Math.exp(-dt * 14))
    })
    lidOpen += (wantLid - lidOpen) * (1 - Math.exp(-dt * 11))
    lid.rotation.x = -lidOpen * 1.75
    const jig = shaking ? Math.min(1, (shakeTill - now) * 3) : 0
    machine.rotation.z = Math.sin(now * 47) * 0.022 * jig
    machine.position.x = Math.sin(now * 39) * 0.03 * jig
    if (shaking) knob.rotateOnAxis(knobAxis, dt * 9)
    if (!calm) {
      wheel.rotation.z = now * 0.25
      balloon.position.y = high + Math.sin(now * 0.6) * 0.1
      stars.forEach((o, i) => { o.rotation.z = Math.sin(now * 1.1 + i * 2) * 0.09 })
    }
    return shaking
  })

  // ---------- chạm trúng quả nào ----------
  const ray = new THREE.Raycaster(), point = new THREE.Vector2()
  function under(e: MouseEvent) {
    const r = canvas.getBoundingClientRect()
    ray.setFromCamera(point.set((e.clientX - r.x) / r.width * 2 - 1, 1 - (e.clientY - r.y) / r.height * 2), camera)
    let best: number | null = null, score = Infinity
    balls.forEach((b, i) => {
      const off = Math.sqrt(ray.ray.distanceSqToPoint(b.p)) / BALL
      if (off > 1.45) return // ngón tay chạm hơi lệch vẫn tính
      const s = b.p.distanceTo(camera.position) + (off > 1 ? 20 * off : 0)
      if (s < score) [best, score] = [i, s]
    })
    return best
  }
  canvas.addEventListener('pointermove', e => {
    if (!pick || e.pointerType !== 'mouse') return
    hot = under(e)
    canvas.style.cursor = hot === null ? '' : 'pointer'
  })
  canvas.addEventListener('pointerleave', () => { hot = null })
  canvas.addEventListener('click', e => {
    const at = pick && under(e)
    if (at !== null) pick?.(at)
  })

  return {
    win: room.win, cheer: room.cheer, wave: room.wave,
    show(look) {
      ask(null)
      settle = onHome = null
      shakeTill = -1
      drop()
      room.show(look)
    },
    shake(done) {
      ask(null)
      const go = () => {
        if (calm) for (const b of balls) b.v.set(wild(1), 1, wild(1))
        else shakeTill = now + 1.25
        settle = { at: now + (calm ? 0.5 : 2), done }
      }
      if (!taken) return go()
      onHome = go
      rest()
    },
    ask,
    hint(at) { hot = at },
    take(at, color, done) {
      ask(null)
      settle = onHome = null
      shakeTill = -1
      drop()
      play('vut')
      const b = taken = balls[at], { x, z } = b.p
      b.u.uTint.value.setHex(HUES[color])
      fly(b, calm ? 0.5 : 1.35, true, [b.p.clone(), new V3(x * 0.3, 2.3, z * 0.3), new V3(0, TOP + 0.15, 0.02), new V3(0, TOP + 0.85, 0.75), new V3(0.1, 2.75, 1.9), SHOW.clone()], () => {
        wantLid = 0
        fill = { t: 0, secs: calm ? 0.5 : 1.7, done() {
          canvas.dataset.mau = String(color)
          done()
        } }
      })
    },
    rest,
    area() {
      const r = canvas.getBoundingClientRect()
      if (!r.width) return null
      const mid = C.clone().project(camera), edge = C.clone().add(tmp.setFromMatrixColumn(camera.matrixWorld, 0).multiplyScalar(R)).project(camera)
      const rx = Math.abs(edge.x - mid.x) / 2 * r.width, x = r.x + (mid.x + 1) / 2 * r.width, y = r.y + (1 - mid.y) / 2 * r.height
      return new DOMRect(x - rx, y - rx * 0.9, rx * 2, rx * 1.8)
    },
    dispose() {
      mark.dispose()
      room.dispose()
    },
  }
}
