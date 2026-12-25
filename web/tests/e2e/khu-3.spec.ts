import { expect, test, type Page } from '@playwright/test'
import { needed as bull } from '../../src/games/cung-thu/rules'
import { ITEMS, needed as ring } from '../../src/games/nem-vong/rules'
import { admin, playTo } from '../helpers'
import { expectLayout, loseScene, newStudent, signInAs } from './util'

test.use({ contextOptions: { reducedMotion: 'reduce' } })

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const pad = (page: Page) => page.locator('[role=img][aria-label^="Giữ rồi"]')
/** Kéo lùi rồi thả cho ra đúng lực `p` và góc `yaw`; `turn` là số radian cho mỗi px kéo ngang. */
async function drag(page: Page, { p, yaw }: { p: number; yaw: number }, turn: number) {
  const box = (await pad(page).boundingBox())!, k = Math.max(.62, Math.min(1.25, Math.min(box.width, box.height * 1.15) / 440)), x = box.x + box.width * .45, y = box.y + box.height * .4
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x - yaw / turn * k, y + (12 + p * 153) * k, { steps: 5 })
  await page.mouse.up()
}
async function shoot(page: Page) {
  const text = (await page.locator('[data-tut=gio]').getAttribute('aria-label'))!, n = Number(text.match(/\d/)?.[0] ?? 0)
  await drag(page, bull(text.includes('trái') ? -n : n), .0023)
}
const GAMES = [
  { no: 9, title: 'Cung Thủ Hồng Tâm', turn: 'Mũi tên', rows: 6, stats: ['diem', 'gio', 'tong', 'docSai'], act: shoot, first: 'Bia cách 15 mét', free: 'Mũi này tính thật nè' },
  { no: 10, title: 'Loạt Sút Luân Lưu', turn: 'Cú sút', rows: 2, stats: ['sut', 'bay', 'vao', 'docSai'], act: (page: Page, t: number) => button(page, ['Trái', 'Giữa', 'Phải'][t % 3]).click(), first: 'Em chọn một hướng', free: 'Cú này tính thật nè' },
  { no: 11, title: 'Hội Ném Vòng', turn: 'Lần ném', rows: 4, stats: ['ra', 'docSai'], act: (page: Page, t: number) => drag(page, ring(ITEMS[t % 2 ? 3 : 1], 0), .0042), first: 'Em giữ trong cảnh', free: 'Lần này tính thật nè' },
] as const
type G = (typeof GAMES)[number]
const board = (page: Page) => page.locator('main table output').allTextContents().then(a => a.map(Number))
const saved = async (id: string, no: number) => (await admin.from('plays').select('medals, stats').eq('student_id', id).eq('game', no)).data!
const ready = (page: Page, g: G) => (g.no === 10 ? expect(button(page, 'Giữa')).toBeEnabled({ timeout: 25_000 }) : expect(pad(page)).toHaveAttribute('data-on', 'true', { timeout: 25_000 }))
const landed = (page: Page) => expect(page.locator('[data-an-mung]').first()).toBeVisible({ timeout: 15_000 })
const turnIs = (page: Page, g: G, n: number) => expect(page.getByText(`${g.turn} ${n} / 10`, { exact: true })).toBeVisible({ timeout: 15_000 })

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
  await ready(page, g)
  return em
}

