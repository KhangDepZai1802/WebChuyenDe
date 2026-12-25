import { expect, test } from 'vitest'
import type { Action, State } from '@/stall/pick'
import { rollDie, start, step, toResult } from './rules'

const play = (s: State<number>, ...list: Action<number>[]) => list.reduce(step, s)
const picked = (n: number) => play(start, { type: 'pick', side: n - 1 }, { type: 'go' })
/** Trọn một lần tung, em đánh dấu đúng. */
function turn(s: State<number>, n: number) {
  const x = play(s, { type: 'roll', got: n }, { type: 'stop' }, { type: 'mark', row: n - 1 }, { type: 'ran' })
  return x.phase === 'win' ? step(x, { type: 'count' }) : x
}

test('chọn số bí ẩn trước rồi mới tung được, chọn xong không đổi', () => {
  expect(play(start, { type: 'roll', got: 3 })).toBe(start)
  expect(play(start, { type: 'pick', side: 2 }, { type: 'pick', side: 4 })).toMatchObject({ phase: 'cheer', guess: 2 })
})
test('ra đúng số bí ẩn thì ăn mừng và được 1 huy chương, ra số khác thì tung tiếp', () => {
  const s = play(picked(3), { type: 'roll', got: 3 }, { type: 'stop' }, { type: 'mark', row: 2 })
  expect(s).toMatchObject({ phase: 'run', medals: 0 })
  expect(step(s, { type: 'ran' })).toMatchObject({ phase: 'win', won: true, medals: 1, tally: [0, 0, 1, 0, 0, 0] })
  expect(turn(picked(3), 5)).toMatchObject({ phase: 'ready', won: false, medals: 0 })
})
test('nhiều nhất 3 huy chương, vẫn tung đủ 10 lần rồi mới điền số', () => {
  let s = picked(6)
  for (let i = 0; i < 9; i++) s = turn(s, 6)
  expect(s).toMatchObject({ phase: 'ready', medals: 3, turn: 9 })
  expect(turn(s, 1)).toMatchObject({ phase: 'fill', medals: 3, turn: 10, tally: [1, 0, 0, 0, 0, 9] })
})
test('lần tung cuối trúng thì ăn mừng xong mới điền số', () => {
  let s = picked(1)
  for (let i = 0; i < 9; i++) s = turn(s, 2)
  s = play(s, { type: 'roll', got: 1 }, { type: 'stop' }, { type: 'mark', row: 0 }, { type: 'ran' })
  expect(s).toMatchObject({ phase: 'win', medals: 1 })
  expect(step(s, { type: 'count' }).phase).toBe('fill')
})
test('lưu số em chọn, các lần tung và số lần chạm sai', () => {
  let s = play(picked(4), { type: 'roll', got: 2 }, { type: 'stop' }, { type: 'mark', row: 0 }, { type: 'mark', row: 1 }, { type: 'ran' })
  s = turn(s, 4)
  expect(toResult(s)).toEqual({ medals: 1, stats: { chon: 4, tung: [2, 4], chamSai: 1 } })
})
test('sáu mặt ra đều nhau', () => {
  expect([rollDie(() => 0), rollDie(() => 0.999)]).toEqual([1, 6])
  const n = [0, 0, 0, 0, 0, 0]
  for (let i = 0; i < 12_000; i++) n[rollDie() - 1]++
  for (const k of n) expect(Math.abs(k - 2000)).toBeLessThan(250)
})
