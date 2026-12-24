import { expect, test, type Page } from '@playwright/test'
import { admin } from '../helpers'
import { expectChipsFit, newStudent, signInAs } from './util'

test.use({ contextOptions: { reducedMotion: 'reduce' } }) // vòng chỉ quay 1 giây

const NAMES = ['Đỏ', 'Vàng', 'Xanh lá'], KEYS = ['do', 'vang', 'xanh']
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const kim = (page: Page) => page.getByTestId('vua-ra')

/** Vào chơi thật ngay, bỏ qua phần hướng dẫn. */
async function enter(page: Page) {
  const em = await newStudent()
  await signInAs(page, em.username)
  await page.evaluate(id => localStorage.setItem(`hoi-cho.da-xem.${id}`, '[0, 1]'), em.id)
  await page.goto('/gian/1')
  await button(page, 'Vào chơi').click()
  await button(page, 'Bỏ qua').click()
  await expect(button(page, 'Quay')).toBeEnabled({ timeout: 20_000 })
  return em
}
/** Quay một lượt, trả về màu kim chỉ (0 đỏ, 1 vàng, 2 xanh lá) và có phải ô may mắn không. */
async function spin(page: Page) {
  await button(page, 'Quay').click()
  await expect(button(page, 'Đỏ')).toBeEnabled({ timeout: 15_000 })
  const text = (await kim(page).textContent())!
  const color = NAMES.findIndex(n => text.includes(n.toLowerCase()))
  const slot = await page.locator('[data-slot]').getAttribute('data-slot')
  expect(Number(slot) % 3, 'mâm quay dừng đúng màu đã báo').toBe(color)
  expect(slot === '1').toBe(text.includes('may mắn'))
  return { color, lucky: slot === '1' }
}
async function fill(page: Page, counts: number[]) {
  for (const [i, n] of counts.entries()) for (let k = 0; k < n; k++) await button(page, `${NAMES[i]} thêm 1`).click()
}
const saved = async (id: string) => (await admin.from('plays').select('game, medals, stats').eq('student_id', id)).data!

test('chơi trọn 10 lượt với kết quả ngẫu nhiên thật, đánh dấu, điền số rồi lưu', async ({ page }) => {
  test.setTimeout(120_000)
  const em = await enter(page), tally = [0, 0, 0], colors: string[] = []
  let lucky = 0
  for (let i = 0; i < 10; i++) {
    await expect(page.getByText(`Còn ${10 - i} lượt`)).toBeVisible()
    const got = await spin(page)
    if (i === 0) { // chạm nhầm: được nhắc, không gạch vạch
      await button(page, NAMES[(got.color + 1) % 3]).click()
      await expect(page.getByRole('alert').filter({ hasText: 'Chưa đúng rồi' })).toBeVisible()
      await expect(page.getByRole('img', { name: '1 vạch' })).toHaveCount(0)
    }
    await button(page, NAMES[got.color]).click()
    tally[got.color]++
    colors.push(KEYS[got.color])
    if (got.lucky) lucky++
    await expect(page.getByRole('row').nth(got.color + 1).getByRole('img', { name: `${tally[got.color]} vạch` })).toBeVisible()
  }
  const medals = Math.min(3, lucky)
  await expect(page.getByRole('img', { name: `${medals} trên 3 huy chương` })).toBeVisible()
  await expect(page.getByText('Hết lượt')).toBeVisible()
  // điền thiếu hết rồi mới điền đúng
  await button(page, 'Kiểm tra').click()
  await expect(page.getByText(/Em đếm lại vạch của màu/)).toBeVisible()
  await fill(page, tally)
  await button(page, 'Kiểm tra').click()
  await expect(page.getByText(`Đỏ ${tally[0]} + vàng ${tally[1]} + xanh lá ${tally[2]} = 10 lần quay`)).toBeVisible()
  await expect(page.getByText('Đã lưu')).toBeVisible({ timeout: 15_000 })
  expect(await saved(em.id)).toEqual([{ game: 1, medals, stats: { mau: colors, chamSai: 1 } }])
})

test('trúng cả 10 lần vẫn chỉ 3 huy chương; bấm đúp nút Quay chỉ tính một lượt', async ({ page }) => {
  test.setTimeout(120_000)
  const em = await enter(page)
  await page.evaluate(() => { Math.random = () => 0.2 }) // luôn ra ô may mắn
  await button(page, 'Quay').evaluate((b: HTMLElement) => { b.click(); b.click() })
  await expect(button(page, 'Vàng')).toBeEnabled({ timeout: 15_000 })
  await expect(page.getByText('Còn 9 lượt')).toBeVisible()
  await button(page, 'Vàng').evaluate((b: HTMLElement) => { b.click(); b.click() })
  await expect(page.getByRole('img', { name: '1 vạch' })).toBeVisible()
  for (let i = 1; i < 10; i++) {
    expect(await spin(page)).toEqual({ color: 1, lucky: true })
    await button(page, 'Vàng').click()
  }
  await expect(page.getByRole('img', { name: '3 trên 3 huy chương' })).toBeVisible()
  await fill(page, [0, 10, 0])
  await button(page, 'Kiểm tra').click()
  // bấm Thoát đúng lúc trò sắp tự qua màn kết quả: lời hỏi không được nằm lại trên kết quả
  await button(page, 'Thoát').click()
  await expect(page.getByRole('dialog')).toContainText('chơi lại gian này từ đầu')
  await expect(page.getByRole('heading', { name: /3 huy chương/, includeHidden: true })).toBeVisible({ timeout: 15_000 })
  await expect(page.getByText('chơi lại gian này từ đầu')).toHaveCount(0)
  await expect.poll(async () => (await saved(em.id))[0]?.medals).toBe(3)
})

