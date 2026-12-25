import * as THREE from 'three'
import { eachMesh } from '@/stall/classroom'
import { centered, clamp, DEG, ease, plate, V3, wild, type Diorama } from '@/stall/diorama'
import type { Box } from '@/stall/view'
import { HUES } from './look'

/** Một nấc nước, miệng ống, đáy nước (đo trên model). */
const STEP = 0.128, MOUTH = 1.93, FLOOR = 0.456, HALF = 0.955
/** Sáu ống lơ lửng cách ống kính chừng này lúc em chọn. */
const NEAR = 6
type Spot = 'home' | 'form' | 'mid'
type Trip = { t: number; secs: number; from: THREE.Vector3; s: number; arc: number; spin: number }

/** Sáu ống đong giữ sáu con số: đứng trên kệ, hoặc lơ lửng trước ống kính cho em chọn. */
export function createTubes(d: Diorama, shift: () => number, top: () => number) {
  const { calm, camera, canvas, node, scene, drops } = d, tmp = new V3(), low = new V3(), q = new THREE.Quaternion(), euler = new THREE.Euler()
  const glass = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { c: { value: new THREE.Color(0xeaf6ff) } },
    vertexShader: 'varying vec3 n, e; void main() { vec4 p = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); e = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
    fragmentShader: `uniform vec3 c; varying vec3 n, e; void main() { vec3 N = normalize(n); float f = 1. - abs(dot(N, normalize(e)));
      float s = smoothstep(.93, .97, dot(N, normalize(vec3(-.55, .45, .70)))); gl_FragColor = vec4(c, .07 + .75 * pow(f, 2.2) + .75 * s);
      #include <colorspace_fragment>
    }`,
  })
  /** Ống tự sáng nhẹ khi phòng tối, để tấm số luôn trắng rõ. */
  const lamp = { value: 0.1 }
  function lit<M extends THREE.Material>(m: M): M {
    m.onBeforeCompile = s => {
      s.uniforms.lamp = lamp
      s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float lamp; void main() {').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * lamp;')
    }
    m.customProgramCacheKey = () => 'lit'
    return m
  }
  const tubes = HUES.map(([color, deep], i) => {
    const o = node(`b${i + 1}`), hue = new THREE.Color(color), wet = new THREE.MeshStandardMaterial({ color: hue, roughness: 0.25, emissive: hue, emissiveIntensity: 0.25 })
    const water = new THREE.Group(), column = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.168, 1, 30, 1, true).translate(0, 0.5, 0), wet)
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.168, 30).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: hue.clone().lerp(new THREE.Color(0xffffff), 0.45), roughness: 0.2, emissive: hue, emissiveIntensity: 0.35 }))
    scene.add(o)
    eachMesh(node(`b${i + 1}_kinh`), m => { (m as THREE.Mesh).material = glass; m.castShadow = false; m.renderOrder = 3 })
    eachMesh(node(`b${i + 1}_vach`), m => { m.castShadow = false })
    eachMesh(o, m => { if ((m.material as THREE.Material) !== glass) m.material = lit(m.material.clone()) })
    // số nằm sát mặt tấm tròn: tìm điểm nhô ra trước nhất ở độ cao của tấm
    let z = 0
    o.updateWorldMatrix(true, true)
    const inv = o.matrixWorld.clone().invert()
    eachMesh(o, m => {
      const a = m.geometry.attributes.position
      for (let k = 0; k < a.count; k++) {
        tmp.fromBufferAttribute(a, k).applyMatrix4(m.matrixWorld).applyMatrix4(inv)
        if (Math.abs(tmp.x) < 0.1 && Math.abs(tmp.y - 0.128) < 0.08) z = Math.max(z, tmp.z)
      }
    })
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.205, 0.205), lit(new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.7, map: plate(128, 128, x => centered(x, String(i + 1), 118, deep, [64, 72])) })))
    tag.position.set(0, 0.128, z + 0.004)
    water.add(column, face)
    water.position.y = FLOOR
    o.add(water, tag)
    return { i, o, hue, wet, water, column, face, level: 0, high: 0, rise: 0, pos: new V3(), s: 1, trip: null as Trip | null, spot: 'home' as Spot, hopAt: -9, big: 1, foam: 0, next: 0, phase: i * 1.3, over: 0 }
  })
  type Tube = typeof tubes[number]

  // ---------- chỗ đứng ----------
  const form = { cols: 6, rows: 1, cw: 1, ch: 1, y0: 0, s: 1, px: 1, w: 1, h: 1 }
  function layout() {
    const w = canvas.clientWidth, h = canvas.clientHeight, H = 2 * NEAR * Math.tan(15 * DEG), px = H / h, head = top(), room = h - head - 14, cols = w / h > 1.35 ? 6 : 3, rows = 6 / cols
    const cw = Math.min(w / cols, room / rows) * px, ch = Math.min(room / rows * px, cw * 3.2), s = Math.min(ch * (cols === 6 ? 0.76 : 0.86) / MOUTH, cw * 0.84 / 0.6)
    Object.assign(form, { cols, rows, cw, ch, s, y0: H / 2 - (head + room / 2) * px, px, w, h })
  }
  function formAt(i: number, v: THREE.Vector3) {
    const f = form, c = i % f.cols, r = Math.floor(i / f.cols), arc = f.cols === 6 ? -0.008 * (c - 2.5) ** 2 * f.ch : 0
    return v.set((c - (f.cols - 1) / 2) * f.cw, f.y0 + ((f.rows - 1) / 2 - r) * f.ch - HALF * f.s + arc + 0.02 * f.ch, -NEAR).applyMatrix4(camera.matrixWorld)
  }
  const AT: Record<Spot, (t: Tube, v: THREE.Vector3) => THREE.Vector3> = {
    home: (t, v) => v.set(-0.35 + (t.i - 2.5) * 0.7 + shift(), 1.105, -1.5),
    form: (t, v) => formAt(t.i, v),
    mid: (_t, v) => v.set(0, form.y0 - HALF * form.s * 1.22, -NEAR + 0.3).applyMatrix4(camera.matrixWorld),
  }
  const sizeOf = (t: Tube) => t.spot === 'form' ? form.s * (1 + t.over * 0.16) : t.spot === 'mid' ? form.s * 1.22 : 0.92
  const mouth = (i: number, v: THREE.Vector3) => tubes[i].o.localToWorld(v.set(0, MOUTH, 0)), surface = (i: number, v: THREE.Vector3) => tubes[i].o.localToWorld(v.set(0, 0.47 + tubes[i].high, 0))
  function fizz(t: Tube, n: number, up: number, spread: number, size = 0.05) {
    for (let k = 0; k < n; k++) {
      const spill = up > 1
      if (spill) mouth(t.i, low)
      else surface(t.i, low)
      drops.add({ p: low.clone().add(tmp.set(wild(0.08), 0, wild(0.08)).multiplyScalar(t.s)), v: new V3(wild(spread), up * (0.6 + Math.random() * 0.7), wild(spread) + spread * 0.2), g: spill ? 5.2 : -0.2, life: spill ? 1.5 : 0.9 + Math.random() * 0.5, s: size * (0.5 + Math.random()) * t.s, c: Math.random() < 0.35 ? '#ffffff' : t.hue })
    }
  }
  return {
    list: tubes, mouth, surface,
    hueOf: (i: number) => tubes[i].hue,
    /** Chỗ bấm của từng ống trên màn hình. */
    boxes(): Box[] {
      layout()
      return tubes.map(t => {
        const p = formAt(t.i, new V3()).addScaledVector(d.camera.up, HALF * form.s).project(camera), w = form.cw / form.px * 0.94, h = form.ch / form.px * 0.96
        return { x: (p.x + 1) / 2 * form.w - w / 2, y: (1 - p.y) / 2 * form.h - h / 2, w, h }
      })
    },
    layout,
    go(i: number, spot: Spot, secs = 0.6, arc = 0, spin = 0) {
      const t = tubes[i]
      t.trip = { t: 0, secs, from: t.pos.clone(), s: t.s, arc: calm ? 0 : arc, spin: calm ? 0 : spin }
      t.spot = spot
    },
    /** Đặt cả sáu ống vào chỗ ngay. */
    put(spot: Spot) {
      for (const t of tubes) {
        Object.assign(t, { spot, trip: null, foam: 0, over: 0 })
        t.pos.copy(AT[spot](t, tmp))
        t.s = sizeOf(t)
      }
    },
    fill(levels: readonly number[]) { for (const t of tubes) Object.assign(t, { level: levels[t.i], high: levels[t.i] ? 0.045 + STEP * levels[t.i] : 0, rise: 0 }) },
    /** Một giọt rơi vào: nước lún xuống rồi dâng lên một nấc. */
    drop(i: number) {
      tubes[i].level++
      if (!calm) tubes[i].rise = -0.35
      this.jump(i, 0.45)
      if (!calm) fizz(tubes[i], 7, 0.9, 0.5, 0.045)
    },
    jump(i: number, big = 1) { Object.assign(tubes[i], { hopAt: d.now, big }) },
    foam(i: number, secs: number) { tubes[i].foam = secs },
    tick(dt: number, now: number, dim: number) {
      lamp.value = 0.05 + dim * 0.55
      for (const t of tubes) {
        const to = AT[t.spot](t, low).clone()
        let spin = 0
        if (t.trip) {
          const w = t.trip, e = ease(clamp(w.t += dt / w.secs))
          t.pos.lerpVectors(w.from, to, e)
          t.pos.y += w.arc * 4 * e * (1 - e)
          t.s = w.s + (sizeOf(t) - w.s) * e
          spin = w.spin * Math.PI * 2 * e
          if (w.t >= 1) t.trip = null
        } else {
          t.pos.copy(to)
          t.s += (sizeOf(t) - t.s) * (1 - Math.exp(-dt * 12))
        }
        const h = now - t.hopAt, w = calm ? 0 : 1, air = h < 0.5 ? Math.sin(Math.PI * h / 0.5) * w : 0, land = h >= 0.5 && h < 1.1 ? Math.exp(-(h - 0.5) * 8) * Math.cos((h - 0.5) * 26) * w : 0
        const afloat = t.spot !== 'home', bob = afloat ? Math.sin(now * 2.1 + t.phase) * 0.035 * form.ch * w : 0, tall = 1 - land * 0.14 + air * 0.06
        t.o.position.copy(t.pos)
        t.o.position.y += bob + air * 0.24 * t.big
        const sway = afloat ? Math.sin(now * 1.7 + t.phase) * 0.07 * w : air * Math.sin(h * 40) * 0.1
        if (afloat) t.o.quaternion.copy(camera.quaternion).multiply(q.setFromEuler(euler.set(0.08, spin + sway * 1.5, sway)))
        else t.o.rotation.set(0, spin, sway)
        t.o.scale.set(t.s / Math.sqrt(tall), t.s * tall, t.s / Math.sqrt(tall))
        // nước dâng rồi sóng sánh
        const want = t.level ? 0.045 + STEP * t.level : 0
        if (calm) t.high = want
        else {
          const step = Math.min(dt, 0.033)
          t.rise += ((want - t.high) * 120 - t.rise * 9) * step
          t.high = Math.max(0, t.high + t.rise * step)
        }
        t.water.visible = t.high > 0.012
        t.column.scale.y = Math.max(0.01, t.high)
        t.face.position.y = t.high
        t.face.rotation.set(t.rise * 0.12 * w, 0, Math.cos(now * 2.6 + t.phase) * 0.03 * w)
        const hot = !!t.over || t.spot === 'mid' || h < 1.2
        t.wet.emissiveIntensity += ((hot ? 0.75 : 0.22 + dim * 0.35) - t.wet.emissiveIntensity) * (1 - Math.exp(-dt * 8))
        if (w && now > t.next && t.level && t.high > 0.03) {
          t.next = now + (hot ? 0.05 : 0.5 + Math.random() * 0.8)
          fizz(t, 1, 0.35, 0.1, 0.035)
        }
        if (t.foam > 0) {
          t.foam -= dt
          fizz(t, calm ? 1 : 4, 3.1, 1.7, t.spot === 'mid' ? 0.042 : 0.075)
        }
      }
    },
  }
}
