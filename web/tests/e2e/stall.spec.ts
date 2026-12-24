import { expect, test, type Page } from '@playwright/test'
import { admin, playTo } from '../helpers'
import { newStudent, signInAs } from './util'

/** Trò thử (`src/stall/dev`) đặt ở gian 10 vì trò thật ở đó làm gần cuối; `DONE` là số gian đã xong trước nó. */
const THU = 10, DONE = 9
const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name })
const plays = async (id: string) => (await admin.from('plays').select('game, medals, stats').eq('student_id', id).order('game')).data!
async function student(page: Page, done = 0) {
  const em = await newStudent()
  if (done) await playTo(em.db, done, 1)
  await signInAs(page, em.username)
  return em
}
/** Mở gian đã từng chơi nên không có hướng dẫn, hoặc bỏ qua hướng dẫn bằng cách ghi là đã xem. */
async function enter(page: Page, game: number, userId?: string) {
  if (userId) await page.evaluate(([id, g]) => localStorage.setItem(`hoi-cho.da-xem.${id}`, `[0, ${g}]`), [userId, game] as const)
  await page.goto(`/gian/${game}`)
  await button(page, 'Vào chơi').click()
  if (userId) await button(page, 'Bỏ qua').click()
}
async function practice(page: Page) {
  await button(page, 'Tiếp').click()
  await button(page, 'Quay').click()
  await expect(page.getByTestId('ket-qua')).toHaveText('Vừa quay: trúng')
  await button(page, 'Tiếp').click()
  await button(page, 'Tiếp').click()
}
async function play(page: Page, medals: number) {
  await page.getByLabel('Huy chương muốn thử').selectOption(String(medals))
  for (let i = 0; i < 3; i++) await button(page, 'Quay').click()
  await button(page, 'Kết thúc').click()
}

test('lần đầu: poster, chơi thử có hướng dẫn, chơi thật có nhắc, kết quả, về bản đồ', async ({ page }) => {
  const em = await student(page, DONE)
  await page.goto(`/gian/${THU}`)
  await expect(page.getByRole('heading', { name: 'Loạt Sút Luân Lưu' })).toBeVisible()
  await button(page, 'Vào chơi').click()
  await expect(page.locator('[data-dim]').first()).toBeVisible()
  await expect(button(page, 'Bỏ qua')).toHaveCount(0)
  await practice(page)
  await expect(page.locator('[data-dim]')).toHaveCount(0)
  await expect(page.locator('[data-bubble]')).toBeVisible()
  expect(await plays(em.id)).toHaveLength(DONE) // chơi thử không lưu, chỉ có các gian chơi từ trước
  await play(page, 2)
  await expect(page.getByRole('heading', { name: /2 huy chương/ })).toBeVisible()
  await expect(page.getByText('Đã lưu')).toBeVisible()
  await button(page, 'Tiếp').click()
  await page.getByRole('link', { name: 'Về bản đồ' }).click()
  await expect(page.locator('.pin[data-stall="11"]')).toHaveClass(/now/, { timeout: 25_000 })
  expect((await plays(em.id)).at(-1)).toEqual({ game: THU, medals: 2, stats: { luot: 3 } })
})

test('đang dở mà tải lại trang: các gian trước còn nguyên, gian này chơi lại từ đầu, lần này được bỏ qua hướng dẫn', async ({ page }) => {
  const em = await student(page, DONE)
  await page.goto(`/gian/${THU}`)
  await button(page, 'Vào chơi').click()
  await practice(page)
  await button(page, 'Quay').click()
  await expect(page.getByTestId('con-lai')).toHaveText('Còn 2 lượt')
  await page.reload()
  await button(page, 'Vào chơi').click()
  await button(page, 'Bỏ qua').click()
  await expect(page.getByTestId('con-lai')).toHaveText('Còn 3 lượt')
  expect(await plays(em.id)).toHaveLength(DONE)
})

