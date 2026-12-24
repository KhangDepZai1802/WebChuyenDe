import { randomUUID } from 'node:crypto'
import { expect, test } from '@playwright/test'
import { admin, person, wipe } from '../helpers'
import { signInAs } from './util'

/** medals[i] là huy chương gian i+1; replays là số lượt chơi lại gian 1 với 0 huy chương. */
async function student(username: string, name: string, medals: number[], replays = 0) {
  const { id } = await person(username, name)
  const rows = [...medals.map((m, i) => ({ game: i + 1, medals: m })), ...Array.from({ length: replays }, () => ({ game: 1, medals: 0 }))]
  if (rows.length) await admin.from('plays').insert(rows.map(r => ({ id: randomUUID(), student_id: id, ...r }))).throwOnError()
}

test.beforeAll(async () => {
  await wipe()
  await person('cogiao', 'Cô Giáo', 'teacher')
  const full = [3, 3, 3, 3, 3, 3, 3, 3, 3, 0, 0], nine = [3, 3, 3, 3, 3, 3, 3, 0, 0]
  await student('ngoc', 'Bảo Ngọc', full, 6)
  await student('minhan', 'Minh Ân', full, 3)
  await student('huy', 'Gia Huy', nine)
  await student('binh', 'Thái Bình', nine)
  await student('chua', 'Lê Chưa Chơi', [])
})
test.beforeEach(async ({ page }) => {
  await signInAs(page, 'cogiao')
  await page.goto('/giao-vien/thong-ke', { waitUntil: 'networkidle' })
})

test('xếp hạng, đồng hạng, em chưa chơi ở cuối', async ({ page }) => {
  const rows = page.getByRole('list', { name: 'Xếp hạng' }).locator('summary')
  await expect(rows).toHaveCount(5)
  const got = await rows.evaluateAll(list => list.map(r => [r.querySelector('[data-c=rank]')!.textContent, r.querySelector('[data-c=name]')!.textContent]))
  expect(got).toEqual([['1', 'Minh Ân'], ['2', 'Bảo Ngọc'], ['3', 'Gia Huy'], ['3', 'Thái Bình'], ['5', 'Lê Chưa Chơi']])
  await expect(page.getByText('Cả lớp: 5 em')).toBeVisible()
  await expect(page.getByText('Đã xong 11 gian: 2')).toBeVisible()
  await expect(page.getByText('Chưa bắt đầu: 1')).toBeVisible()
  await expect(rows.first()).toContainText('27/33')
  await expect(rows.first()).toContainText('11/11')
  await expect(rows.first()).toContainText('14')
  await expect(rows.first()).toContainText('hôm nay')
})
test('tìm tên không dấu, giữ nguyên thứ hạng', async ({ page }) => {
  await page.getByLabel('Tìm tên').fill('thai')
  const rows = page.getByRole('list', { name: 'Xếp hạng' }).locator('summary')
  await expect(rows).toHaveCount(1)
  await expect(rows.first().locator('[data-c=rank]')).toHaveText('3')
  await page.getByLabel('Tìm tên').fill('minh an')
  await expect(rows.first()).toContainText('Minh Ân')
  await page.getByLabel('Tìm tên').fill('zzz')
  await expect(page.getByText('Không có em nào tên như vậy.')).toBeVisible()
})
test('bấm vào tên hiện huy chương từng gian', async ({ page }) => {
  await page.getByText('Gia Huy').click()
  const open = page.locator('details[open]')
  await expect(open.getByLabel('Gian 1 Vòng Quay May Mắn: 3 huy chương')).toBeVisible()
  await expect(open.getByLabel('Gian 8 Đĩa Sen Bí Ẩn: 0 huy chương')).toBeVisible()
  await expect(open.getByLabel('Gian 10 Loạt Sút Luân Lưu: chưa chơi')).toBeVisible()
})
test('điện thoại không phải kéo ngang', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 })
  await page.getByText('Gia Huy').click()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
})
