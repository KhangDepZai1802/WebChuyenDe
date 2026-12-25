import { expect, test } from 'vitest'
import { createAuto, medalsFor, topRow, type AutoState } from './auto'

const rules = createAuto<number>({ rows: 2, rowOf: n => n, goals: [2, 4, 8] })
/** Chơi một lượt trọn vẹn: em đoán `guess`, máy ra `got`. */
const turn = (s: AutoState<number>, guess: number, got: number) => [{ type: 'go', guess, got }, { type: 'stop' }, { type: 'next' }].reduce((x, a) => rules.step(x, a as never), s)
const play = (list: [number, number][]) => list.reduce((s, [a, b]) => turn(s, a, b), rules.start)
const times = (n: number, t: [number, number]) => Array.from({ length: n }, () => t)

test('mốc 2, 4, 8 lần đúng', () => {
  expect([0, 1, 2, 3, 4, 7, 8, 10].map(n => medalsFor(n, [2, 4, 8]))).toEqual([0, 0, 1, 1, 2, 2, 3, 3])
})
test('máy ghi bảng đúng lúc kết quả hiện ra, không sớm hơn', () => {
  const going = rules.step(rules.start, { type: 'go', guess: 0, got: 1 })
  expect(going).toMatchObject({ phase: 'roll', turn: 0, tally: [0, 0], hist: [] })
  expect(rules.step(going, { type: 'stop' })).toMatchObject({ phase: 'show', turn: 1, tally: [0, 1], right: 0, hist: [{ row: 1, ok: false }] })
})
test('đạt mốc thì báo có thêm huy chương đúng một lượt', () => {
  let s = play([[0, 0]])
  expect(s.medals).toBe(0)
  s = rules.step(rules.step(s, { type: 'go', guess: 1, got: 1 }), { type: 'stop' })
  expect(s).toMatchObject({ right: 2, medals: 1, won: true })
  s = rules.step(rules.step(rules.step(s, { type: 'next' }), { type: 'go', guess: 1, got: 1 }), { type: 'stop' })
  expect(s).toMatchObject({ right: 3, medals: 1, won: false })
})
test('đang ra kết quả mà bấm nữa thì không tính', () => {
  const going = rules.step(rules.start, { type: 'go', guess: 0, got: 1 })
  expect(rules.step(going, { type: 'go', guess: 1, got: 0 })).toBe(going)
  const shown = rules.step(going, { type: 'stop' })
  expect(rules.step(shown, { type: 'stop' })).toBe(shown)
  expect(rules.step(rules.start, { type: 'next' })).toBe(rules.start)
})
test('đủ 10 lượt thì hỏi đọc bảng, trả lời sai thì hỏi lại, đúng thì xong', () => {
  const s = play([...times(6, [0, 0]), ...times(4, [0, 1])])
  expect(s).toMatchObject({ phase: 'quiz', turn: 10, tally: [6, 4], right: 6, medals: 2 })
  const no = rules.step(s, { type: 'answer', row: 1 })
  expect(no).toMatchObject({ phase: 'quiz', missed: 1, wrong: 1 })
  expect(rules.step(no, { type: 'answer', row: 0 })).toMatchObject({ phase: 'done', missed: null, wrong: 1, medals: 2 })
})
test('hai bên bằng nhau thì đáp án là bằng nhau', () => {
  expect(topRow([5, 5])).toBe(-1)
  expect(topRow([4, 6])).toBe(1)
  expect(rules.step(play([...times(5, [0, 0]), ...times(5, [0, 1])]), { type: 'answer', row: -1 }).phase).toBe('done')
})
