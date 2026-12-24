import { expect, test } from 'vitest'
import { medalsOf, TURNS, type Action as AnyAction, type State as AnyState } from '@/stall/turns'
import { colorOf, pickSlot, restAngle, rules, slotAt, toResult, type Slot } from './rules'

type State = AnyState<Slot>
type Action = AnyAction<Slot>
const { start, step } = rules
const run = (s: State, ...actions: Action[]) => actions.reduce(step, s)
/** Quay ra ô này rồi đánh dấu đúng. */
const turn = (s: State, slot: Slot) => run(s, { type: 'draw', got: slot }, { type: 'stop' }, { type: 'ask' }, { type: 'mark', row: colorOf(slot) })
const play = (...slots: Slot[]) => slots.reduce(turn, start)
const TEN: Slot[] = [0, 1, 2, 3, 4, 5, 0, 1, 2, 3] // đỏ 4, vàng 3, xanh lá 3

test('mỗi màu hai ô, ô may mắn là ô vàng', () => {
  expect(([0, 1, 2, 3, 4, 5] as Slot[]).map(colorOf)).toEqual([0, 1, 2, 0, 1, 2])
  expect(medalsOf(play(1))).toBe(1)
  expect(medalsOf(play(4))).toBe(0) // vàng thường
})
test('một lượt đi đúng thứ tự: quay, dừng, đánh dấu, quay tiếp', () => {
  let s = step(start, { type: 'draw', got: 2 })
  expect(s).toMatchObject({ phase: 'draw', turn: 0 })
  s = step(s, { type: 'stop' })
  expect(s).toMatchObject({ phase: 'draw', turn: 1, tally: [0, 0, 0] })
  s = step(s, { type: 'ask' })
  expect(s.phase).toBe('mark')
  s = step(s, { type: 'mark', row: 2 })
  expect(s).toMatchObject({ phase: 'ready', turn: 1, tally: [0, 0, 1], rows: [2] })
})
test('bấm Quay hai lần chỉ tính một lượt, ô không đổi', () => {
  const s = run(start, { type: 'draw', got: 2 }, { type: 'draw', got: 1 })
  expect(s.got).toBe(2)
  expect(run(s, { type: 'stop' }, { type: 'stop' }).turn).toBe(1)
})
test('chưa đánh dấu thì không quay tiếp được', () => {
  const s = run(start, { type: 'draw', got: 2 }, { type: 'stop' }, { type: 'ask' })
  expect(step(s, { type: 'draw', got: 1 })).toBe(s)
})
test('chưa dừng hẳn thì không đánh dấu được', () => {
  const s = step(start, { type: 'draw', got: 2 })
  expect(step(s, { type: 'ask' })).toBe(s)
  expect(step(s, { type: 'mark', row: 2 })).toBe(s)
})
test('chạm sai màu: nhắc, không gạch vạch, không mất lượt', () => {
  const s = run(start, { type: 'draw', got: 0 }, { type: 'stop' }, { type: 'ask' }, { type: 'mark', row: 1 })
  expect(s).toMatchObject({ phase: 'mark', tally: [0, 0, 0], wrong: 1, missed: 1, turn: 1 })
  expect(step(s, { type: 'mark', row: 0 })).toMatchObject({ phase: 'ready', tally: [1, 0, 0], wrong: 1, missed: null })
})
test('chạm đúng màu hai lần liền chỉ một vạch', () => {
  expect(step(play(0), { type: 'mark', row: 0 }).tally).toEqual([1, 0, 0])
})
test('đủ 3 huy chương rồi trúng nữa: vẫn đánh dấu vàng, không thêm huy chương, không ăn mừng', () => {
  const three = play(1, 1, 1)
  expect(medalsOf(three)).toBe(3)
  const s = run(three, { type: 'draw', got: 1 }, { type: 'stop' })
  expect(medalsOf(s)).toBe(3)
  expect(s.won).toBe(false)
  expect(run(s, { type: 'ask' }, { type: 'mark', row: 1 }).tally).toEqual([0, 4, 0])
})
test('trúng thì lượt đó được ăn mừng, lượt sau thì không', () => {
  const s = run(start, { type: 'draw', got: 1 }, { type: 'stop' })
  expect(s.won).toBe(true)
  expect(run(s, { type: 'ask' }, { type: 'mark', row: 1 }, { type: 'draw', got: 0 }, { type: 'stop' }).won).toBe(false)
})
test('đánh dấu xong lượt thứ 10 mới tới bước điền số', () => {
  expect(play(...TEN.slice(0, 9)).phase).toBe('ready')
  const s = play(...TEN)
  expect(s).toMatchObject({ phase: 'fill', turn: TURNS, tally: [4, 3, 3] })
  expect(step(s, { type: 'draw', got: 1 })).toBe(s)
})
test('số lần điền nằm trong 0 đến 10', () => {
  let s = play(...TEN)
  expect(step(s, { type: 'guess', row: 0, by: -1 }).guess).toEqual([0, 0, 0])
  for (let i = 0; i < 14; i++) s = step(s, { type: 'guess', row: 2, by: 1 })
  expect(s.guess).toEqual([0, 0, 10])
})
test('điền sai thì chỉ đúng màu sai, sửa thì xóa dấu của màu đó, đúng hết mới xong', () => {
  const add = (s: State, row: number, n: number) => Array.from({ length: n }).reduce<State>(x => step(x, { type: 'guess', row, by: 1 }), s)
  let s = step(add(add(play(...TEN), 0, 4), 1, 2), { type: 'check' })
  expect(s).toMatchObject({ phase: 'fill', checked: [true, false, false] })
  s = add(s, 1, 1)
  expect(s.checked).toEqual([true, null, false])
  s = step(add(s, 2, 3), { type: 'check' })
  expect(s).toMatchObject({ phase: 'done', guess: [4, 3, 3] })
  expect(step(s, { type: 'guess', row: 0, by: 1 })).toBe(s)
})
test('kết quả lưu lại: huy chương, dãy màu, số lần chạm sai', () => {
  const s = turn(run(start, { type: 'draw', got: 1 }, { type: 'stop' }, { type: 'ask' }, { type: 'mark', row: 0 }, { type: 'mark', row: 1 }), 5)
  expect(toResult(s)).toEqual({ medals: 1, stats: { mau: ['vang', 'xanh'], chamSai: 1 } })
})
test('ô nào cũng có cơ hội như nhau', () => {
  const n = [0, 0, 0, 0, 0, 0]
  for (let i = 0; i < 60_000; i++) n[pickSlot()]++
  for (const k of n) expect(Math.abs(k / 60_000 - 1 / 6)).toBeLessThan(0.01)
  expect([pickSlot(() => 0), pickSlot(() => 0.99999)]).toEqual([0, 5])
})
test('kim luôn dừng đúng ô, không sát vạch, quay một chiều ít nhất 5 vòng', () => {
  for (const from of [30, 0, -1777.3, 359.9, -60]) for (const slot of [0, 1, 2, 3, 4, 5] as Slot[]) for (const r of [0, 0.5, 0.9999]) {
    const to = restAngle(from, slot, () => r), inSlot = ((to % 60) + 60) % 60
    expect(slotAt(to)).toBe(slot)
    expect(inSlot).toBeGreaterThanOrEqual(7.99)
    expect(inSlot).toBeLessThanOrEqual(52.01)
    expect(from - to).toBeGreaterThanOrEqual(1800)
    expect(from - to).toBeLessThanOrEqual(2160)
  }
})
