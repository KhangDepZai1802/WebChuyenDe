// Bố cục hội chợ và phần đất, nước, đường đi. Lấy nguyên từ bản mẫu đã duyệt (design/ban-do/map.template.html).
import * as THREE from 'three'
import { GAMES, type Zone } from '@/lib/games'

export type Shape = 'wide' | 'tall'
type Sea = 'boat' | 'swan' | 'lotus'
type Sky = 'cloud' | 'balloon'
type Plan = { r: number; pos: [number, number][]; fill: [number, number, number, Zone][]; sea: [number, number, Sea][]; sky: [number, number, number, Sky][] }

/** Vị trí các gian [x, z] cho màn ngang và màn dọc; fill là phần đất đệm giữa khu. */
export const LAYOUT: Record<Shape, Plan> = {
  wide: {
    r: 2.25, pos: [[-9.0, 3.6], [-11, -.5], [-8.8, -4.2], [-6.4, -.3], [-4.3, 3.9], [1.1, 3.7], [-.9, -.2], [1.2, -4.0], [6.0, -3.7], [10.1, -1.3], [7.2, 2.9]],
    fill: [[-8.4, 1.4, 2, 1], [-8.5, -1.7, 1.7, 1], [7.9, -.5, 2.2, 3]],
    sea: [[-3.2, .4, 'boat'], [3.6, .4, 'swan'], [4.2, 5.4, 'boat'], [-3.3, -2.7, 'swan'], [2.6, -1.7, 'lotus'], [-2.4, 5.6, 'lotus'], [3.1, 3, 'lotus'], [10.9, 4.0, 'boat'], [-2.7, -5, 'lotus']],
    sky: [[-11.8, 4.2, -6, 'cloud'], [-3.4, 4.6, -8, 'cloud'], [4, 4.6, -8, 'cloud'], [11.4, 4, -6, 'cloud'], [10.6, 1.4, -5.8, 'balloon'], [-11.6, 1.2, -4.6, 'balloon']],
  },
  tall: {
    r: 2.0, pos: [[-2.5, 9.6], [2.3, 9.0], [2.5, 5.4], [-2.4, 5.9], [-2.5, 2.4], [2.5, 1.0], [2.4, -2.7], [-2.4, -1.9], [-2.4, -6.2], [2.4, -6.7], [.1, -9.9]],
    fill: [[0, 7.4, 2, 1], [.1, -1.2, 1.5, 2], [0, -7.6, 1.8, 3]],
    sea: [[-4.5, -4.2, 'boat'], [4.5, -2.2, 'swan'], [4.6, 3.3, 'lotus'], [-4.5, .2, 'lotus'], [-4.2, -9.6, 'boat'], [4.3, -9.9, 'swan'], [4.6, -4.8, 'lotus']],
    sky: [[-4.6, 3.6, -12, 'cloud'], [4.4, 3.4, -12.5, 'cloud'], [-3.9, 1.4, -10.6, 'balloon']],
  },
}

export type DecorItem = { type: string; x: number; y: number; z: number; r: number; s: number; sea?: Sea; sky?: Sky; kick: number; n: number }
export type PathPoint = THREE.Vector3 & { wet?: boolean }
export type Path = { P: PathPoint[]; stops: number[]; M: number }
type Placed = { x: number; y: number; z: number; r: number }
export type Dash = Placed & { at: number }
export type SeaUniforms = { uT: { value: number }; uF: { value: THREE.DataTexture | null }; uB: { value: THREE.Vector4 } }

export const PED_R = .52, PED_H = .30
const lathe = (a: [number, number][]) => new THREE.LatheGeometry(a.map(p => new THREE.Vector2(...p)), 40)
const col = (h: string) => new THREE.Color(h)
const ZC: Record<Zone, THREE.Color[]> = { 1: [col('#c9e86a'), col('#b4dc55')], 2: [col('#86cf62'), col('#74c052')], 3: [col('#6fd6a0'), col('#5cc78f')] }
const SAND = col('#ffe7b0'), CLIFF = col('#d9a869')
const DEC: Record<Zone, string[]> = { 1: ['D_tree', 'D_apple', 'D_pencil', 'D_blocks', 'D_flag', 'D_tree'], 2: ['D_bamboo', 'D_dao', 'D_lantern', 'D_bamboo', 'D_dao', 'D_tree'], 3: ['D_tree', 'D_flag', 'D_apple', 'D_tree', 'D_flag'] }

