import { expect, test, type Page } from '@playwright/test'
import { admin, playTo } from '../helpers'
import { expectChipsFit, loseScene, newStudent, signInAs } from './util'

test.use({ contextOptions: { reducedMotion: 'reduce' } })

const NAMES = ['Chẵn', 'Lẻ'], KEYS = ['chan', 'le']
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const bunny = (page: Page, i: number) => page.getByRole('button', { name: new RegExp(`^Thỏ ${NAMES[i]}`) })
const dice = (page: Page) => button(page, 'Tung hai xí ngầu')
const saved = async (id: string) => (await admin.from('plays').select('game, medals, stats').eq('student_id', id).eq('game', 3)).data!

async function student(page: Page) {
  const em = await newStudent()
  await playTo(em.db, 2)
  await signInAs(page, em.username)
  return em
}
async function enter(page: Page, pick?: number) {
  const em = await student(page)
  await page.evaluate(id => localStorage.setItem(`hoi-cho.da-xem.${id}`, '[0, 3]'), em.id)
  await page.goto('/gian/3')
  await button(page, 'Vào chơi').click()
  await button(page, 'Bỏ qua').click()
  await expect(bunny(page, 0)).toBeEnabled({ timeout: 25_000 })
  if (pick === undefined) return em
  await bunny(page, pick).click()
  await expect(dice(page)).toBeAttached({ timeout: 15_000 })
  return em
}
/** Đọc hai số trên xí ngầu. */
async function read(page: Page) {
  await expect(page.getByTestId('vua-ra')).toContainText('?', { timeout: 15_000 })
  return (await page.getByTestId('vua-ra').textContent())!.match(/\d/g)!.map(Number)
}

test('đua tới khi có thỏ chạm ô 5, em tự đánh dấu rồi đếm vạch, lưu đúng', async ({ page }) => {
  test.setTimeout(150_000)
  const em = await enter(page, 1), tally = [0, 0], rolls: number[][] = []
  while (Math.max(...tally) < 5) {
    await dice(page).press('Enter', { timeout: 15_000 })
    const [a, b] = await read(page), side = (a + b) % 2
    if (!rolls.length) { // chạm nhầm: được nhắc cộng lại, không gạch vạch
      await button(page, NAMES[1 - side]).click()
      await expect(page.getByRole('alert').filter({ hasText: `Em cộng lại nhé: ${a} + ${b}` })).toBeVisible()
      await button(page, NAMES[1 - side]).click()
      await expect(page.getByRole('alert').filter({ hasText: 'Số chẵn là 2, 4, 6' })).toBeVisible()
      await expect(page.getByRole('img', { name: '1 vạch' })).toHaveCount(0)
    }
    await button(page, NAMES[side]).click()
    await expect(page.getByTestId('vua-ra')).toContainText(`${a} + ${b} = ${a + b}, số ${NAMES[side].toLowerCase()}!`)
    tally[side]++
    rolls.push([a, b])
    await expect(page.locator('tbody tr').nth(side).getByRole('img', { name: `${tally[side]} vạch` })).toBeVisible()
  }
  const right = tally[1] === 5, n = tally[0] + tally[1]
  expect(n).toBeLessThanOrEqual(9)
  await expect(page.getByText(right ? 'Đoán đúng rồi!' : 'Thỏ Chẵn vô địch!')).toBeVisible()
  await expect(page.getByRole('img', { name: `${right ? 3 : 0} trên 3 huy chương` })).toBeVisible()
  await button(page, 'Kiểm tra').click({ timeout: 15_000 })
  await expect(page.getByText(/Em đếm lại vạch của ô/)).toBeVisible()
  for (const [i, k] of tally.entries()) for (let j = 0; j < k; j++) await button(page, `${NAMES[i]} thêm 1`).click()
  await button(page, 'Kiểm tra').click()
  await expect(page.getByText(`Chẵn ${tally[0]} + lẻ ${tally[1]} = ${n} lần tung`)).toBeVisible()
  await expect(page.getByText('Đã lưu')).toBeVisible({ timeout: 15_000 })
  expect(await saved(em.id)).toEqual([{ game: 3, medals: right ? 3 : 0, stats: { doan: 'le', thang: KEYS[right ? 1 : 0], tung: rolls, chamSai: 2 } }])
})

test('chạm thẳng vào thỏ và vào xí ngầu trong cảnh; bấm đúp chỉ tung một lần', async ({ page }) => {
  await enter(page)
  const canvas = page.locator('main canvas').first(), pointer = () => canvas.evaluate(c => c.style.cursor)
  let view = (await canvas.boundingBox())!
  const box = (await bunny(page, 1).boundingBox())!
  await page.mouse.click(box.x + box.width / 2, box.y - view.height * .25)
  await expect(page.getByText('Em chọn Thỏ Lẻ')).toBeVisible({ timeout: 15_000 })
  await expect(dice(page)).toBeAttached()
  view = (await canvas.boundingBox())!
  await page.mouse.click(view.x + view.width - 20, view.y + 20)
  await expect(dice(page)).toBeAttached()
  let hit: [number, number] | null = null
  for (let y = view.y + view.height * .95; y > view.y + view.height * .4 && !hit; y -= 12) {
    await page.mouse.move(view.x + view.width * .24, y)
    if (await pointer() === 'pointer') hit = [view.x + view.width * .24, y - 10]
  }
  expect(hit, 'chạm được vào xí ngầu').not.toBeNull()
  await page.mouse.dblclick(...hit!)
  await read(page)
  await expect(page.getByText('Lần tung thứ 1')).toBeVisible()
})

