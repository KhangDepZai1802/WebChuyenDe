import { expect, test, type Page } from '@playwright/test'
import { admin, playTo } from '../helpers'
import { expectChipsFit, loseScene, newStudent, signInAs } from './util'

test.use({ contextOptions: { reducedMotion: 'reduce' } }) // hộp chỉ lắc nửa giây

const NAMES = ['Xanh dương', 'Đỏ', 'Tím', 'Vàng'], KEYS = ['xanh-duong', 'do', 'tim', 'vang']
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const box = (page: Page) => page.getByRole('group', { name: '8 quả banh trong hộp' })
const saved = async (id: string) => (await admin.from('plays').select('game, medals, stats').eq('student_id', id).eq('game', 2)).data!

async function student(page: Page) {
  const em = await newStudent()
  await playTo(em.db, 1)
  await signInAs(page, em.username)
  return em
}
/** Vào chơi thật ngay, bỏ qua phần hướng dẫn. */
async function enter(page: Page) {
  const em = await student(page)
  await page.evaluate(id => localStorage.setItem(`hoi-cho.da-xem.${id}`, '[0, 2]'), em.id)
  await page.goto('/gian/2')
  await button(page, 'Vào chơi').click()
  await button(page, 'Bỏ qua').click()
  await expect(box(page)).toBeAttached({ timeout: 25_000 })
  return em
}
/** Đọc quả vừa ra: màu nào, có giấu huy chương không. */
async function read(page: Page) {
  await expect(button(page, 'Vàng')).toBeEnabled({ timeout: 15_000 })
  const text = (await page.getByTestId('vua-ra').textContent())!, color = NAMES.findIndex(n => text.includes(n.toLowerCase()))
  await expect(page.locator('[data-mau]'), 'banh trong cảnh đúng màu đã báo').toHaveAttribute('data-mau', String(color))
  return { color, lucky: text.includes('giấu huy chương') }
}
async function draw(page: Page, at: number) {
  await expect(box(page)).toBeAttached({ timeout: 15_000 })
  await box(page).getByRole('button').nth(at).press('Enter')
  return read(page)
}

test('chơi trọn 10 lượt với kết quả ngẫu nhiên thật, mỗi màu nhận huy chương một lần, rồi lưu', async ({ page }) => {
  test.setTimeout(150_000)
  const em = await enter(page), tally = [0, 0, 0, 0], colors: string[] = [], won = new Set<number>()
  for (let i = 0; i < 10; i++) {
    await expect(page.getByText(`Còn ${10 - i} lượt`)).toBeVisible()
    const got = await draw(page, i % 8)
    expect(got.color === 3 && got.lucky, 'banh vàng không có huy chương').toBe(false)
    if (got.color === 1) expect(got.lucky, 'chỉ có một quả đỏ nên luôn có huy chương').toBe(true)
    if (got.lucky && won.has(got.color)) await expect(page.getByText('Huy chương này em có rồi!')).toBeVisible()
    if (got.lucky) won.add(got.color)
    await expect(page.getByRole('img', { name: `${won.size} trên 3 huy chương` })).toBeVisible()
    if (i === 0) { // chạm nhầm: được nhắc, không gạch vạch
      await button(page, NAMES[(got.color + 1) % 4]).click()
      await expect(page.getByRole('alert').filter({ hasText: 'Chưa đúng rồi' })).toBeVisible()
      await expect(page.getByRole('img', { name: '1 vạch' })).toHaveCount(0)
    }
    await button(page, NAMES[got.color]).click()
    tally[got.color]++
    colors.push(KEYS[got.color])
    await expect(page.locator('tbody tr').nth(got.color).getByRole('img', { name: `${tally[got.color]} vạch` })).toBeVisible()
  }
  await expect(page.getByText('Hết lượt')).toBeVisible()
  await expect(box(page)).toHaveCount(0)
  await button(page, 'Kiểm tra').click()
  await expect(page.getByText(/Em đếm lại vạch của màu/)).toBeVisible()
  for (const [i, n] of tally.entries()) for (let k = 0; k < n; k++) await button(page, `${NAMES[i]} thêm 1`).click()
  await button(page, 'Kiểm tra').click()
  await expect(page.getByText(`Xanh dương ${tally[0]} + đỏ ${tally[1]} + tím ${tally[2]} + vàng ${tally[3]} = 10 lần bốc`)).toBeVisible()
  await expect(page.getByText('màu nào ra nhiều nhất')).toHaveCount(0) // câu hỏi cuối trò đã bỏ
  await expect(page.getByText('Đã lưu')).toBeVisible({ timeout: 15_000 })
  expect(await saved(em.id)).toEqual([{ game: 2, medals: won.size, stats: { mau: colors, chamSai: 1 } }])
})

test('chạm thẳng vào quả banh trong hộp 3D; chạm ra ngoài thì không tính', async ({ page }) => {
  await enter(page)
  const view = (await page.locator('main canvas').first().boundingBox())!
  await page.mouse.click(view.x + 12, view.y + 12)
  await expect(box(page)).toBeAttached()
  // dò dọc giữa hộp từ dưới lên, tới khi con trỏ báo đang ở trên một quả
  const x = view.x + view.width * .42, canvas = page.locator('main canvas').first()
  let y = view.y + view.height * .75
  for (; y > view.y + view.height * .3; y -= 6) {
    await page.mouse.move(x, y)
    if (await canvas.evaluate(c => c.style.cursor) === 'pointer') break
  }
  await page.mouse.click(x, y)
  await expect(page.getByText('Banh đang hiện màu…')).toBeVisible()
  await read(page)
  await expect(page.getByText('Còn 9 lượt')).toBeVisible()
})