test('lần đầu: Tí Nghé hướng dẫn một lượt thử trúng huy chương, rồi đi cùng lúc chơi thật', async ({ page }) => {
  const em = await newStudent()
  await signInAs(page, em.username)
  await page.goto('/gian/1')
  await expect(page.getByRole('heading', { name: 'Vòng Quay May Mắn' })).toBeVisible()
  await button(page, 'Vào chơi').click()
  const says = (text: string) => expect(page.locator('[data-bubble]')).toContainText(text, { timeout: 15_000 })
  await says('Trúng ô cỏ bốn lá là có huy chương đó!')
  await button(page, 'Tiếp').click()
  await says('Em bấm nút Quay nhé!')
  await button(page, 'Quay').click({ timeout: 20_000 })
  await says('Xem vòng quay')
  await expect(page.locator('[data-hand]')).toHaveCount(0)
  await says('Kim chỉ màu vàng')
  await expect(page.locator('[data-ring]')).toBeVisible()
  await button(page, 'Vàng').click()
  await says('Bảng có thêm một vạch rồi')
  await button(page, 'Tiếp').click()
  await says('Giờ mình quay thật 10 lượt')
  await button(page, 'Tiếp').click()
  // chơi thật bắt đầu lại từ đầu, có lời nhắc đi cùng
  await expect(page.locator('[data-dim]')).toHaveCount(0)
  await expect(page.getByText('Còn 10 lượt')).toBeVisible()
  await expect(page.getByRole('img', { name: '0 trên 3 huy chương' })).toBeVisible()
  await says('bấm Quay')
  const { color } = await spin(page)
  await says('chạm vào màu đó')
  await button(page, NAMES[color]).click()
  await says('đủ 10 lượt')
  expect(await saved(em.id)).toEqual([])
})

test('máy không chạy được 3D thì có vòng quay phẳng, vẫn chơi được', async ({ page }) => {
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null })
  await enter(page)
  await expect(page.locator('[data-flat]')).toBeVisible()
  const { color } = await spin(page)
  await button(page, NAMES[color]).click()
  await expect(page.getByText('Còn 9 lượt')).toBeVisible()
})

test('đang quay mà mất cảnh 3D: đổi sang vòng phẳng, dừng ra cùng một ô, không kẹt', async ({ page }) => {
  await enter(page)
  await page.evaluate(() => { Math.random = () => 0.9 }) // ô 5, xanh lá
  await button(page, 'Quay').click()
  await page.locator('main canvas').first().evaluate((c: HTMLCanvasElement) => c.getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext())
  await expect(page.locator('[data-flat]')).toBeVisible()
  await expect(button(page, 'Xanh lá')).toBeEnabled({ timeout: 15_000 })
  await expect(page.locator('[data-slot]')).toHaveAttribute('data-slot', '5')
  await button(page, 'Xanh lá').click()
  await expect(page.getByText('Còn 9 lượt')).toBeVisible()
})

const SIZES = [[360, 640], [390, 780], [640, 360], [812, 375], [658, 925], [768, 1024], [700, 640], [1024, 500], [1280, 600], [1366, 768]]
for (const [w, h] of SIZES) test(`không có gì che nhau hay tràn ra ngoài ở ${w}×${h}`, async ({ page }) => {
  await page.setViewportSize({ width: w, height: h })
  await enter(page)
  const box = async (sel: string) => ({ sel, ...(await page.locator(sel).first().boundingBox())! })
  async function check(...sels: string[]) {
    const all = await Promise.all(sels.map(box))
    for (const a of all) {
      expect(a.x >= 0 && a.y >= 0 && a.x + a.width <= w + 0.5 && a.y + a.height <= h + 0.5, `${a.sel} tràn màn hình: ${JSON.stringify(a)}`).toBe(true)
      for (const b of all) if (a !== b) expect(a.x + a.width <= b.x + 0.5 || b.x + b.width <= a.x + 0.5 || a.y + a.height <= b.y + 0.5 || b.y + b.height <= a.y + 0.5, `${a.sel} đè ${b.sel}`).toBe(true)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight)).toBe(true)
  }
  const view = await box('[data-tut=canh]')
  expect(view.height).toBeGreaterThan(200)
  await expect(page.locator('[data-bubble]')).toBeVisible()
  const bubble = await box('[data-bubble]')
  expect(bubble.y, 'lời nhắc ở nửa dưới của cảnh, không che kim').toBeGreaterThan(view.y + view.height * 0.55)
  await check('[data-bubble]', 'main button[data-tut=buoc-ke]', '[data-mini]', 'main table')
  await spin(page)
  await check('main table', '[data-mini]', '[data-dan]')
  await expectChipsFit(page)
  for (const n of NAMES) expect((await button(page, n).boundingBox())!.height).toBeGreaterThanOrEqual(44)
})
