import * as THREE from 'three'

/** Một chữ bong bóng: chỗ đứng x, y; độ lệch o, góc a, độ bẹp q đều bật lại như lò xo. */
export type Letter = { g: THREE.Group; x: number; y: number; box: THREE.Box3; hot: number; o: number; vo: number; a: number; va: number; q: number; vq: number; n: number }
const GAP = .55

/** Xếp các chữ L<tiếng><thứ tự> thành từng dòng canh giữa. `lines` ghi số thứ tự các tiếng trên mỗi dòng. */
export function createLetters(into: THREE.Object3D, store: Map<string, THREE.Object3D>, lines: number[][], lineH: number): Letter[] {
  const letters: Letter[] = []
  lines.forEach((words, line) => {
    const list: { o: THREE.Object3D; x: number; adv: number }[] = []
    let x = 0
    for (const w of words) {
      let end = 0
      for (let i = 0; store.has(`L${w}${i}`); i++) {
        const o = store.get(`L${w}${i}`)!, u = o.userData as { x: number; adv: number }
        list.push({ o, x: x + u.x, adv: u.adv })
        end = u.x + u.adv
      }
      x += end + GAP
    }
    const width = x - GAP
    for (const { o, x, adv } of list) {
      const g = new THREE.Group() // tâm xoay nằm giữa chữ
      o.position.set(-adv / 2, -.62, 0)
      g.add(o)
      into.add(g)
      letters.push({ g, x: x + adv / 2 - width / 2, y: ((lines.length - 1) / 2 - line) * lineH, box: new THREE.Box3(), hot: 0, o: 0, vo: 0, a: 0, va: 0, q: 0, vq: 0, n: letters.length })
    }
  })
  return letters
}
export const hop = (l: Letter, k: number) => { l.vo += 5 * k; l.va += (Math.random() - .5) * 9 * k; l.vq -= 5 * k }
/** Cả hàng chữ nhún lan ra từ một chữ. */
export const wave = (all: Letter[], from: Letter) => all.forEach(l => { const d = Math.abs(l.n - from.n); setTimeout(() => hop(l, 1.4 - Math.min(1, d * .22)), d * 45) })
export function spring(l: Letter, dt: number) {
  l.vo += (-90 * l.o - 7.5 * l.vo) * dt
  l.va += (-80 * l.a - 6 * l.va) * dt
  l.vq += (-160 * l.q - 9 * l.vq) * dt
  l.o += l.vo * dt; l.a += l.va * dt; l.q += l.vq * dt
  const k = THREE.MathUtils.clamp(l.q, -.35, .35)
  l.g.scale.set(1 - k * .7, 1 + k, 1 - k * .7)
}
