// Nén các model đã duyệt trong design/ sang public/models/. Chạy: npm run models
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { dedup, meshopt, prune, resample, weld } from '@gltf-transform/functions'
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready])
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder })

const urls = {}
/** Bản bàn tay của trò 7 chỉ để so sánh lúc duyệt, không đưa lên web. */
const HANDS = ['t0', 't1', 't2', 'e0', 'e1', 'e2']
for (const [from, to, drop = []] of [['ti-nghe/ti-nghe-v4', 'hero'], ['ban-do/ban-do', 'fair'], ['tro-01-vong-quay/vong-quay', 'wheel'], ['tro-02-boc-banh/may-banh', 'balls'], ['tro-03-dua-tho/dua-tho', 'race'], ['tro-06-sap-ngua/hoi-lang', 'coin'], ['tro-08-dia-sen/dam-sen', 'lotus'], ['tro-04-xi-ngau/xi-ngau', 'dice'], ['tro-05-vua-muon-loai/muon-loai', 'animals'], ['tro-07-oan-tu-ti/ao-lang', 'pond', HANDS], ['tro-09-cung-thu/san-cung', 'archery'], ['tro-10-luan-luu/khung-thanh', 'goal'], ['tro-11-nem-vong/quay-nem-vong', 'toss'], ['trang-chu/trang-chu', 'home'], ['cong/cong', 'gate']]) {
  const doc = await io.read(`../design/${from}.glb`)
  for (const node of doc.getRoot().listNodes()) if (drop.includes(node.getName())) node.dispose()
  // Nén sẽ đổi vị trí và tỉ lệ của nút chứa lưới. Mã chuyển động xoay các nút theo tên quanh đúng tâm cũ,
  // nên đưa lưới xuống một nút con riêng để nút có tên giữ nguyên.
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh()
    if (mesh) node.setMesh(null).addChild(doc.createNode('luoi').setMesh(mesh))
  }
  await doc.transform(dedup(), weld(), resample(), prune({ keepLeaves: true, keepAttributes: true }), meshopt({ encoder: MeshoptEncoder, level: 'high' }))
  await io.write(`public/models/${to}.glb`, doc)
  urls[to] = `/models/${to}.glb?v=${createHash('sha1').update(readFileSync(`public/models/${to}.glb`)).digest('hex').slice(0, 8)}`
}
// Trình duyệt giữ model rất lâu; model đổi thì địa chỉ đổi theo nên máy tự tải bản mới.
writeFileSync('src/three/models.ts', `// Tạo tự động bởi scripts/build-models.mjs\nexport const MODELS = ${JSON.stringify(urls, null, 2).replace(/"(\w+)":/g, '$1:').replaceAll('"', "'")} as const\n`)
