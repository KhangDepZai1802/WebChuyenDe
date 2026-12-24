import { expect, test, type Page } from '@playwright/test'
import { newStudent, signInAs } from './util'

const SIZES = [{ width: 375, height: 667 }, { width: 812, height: 375 }, { width: 1366, height: 768 }]
const box = async (page: Page, sel: string) => (await page.locator(sel).boundingBox())!
const center = (b: { x: number; y: number; width: number; height: number }) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 })
/** Chờ vùng sáng trùng tâm với nút. */
const settled = (page: Page, id: string) => expect.poll(async () => {
  const r = await page.locator('[data-ring]').boundingBox(), t = await box(page, `[data-tut=${id}]`)
  if (!r) return 999
  const a = center(r), b = center(t)
  return Math.hypot(a.x - b.x, a.y - b.y)
}).toBeLessThan(4)
const count = (page: Page, id: string) => page.locator(`[data-count=${id}]`)
const next = (page: Page) => page.getByRole('button', { name: 'Tiếp' }).click()

async function open(page: Page, size = SIZES[0], path = '/dev/huong-dan') {
  await page.setViewportSize(size)
  await signInAs(page, (await newStudent()).username)
  await page.goto(path, { waitUntil: 'networkidle' })
}

test('chỉ bấm được chỗ sáng, bấm chỗ mờ thì chỗ sáng rung', async ({ page }) => {
  await open(page)
  await next(page)
  await settled(page, 'tren')
  const other = center(await box(page, '[data-tut=giua]'))
  await page.mouse.click(other.x, other.y)
  await expect(count(page, 'giua')).toHaveText('0')
  await page.mouse.click(6, 660) // góc màn hình, chắc chắn là chỗ mờ
  await expect(page.locator('[data-ring][data-shake=true]')).toBeVisible()
  const target = center(await box(page, '[data-tut=tren]'))
  await page.mouse.click(target.x, target.y)
  await expect(count(page, 'tren')).toHaveText('1')
  await settled(page, 'giua')
})
test('xoay màn hình thì vùng sáng đi theo nút', async ({ page }) => {
  await open(page)
  await next(page)
  await settled(page, 'tren')
  await page.setViewportSize({ width: 812, height: 375 })
  await settled(page, 'tren')
})
test('nút nằm ngoài màn hình thì tự cuộn tới', async ({ page }) => {
  await open(page)
  await next(page)
  await page.locator('[data-tut=tren]').click()
  await page.locator('[data-tut=giua]').click()
  await expect(page.locator('[data-tut=xa]')).toBeInViewport({ ratio: .99 })
  await settled(page, 'xa')
  await page.locator('[data-tut=xa]').click()
  await expect(count(page, 'xa')).toHaveText('1')
})
for (const size of SIZES) test(`bong bóng và Tí Nghé không che chỗ cần bấm ở ${size.width}×${size.height}`, async ({ page }) => {
  await open(page, size)
  await next(page)
  for (const id of ['tren', 'giua', 'xa']) {
    await settled(page, id)
    await page.waitForTimeout(350)
    const t = await box(page, `[data-tut=${id}]`)
    for (const sel of ['[data-bubble]', '[data-hero]']) {
      const b = await page.locator(sel).boundingBox()
      if (!b) continue
      const apart = b.x + b.width <= t.x || t.x + t.width <= b.x || b.y + b.height <= t.y || t.y + t.height <= b.y
      expect(apart, `${sel} đè lên nút ${id}`).toBe(true)
      expect(b.x >= 0 && b.y >= 0 && b.x + b.width <= size.width && b.y + b.height <= size.height, `${sel} tràn màn hình ở nút ${id}`).toBe(true)
    }
    await page.locator(`[data-tut=${id}]`).click()
  }
})
test('chạm bong bóng thì hiện hết chữ ngay', async ({ page }) => {
  await open(page)
  await next(page)
  const shown = page.locator('[data-typed]')
  await page.locator('[data-bubble]').click()
  await expect(shown).toHaveText(/Em bấm nút TRÊN nhé.*khởi động nào!/, { timeout: 200 })
})
test('dùng được bằng bàn phím, không bấm lén được nút đang mờ', async ({ page }) => {
  await open(page)
  await page.keyboard.press('Enter') // nút Tiếp đang được chọn sẵn
  await settled(page, 'tren')
  await page.locator('[data-tut=giua]').focus()
  await page.keyboard.press('Enter')
  await expect(count(page, 'giua')).toHaveText('0')
  await expect(page.locator('[data-tut=tren]')).toBeFocused() // được đưa về chỗ sáng
  await page.keyboard.press('Enter')
  await expect(count(page, 'tren')).toHaveText('1')
})
test('lúc chơi thật: không mờ màn hình, ngồi yên 6 giây thì tay chỉ lại', async ({ page }) => {
  await open(page, SIZES[0], '/dev/huong-dan?che-do=di-cung')
  await expect(page.locator('[data-dim]')).toHaveCount(0)
  await expect(page.locator('[data-hand]')).toHaveCount(0)
  await expect(page.locator('[data-hand]')).toBeVisible({ timeout: 8000 })
  await page.locator('[data-tut=tren]').click()
  await expect(page.locator('[data-hand]')).toHaveCount(0)
})

test('chỗ cần bấm mãi không hiện ra thì em vẫn có đường đi tiếp', async ({ page }) => {
  await open(page, SIZES[0], '/dev/huong-dan?che-do=mat-nut')
  await page.getByRole('button', { name: 'Bỏ qua' }).click({ timeout: 8000 })
  await expect(page.locator('[data-dim]')).toHaveCount(0)
})

test('bước chỉ để xem: chỗ đó sáng nhưng không có tay chỉ, bấm vào không tính và không rung', async ({ page }) => {
  await open(page, SIZES[0], '/dev/huong-dan?che-do=ngoi-xem')
  await settled(page, 'giua')
  await expect(page.locator('[data-hand]')).toHaveCount(0)
  await page.locator('[data-tut=giua]').click({ force: true })
  await expect(count(page, 'giua')).toHaveText('0')
  await expect(page.locator('[data-ring][data-shake=true]')).toHaveCount(0)
})
