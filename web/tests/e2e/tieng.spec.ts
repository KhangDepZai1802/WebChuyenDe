import { expect, test, type Page } from '@playwright/test'
import { playTo } from '../helpers'
import { expectLayout, newStudent, signInAs } from './util'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
/** Đếm số tiếng trình duyệt đã tạo. */
const listen = (page: Page) => page.addInitScript(() => {
  const make = AudioContext.prototype.createOscillator
  Object.assign(window, { made: 0 })
  AudioContext.prototype.createOscillator = function () {
    (window as unknown as { made: number }).made++
    return make.call(this)
  }
})
const made = (page: Page) => page.evaluate(() => (window as unknown as { made: number }).made)
async function student(page: Page) {
  const em = await newStudent()
  await playTo(em.db, 11, 1)
  await signInAs(page, em.username)
}

test('nút Tiếng tắt sẵn, bật rồi thì gian khác và lần sau vẫn bật', async ({ page }) => {
  await listen(page)
  await student(page)
  await page.goto('/gian/10')
  await expect(button(page, 'Tiếng')).toHaveAttribute('aria-pressed', 'false')
  await button(page, 'Vào chơi').click()
  await button(page, 'Giữa').click()
  await expect(page.getByText('Cú sút 2 / 10')).toBeVisible({ timeout: 15_000 })
  expect(await made(page)).toBe(0)
  await button(page, 'Tiếng').click()
  await expect(button(page, 'Tiếng')).toHaveAttribute('aria-pressed', 'true')
  const before = await made(page)
  expect(before).toBeGreaterThan(0)
  await button(page, 'Trái').click()
  await expect(page.getByText('Cú sút 3 / 10')).toBeVisible({ timeout: 15_000 })
  expect(await made(page)).toBeGreaterThan(before + 1)
  await page.goto('/gian/6')
  await expect(button(page, 'Tiếng')).toHaveAttribute('aria-pressed', 'true')
  await button(page, 'Tiếng').click()
  await page.reload()
  await expect(button(page, 'Tiếng')).toHaveAttribute('aria-pressed', 'false')
})

for (const nhom of [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11]]) test(`thanh trên cùng gọn ở mọi cỡ màn, gian ${nhom.join(', ')}`, async ({ page }) => {
  test.setTimeout(180_000)
  await student(page)
  for (const no of nhom) {
    await page.goto(`/gian/${no}`)
    await expect(button(page, 'Vào chơi')).toBeVisible()
    await expectLayout(page, ['main header .btn', '[data-tieng]'])
    await button(page, 'Vào chơi').click()
    await expect(button(page, 'Tí Nghé nhắc')).toBeVisible()
    await expectLayout(page, ['main header .btn', 'main header h1', 'main header [aria-label="Tí Nghé nhắc"]', '[data-tieng]', '[data-tut=canh]'], async () => {
      const h1 = page.locator('main header h1')
      expect(await h1.evaluate(e => e.scrollWidth - e.clientWidth), `gian ${no}: tên trò bị tràn`).toBeLessThanOrEqual(0)
      expect((await page.locator('main header').boundingBox())!.height, `gian ${no}: thanh quá cao`).toBeLessThanOrEqual(66)
    })
  }
})
