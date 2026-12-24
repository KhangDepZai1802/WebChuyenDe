import { expect, test, type Page } from '@playwright/test'
import { newStudent, signInAs } from './util'

async function open(page: Page, width: number, height: number) {
  await page.setViewportSize({ width, height })
  const em = await newStudent()
  await signInAs(page, em.username)
  await page.goto('/dev/ban-do')
  await ready(page)
}
const ready = (page: Page) => expect(page.locator('[data-ready=true]')).toBeAttached({ timeout: 20_000 })

for (const [w, h] of [[1366, 768], [852, 700], [375, 812], [812, 375]]) {
  test(`đủ 11 gian nằm trọn trong bản đồ, không đè nhau ở ${w}×${h}`, async ({ page }) => {
    await open(page, w, h)
    await page.waitForTimeout(400)
    const map = (await page.locator('[data-fair]').boundingBox())!
    const pins = await page.locator('.pin b').evaluateAll(list => list.map(b => { const r = b.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } }))
    expect(pins).toHaveLength(11)
    for (const p of pins) {
      expect(p.x).toBeGreaterThanOrEqual(map.x)
      expect(p.y).toBeGreaterThanOrEqual(map.y)
      expect(p.x + p.w).toBeLessThanOrEqual(map.x + map.width)
      expect(p.y + p.h).toBeLessThanOrEqual(map.y + map.height)
    }
    for (const [i, a] of pins.entries()) for (const b of pins.slice(i + 1))
      expect(Math.hypot(a.x + a.w / 2 - b.x - b.w / 2, a.y + a.h / 2 - b.y - b.h / 2)).toBeGreaterThan(a.w / 2 + b.w / 2)
  })
}

test('bấm nhãn hay bấm thẳng vào gian đều chọn đúng gian', async ({ page }) => {
  await open(page, 1366, 768)
  await page.getByRole('button', { name: /^Gian 1: Vòng Quay May Mắn\. Đã chơi, 3 huy chương/ }).click()
  await expect(page.locator('output')).toHaveText('1')
  const pin = (await page.locator('[data-stall="7"] b').boundingBox())!
  await page.mouse.click(pin.x + pin.width / 2, pin.y + pin.height + 34)
  await expect(page.locator('output')).toHaveText('7')
})

test('xong gian 4 thì Tí Nghé đi tới gian 5, nhãn đổi theo', async ({ page }) => {
  await open(page, 1366, 768)
  await expect(page.locator('[data-stall="4"]')).toHaveClass(/now/)
  await page.getByRole('button', { name: 'Thắng gian 4' }).click()
  await expect(page.locator('output')).toHaveText('-1', { timeout: 15_000 })
  await expect(page.locator('[data-stall="4"]')).toHaveClass(/done/)
  await expect(page.locator('[data-stall="5"]')).toHaveClass(/now/)
})

test('bật tắt bản đồ 10 lần không để lại rác trong bộ nhớ', async ({ page }) => {
  test.setTimeout(60_000)
  await open(page, 852, 700)
  for (let i = 0; i < 10; i++) {
    await page.getByRole('button', { name: 'Tắt' }).click()
    await page.getByRole('button', { name: 'Bật' }).click()
    await ready(page)
  }
  // đếm số bối cảnh đồ họa còn sống sau khi dọn rác
  const cdp = await page.context().newCDPSession(page)
  const proto = await cdp.send('Runtime.evaluate', { expression: 'WebGL2RenderingContext.prototype' })
  const { objects } = await cdp.send('Runtime.queryObjects', { prototypeObjectId: proto.result.objectId! })
  const live = await cdp.send('Runtime.callFunctionOn', { objectId: objects.objectId!, functionDeclaration: 'function () { return this.length }', returnByValue: true })
  expect(live.result.value).toBeGreaterThan(0) // phép đếm có chạy thật
  expect(live.result.value).toBeLessThanOrEqual(2)
})
