import { expect, test } from 'vitest'
import type { Action, State } from '@/stall/pick'
import { GOAL, start, step, toResult, winnerOf } from './rules'

const play = (s: State<number>, ...list: Action<number>[]) => list.reduce(step, s)
const picked = (i: number) => play(start, { type: 'pick', side: i }, { type: 'go' })
const turn = (s: State<number>, n: number) => play(s, { type: 'roll', got: n }, { type: 'stop' }, { type: 'mark', row: n - 1 }, { type: 'ran' })

test('ra số nào thì con số đó tiến một bước, chưa ai tới 5 thì tung tiếp', () => {
  const s = turn(turn(turn(picked(0), 6), 2), 6)
  expect(s).toMatchObject({ phase: 'ready', turn: 3, tally: [0, 1, 0, 0, 0, 2], medals: 0 })
  expect(winnerOf(s)).toBe(-1)
})
test('con nào tới bước 5 trước là thắng, đoán đúng được 3 huy chương', () => {
  let s = picked(5)
  for (let i = 0; i < GOAL; i++) s = turn(s, 6)
  expect(s).toMatchObject({ phase: 'win', won: true, medals: 3, over: true })
  expect(winnerOf(s)).toBe(5)
  expect(step(s, { type: 'count' }).phase).toBe('fill')
})
test('không giới hạn số lần tung: nhiều nhất 25 lần là có con về đích', () => {
  let s = picked(0)
  for (let k = 0; k < 4; k++) for (let n = 1; n <= 6; n++) s = turn(s, n)
  expect(s).toMatchObject({ phase: 'ready', turn: 24 })
  s = turn(s, 3)
  expect(s).toMatchObject({ phase: 'win', medals: 0, won: false, turn: 25 })
  expect(winnerOf(s)).toBe(2)
})
test('lưu con em chọn, con thắng, các lần tung', () => {
  let s = picked(1)
  for (const n of [1, 1, 2, 1, 1, 1]) s = turn(s, n)
  expect(toResult(s)).toEqual({ medals: 0, stats: { chon: 'ca-sau', thang: 'capybara', tung: [1, 1, 2, 1, 1, 1], chamSai: 0 } })
})
