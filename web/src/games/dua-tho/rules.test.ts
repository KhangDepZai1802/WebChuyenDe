import { expect, test } from 'vitest'
import { GOAL, MOST, rollDice, step, start, toResult, type Action, type State } from './rules'

const play = (s: State, ...list: Action[]) => list.reduce(step, s)
const EVEN = [3, 5] as const, ODD = [3, 4] as const
/** Trọn một lần tung, em đánh dấu đúng. */
const turn = (s: State, nums: readonly [number, number]) => play(s, { type: 'roll', nums: [...nums] }, { type: 'stop' }, { type: 'mark', row: (nums[0] + nums[1]) % 2 }, { type: 'ran' })
const picked = (side: number) => play(start, { type: 'pick', side }, { type: 'go' })

test('chọn thỏ xong thì không đổi được, chưa chọn thì chưa tung được', () => {
  expect(play(start, { type: 'roll', nums: [1, 1] })).toBe(start)
  const s = play(start, { type: 'pick', side: 1 }, { type: 'pick', side: 0 })
  expect(s).toMatchObject({ phase: 'cheer', guess: 1 })
})
test('tổng chẵn thì Thỏ Chẵn tiến, tổng lẻ thì Thỏ Lẻ tiến', () => {
  const s = turn(turn(turn(picked(0), EVEN), ODD), EVEN)
  expect(s).toMatchObject({ phase: 'ready', turn: 3, tally: [2, 1], rolls: [[3, 5], [3, 4], [3, 5]] })
})
test('đánh dấu sai thì đếm lần sai, thỏ chưa chạy', () => {
  const s = play(picked(0), { type: 'roll', nums: [3, 4] }, { type: 'stop' }, { type: 'mark', row: 0 }, { type: 'mark', row: 0 })
  expect(s).toMatchObject({ phase: 'mark', misses: 2, missed: 0, wrong: 2, tally: [0, 0] })
  expect(step(s, { type: 'mark', row: 1 })).toMatchObject({ phase: 'run', misses: 0, missed: null, wrong: 2, tally: [0, 1] })
})
test('thỏ nào tới 5 trước thì thắng, đoán đúng được 3 huy chương', () => {
  let s = picked(1)
  for (let i = 0; i < GOAL; i++) s = turn(s, ODD)
  expect(s).toMatchObject({ phase: 'win', winner: 1, medals: 3, turn: 5 })
})
test('đoán sai được 0 huy chương, nhiều nhất 9 lần tung', () => {
  let s = picked(1)
  for (let i = 0; i < 4; i++) s = turn(turn(s, ODD), EVEN)
  s = turn(s, EVEN)
  expect(s).toMatchObject({ phase: 'win', winner: 0, medals: 0, turn: MOST, tally: [5, 4] })
})
test('em đếm vạch rồi điền số, đúng hết mới xong', () => {
  let s = picked(0)
  for (let i = 0; i < GOAL; i++) s = turn(s, EVEN)
  s = step(s, { type: 'count' })
  s = play(s, { type: 'guess', row: 0, by: 1 }, { type: 'check' })
  expect(s).toMatchObject({ phase: 'fill', checked: [false, true] })
  for (let i = 0; i < 4; i++) s = step(s, { type: 'guess', row: 0, by: 1 })
  expect(step(s, { type: 'check' }).phase).toBe('done')
})
test('lưu huy chương, thỏ em đoán, thỏ thắng, các lần tung, số lần chạm sai', () => {
  let s = picked(0)
  for (let i = 0; i < GOAL; i++) s = turn(s, EVEN)
  expect(toResult(s)).toEqual({ medals: 3, stats: { doan: 'chan', thang: 'chan', tung: Array(5).fill([3, 5]), chamSai: 0 } })
})
test('mỗi xí ngầu ra từ 1 tới 6, chẵn lẻ đều nhau', () => {
  expect(rollDice(() => 0)).toEqual([1, 1])
  expect(rollDice(() => 0.999)).toEqual([6, 6])
  let even = 0
  for (let i = 0; i < 10_000; i++) { const [a, b] = rollDice(); even += +((a + b) % 2 === 0) }
  expect(even / 10_000).toBeGreaterThan(0.47)
  expect(even / 10_000).toBeLessThan(0.53)
})
