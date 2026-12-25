import { expect, test, type Page } from '@playwright/test'
import { admin, playTo } from '../helpers'
import { expectChipsFit, expectLayout, loseScene, newStudent, signInAs } from './util'

test.use({ contextOptions: { reducedMotion: 'reduce' } })

/** Trò 4 và trò 5 dùng chung màn chơi: chọn một trong sáu, tung xí ngầu, tự gạch vạch rồi điền số lần. */
const GAMES = [
  { no: 4, title: 'Xí Ngầu Bí Ẩn', first: 'Mỗi ống giữ một con số', watch: 'Xí ngầu đang giấu số', moved: 'Giọt màu bay vào ống', prize: 'Ra đúng số bí ẩn' },
  { no: 5, title: 'Vua Muôn Loài', first: 'Em bấm từng gương mặt', watch: 'Xí ngầu đang lăn', moved: 'tiến một bước rồi', prize: 'Con nào tới bước 5 trước' },
] as const
type G = (typeof GAMES)[number]
const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: true })
const toss = (page: Page) => button(page, 'Tung xí ngầu')
const chip = (page: Page, n: number) => page.locator(`main tbody [data-tut="o-${n - 1}"]`)
const marks = (page: Page, n: number) => page.locator('main tbody tr').nth(n - 1).getByRole('img', { name: / vạch$/ })
const saved = async (id: string, no: number) => (await admin.from('plays').select('medals, stats').eq('student_id', id).eq('game', no)).data!

async function student(page: Page, g: G) {
  const em = await newStudent()
  await playTo(em.db, g.no - 1)
  await signInAs(page, em.username)
  return em
}
async function choose(page: Page, g: G, n: number) {
  if (g.no === 4) await button(page, `Số ${n}`).click({ timeout: 25_000 })
  else {
    const take = page.getByRole('button', { name: /^Chọn / })
    await expect(take).toBeEnabled({ timeout: 25_000 })
    await page.getByRole('group', { name: 'Con nào sẽ về đích trước?' }).getByRole('button', { name: new RegExp(`số ${n}$`) }).click()
    await expect(page.getByRole('button', { name: new RegExp(`số ${n}$`), pressed: true })).toBeVisible()
    await take.click()
  }
}
async function enter(page: Page, g: G, pick?: number) {
  const em = await student(page, g)
  await page.evaluate(([id, no]) => localStorage.setItem(`hoi-cho.da-xem.${id}`, `[0, ${no}]`), [em.id, g.no])
  await page.goto(`/gian/${g.no}`)
  await button(page, 'Vào chơi').click()
  await button(page, 'Bỏ qua').click()
  if (!pick) return em
  await choose(page, g, pick)
  await expect(toss(page)).toBeEnabled({ timeout: 15_000 })
  return em
}
/** Chấm chỉ có trong hình nên thử từng số tới khi bảng nhận; trả về số ra và đã chạm sai mấy lần. */
async function mark(page: Page) {
  const out = page.getByTestId('vua-ra')
  await expect(out).toContainText('?', { timeout: 15_000 })
  for (let n = 1; n <= 6; n++) {
    await chip(page, n).click()
    if (/\d/.test((await out.textContent({ timeout: 1000 }).catch(() => '1'))!)) return { n, wrong: n - 1 }
    await expect(page.getByRole('alert').filter({ hasText: n === 1 ? 'Em đếm lại số chấm' : /Mặt này có \d chấm/ })).toBeVisible()
  }
  throw new Error('không số nào được nhận')
}