test('bấm Thoát lúc đang chơi thì được hỏi lại', async ({ page }) => {
  const em = await student(page, DONE)
  await enter(page, THU, em.id)
  await button(page, 'Thoát').click()
  await expect(page.getByRole('dialog')).toContainText('Huy chương các gian khác vẫn còn nguyên')
  await button(page, 'Chơi tiếp').click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await button(page, 'Thoát').click()
  await button(page, 'Thoát ra').click()
  await expect(page).toHaveURL('/#hoi-cho')
})

test('bấm đúp nút Kết thúc chỉ lưu một lần', async ({ page }) => {
  const em = await student(page, DONE)
  await enter(page, THU, em.id)
  for (let i = 0; i < 3; i++) await button(page, 'Quay').click()
  await button(page, 'Kết thúc').evaluate((b: HTMLElement) => { b.click(); b.click() })
  await expect(page.getByText('Đã lưu')).toBeVisible()
  expect(await plays(em.id)).toHaveLength(THU)
})

test('mất mạng lúc kết thúc: báo đang thử lại, có mạng thì lưu xong', async ({ page, context }) => {
  const em = await student(page, DONE)
  await enter(page, THU, em.id)
  await context.setOffline(true)
  await play(page, 3)
  await expect(page.getByText('Chưa lưu được, mình đang thử lại')).toBeVisible()
  expect(await plays(em.id)).toHaveLength(DONE)
  await context.setOffline(false)
  await expect(page.getByText('Đã lưu')).toBeVisible({ timeout: 15_000 })
  expect((await plays(em.id)).slice(DONE)).toMatchObject([{ game: THU, medals: 3 }])
})

test('còn kết quả chưa gửi: nhắc trước khi đổi bạn, bạn sau không gửi nhầm', async ({ page }) => {
  const a = await student(page, DONE), b = await newStudent('Bảo Ngọc')
  await page.route('**/rest/v1/rpc/finish_game', r => r.abort())
  await enter(page, THU, a.id)
  await play(page, 3)
  await expect(page.getByText('Chưa lưu được')).toBeVisible()
  await page.goto('/')
  await button(page, 'Đổi bạn khác').click()
  await expect(page.getByRole('dialog')).toContainText('chưa lưu xong')
  await button(page, 'Vẫn đổi bạn').click()
  await page.waitForURL('/dang-nhap')
  await page.unroute('**/rest/v1/rpc/finish_game')
  await signInAs(page, b.username)
  await page.waitForTimeout(1500)
  expect(await plays(b.id)).toHaveLength(0)
  expect(await plays(a.id)).toHaveLength(DONE)
  // em A quay lại máy này thì kết quả tự gửi nốt
  await page.context().clearCookies()
  await signInAs(page, a.username)
  await expect.poll(async () => (await plays(a.id)).length).toBe(THU)
})

test('địa chỉ gian không hợp lệ', async ({ page }) => {
  await student(page, 1)
  await page.goto('/gian/5')
  await expect(page).toHaveURL('/#hoi-cho')
  for (const bad of ['12', 'abc', '0', '1.5']) expect((await page.goto(`/gian/${bad}`))!.status()).toBe(404)
  await expect(page.getByText('không có gian này')).toBeVisible()
})

test('gian chưa làm thì hẹn lần sau', async ({ page }) => {
  await student(page, 10)
  await page.goto('/gian/11')
  await expect(page.getByText('Gian này đang dựng, hẹn em lần sau nhé')).toBeVisible()
  await page.getByRole('link', { name: 'Về bản đồ' }).click()
  await expect(page).toHaveURL('/#hoi-cho')
})

test('giáo viên chơi thử: bỏ qua được hướng dẫn, không lưu gì', async ({ page }) => {
  await signInAs(page, 'cogiao')
  await page.goto(`/gian/${THU}`)
  await button(page, 'Vào chơi').click()
  await button(page, 'Bỏ qua').click()
  const before = (await admin.from('plays').select('id', { count: 'exact', head: true }).eq('game', THU)).count
  await play(page, 3)
  await expect(page.getByText('Thầy cô chơi thử nên không lưu')).toBeVisible()
  expect((await admin.from('plays').select('id', { count: 'exact', head: true }).eq('game', THU)).count).toBe(before)
})

