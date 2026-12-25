import { expect, test } from 'vitest'
import { DIST, DRAW, needed, path, pull, rules, shoot, toResult, totalOf, wind, type Shot } from './rules'

const run = (list: Shot[]) => list.reduce((s, got) => [{ type: 'go', got }, { type: 'stop' }, { type: 'next', cond: 0 }].reduce((x, a) => rules.step(x, a as never), s), rules.start)
const hit = (row: number): Shot => ({ range: DIST, yaw: 0, wind: 0, dx: 0, dy: 0, row })

test('kéo dài thì bay xa, kéo lệch trái thì tên sang phải', () => {
  expect(pull(0, 0).p).toBe(0)
  expect(pull(0, DRAW).p).toBe(1)
  expect(pull(0, 400).p).toBe(1)
  expect(pull(-50, 80).yaw).toBeGreaterThan(0)
  expect(shoot(pull(-20, 88), 0).dx).toBeGreaterThan(0)
})
test('kim chỉ đúng số 15 mà lặng gió thì trúng hồng tâm', () => {
  expect(shoot(needed(0), 0)).toMatchObject({ row: 0 })
  expect(shoot(needed(0), 0).dy).toBeCloseTo(0, 5)
})
test('gió đẩy tên lệch đúng số vòng ghi trên thẻ, ngắm lệch ngược lại là trúng', () => {
  for (const w of [-2, -1, 1, 2]) {
    const blown = shoot(needed(0), w)
    expect(blown.dx).toBeCloseTo(w, 5)
    expect(blown.row).toBe(Math.abs(w))
    expect(shoot(needed(w), w).row).toBe(0)
  }
})
test('nhẹ tay thì tên chưa tới, căng hết cung thì chỉ còn sượt mép trên của bia', () => {
  expect(shoot({ p: 0.05, yaw: 0 }, 0)).toMatchObject({ row: 5 })
  expect(shoot({ p: 0.05, yaw: 0 }, 0).dy).toBeLessThan(-5)
  expect(shoot({ p: 1, yaw: 0 }, 0)).toMatchObject({ row: 4 })
  expect(shoot({ p: 1, yaw: 0.2 }, 0)).toMatchObject({ row: 5 })
})
test('tên cắm đúng chỗ đã tính', () => {
  const s = shoot({ p: 0.53, yaw: 0.04 }, 1), at = path(s, 1)
  expect(at.x / 0.272).toBeCloseTo(s.dx, 5)
  expect((at.y - 1.62) / 0.272).toBeCloseTo(s.dy, 5)
})
test('mũi đầu lặng gió, mũi hai có gió 1 vòng, sau đó không quá 2 vòng', () => {
  expect(wind(0)).toBe(0)
  for (let i = 0; i < 200; i++) {
    expect(Math.abs(wind(1))).toBe(1)
    expect(Math.abs(wind(5))).toBeLessThanOrEqual(2)
  }
})
test('đủ 20, 40, 80 điểm thì có huy chương', () => {
  const s = run([hit(0), hit(1), hit(4)]) // 10 + 9 + 6
  expect(totalOf(s.tally)).toBe(25)
  expect(s.medals).toEqual([true, false, false])
  expect(toResult(run(Array.from({ length: 8 }, () => hit(0)))).medals).toBe(3)
  expect(toResult(run(Array.from({ length: 10 }, () => hit(5)))).medals).toBe(0)
})
test('hỏi số lần của mức điểm nhiều nhất, ba đáp án khác nhau và có đáp án đúng', () => {
  for (const t of [[4, 3, 1, 0, 1, 1], [0, 0, 0, 0, 0, 10], [2, 2, 2, 2, 1, 1], [1, 1, 1, 1, 1, 5]]) {
    const q = rules.quiz(t), top = Math.max(...t)
    expect(q.answers[q.key]).toBe(`${top} lần`)
    expect(new Set(q.answers).size).toBe(3)
  }
  expect(rules.quiz([0, 0, 4, 3, 2, 1]).ask).toBe('Em được 8 điểm mấy lần?')
  expect(rules.quiz([0, 0, 1, 3, 2, 4]).ask).toBe('Em bắn trượt mấy lần?')
})
test('lưu điểm từng mũi, gió từng mũi và tổng điểm', () => {
  expect(toResult(run([hit(0), { ...hit(5), wind: -2 }]))).toEqual({ medals: 0, stats: { diem: [10, 0], gio: [0, -2], tong: 10, docSai: 0 } })
})