test('bấm đúp một quả chỉ tính một lượt', async ({ page }) => {
  await enter(page)
  await box(page).getByRole('button').first().evaluate((b: HTMLElement) => { b.click(); b.click() })
  await read(page)
  await expect(page.getByText('Còn 9 lượt')).toBeVisible()
})

test('lần đầu: Tí Nghé hướng dẫn một lượt thử trúng huy chương, rồi đi cùng lúc chơi thật', async ({ page }) => {
  const em = await student(page)
  await page.goto('/gian/2')
  await expect(page.getByRole('heading', { name: 'Bốc Banh Hên Xui' })).toBeVisible()
  await button(page, 'Vào chơi').click()
  const says = (text: string) => expect(page.locator('[data-bubble]')).toContainText(text, { timeout: 15_000 })
  await says('Ba quả giấu huy chương đó!')
  await button(page, 'Tiếp').click()
  await says('Em chạm vào một quả bất kì')
  await expect(page.locator('[data-ring]')).toBeVisible({ timeout: 15_000 })
  const ring = (await page.locator('[data-ring]').boundingBox())!
  await page.mouse.click(ring.x + ring.width / 2, ring.y + ring.height * .68) // chạm vào đống banh trong chỗ sáng
  await says('màu đang hiện ra')
  await says('Banh màu đỏ')
  await button(page, 'Đỏ').click()
  await says('Bảng có thêm một vạch rồi')
  await button(page, 'Tiếp').click()
  await says('bốc thật 10 lượt')
  await button(page, 'Tiếp').click()
  // chơi thật bắt đầu lại từ đầu, có lời nhắc đi cùng
  await expect(page.locator('[data-dim]')).toHaveCount(0)
  await expect(page.getByText('Còn 10 lượt')).toBeVisible()
  await expect(page.getByRole('img', { name: '0 trên 3 huy chương' })).toBeVisible()
  await says('chọn một quả banh')
  const { color } = await draw(page, 2)
  await says('chạm vào màu đó')
  await button(page, NAMES[color]).click()
  await says('đủ 10 lượt')
  expect(await saved(em.id)).toEqual([])
})

test('máy không chạy được 3D thì có hộp phẳng, chạm vào banh vẫn chơi được', async ({ page }) => {
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null })
  await enter(page)
  await page.locator('[data-flat] svg text').nth(5).click()
  const { color } = await read(page)
  await button(page, NAMES[color]).click()
  await expect(page.getByText('Còn 9 lượt')).toBeVisible()
  await draw(page, 0)
})

test('đang hiện màu mà mất cảnh 3D: đổi sang hộp phẳng, ra đúng quả đã bốc, không kẹt', async ({ page }) => {
  await enter(page)
  await box(page).getByRole('button').nth(3).press('Enter')
  await loseScene(page.locator('main canvas').first())
  await expect(page.locator('[data-flat]')).toBeVisible()
  const { color } = await read(page)
  await button(page, NAMES[color]).click()
  await expect(page.getByText('Còn 9 lượt')).toBeVisible()
})

const SIZES = [[320, 568], [360, 640], [390, 780], [640, 360], [812, 375], [658, 925], [768, 1024], [700, 640], [1024, 500], [1280, 600], [1366, 768]]
for (const [w, h] of SIZES) test(`không có gì che banh hay tràn ra ngoài ở ${w}×${h}`, async ({ page }) => {
  await page.setViewportSize({ width: w, height: h })
  await enter(page)
  const rect = async (sel: string) => ({ sel, ...(await page.locator(sel).first().boundingBox())! })
  async function check(...sels: string[]) {
    const all = await Promise.all(sels.map(rect))
    for (const a of all) {
      expect(a.x >= 0 && a.y >= 0 && a.x + a.width <= w + 0.5 && a.y + a.height <= h + 0.5, `${a.sel} tràn màn hình: ${JSON.stringify(a)}`).toBe(true)
      for (const b of all) if (a !== b) expect(a.x + a.width <= b.x + 0.5 || b.x + b.width <= a.x + 0.5 || a.y + a.height <= b.y + 0.5 || b.y + b.height <= a.y + 0.5, `${a.sel} đè ${b.sel}`).toBe(true)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight)).toBe(true)
  }
  const view = await rect('[data-tut=canh]'), bubble = await rect('[data-bubble]')
  expect(view.height).toBeGreaterThan(150)
  expect(bubble.y, 'lời nhắc nằm dưới đống banh').toBeGreaterThan(view.y + view.height * 0.7)
  await check('[data-bubble]', '[data-mini]', 'main table')
  await draw(page, 0)
  await check('main table', '[data-mini]')
  await expectChipsFit(page)
  for (const n of NAMES) expect((await button(page, n).boundingBox())!.height).toBeGreaterThanOrEqual(44)
})
