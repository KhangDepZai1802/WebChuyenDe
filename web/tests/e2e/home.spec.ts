import { expect, test, type Page } from '@playwright/test'
import { LESSON } from '../../src/content/lesson'
import { playTo } from '../helpers'
import { newStudent, signInAs } from './util'

const stall = (page: Page, n: number) => page.locator(`.pin[data-stall="${n}"]`)
const row = (page: Page, n: number) => page.getByTestId('bang-ten').getByRole('button').nth(n - 1)
/** Em đã chơi xong `done` gian, mỗi gian `medals` huy chương. */
async function student(page: Page, done: number, medals = 1) {
  const em = await newStudent()
  if (done) await playTo(em.db, done, medals)
  await signInAs(page, em.username)
  return em
}
const noWebgl = (page: Page) => page.addInitScript(() => {
  const real = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
    return kind.startsWith('webgl') ? null : (real as (...a: unknown[]) => unknown).call(this, kind, ...rest)
  } as typeof real
})

test('em mới: Tí Nghé dẫn tới hội chợ rồi chỉ vào gian 1, bấm là vào', async ({ page }) => {
  await student(page, 0)
  await page.getByRole('button', { name: 'Tiếp' }).click()
  await page.getByRole('link', { name: 'Tới hội chợ' }).click()
  await page.getByRole('button', { name: 'Tiếp' }).click()
  await expect(stall(page, 1)).toHaveClass(/now/, { timeout: 20_000 })
  await expect(page.locator('[data-ring]')).toBeVisible()
  await stall(page, 1).click()
  await expect(page).toHaveURL('/gian/1')
})

test('em đã qua 3 gian: gian 4 tới lượt, không hiện hướng dẫn, máy khác thấy y như vậy', async ({ page, browser }) => {
  const em = await student(page, 3, 2)
  const check = async (p: Page) => {
    await p.locator('#hoi-cho').scrollIntoViewIfNeeded()
    await expect(stall(p, 4)).toHaveClass(/now/, { timeout: 20_000 })
    await expect(stall(p, 3)).toHaveAccessibleName(/Đã chơi, 2 huy chương/)
    await expect(stall(p, 5)).toHaveClass(/lock/)
    await expect(p.getByRole('dialog')).toHaveCount(0)
  }
  await check(page)
  const other = await (await browser.newContext()).newPage()
  await signInAs(other, em.username)
  await check(other)
})

test('bấm gian chưa mở thì được nhắc; bấm gian đã chơi thì thấy huy chương nhưng chưa được chơi lại', async ({ page }) => {
  await student(page, 3, 2)
  await row(page, 7).click()
  await expect(page.getByRole('status')).toContainText('Chơi xong gian 4 trước đã nhé!')
  await expect(page).toHaveURL('/')
  await row(page, 2).click()
  await expect(page.getByRole('status')).toContainText('2 huy chương')
  await expect(page.getByRole('link', { name: 'Chơi lại' })).toHaveCount(0)
})

test('em đã xong cả 11 gian thì được chơi lại', async ({ page }) => {
  await student(page, 11, 1)
  await row(page, 4).click()
  await page.getByRole('link', { name: 'Chơi lại' }).click()
  await expect(page).toHaveURL('/gian/4')
})

test('chưa có nội dung thì không hiện mục bài học', async ({ page }) => {
  expect(LESSON.sections).toHaveLength(0)
  await student(page, 1)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(LESSON.title)
  await expect(page.getByTestId('bai-hoc')).toHaveCount(0)
})

test('máy không chạy được 3D vẫn vào được gian qua bảng tên', async ({ page }) => {
  await noWebgl(page)
  await student(page, 1)
  await page.locator('#hoi-cho').scrollIntoViewIfNeeded()
  await expect(page.getByText('chọn gian ở bảng bên dưới')).toBeVisible()
  await row(page, 2).click()
  await expect(page).toHaveURL('/gian/2')
})

test('em mới trên máy không chạy được 3D: Tí Nghé chỉ vào gian 1 ở bảng tên', async ({ page }) => {
  await noWebgl(page)
  await student(page, 0)
  await page.getByRole('button', { name: 'Tiếp' }).click()
  await page.getByRole('link', { name: 'Tới hội chợ' }).click()
  await page.getByRole('button', { name: 'Tiếp' }).click()
  await expect(page.locator('[data-ring]')).toBeVisible()
  await row(page, 1).click()
  await expect(page).toHaveURL('/gian/1')
})

test('vừa xong gian 4: Tí Nghé đi sang gian 5, địa chỉ được dọn sạch', async ({ page }) => {
  await student(page, 4)
  await page.goto('/?xong=4')
  await expect(stall(page, 5)).toHaveClass(/lock/, { timeout: 20_000 })
  await expect(page).toHaveURL('/')
  await expect(stall(page, 5)).toHaveClass(/now/, { timeout: 15_000 })
})

test('địa chỉ ?xong gõ bừa thì bỏ qua', async ({ page }) => {
  await student(page, 2)
  for (const bad of ['9', 'abc', '3']) {
    await page.goto(`/?xong=${bad}`)
    await expect(page).toHaveURL('/')
    await page.locator('#hoi-cho').scrollIntoViewIfNeeded()
    await expect(stall(page, 3)).toHaveClass(/now/, { timeout: 20_000 })
  }
})

test('giáo viên: 11 gian mở sẵn, có nút Thống kê và Tài khoản', async ({ page }) => {
  await signInAs(page, 'cogiao')
  await expect(page.getByRole('link', { name: 'Thống kê' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Tài khoản' })).toBeVisible()
  await page.locator('#hoi-cho').scrollIntoViewIfNeeded()
  await expect(page.locator('.pin.open')).toHaveCount(11, { timeout: 20_000 })
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await row(page, 9).click()
  await expect(page).toHaveURL('/gian/9')
})

test('bản đồ tải mãi chưa xong: em mới vẫn được chỉ vào gian 1 ở bảng tên', async ({ page }) => {
  await page.route('**/models/fair.glb*', () => {}) // mạng treo, không bao giờ trả lời
  await student(page, 0)
  await page.getByRole('button', { name: 'Tiếp' }).click()
  await page.getByRole('link', { name: 'Tới hội chợ' }).click()
  await page.getByRole('button', { name: 'Tiếp' }).click()
  await expect(page.locator('[data-ring]')).toBeVisible()
  await row(page, 1).click()
  await expect(page).toHaveURL('/gian/1')
})

test('trang hỏng thì báo bằng tiếng Việt, có nút thử lại', async ({ page }) => {
  await student(page, 1)
  await page.goto('/dev/loi')
  await expect(page.getByText('Mình bị vấp một chút')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Thử lại' })).toBeVisible()
})