for (const g of GAMES) test.describe(g.title, () => {
  test('chơi trọn 10 lượt, bảng tự ghi từng lượt, đọc bảng rồi lưu', async ({ page }) => {
    test.setTimeout(200_000)
    const em = await enter(page, g)
    let before = await board(page)
    expect(before).toEqual(Array(g.rows).fill(0))
    for (let t = 0; t < 10; t++) {
      await turnIs(page, g, t + 1)
      await ready(page, g)
      await g.act(page, t)
      await landed(page)
      const now = await board(page)
      expect(now.map((n, i) => n - before[i]).sort()).toEqual([...Array(g.rows - 1).fill(0), 1])
      before = now
    }
    if (g.no === 9) expect(before).toEqual([10, 0, 0, 0, 0, 0]) // canh đúng gió thì mũi nào cũng trúng tâm
    if (g.no === 11) expect(before).toEqual([5, 5, 0, 0])
    const ask = page.locator('main [data-tut=buoc-ke]'), answers = ask.getByRole('button')
    await expect(ask.locator('strong')).toBeVisible({ timeout: 15_000 })
    const names = await answers.allTextContents(), [a, b] = before
    const key = names.indexOf(g.no === 9 ? '10 lần' : g.no === 11 ? '0 lần' : a === b ? 'Bằng nhau' : a > b ? 'Vào lưới' : 'Bị chặn')
    expect(key, names.join()).toBeGreaterThanOrEqual(0)
    await answers.nth((key + 1) % names.length).click()
    await expect(page.getByText('Em nhìn cột Số lần trong bảng nhé!')).toBeVisible()
    await answers.nth(key).click()
    await expect(page.getByText(/^Đúng rồi!/)).toBeVisible()
    await expect(page.getByText('Đã lưu')).toBeVisible({ timeout: 15_000 })
    const [row] = await saved(em.id, g.no), stats = row.stats as Record<string, unknown>
    expect(row.medals).toBe(g.no === 9 ? 3 : g.no === 11 ? 2 : [3, 5, 7].filter(n => a >= n).length)
    expect(Object.keys(stats).sort()).toEqual([...g.stats].sort())
    expect(stats.docSai).toBe(1)
    expect(stats[g.stats[0]]).toHaveLength(10)
  })

  test('lần đầu: Tí Nghé dẫn một lượt thử, rồi chơi thật lại từ đầu', async ({ page }) => {
    const em = await student(page, g)
    await page.goto(`/gian/${g.no}`)
    await expect(page.getByRole('heading', { name: g.title })).toBeVisible()
    await button(page, 'Vào chơi').click()
    const bubble = page.locator('[data-bubble]')
    await expect(bubble).toContainText(g.first, { timeout: 20_000 })
    await expect(page.locator('[data-ring]')).toBeVisible({ timeout: 25_000 })
    await ready(page, g)
    await g.act(page, 0)
    for (let i = 0; i < 6 && await page.locator('[data-dim]').count(); i++) {
      await button(page, 'Tiếp').click({ timeout: 20_000 })
      await page.waitForTimeout(400)
    }
    await expect(page.locator('[data-dim]')).toHaveCount(0)
    await expect(bubble).toContainText(g.free, { timeout: 20_000 })
    await turnIs(page, g, 1)
    expect(await board(page)).toEqual(Array(g.rows).fill(0))
    expect(await saved(em.id, g.no)).toEqual([])
  })

  test('chơi được bằng bàn phím', async ({ page }) => {
    await enter(page, g)
    if (g.no === 10) await page.keyboard.press('ArrowRight')
    else {
      await page.keyboard.press('Space') // chưa ngắm thì phím cách không làm gì
      await turnIs(page, g, 1)
      for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowDown')
      await page.keyboard.press('Space')
    }
    await turnIs(page, g, 2)
  })

  test('máy không chạy được 3D thì có bản phẳng, vẫn chơi được', async ({ page }) => {
    await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null })
    await enter(page, g)
    await expect(page.locator('[data-flat]')).toBeVisible()
    await g.act(page, 0)
    await turnIs(page, g, 2)
  })

  test('đang diễn mà mất cảnh 3D: bản phẳng diễn tiếp lượt đó, không kẹt', async ({ page }) => {
    await enter(page, g)
    await g.act(page, 0)
    await loseScene(page.locator('main canvas').first())
    await expect(page.locator('[data-flat]')).toBeVisible()
    await turnIs(page, g, 2)
    expect((await board(page)).reduce((x, y) => x + y)).toBe(1)
  })

  test('không có gì tràn hay đè nhau ở mọi cỡ màn', async ({ page }) => {
    test.setTimeout(120_000)
    await enter(page, g)
    await expectLayout(page, ['[data-tut=canh]', 'main table', 'main ol', '[data-mini]', ...(g.no === 10 ? ['[data-tut=buoc-ke]'] : [])], async () => {
      expect((await page.locator('[data-tut=canh]').boundingBox())!.height, 'cảnh quá thấp').toBeGreaterThan(150)
    })
  })
})

test('kéo quá ngắn thì không tính lượt, kéo lại được ngay', async ({ page }) => {
  const g = GAMES[0]
  await enter(page, g)
  const box = (await pad(page).boundingBox())!
  await page.mouse.move(box.x + 100, box.y + 100)
  await page.mouse.down()
  await page.mouse.move(box.x + 100, box.y + 106)
  await page.mouse.up()
  await expect(page.getByText('Em kéo xuống dài hơn rồi mới thả nhé!')).toBeVisible()
  await turnIs(page, g, 1)
  await shoot(page)
  await turnIs(page, g, 2)
})