test('lần đầu: Tí Nghé dẫn một lượt thử ra 3 và 4, rồi đua thật lại từ đầu', async ({ page }) => {
  const em = await student(page)
  await page.goto('/gian/3')
  await expect(page.getByRole('heading', { name: 'Nhà Vô Địch Cuộc Đua Thỏ' })).toBeVisible()
  await button(page, 'Vào chơi').click()
  const says = (text: string) => expect(page.locator('[data-bubble]')).toContainText(text, { timeout: 20_000 })
  await says('Em đoán bạn nào thắng')
  await expect(page.locator('[data-ring]')).toBeVisible({ timeout: 15_000 })
  await bunny(page, 0).click()
  await says('Em chạm vào hai xí ngầu')
  await expect(page.locator('[data-ring]')).toBeVisible()
  await page.waitForTimeout(400)
  const ring = (await page.locator('[data-ring]').boundingBox())!
  await page.mouse.click(ring.x + ring.width / 2, ring.y + ring.height / 2)
  await says('3 cộng 4 bằng 7')
  await button(page, 'Lẻ').click()
  await says('Thỏ Lẻ tiến một bước')
  await says('em được 3 huy chương')
  await button(page, 'Tiếp').click()
  await expect(page.locator('[data-dim]')).toHaveCount(0)
  await says('Lần này tính thật nè')
  await bunny(page, 1).click()
  await says('Em tung xí ngầu')
  await expect(page.getByText('Lần tung thứ 1')).toBeVisible()
  expect(await saved(em.id)).toEqual([])
})

test('máy không chạy được 3D thì có đường đua phẳng, vẫn chọn thỏ và tung được', async ({ page }) => {
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null })
  await enter(page)
  await page.locator('[data-flat] button').first().click({ position: { x: 20, y: 60 } })
  await expect(page.getByText('Em chọn Thỏ Chẵn')).toBeVisible({ timeout: 15_000 })
  await page.locator('[data-flat] button').click()
  const [a, b] = await read(page)
  await button(page, NAMES[(a + b) % 2]).click()
  await expect(page.getByText('Lần tung thứ 2')).toBeVisible({ timeout: 15_000 })
})

for (const [when, act] of [['đang tung', async () => {}], ['đang chờ em đánh dấu', read]] as const) test(`mất cảnh 3D lúc ${when}: đường đua phẳng diễn tiếp đúng ván, không kẹt`, async ({ page }) => {
  await enter(page, 0)
  await dice(page).press('Enter')
  await act(page)
  await loseScene(page.locator('main canvas').first())
  await expect(page.locator('[data-flat]')).toBeVisible()
  const [a, b] = await read(page)
  await button(page, NAMES[(a + b) % 2]).click()
  await expect(page.getByText('Lần tung thứ 2')).toBeVisible({ timeout: 15_000 })
  await expect(page.locator('[data-flat]').getByText('5').first()).toBeAttached()
})

test('không có gì tràn hay đè nhau ở mọi cỡ màn', async ({ page }) => {
  test.setTimeout(150_000)
  const SIZES = [[320, 568], [360, 640], [390, 780], [640, 360], [812, 375], [658, 925], [768, 1024], [700, 640], [1024, 500], [1280, 600], [1366, 768]]
  async function check(...sels: string[]) {
    for (const [w, h] of SIZES) {
      await page.setViewportSize({ width: w, height: h })
      await expect(async () => { // đổi cỡ xong trình duyệt cần một nhịp mới xếp lại
        expect(await page.evaluate(() => [innerWidth, innerHeight])).toEqual([w, h])
        const all = await page.evaluate(list => list.map(sel => {
          const r = document.querySelector(sel)!.getBoundingClientRect()
          return { sel, x: r.x, y: r.y, r: r.right, b: r.bottom }
        }), sels)
        for (const a of all) {
          expect(a.x >= 0 && a.y >= 0 && a.r <= w + .5 && a.b <= h + .5, `${w}×${h}: ${JSON.stringify(a)} tràn màn hình`).toBe(true)
          for (const b of all) if (a !== b) expect(a.r <= b.x + 1 || b.r <= a.x + 1 || a.b <= b.y + 1 || b.b <= a.y + 1, `${w}×${h}: ${a.sel} đè ${b.sel}`).toBe(true)
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight)).toBe(true)
      }).toPass({ timeout: 5000 })
    }
  }
  await enter(page)
  await check('[data-hoi]', '[data-ten]')
  await bunny(page, 0).click()
  await expect(dice(page)).toBeAttached({ timeout: 15_000 })
  await check('[data-tut=canh]', 'main table', '[data-mini]')
  await dice(page).press('Enter')
  await read(page)
  await check('main table', '[data-mini]', '[data-testid=vua-ra]')
  await expectChipsFit(page)
  for (const n of NAMES) expect((await button(page, n).boundingBox())!.height).toBeGreaterThanOrEqual(44)
})