for (const g of GAMES) test.describe(g.title, () => {
  test('chơi trọn ván, tự gạch vạch, điền số lần, lưu đúng', async ({ page }) => {
    test.setTimeout(300_000)
    const em = await enter(page, g, 4), check = button(page, 'Kiểm tra'), tally = [0, 0, 0, 0, 0, 0], rolls: number[] = []
    let wrong = 0
    const over = () => (g.no === 4 ? rolls.length === 10 : Math.max(...tally) === 5)
    while (!over()) {
      await toss(page).press('Enter', { timeout: 15_000 })
      const got = await mark(page)
      wrong += got.wrong
      tally[got.n - 1]++
      rolls.push(got.n)
      await expect(marks(page, got.n)).toHaveAttribute('aria-label', `${tally[got.n - 1]} vạch`)
    }
    const medals = g.no === 4 ? Math.min(3, tally[3]) : tally[3] === 5 ? 3 : 0
    await expect(page.getByRole('img', { name: `${medals} trên 3 huy chương` })).toBeVisible()
    await check.click({ timeout: 20_000 })
    await expect(page.getByText(/Em đếm lại vạch của số/)).toBeVisible()
    for (const [i, k] of tally.entries()) for (let j = 0; j < k; j++) await page.locator('main tbody tr').nth(i).getByRole('button', { name: /thêm 1$/ }).click()
    await check.click()
    await expect(page.getByText(g.no === 4 ? `Số 4 của em ra ${tally[3]} lần trong 10 lần tung` : `thắng sau ${rolls.length} lần tung`)).toBeVisible()
    await expect(page.getByText('Đã lưu')).toBeVisible({ timeout: 15_000 })
    const animals = ['capybara', 'ca-sau', 'huou-cao-co', 'khi-dot', 'su-tu', 'ran']
    expect(await saved(em.id, g.no)).toEqual([{ medals, stats: { ...(g.no === 4 ? { chon: 4 } : { chon: animals[3], thang: animals[tally.indexOf(5)] }), tung: rolls, chamSai: wrong } }])
  })

  test('lần đầu: Tí Nghé dẫn một lượt thử ra đúng số em chọn, rồi chơi thật lại từ đầu', async ({ page }) => {
    const em = await student(page, g)
    await page.goto(`/gian/${g.no}`)
    await expect(page.getByRole('heading', { name: g.title })).toBeVisible()
    await button(page, 'Vào chơi').click()
    const says = (text: string) => expect(page.locator('[data-bubble]')).toContainText(text, { timeout: 20_000 })
    await says(g.first)
    await expect(page.locator('[data-ring]')).toBeVisible({ timeout: 25_000 })
    await choose(page, g, 2)
    await says('Chạm vào xí ngầu')
    await expect(page.locator('[data-ring]')).toBeVisible()
    await page.waitForTimeout(500)
    const ring = (await page.locator('[data-ring]').boundingBox())!
    await page.mouse.click(ring.x + ring.width / 2, ring.y + ring.height / 2)
    await says(g.watch)
    await says('Xí ngầu ra mấy chấm')
    await chip(page, 2).click()
    await says(g.moved)
    await says(g.prize)
    await button(page, 'Tiếp').click()
    await expect(page.locator('[data-dim]')).toHaveCount(0)
    await says('Lần này tính thật nè')
    await expect(page.locator('[data-hoi]')).toBeAttached()
    expect(await saved(em.id, g.no)).toEqual([])
  })

  test('máy không chạy được 3D thì có bản phẳng, vẫn chọn và tung được', async ({ page }) => {
    await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null })
    await enter(page, g, 3)
    await page.locator('[data-flat] button').last().click()
    const { n } = await mark(page)
    await expect(marks(page, n)).toHaveAttribute('aria-label', '1 vạch')
    await expect(toss(page)).toBeEnabled({ timeout: 15_000 })
  })

  for (const [when, act] of [['đang tung', async () => {}], ['đang chờ em đánh dấu', (page: Page) => expect(page.getByTestId('vua-ra')).toContainText('?', { timeout: 15_000 })]] as const) test(`mất cảnh 3D lúc ${when}: bản phẳng diễn tiếp đúng ván, không kẹt`, async ({ page }) => {
    await enter(page, g, 1)
    await toss(page).press('Enter')
    await act(page)
    await loseScene(page.locator('main canvas').first())
    await expect(page.locator('[data-flat]')).toBeVisible()
    const { n } = await mark(page)
    await expect(marks(page, n)).toHaveAttribute('aria-label', '1 vạch')
    await expect(toss(page)).toBeEnabled({ timeout: 15_000 })
  })

  test('không có gì tràn hay đè nhau ở mọi cỡ màn', async ({ page }) => {
    test.setTimeout(150_000)
    await enter(page, g)
    await expect(page.locator('main [data-tut=buoc-ke]')).toBeVisible({ timeout: 25_000 })
    await expectLayout(page, ['[data-hoi]', 'main [data-tut=buoc-ke]'])
    await choose(page, g, 3)
    await expect(toss(page)).toBeEnabled({ timeout: 15_000 })
    await toss(page).press('Enter')
    await expect(page.getByTestId('vua-ra')).toContainText('?', { timeout: 15_000 })
    await expectLayout(page, ['main table', '[data-mini]', '[data-testid=vua-ra]'], async () => {
      for (let n = 1; n <= 6; n++) expect((await chip(page, n).boundingBox())!.height).toBeGreaterThanOrEqual(38)
    })
    await expectChipsFit(page)
  })
})
