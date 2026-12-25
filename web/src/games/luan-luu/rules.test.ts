import { expect, test } from 'vitest'
import { kick, rules, toResult, type Kick } from './rules'

const run = (list: Kick[]) => list.reduce((s, got) => [{ type: 'go', got }, { type: 'stop' }, { type: 'next', cond: null }].reduce((x, a) => rules.step(x, a as never), s), rules.start)
const goal: Kick = { to: 0, dive: 2 }, saved: Kick = { to: 1, dive: 1 }

test('gấu trúc bay trúng hướng thì chặn được, sai thì vào lưới', () => {
  expect(rules.rowOf(goal)).toBe(0)
  expect(rules.rowOf(saved)).toBe(1)
})
test('gấu trúc đoán ba phía đều nhau, không nhìn trước em sút đâu', () => {
  for (const to of [0, 1, 2]) {
    let n = 0
    for (let i = 0; i < 6000; i++) n += rules.rowOf(kick(to))
    expect(n / 6000).toBeCloseTo(1 / 3, 1)
  }
})
test('3, 5, 7 bàn thì có huy chương', () => {
  const medals = (n: number) => toResult(run(Array.from({ length: n }, () => goal))).medals
  expect([0, 2, 3, 4, 5, 6, 7, 10].map(medals)).toEqual([0, 0, 1, 1, 2, 2, 3, 3])
})
test('hỏi kết quả nào nhiều hơn, bằng nhau cũng là một đáp án', () => {
  expect([[6, 4], [3, 7], [5, 5]].map(t => rules.quiz(t).key)).toEqual([0, 1, 2])
})
test('lưu hướng sút, hướng bay và số lần đọc bảng sai', () => {
  expect(toResult(run([goal, saved]))).toEqual({ medals: 0, stats: { sut: ['trai', 'giua'], bay: ['phai', 'giua'], vao: 1, docSai: 0 } })
})
