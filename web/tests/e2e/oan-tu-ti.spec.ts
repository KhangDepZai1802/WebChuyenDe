import { expect, test, type Page } from '@playwright/test'
import { admin, playTo } from '../helpers'
import { expectLayout, loseScene, newStudent, signInAs } from './util'

test.use({ contextOptions: { reducedMotion: 'reduce' } })

const HANDS = ['Búa', 'Kéo', 'Bao'], KEYS = ['bua', 'keo', 'bao'], BEATS = ['Búa đập kéo!', 'Kéo cắt bao!', 'Bao trùm búa!']
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const board = (page: Page) => page.locator('main table output').allTextContents().then(a => a.map(Number))
const saved = async (id: string) => (await admin.from('plays').select('medals, stats').eq('student_id', id).eq('game', 7)).data!

async function student(page: Page) {
  const em = await newStudent()
  await playTo(em.db, 6)
  await signInAs(page, em.username)
  return em
}
async function enter(page: Page) {
  const em = await student(page)
  await page.evaluate(id => localStorage.setItem(`hoi-cho.da-xem.${id}`, '[0, 7]'), em.id)
  await page.goto('/gian/7')
  await button(page, 'Vào chơi').click()
  await button(page, 'Bỏ qua').click()
  await expect(button(page, 'Búa')).toBeEnabled({ timeout: 25_000 })
  return em
}
/** Em ra `me`, đọc xem chú Tễu ra gì. */
async function duel(page: Page, me: number) {
  await button(page, HANDS[me]).click({ timeout: 15_000 })
  const out = page.getByTestId('vua-ra')
  await expect(out.locator('b')).toBeVisible({ timeout: 15_000 })
  const text = (await out.textContent())!
  if (text === 'Hòa rồi, ra lại nhé!') return me
  const top = BEATS.indexOf(text), low = (top + 1) % 3
  expect([top, low], text).toContain(me)
  return top === me ? low : top
}

test('đấu đủ 10 lượt, hòa thì ra lại, bảng tự ghi đúng, đọc bảng rồi lưu', async ({ page }) => {
  test.setTimeout(200_000)
  const em = await enter(page), tally = [0, 0], mine: string[] = [], theirs: string[] = []
  let draws = 0
  for (let k = 0; tally[0] + tally[1] < 10; k++) {
    await expect(page.getByText(`Lượt ${tally[0] + tally[1] + 1} / 10`, { exact: true })).toBeVisible({ timeout: 15_000 })
    const me = k % 3, teu = await duel(page, me)
    if (teu === me) draws++
    else {
      tally[teu === (me + 1) % 3 ? 0 : 1]++
      mine.push(KEYS[me])
      theirs.push(KEYS[teu])
    }
    expect(await board(page)).toEqual(tally)
    await expect(page.getByRole('img', { name: `${[2, 4, 8].filter(n => tally[0] >= n).length} trên 3 huy chương` })).toBeVisible()
  }
  const ask = page.locator('main [data-tut=buoc-ke]'), names = ['Em', 'Chú Tễu', 'Bằng nhau'], key = tally[0] === tally[1] ? 2 : tally[0] > tally[1] ? 0 : 1
  await ask.getByRole('button', { name: names[(key + 1) % 3], exact: true }).click({ timeout: 15_000 })
  await expect(page.getByText('Em nhìn cột Số lần trong bảng nhé!')).toBeVisible()
  await ask.getByRole('button', { name: names[key], exact: true }).click()
  await expect(page.getByText(`Em ${tally[0]} + chú Tễu ${tally[1]} = 10 lượt`)).toBeVisible()
  await expect(page.getByText('Đã lưu')).toBeVisible({ timeout: 15_000 })
  expect(await saved(em.id)).toEqual([{ medals: [2, 4, 8].filter(n => tally[0] >= n).length, stats: { em: mine, teu: theirs, hoa: draws, docSai: 1 } }])
})

test('lần đầu: lượt thử em luôn thắng, rồi đấu thật lại từ đầu', async ({ page }) => {
  const em = await student(page)
  await page.goto('/gian/7')
  await button(page, 'Vào chơi').click()
  const says = (text: string) => expect(page.locator('[data-bubble]')).toContainText(text, { timeout: 20_000 })
  await says('Búa đập kéo, kéo cắt bao')
  await button(page, 'Tiếp').click()
  await expect(page.locator('[data-ring]')).toBeVisible({ timeout: 15_000 })
  await button(page, 'Bao').click()
  await says('Oẳn, tù, tì')
  await says('đèn lồng sáng lên')
  await expect(page.getByLabel('Lượt 1: em thắng')).toBeVisible()
  await button(page, 'Tiếp').click()
  await says('Hòa thì mình ra lại')
  await button(page, 'Tiếp').click()
  await expect(page.locator('[data-dim]')).toHaveCount(0)
  await says('Lượt này tính thật nè')
  expect(await board(page)).toEqual([0, 0])
  expect(await saved(em.id)).toEqual([])
})

test('máy không chạy được 3D thì có bản phẳng, vẫn đấu được', async ({ page }) => {
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null })
  await enter(page)
  await expect(page.locator('[data-flat]')).toBeVisible()
  await duel(page, 0)
  await expect(button(page, 'Búa')).toBeEnabled({ timeout: 15_000 })
})

test('đang diễn mà mất cảnh 3D: bản phẳng diễn tiếp, không kẹt', async ({ page }) => {
  await enter(page)
  await button(page, 'Kéo').click()
  await loseScene(page.locator('main canvas').first())
  await expect(page.locator('[data-flat]')).toBeVisible()
  await expect(page.getByTestId('vua-ra').locator('b')).toBeVisible({ timeout: 15_000 })
  await expect(button(page, 'Kéo')).toBeEnabled({ timeout: 15_000 })
})

test('không có gì tràn hay đè nhau ở mọi cỡ màn', async ({ page }) => {
  test.setTimeout(120_000)
  await enter(page)
  await expectLayout(page, ['[data-tut=canh]', 'main table', 'main ol', '[data-tut=buoc-ke]', '[data-mini]'], async () => {
    for (const n of HANDS) expect((await button(page, n).boundingBox())!.height).toBeGreaterThanOrEqual(44)
  })
})
