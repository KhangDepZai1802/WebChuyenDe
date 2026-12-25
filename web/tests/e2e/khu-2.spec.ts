import { expect, test, type Page } from '@playwright/test'
import { admin, playTo } from '../helpers'
import { loseScene, newStudent, signInAs } from './util'

test.use({ contextOptions: { reducedMotion: 'reduce' } })

/** Hai trò đoán của khu 2 dùng chung màn chơi. `at` là chỗ bên thứ nhất trong cảnh, tính theo phần trăm khung. */
const GAMES = [
  { no: 6, title: 'Sấp Ngửa Sân Đình', pick: ['Gõ Sấp', 'Gõ Ngửa'], sides: ['Sấp', 'Ngửa'], keys: ['sap', 'ngua'], unit: 'lần tung', said: ['Mặt sấp', 'Mặt ngửa'], first: 'Đồng xu có mặt sấp hoa sen', watch: 'Đồng xu bay lên rồi' },
  { no: 8, title: 'Đĩa Sen Bí Ẩn', pick: ['Đỏ', 'Trắng'], sides: ['Đỏ', 'Trắng'], keys: null, unit: 'lần', said: ['đỏ nhiều hơn', 'trắng nhiều hơn'], first: 'Trên đĩa có 5 cánh sen', watch: 'Mình cùng đếm cánh đỏ' },
] as const
type G = (typeof GAMES)[number]
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const board = (page: Page) => page.locator('main table output').allTextContents().then(a => a.map(Number))
const saved = async (id: string, no: number) => (await admin.from('plays').select('game, medals, stats').eq('student_id', id).eq('game', no)).data!

async function student(page: Page, g: G) {
  const em = await newStudent()
  await playTo(em.db, g.no - 1)
  await signInAs(page, em.username)
  return em
}
async function enter(page: Page, g: G) {
  const em = await student(page, g)
  await page.evaluate(([id, no]) => localStorage.setItem(`hoi-cho.da-xem.${id}`, `[0, ${no}]`), [em.id, g.no])
  await page.goto(`/gian/${g.no}`)
  await button(page, 'Vào chơi').click()
  await button(page, 'Bỏ qua').click()
  await expect(button(page, g.pick[0])).toBeEnabled({ timeout: 25_000 })
  return em
}
/** Chờ kết quả rồi cho biết bên nào ra. */
async function read(page: Page, g: G) {
  const out = page.getByTestId('vua-ra')
  await expect(out.locator('b')).toBeVisible({ timeout: 15_000 })
  const text = (await out.textContent())!, side = g.said.findIndex(s => text.includes(s))
  expect(side, text).toBeGreaterThanOrEqual(0)
  if (g.no === 8) { // chữ đếm cánh khớp với bên thắng
    const [red, white] = text.match(/\d/g)!.map(Number)
    expect(red + white).toBe(5)
    expect(side).toBe(red > white ? 0 : 1)
  }
  return side
}