test('bản đồ nhỏ: phóng to, thu nhỏ, đúng huy chương', async ({ page }) => {
  const em = await student(page, DONE)
  await enter(page, THU, em.id)
  await button(page, 'Phóng to bản đồ').click()
  const big = page.getByRole('dialog', { name: 'Bản đồ' })
  await expect(big.locator('[data-spot]:visible')).toHaveCount(11)
  await expect(big.locator('[data-spot="2"]:visible')).toHaveAccessibleName('Gian 2: Đã chơi, 1 huy chương')
  await expect(big.locator('[data-spot="10"]:visible')).toHaveAttribute('data-here', 'true')
  await button(page, 'Thu nhỏ bản đồ').click()
  await expect(big).toHaveCount(0)
  await button(page, 'Phóng to bản đồ').click()
  await expect(big).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(big).toHaveCount(0)
})

for (const [w, h] of [[375, 667], [812, 375]]) test(`bản đồ nhỏ và lời nhắc không che nút của trò ở ${w}×${h}`, async ({ page }) => {
  await page.setViewportSize({ width: w, height: h })
  const em = await student(page, DONE)
  await enter(page, THU, em.id)
  await expect(page.locator('[data-bubble]')).toBeVisible()
  const spin = (await button(page, 'Quay').boundingBox())!
  expect(spin.y + spin.height).toBeLessThanOrEqual(h)
  for (const s of ['[data-mini]', '[data-bubble]']) {
    const o = (await page.locator(s).boundingBox())!
    expect(o.x < spin.x + spin.width && spin.x < o.x + o.width && o.y < spin.y + spin.height && spin.y < o.y + o.height).toBe(false)
  }
})

test('0 huy chương: có lời động viên và vẫn mở gian kế; lần sau có nút xem lại hướng dẫn', async ({ page }) => {
  const em = await student(page, DONE)
  await enter(page, THU, em.id)
  await play(page, 0)
  await expect(page.getByRole('heading', { name: /Cố lên/ })).toBeVisible()
  await expect(page.getByText('Đã lưu')).toBeVisible()
  await button(page, 'Tiếp').click()
  await page.getByRole('link', { name: 'Về bản đồ' }).click()
  await expect(page.locator('.pin[data-stall="11"]')).toHaveClass(/now/, { timeout: 25_000 })
})

test('đã xong 11 gian: chơi lại không bắt xem hướng dẫn, có nút xem lại', async ({ page }) => {
  await student(page, 11)
  await page.goto(`/gian/${THU}`)
  await expect(button(page, 'Xem hướng dẫn')).toBeVisible()
  await button(page, 'Vào chơi').click()
  await expect(page.locator('[data-dim]')).toHaveCount(0)
  await expect(page.locator('[data-bubble]')).toHaveCount(0)
  await button(page, 'Tí Nghé nhắc').click()
  await expect(page.locator('[data-bubble]')).toBeVisible()
})

test('đang được hướng dẫn lần đầu vẫn thoát ra được', async ({ page }) => {
  await student(page, DONE)
  await page.goto(`/gian/${THU}`)
  await button(page, 'Vào chơi').click()
  await page.getByRole('dialog').getByRole('button', { name: 'Thoát' }).click()
  await expect(page).toHaveURL('/#hoi-cho')
})

test('chơi xong bấm nút Back của máy: bản đồ thấy ngay gian mới, không bị chơi lại gian cũ', async ({ page }) => {
  const em = await student(page, DONE)
  await page.evaluate(id => localStorage.setItem(`hoi-cho.da-xem.${id}`, `[0, 10]`), em.id)
  const row = page.getByTestId('bang-ten').getByRole('button')
  await page.getByRole('button', { name: 'Bản đồ', exact: true }).click()
  await row.nth(9).click()
  await button(page, 'Vào chơi').click()
  await button(page, 'Bỏ qua').click()
  await play(page, 2)
  await expect(page.getByText('Đã lưu')).toBeVisible()
  await page.goBack()
  await expect(row.nth(10)).toContainText('Tới lượt gian này')
  await expect(row.nth(9)).toContainText('2 huy chương')
  await page.goForward()
  await expect(page).toHaveURL('/#hoi-cho')
  await expect(row.nth(10)).toContainText('Tới lượt gian này')
})
