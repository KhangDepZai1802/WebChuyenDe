import { readFileSync, statSync } from 'node:fs'
import { expect, test } from 'vitest'

const file = (n: string) => `public/models/${n}.glb`
/** Đọc phần mô tả JSON ở đầu file .glb. */
function json(name: string) {
  const b = readFileSync(file(name))
  return JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString()) as { nodes: { name?: string }[]; animations?: { name: string }[] }
}
test('hai model cộng lại dưới 2,5 MB', () => {
  expect(statSync(file('hero')).size + statSync(file('fair')).size).toBeLessThan(2_500_000)
})
test('bản đồ còn đủ các nút mà mã chuyển động gọi theo tên', () => {
  const names = json('fair').nodes.map(n => n.name)
  for (const n of [...Array.from({ length: 11 }, (_, i) => `S${i + 1}`), 'S1_spin', 'S2_ball7', 'S5_lion', 'S11_ring', 'D_tree', 'D_lotus']) expect(names).toContain(n)
})
test('Tí Nghé còn chong chóng và bốn cử động', () => {
  const g = json('hero')
  expect(g.nodes.map(n => n.name)).toContain('spin')
  expect(g.animations!.map(a => a.name).sort()).toEqual(['Cheer', 'Idle', 'Walk', 'Wave'])
})
test('vòng quay còn đủ các nút mà mã chuyển động gọi theo tên, dưới 1 MB', () => {
  expect(statSync(file('wheel')).size).toBeLessThan(1_000_000)
  const names = json('wheel').nodes.map(n => n.name)
  for (const n of ['spin', 'pointer', 'bulb_a', 'bulb_b', 'medal', 'cannon_l', 'cannon_r', 'plane_1', 'plane_2']) expect(names).toContain(n)
})
test('máy bốc banh còn đủ các nút mà mã chuyển động gọi theo tên, dưới 1 MB', () => {
  expect(statSync(file('balls')).size).toBeLessThan(1_000_000)
  const names = json('balls').nodes.map(n => n.name)
  for (const n of ['may', 'lid', 'knob', 'bulb_a', 'bulb_b', 'medal', 'cannon_l', 'cannon_r', 'star_1', 'star_2', 'ngoai', 'dq_out', 'kk_out']) expect(names).toContain(n)
})
test('trang chủ còn đủ chữ, trò chơi và đồ dùng học tập, dưới 1 MB', () => {
  expect(statSync(file('home')).size).toBeLessThan(1_000_000)
  const names = json('home').nodes.map(n => n.name)
  for (const n of ['L00', 'L02', 'L13', 'L24', 'L31', 'SFerris_spin', 'SFerris_g7', 'SCups_c2', 'STent', 'DBunt', 'DDieA', 'DCoin', 'DStar', 'KGlobe_spin', 'KClock', 'DFlower']) expect(names).toContain(n)
})
test('cổng hội chợ còn đủ cửa, chữ, chỗ gắn bóng đèn, dưới 800 KB', () => {
  expect(statSync(file('gate')).size).toBeLessThan(800_000)
  const nodes = json('gate').nodes as { name?: string; extras?: { bulbs?: number[] } }[], names = nodes.map(n => n.name)
  for (const n of ['GDoorL', 'GDoorR', 'GWheel', 'GFence', 'GCarpet', 'GBalloon', 'L00', 'L12', 'L23', 'L32']) expect(names).toContain(n)
  expect(nodes.find(n => n.name === 'GGate')!.extras!.bulbs!.length % 3).toBe(0)
})
test('cảnh đua thỏ còn đủ hai thỏ với từng bộ phận, xí ngầu và đường đua, dưới 1 MB', () => {
  expect(statSync(file('race')).size).toBeLessThan(1_000_000)
  const names = json('race').nodes.map(n => n.name), parts = ['', '_dau', '_mat', '_tai_l', '_tai_r', '_tay_l', '_tay_r', '_chan_l', '_chan_r']
  for (const n of ['duong', 'ruy', 'khay', 'xi', 'medal', 'bulb_a', 'bulb_b', 'cannon_l', 'cannon_r', 'tho_b_kinh', ...parts.flatMap(p => [`tho_a${p}`, `tho_b${p}`])]) expect(names).toContain(n)
})
test('sân đình còn đủ trống, dùi, đồng xu, dưới 1 MB', () => {
  expect(statSync(file('coin')).size).toBeLessThan(1_000_000)
  const names = json('coin').nodes.map(n => n.name)
  for (const n of ['trong_l', 'trong_r', 'mat_l', 'mat_r', 'dui_l', 'dui_r', 'dong', 'xu', 'co1', 'co4', 'ga1', 'ga3', 'medal', 'cannon_l', 'cannon_r']) expect(names).toContain(n)
})
test('đầm sen còn đủ ếch, cánh sen, lá, chuồn chuồn, dưới 1 MB', () => {
  expect(statSync(file('lotus')).size).toBeLessThan(1_000_000)
  const names = json('lotus').nodes.map(n => n.name)
  for (const n of ['ech', 'ech_mat', 'la_ech', 'sen', 'canhsen', 'canh_h', 'canh_v', 'nhuy', 'thuyen', 'chuon1', 'chuon2', 'canh1l', 'canh2r', 'medal', 'cannon_l', 'cannon_r']) expect(names).toContain(n)
})
const FX = ['medal', 'cannon_l', 'cannon_r'], six = (f: (n: number) => string[]) => [1, 2, 3, 4, 5, 6].flatMap(f)
const parts = (n: string, ...list: string[]) => list.map(p => `${n}_${p}`)
test.each([
  ['dice', 1_000_000, 'phòng thí nghiệm xí ngầu', ['be', 'dia', 'lo_xo', 'xi', 'xi_la', 'dau', 'sao', 'ht1', 'ht5', 'room', ...six(n => [`b${n}`, `b${n}_kinh`, `b${n}_vach`])]],
  ['animals', 1_600_000, 'đường đua muôn loài', ['duong', 'khay', 'mam', 'mien', 'la1', 'la4', 'xi', 'room', ...six(n => [`v${n}`, ...parts(`v${n}`, 'than', 'dau', 'mat', 'xe', 'b1')]).filter(n => n !== 'v2_b1')]],
  ['pond', 1_000_000, 'sân khấu múa rối nước', ['teu', 'teu_co', 'teu_dau', 'teu_mat', 'teu_tay', 'thung', 'ca', 'sen', 'lang', 'vit1', 'vit2', 'co1', 'co2', 'la1', 'la3', 'ev0', 'ev2', 'tv0', 'tv2']],
  ['archery', 1_000_000, 'trường bắn cung', ['cung', 'canh_t', 'canh_p', 'ten', 'bia', 'gia', 'khan', 'co1', 'co2', 'san']],
  ['goal', 1_000_000, 'sân bóng', ['bong', 'gau', ...parts('gau', 'dau', 'mat', 'tai_l', 'tai_r', 'tay_l', 'tay_r'), 'co1', 'co2', 'san']],
  ['toss', 1_000_000, 'quầy ném vòng', ['vit', 'chai', 'cup', 'coc_vong', 'co1', 'co2', 'san']],
] as const)('%s dưới %i byte: %s còn đủ các nút mà mã chuyển động gọi theo tên', (name, limit, _what, need) => {
  expect(statSync(file(name)).size).toBeLessThan(limit)
  expect(json(name).nodes.map(n => n.name)).toEqual(expect.arrayContaining([...need, ...FX]))
})