for (const g of GAMES) test.describe(g.title, () => {
  test('chơi trọn 10 lượt, bảng tự ghi đúng, đọc bảng rồi lưu', async ({ page }) => {
    test.setTimeout(150_000)
    const em = await enter(page, g), tally = [0, 0], came: number[] = [], guessed: number[] = []
    let right = 0
    for (let i = 0; i < 10; i++) {
      await expect(page.getByText(`Lượt ${i + 1} / 10`, { exact: true })).toBeVisible({ timeout: 15_000 })
      const guess = i % 2
      await button(page, g.pick[guess]).click({ timeout: 15_000 })
      const side = await read(page, g)
      tally[side]++
      came.push(side)
      guessed.push(guess)
      if (side === guess) right++
      expect(await board(page)).toEqual(tally)
      await expect(page.getByRole('img', { name: `${[2, 4, 8].filter(n => right >= n).length} trên 3 huy chương` })).toBeVisible()
    }
    const ask = page.locator('main [data-tut=buoc-ke]'), answer = tally[0] === tally[1] ? 'Bằng nhau' : g.sides[tally[0] > tally[1] ? 0 : 1]
    await expect(button(page, 'Bằng nhau')).toBeVisible({ timeout: 15_000 })
    await ask.getByRole('button', { name: answer === 'Bằng nhau' ? g.sides[0] : 'Bằng nhau', exact: true }).click()
    await expect(page.getByText('Em nhìn cột Số lần trong bảng nhé!')).toBeVisible()
    await ask.getByRole('button', { name: answer, exact: true }).click()
    await expect(page.getByText(`${g.sides[0]} ${tally[0]} + ${g.sides[1].toLowerCase()} ${tally[1]} = 10 ${g.unit}`)).toBeVisible()
    await expect(page.getByText('Đã lưu')).toBeVisible({ timeout: 15_000 })
    const [row] = await saved(em.id, g.no), stats = row.stats as { ra: unknown[]; doan: unknown[]; docSai: number }
    expect(row.medals).toBe([2, 4, 8].filter(n => right >= n).length)
    expect([stats.ra.length, stats.doan.length, stats.docSai]).toEqual([10, 10, 1])
    if (g.keys) expect(stats).toMatchObject({ ra: came.map(k => g.keys![k]), doan: guessed.map(k => g.keys![k]) })
  })

  test('chạm thẳng vào cảnh để đoán, chạm ra ngoài thì không tính, bấm đúp chỉ một lượt', async ({ page }) => {
    await enter(page, g)
    const canvas = page.locator('main canvas').first(), view = (await canvas.boundingBox())!
    await page.mouse.click(view.x + view.width / 2, view.y + 12)
    await expect(button(page, g.pick[0])).toBeEnabled()
    let hit: [number, number] | null = null
    for (let y = view.y + view.height * .85; y > view.y + view.height * .3 && !hit; y -= 14) for (const x of [.12, .18, .24]) {
      await page.mouse.move(view.x + view.width * x, y)
      if (await canvas.evaluate(c => c.style.cursor) === 'pointer') { hit = [view.x + view.width * x, y]; break }
    }
    expect(hit, 'có chỗ bấm được trong cảnh').not.toBeNull()
    await page.mouse.dblclick(...hit!)
    await expect(page.getByText(`Em đoán ${g.no === 6 ? 'mặt sấp' : 'đỏ nhiều hơn'}…`)).toBeVisible()
    await read(page, g)
    await expect(page.getByText('Lượt 2 / 10', { exact: true })).toBeVisible({ timeout: 15_000 })
    expect((await board(page)).reduce((a, b) => a + b)).toBe(1)
  })

  test('lần đầu: lượt thử luôn đoán trúng, rồi chơi thật lại từ đầu có lời nhắc', async ({ page }) => {
    const em = await student(page, g)
    await page.goto(`/gian/${g.no}`)
    await expect(page.getByRole('heading', { name: g.title })).toBeVisible()
    await button(page, 'Vào chơi').click()
    const says = (text: string) => expect(page.locator('[data-bubble]')).toContainText(text, { timeout: 20_000 })
    await says(g.first)
    await button(page, 'Tiếp').click()
    await expect(page.locator('[data-ring]')).toBeVisible({ timeout: 15_000 })
    await button(page, g.pick[1]).click()
    await says(g.watch)
    await says('đèn lồng sáng lên')
    await expect(page.getByLabel(/Lượt 1: ra .*, đoán đúng/)).toBeVisible()
    await button(page, 'Tiếp').click()
    await says('Đúng 2, 4 và 8 lần')
    await button(page, 'Tiếp').click()
    await expect(page.locator('[data-dim]')).toHaveCount(0)
    await expect(page.getByText('Lượt 1 / 10', { exact: true })).toBeVisible()
    expect(await board(page)).toEqual([0, 0])
    await says('Lượt này tính thật nè')
    await button(page, g.pick[0]).click()
    await read(page, g)
    await says('đủ 10 lượt')
    expect(await saved(em.id, g.no)).toEqual([])
  })

  test('máy không chạy được 3D thì có bản phẳng, vẫn chơi được', async ({ page }) => {
    await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null })
    await enter(page, g)
    const parts = await page.locator('[data-flat] button, [data-flat] button + div').evaluateAll(a => a.map(e => e.getBoundingClientRect()).map(r => [r.x, r.right]).sort((x, y) => x[0] - y[0]))
    for (let i = 1; i < parts.length; i++) expect(parts[i][0], 'hình ở giữa không đè lên chỗ bấm').toBeGreaterThanOrEqual(parts[i - 1][1])
    await page.locator('[data-flat] button').first().click()
    await read(page, g)
    await expect(page.getByText('Lượt 2 / 10', { exact: true })).toBeVisible({ timeout: 15_000 })
  })

  test('đang diễn mà mất cảnh 3D: bản phẳng diễn tiếp lượt đó, không kẹt', async ({ page }) => {
    await enter(page, g)
    await button(page, g.pick[0]).click()
    await loseScene(page.locator('main canvas').first())
    await expect(page.locator('[data-flat]')).toBeVisible()
    await read(page, g)
    await expect(page.getByText('Lượt 2 / 10', { exact: true })).toBeVisible({ timeout: 15_000 })
    expect((await board(page)).reduce((a, b) => a + b)).toBe(1)
  })

  test('không có gì tràn hay đè nhau ở mọi cỡ màn', async ({ page }) => {
    test.setTimeout(120_000)
    await enter(page, g)
    for (const [w, h] of [[320, 568], [344, 882], [360, 640], [390, 780], [640, 360], [812, 375], [658, 925], [768, 1024], [700, 640], [1024, 500], [1280, 600], [1366, 768]]) {
      await page.setViewportSize({ width: w, height: h })
      await expect(async () => { // đổi cỡ xong trình duyệt cần một nhịp mới xếp lại
        expect(await page.evaluate(() => [innerWidth, innerHeight])).toEqual([w, h])
        const all = await page.evaluate(() => ['[data-tut=canh]', 'main table', 'main ol', '[data-tut=buoc-ke]', '[data-mini]'].map(sel => {
          const r = document.querySelector(sel)!.getBoundingClientRect()
          return { sel, x: r.x, y: r.y, r: r.right, b: r.bottom }
        }))
        for (const a of all) {
          expect(a.x >= 0 && a.y >= 0 && a.r <= w + .5 && a.b <= h + .5, `${w}×${h}: ${JSON.stringify(a)} tràn màn hình`).toBe(true)
          for (const b of all) if (a !== b) expect(a.r <= b.x + 1 || b.r <= a.x + 1 || a.b <= b.y + 1 || b.b <= a.y + 1, `${w}×${h}: ${a.sel} đè ${b.sel}`).toBe(true)
        }
        expect(all[0].b - all[0].y, `cảnh quá thấp ở ${w}×${h}`).toBeGreaterThan(150)
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight)).toBe(true)
        for (const n of g.pick) expect((await button(page, n).boundingBox())!.height).toBeGreaterThanOrEqual(44)
      }).toPass({ timeout: 5000 })
    }
  })
})
