import { expect, test } from 'vitest'
import { createSport } from './sport'

const rules = createSport<number, string>({
  rows: 2, first: 'lặng', rowOf: n => n,
  earned: t => [t[0] >= 1, t[0] >= 2, t[1] >= 3],
  quiz: t => ({ ask: 'Hàng nào nhiều hơn?', answers: ['A', 'B', 'Bằng nhau'], key: t[0] === t[1] ? 2 : t[0] > t[1] ? 0 : 1 }),
})
type A = Parameters<typeof rules.step>[1]
const run = (list: A[], s = rules.start) => list.reduce(rules.step, s)
const turn = (got: number, cond = 'gió'): A[] => [{ type: 'go', got }, { type: 'stop' }, { type: 'next', cond }]

test('bảng chỉ ghi khi kết quả hiện ra, mỗi lượt một vạch', () => {
  const going = run([{ type: 'go', got: 1 }])
  expect(going).toMatchObject({ phase: 'roll', turn: 0, tally: [0, 0] })
  expect(rules.step(going, { type: 'go', got: 0 })).toBe(going)
  const shown = rules.step(going, { type: 'stop' })
  expect(shown).toMatchObject({ phase: 'show', turn: 1, tally: [0, 1], hist: [1] })
  expect(rules.step(shown, { type: 'stop' })).toBe(shown)
})
test('lượt sau có điều kiện mới, lượt này giữ nguyên', () => {
  expect(rules.start.cond).toBe('lặng')
  expect(run(turn(0))).toMatchObject({ phase: 'ready', cond: 'gió', turn: 1 })
})
test('huy chương vừa thêm chỉ báo đúng ở lượt đó', () => {
  const a = run([{ type: 'go', got: 0 }, { type: 'stop' }])
  expect(a).toMatchObject({ medals: [true, false, false], fresh: 0 })
  const b = run([{ type: 'next', cond: '' }, { type: 'go', got: 1 }, { type: 'stop' }], a)
  expect(b).toMatchObject({ medals: [true, false, false], fresh: -1 })
  const c = run([{ type: 'next', cond: '' }, { type: 'go', got: 0 }, { type: 'stop' }], b)
  expect(c).toMatchObject({ medals: [true, true, false], fresh: 1 })
})
test('đủ 10 lượt thì hỏi đọc bảng, sai thì hỏi lại', () => {
  const s = run(Array.from({ length: 10 }, (_, i) => turn(i < 6 ? 0 : 1)).flat())
  expect(s).toMatchObject({ phase: 'quiz', turn: 10, tally: [6, 4], medals: [true, true, true] })
  const no = rules.step(s, { type: 'answer', i: 1 })
  expect(no).toMatchObject({ phase: 'quiz', missed: 1, wrong: 1 })
  expect(rules.step(no, { type: 'answer', i: 0 })).toMatchObject({ phase: 'done', wrong: 1, missed: null })
})
