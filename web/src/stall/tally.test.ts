import { expect, test } from 'vitest'
import { tally } from './tally'

test('bốn vạch đứng, vạch thứ năm gạch chéo qua cả nhóm', () => {
  const { lines, width } = tally(5)
  expect(lines).toHaveLength(5)
  const [first, last] = [lines[0], lines[3]], slash = lines[4]
  for (const l of lines.slice(0, 4)) expect(l.x1).toBe(l.x2)
  expect(slash.x1).toBeLessThan(first.x1)
  expect(slash.x2).toBeGreaterThan(last.x1)
  expect(slash.y1).toBeGreaterThan(slash.y2)
  expect(slash.x2).toBeLessThanOrEqual(width)
})
test('nhóm sau không chồng lên nhóm trước, luôn đủ số vạch', () => {
  for (let n = 0; n <= 10; n++) expect(tally(n).lines).toHaveLength(n)
  const { lines, width } = tally(10)
  expect(lines[5].x1).toBeGreaterThan(lines[4].x2)
  expect(lines[9].x2).toBeLessThanOrEqual(width)
})
test('chưa có vạch nào vẫn chừa chỗ một nhóm', () => {
  expect(tally(0)).toEqual({ lines: [], width: tally(3).width })
})