const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4 }
export const sstep = (a: number, b: number, x: number) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) }

export function boundsOf(shape: Shape) {
  const xs = LAYOUT[shape].pos.map(p => p[0]), zs = LAYOUT[shape].pos.map(p => p[1])
  return { x0: Math.min(...xs) - 4.5, x1: Math.max(...xs) + 4.5, z0: Math.min(...zs) - 4.5, z1: Math.max(...zs) + 4.5 }
}

/** Dựng đất, nước, nét đứt, cầu và bệ vào `world`. */
export function buildLand(shape: Shape, world: THREE.Group, seaU: SeaUniforms, smoothFloat: boolean) {
  const L = LAYOUT[shape], D = new THREE.Object3D()
  const front = L.pos.map(([x, z]) => shape === 'tall' && Math.abs(x) > 1 ? new THREE.Vector2(x - Math.sign(x) * 1.35, z + 1.6) : new THREE.Vector2(x, z + 2))
  const disks: [number, number, number, Zone][] = [...L.pos.map(([x, z], i): [number, number, number, Zone] => [x, z + .15, L.r, GAMES[i].zone]), ...front.map((f, i): [number, number, number, Zone] => [f.x, f.y, 1.12, GAMES[i].zone]), ...L.fill]
  const land = (x: number, z: number) => { let d = 9; for (const [a, b, r] of disks) d = smin(d, Math.hypot(x - a, z - b) - r, .9); return d + .10 * Math.sin(x * 2.1 + z) + .08 * Math.sin(z * 2.7 - x * .8) }
  const zoneAt = (x: number, z: number) => { let best = 9, zn: Zone = 1; for (const [a, b, r, k] of disks) { const d = Math.hypot(x - a, z - b) - r; if (d < best) { best = d; zn = k } } return zn }
  const { x0, x1, z0, z1 } = boundsOf(shape)

  // đường: đi qua trước mặt từng gian, tự né các gian khác
  const N = 26, pts: THREE.Vector2[] = []
  for (let i = 0; i < 10; i++) {
    const a = front[i], b = front[i + 1], n = new THREE.Vector2(-(b.y - a.y), b.x - a.x).normalize(), side = i % 2 ? 1 : -1, seg: THREE.Vector2[] = []
    for (let j = 0; j <= N; j++) { const t = j / N; seg.push(a.clone().lerp(b, t).addScaledVector(n, side * Math.sin(t * Math.PI) * .75)) }
    const push = (p: THREE.Vector2, x: number, z: number, r: number) => { const dx = p.x - x, dz = p.y - z, d = Math.hypot(dx, dz) || .01; if (d < r) { p.x += dx / d * (r - d) * .7; p.y += dz / d * (r - d) * .7 } }
    for (let it = 0; it < 260; it++) for (let j = 1; j < N; j++) {
      const p = seg[j], m = seg[j - 1].clone().add(seg[j + 1]).multiplyScalar(.5)
      p.lerp(m, .45)
      for (const [x, z] of L.pos) push(p, x, z, 1.68)
      front.forEach((f, k) => { if (k !== i && k !== i + 1) push(p, f.x, f.y, .95) })
    }
    pts.push(...(i ? seg.slice(1) : seg))
  }
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p.x, 0, p.y))), M = Math.round(curve.getLength() / .1), P: PathPoint[] = curve.getSpacedPoints(M)
  const stops = front.map(f => { let b = 0, bd = 1e9; P.forEach((p, i) => { const d = Math.hypot(p.x - f.x, p.z - f.y); if (d < bd - 1e-6) { bd = d; b = i } }); return b })
  stops[0] = 0
  stops[10] = M
  P.forEach(p => { const d = land(p.x, p.z); p.y = sstep(-.45, -.05, d) * .16; p.wet = d > -.2 })
  for (let r = 0; r < 8; r++) for (let i = 1; i < M; i++) P[i].y = (P[i - 1].y + P[i].y * 2 + P[i + 1].y) / 4

  // đất
  const cell = .17, nx = Math.ceil((x1 - x0) / cell), nz = Math.ceil((z1 - z0) / cell), pos: number[] = [], color: number[] = [], idx: number[] = [], c = new THREE.Color(), F = new Float32Array((nx + 1) * (nz + 1))
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = x0 + i * cell, z = z0 + j * cell, d = land(x, z), k = zoneAt(x, z)
    F[j * (nx + 1) + i] = d
    pos.push(x, -.95 * sstep(-.28, .42, d) + .03 * Math.sin(x * 1.3) * Math.sin(z * 1.1) * sstep(0, -1, d), z)
    const s = k === 1 ? (Math.floor(x / 1.02) + Math.floor(z / 1.02)) & 1 : k === 2 ? Math.sin(d * 9) > 0 : Math.sin((x + z) * 3.1) > 0
    c.copy(ZC[k][s ? 1 : 0]).lerp(SAND, sstep(-.52, -.40, d)).lerp(CLIFF, sstep(-.16, .05, d))
    color.push(c.r, c.g, c.b)
    if (i < nx && j < nz) { const a = j * (nx + 1) + i, b = a + 1, e = a + nx + 1; idx.push(a, e, b, b, e, e + 1) }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(color, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  const ground = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 }))
  ground.receiveShadow = true
  world.add(ground)

  // nước có viền bọt quanh bờ
  seaU.uF.value?.dispose()
  const tex = new THREE.DataTexture(F, nx + 1, nz + 1, THREE.RedFormat, THREE.FloatType)
  tex.magFilter = tex.minFilter = smoothFloat ? THREE.LinearFilter : THREE.NearestFilter
  tex.needsUpdate = true
  seaU.uF.value = tex
  seaU.uB.value.set(x0, z0, nx * cell, nz * cell)
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(160, 120).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: seaU,
    vertexShader: 'varying vec2 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xz; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: `uniform sampler2D uF; uniform vec4 uB; uniform float uT; varying vec2 w;
      void main(){ vec2 q=(w-uB.xy)/uB.zw; float inside=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.); float d=mix(5.,texture2D(uF,clamp(q,0.,1.)).r,inside);
        vec3 c=mix(vec3(.42,.88,.90),vec3(.16,.66,.88),smoothstep(.1,2.4,d));
        float a=sin(w.x*1.7+uT*.7+sin(w.y*1.3+uT*.5)*1.4)*sin(w.y*2.1-uT*.6+sin(w.x*1.1)*1.2); c+=.09*smoothstep(.62,.95,a);
        float wob=.05*sin(w.x*5.+uT)+.05*sin(w.y*6.-uT*1.2);
        float foam=smoothstep(.34,.26,d+wob)+.55*smoothstep(.07,.0,abs(d+wob-.62-.09*sin(uT*1.1)))+.3*smoothstep(.05,.0,abs(d+wob-1.0-.1*sin(uT*.9+1.)));
        gl_FragColor=vec4(mix(c,vec3(1.),clamp(foam,0.,.92)),1.);
        #include <colorspace_fragment>
      }`,
  }))
  sea.position.y = -.36
  sea.name = 'sea'
  world.add(sea)

  // nét đứt uốn lượn và ván cầu
  const inst = (geo: THREE.BufferGeometry, list: Placed[], mat: THREE.Material) => {
    const m = new THREE.InstancedMesh(geo, mat, list.length)
    list.forEach((o, i) => { D.position.set(o.x, o.y, o.z); D.rotation.set(0, o.r, 0); D.scale.setScalar(1); D.updateMatrix(); m.setMatrixAt(i, D.matrix) })
    m.receiveShadow = m.castShadow = true
    world.add(m)
    return m
  }
  const angle = (i: number) => { const a = P[Math.max(0, i - 2)], b = P[Math.min(M, i + 2)]; return Math.atan2(b.x - a.x, b.z - a.z) }
  const dashList: Dash[] = []
  for (let i = 2; i < M; i += 5) if (stops.every(k => Math.hypot(P[i].x - P[k].x, P[i].z - P[k].z) > PED_R + .14)) dashList.push({ x: P[i].x, y: P[i].y + .035, z: P[i].z, r: angle(i), at: i })
  const dashes = inst(new THREE.CapsuleGeometry(.075, .17, 4, 10).rotateX(Math.PI / 2).scale(1, .5, 1), dashList, new THREE.MeshStandardMaterial({ roughness: .6 }))
  const planks: Placed[] = [], posts: Placed[] = []
  for (let i = 0; i <= M; i += 2) if (P[i].wet) {
    const r = angle(i)
    planks.push({ x: P[i].x, y: P[i].y - .06, z: P[i].z, r })
    if (i % 8 === 0) for (const s of [-1, 1]) posts.push({ x: P[i].x + Math.cos(r) * .5 * s, y: P[i].y + .06, z: P[i].z - Math.sin(r) * .5 * s, r })
  }
  if (planks.length) {
    inst(new THREE.BoxGeometry(1.02, .08, .165), planks, new THREE.MeshStandardMaterial({ color: 0xc98a4b, roughness: .85 }))
    inst(new THREE.CylinderGeometry(.045, .05, .42, 8), posts, new THREE.MeshStandardMaterial({ color: 0xfff1d6, roughness: .8 }))
  }

  // bệ tròn ở mỗi trạm
  const peds = stops.map(k => ({ x: P[k].x, y: P[k].y, z: P[k].z, r: 0 }))
  const pedRim = inst(lathe([[.57, -.12], [.57, .09], [.55, .14], [.50, .165], [.45, .15], [.44, .10]]), peds, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .35 }))
  const pedTop = inst(lathe([[.45, .08], [.45, .21], [.425, .265], [.37, .294], [.29, .30], [.001, .30]]), peds, new THREE.MeshStandardMaterial({ roughness: .28 }))
  pedRim.frustumCulled = pedTop.frustumCulled = false

  // rải cây cối, tránh gian và đường
  let seed = 11
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, items: DecorItem[] = [], cnt: Record<Zone, number> = { 1: 0, 2: 0, 3: 0 }
  const add = (o: Omit<DecorItem, 'kick' | 'n'>) => items.push({ ...o, kick: 0, n: 0 })
  for (let n = 0; n < 5000 && items.length < (shape === 'wide' ? 46 : 34); n++) {
    const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0), d = land(x, z)
    if (d > -.42) continue
    if (L.pos.some(p => Math.hypot(p[0] - x, p[1] - z) < 1.62 || (Math.abs(p[0] - x) < 1.25 && z > p[1] && z - p[1] < 2.3))) continue
    if (stops.some(k => Math.hypot(P[k].x - x, P[k].z - z) < 1.05)) continue
    if (P.some((p, i) => i % 3 === 0 && Math.hypot(p.x - x, p.z - z) < .62) || items.some(o => Math.hypot(o.x - x, o.z - z) < .82)) continue
    const k = zoneAt(x, z), type = DEC[k][cnt[k]++ % DEC[k].length]
    add({ type, x, y: 0, z, r: (rnd() - .5) * .8, s: .62 + rnd() * .2 })
  }
  for (const [x, z, t] of L.sea) if (land(x, z) > .45 && P.every(p => Math.hypot(p.x - x, p.z - z) > .95)) add({ type: 'D_' + t, x, y: -.36, z, r: t === 'boat' ? .3 : t === 'swan' ? .8 : rnd() * 6, s: t === 'boat' ? .95 : .85, sea: t })
  for (const [x, y, z, t] of L.sky) add({ type: 'D_' + t, x, y, z, r: 0, s: t === 'cloud' ? 1.5 : 1.15, sky: t })

  return { path: { P, stops, M } as Path, dashes, dashList, pedRim, pedTop, peds, items }
}
export type Land = ReturnType<typeof buildLand>
