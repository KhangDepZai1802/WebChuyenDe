import { expect, test, type Page } from '@playwright/test'
import { LESSON } from '../../src/content/lesson'
import { playTo } from '../helpers'
import { loseScene, newStudent, sceneAlive, signInAs, swipe } from './util'

const stall = (page: Page, n: number) => page.locator(`.pin[data-stall="${n}"]`)
const row = (page: Page, n: number) => page.getByTestId('bang-ten').getByRole('button').nth(n - 1)
const man = (page: Page, n: number) => expect(page.locator(`main[data-man="${n}"]:not([data-dang-chuyen])`)).toBeVisible()
const talk = (page: Page) => page.getByTestId('ti-nghe').getByRole('status')
/** Em đã chơi xong `done` gian, mỗi gian `medals` huy chương. */
async function student(page: Page, done: number, medals = 1) {
  const em = await newStudent()
  if (done) await playTo(em.db, done, medals)
  await signInAs(page, em.username)
  return em
}
async function toMap(page: Page) {
  await page.getByRole('button', { name: 'Bản đồ', exact: true }).click()
  await man(page, 2)
}
const noWebgl = (page: Page) => page.addInitScript(() => {
  const real = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
    return kind.startsWith('webgl') ? null : (real as (...a: unknown[]) => unknown).call(this, kind, ...rest)
  } as typeof real
})

test('em mới vào chỉ thấy tên bài, không bị hướng dẫn che, Tí Nghé chào ở góc', async ({ page }) => {
  await student(page, 0)
  await man(page, 0)
  await expect(page.getByRole('heading', { level: 1, name: LESSON.title })).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByTestId('bang-ten')).toBeHidden()
  await expect(page.getByTestId('bang-phan')).toBeHidden()
  await expect(talk(page)).toContainText('Mình là Tí Nghé')
})

test('mỗi cú lăn chuột đúng một màn, bàn di chuột trôi theo đà cũng vậy, lăn ngược thì quay lại', async ({ page }) => {
  await student(page, 0)
  await man(page, 0)
  await page.mouse.move(600, 300)
  await page.mouse.wheel(0, 100)
  await man(page, 1)
  await expect(page.getByTestId('bang-phan')).toBeVisible()
  await expect(page).toHaveURL('/#bai-hoc')
  await page.waitForTimeout(250)
  for (const d of [8, 30, 60, 80, 70, 55, 40, 30, 20, 12, 8, 5, 3, 2, 1]) { await page.mouse.wheel(0, d); await page.waitForTimeout(16) }
  await man(page, 2)
  await expect(row(page, 11)).toBeInViewport({ ratio: .99 })
  await page.waitForTimeout(250)
  await page.mouse.wheel(0, 100) // hết rồi, đứng yên
  await man(page, 2)
  await page.waitForTimeout(250)
  await page.mouse.wheel(0, -100)
  await man(page, 1)
})

test('phím mũi tên và chấm bên phải cũng đổi màn', async ({ page }) => {
  await student(page, 0)
  await man(page, 0)
  await expect(talk(page)).not.toBeEmpty() // trang vẽ sẵn từ máy chủ, đợi mã chạy rồi phím mới ăn
  await page.keyboard.press('ArrowDown')
  await man(page, 1)
  await page.keyboard.press('End')
  await man(page, 2)
  await page.keyboard.press('Home')
  await man(page, 0)
  await page.getByRole('button', { name: 'Bài học', exact: true }).click()
  await man(page, 1)
})

test('bốc banh trên bảng: vạch đếm và cột cùng tăng', async ({ page }) => {
  await student(page, 0)
  await page.getByRole('button', { name: 'Bài học', exact: true }).click()
  await man(page, 1)
  const board = page.getByTestId('bang-phan')
  await expect(board).toContainText('Chưa bốc lần nào')
  for (let i = 0; i < 15; i++) await board.getByRole('button', { name: 'Bốc banh' }).click()
  await expect(board).toContainText('Bốc 15 lần')
  const lines = await board.locator('li li svg').evaluateAll(l => l.map(s => s.querySelectorAll('line').length))
  expect(lines.reduce((a, b) => a + b)).toBe(15)
  await expect(board.getByRole('img', { name: `Đỏ ${lines[0]}, Vàng ${lines[1]}, Xanh ${lines[2]}` })).toBeVisible()
  await board.getByRole('button', { name: 'Xóa bảng, bốc lại' }).click()
  await expect(board).toContainText('Chưa bốc lần nào')
})

test('hộp chat: hỏi bằng nút, tự gõ, lăn chuột trong hộp không lật màn, dấu x tắt hết', async ({ page }) => {
  await student(page, 0)
  await man(page, 0)
  const nghe = page.getByTestId('ti-nghe'), log = nghe.getByRole('log'), field = nghe.getByLabel('Nhắn cho Tí Nghé')
  await nghe.getByRole('button', { name: 'Hỏi Tí Nghé' }).click()
  await nghe.getByRole('button', { name: 'Huy chương để làm gì?' }).click()
  await expect(log).toContainText('3 huy chương')
  await field.fill('thủ đô nước Pháp')
  await field.press('Enter')
  await expect(log).toContainText('Câu này mình chưa biết')
  await expect(field).toHaveValue('')
  await log.hover()
  await page.mouse.wheel(0, 400)
  await page.waitForTimeout(400)
  await man(page, 0)
  await nghe.getByRole('button', { name: 'Đóng hộp chat' }).click()
  await expect(log).toHaveCount(0)
  await expect(nghe.getByRole('button', { name: 'Huy chương để làm gì?' })).toHaveCount(0)
  await expect(nghe.getByText('Em muốn hỏi mình gì nè?')).toHaveCount(0)
  // mở lại vẫn còn chuyện cũ
  await nghe.getByRole('button', { name: 'Hỏi Tí Nghé' }).click()
  await expect(log).toContainText('thủ đô nước Pháp')
  await page.keyboard.press('Escape')
  await expect(log).toHaveCount(0)
})

test('nhờ Tí Nghé đưa tới bản đồ', async ({ page }) => {
  await student(page, 0)
  const nghe = page.getByTestId('ti-nghe')
  await nghe.getByRole('button', { name: 'Hỏi Tí Nghé' }).click()
  await nghe.getByRole('button', { name: 'Đưa mình tới bản đồ' }).click()
  await man(page, 2)
  await expect(talk(page)).toContainText('Tới lượt gian 1')
})

test('ngồi yên lâu thì Tí Nghé nhắc', async ({ page }) => {
  await student(page, 0)
  await expect(talk(page)).toContainText('Mình là Tí Nghé')
  await expect(talk(page)).toContainText('Em ơi', { timeout: 20_000 })
})

test('em mới bấm gian 1 trên bản đồ là vào', async ({ page }) => {
  await student(page, 0)
  await toMap(page)
  await expect(stall(page, 1)).toHaveClass(/now/, { timeout: 20_000 })
  await stall(page, 1).click()
  await expect(page).toHaveURL('/gian/1')
})

test('em đã qua 3 gian: gian 4 tới lượt, máy khác thấy y như vậy', async ({ page, browser }) => {
  const em = await student(page, 3, 2)
  const check = async (p: Page) => {
    await toMap(p)
    await expect(stall(p, 4)).toHaveClass(/now/, { timeout: 20_000 })
    await expect(stall(p, 3)).toHaveAccessibleName(/Đã chơi, 2 huy chương/)
    await expect(stall(p, 5)).toHaveClass(/lock/)
  }
  await check(page)
  const other = await (await browser.newContext()).newPage()
  await signInAs(other, em.username)
  await check(other)
})

test('bấm gian chưa mở thì được nhắc; bấm gian đã chơi thì thấy huy chương nhưng chưa được chơi lại', async ({ page }) => {
  await student(page, 3, 2)
  await toMap(page)
  await row(page, 7).click()
  await expect(talk(page)).toContainText('Chơi xong gian 4 trước đã nhé!')
  await expect(page).toHaveURL('/#hoi-cho')
  await row(page, 2).click()
  await expect(talk(page)).toContainText('2 huy chương')
  await expect(page.getByRole('link', { name: 'Chơi lại' })).toHaveCount(0)
})

test('em đã xong cả 11 gian thì được chơi lại', async ({ page }) => {
  await student(page, 11, 1)
  await toMap(page)
  await row(page, 4).click()
  await page.getByRole('link', { name: 'Chơi lại' }).click()
  await expect(page).toHaveURL('/gian/4')
})

test('máy không chạy được 3D vẫn có tên bài, bảng phấn, và vào được gian qua bảng tên', async ({ page }) => {
  await noWebgl(page)
  await student(page, 1)
  await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('opacity', '1')
  await page.getByRole('button', { name: 'Bài học', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Bốc banh' })).toBeInViewport({ ratio: .99 })
  await toMap(page)
  await expect(page.getByText('chọn gian ở bảng này')).toBeVisible()
  await row(page, 2).click()
  await expect(page).toHaveURL('/gian/2')
})

test('vừa xong gian 4: vào thẳng bản đồ, Tí Nghé đi sang gian 5, địa chỉ được dọn sạch', async ({ page }) => {
  await student(page, 4)
  await page.goto('/?xong=4')
  await man(page, 2)
  await expect(stall(page, 5)).toHaveClass(/lock/, { timeout: 20_000 })
  await expect(page).toHaveURL('/#hoi-cho')
  await expect(stall(page, 5)).toHaveClass(/now/, { timeout: 15_000 })
})

test('địa chỉ ?xong gõ bừa thì bỏ qua', async ({ page }) => {
  await student(page, 2)
  for (const bad of ['9', 'abc', '3']) {
    await page.goto(`/?xong=${bad}`)
    await expect(page).toHaveURL('/#hoi-cho')
    await expect(stall(page, 3)).toHaveClass(/now/, { timeout: 20_000 })
  }
})

test('giáo viên: 11 gian mở sẵn, có nút Thống kê và Tài khoản', async ({ page }) => {
  await signInAs(page, 'cogiao')
  await expect(page.getByRole('link', { name: 'Thống kê' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Tài khoản' })).toBeVisible()
  await toMap(page)
  await expect(page.locator('.pin.open')).toHaveCount(11, { timeout: 20_000 })
  await row(page, 9).click()
  await expect(page).toHaveURL('/gian/9')
})

test('bản đồ tải mãi chưa xong thì vẫn vào được gian 1 ở bảng tên', async ({ page }) => {
  await student(page, 0)
  await page.route('**/models/fair.glb*', () => {}) // mạng treo, không bao giờ trả lời
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('opacity', '1')
  await toMap(page)
  await row(page, 1).click()
  await expect(page).toHaveURL('/gian/1')
})

test('trang hỏng thì báo bằng tiếng Việt, có nút thử lại', async ({ page }) => {
  await student(page, 1)
  await page.goto('/dev/loi')
  await expect(page.getByText('Mình bị vấp một chút')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Thử lại' })).toBeVisible()
})

// ---------- mọi cỡ màn hình ----------
const PHONES = [[320, 568], [360, 640], [375, 667], [390, 844], [412, 915], [430, 932], [768, 1024], [640, 360], [844, 390], [932, 430]] as const
const LAPTOPS = [[1280, 577], [1366, 641], [1536, 730], [1920, 950]] as const
for (const [width, height] of [...PHONES, ...LAPTOPS]) {
  const touch = PHONES.some(p => p[0] === width && p[1] === height)
  test.describe(`màn ${width}x${height}`, () => {
    test.use({ viewport: { width, height }, hasTouch: touch, isMobile: touch })
    test('ba cú là tới bản đồ, chữ không tràn, đủ 11 gian', async ({ page }) => {
      await student(page, 4, 2)
      await expect(page.locator('main[data-canh="ready"]')).toBeVisible({ timeout: 20_000 })
      // hộp chat nằm gọn trong màn và không đè lên Tí Nghé
      const nghe = page.getByTestId('ti-nghe'), chat = nghe.getByRole('region')
      await nghe.getByRole('button', { name: 'Hỏi Tí Nghé' }).click()
      await chat.evaluate(c => Promise.all(c.getAnimations().map(a => a.finished)))
      await expect(chat).toBeInViewport({ ratio: .99 })
      await expect(nghe.getByLabel('Nhắn cho Tí Nghé')).toBeInViewport({ ratio: .99 })
      const a = (await chat.boundingBox())!, b = (await nghe.getByRole('button', { name: 'Hỏi Tí Nghé' }).boundingBox())!
      expect(a.x + a.width <= b.x + b.width * .15 || a.y + a.height <= b.y + b.height * .15).toBe(true)
      await nghe.getByRole('button', { name: 'Đóng hộp chat' }).click()
      const next = async () => { if (touch) await swipe(page, -1); else { await page.mouse.move(width / 2, height / 2); await page.mouse.wheel(0, 100) } }
      await next()
      await man(page, 1)
      const board = page.getByTestId('bang-phan')
      await expect(board.getByRole('button', { name: 'Bốc banh' })).toBeInViewport({ ratio: .99 })
      await board.evaluate(b => Promise.all(b.getAnimations({ subtree: true }).map(a => a.finished.catch(() => {})))) // chờ chữ viết xong, nút nảy xong
      // chữ trong từng ô của bảng không tràn khỏi ô, và bảng nằm gọn trong màn hình
      const spill = await board.evaluate(b => {
        const out: string[] = [], view = b.getBoundingClientRect()
        if (view.left < 0 || view.right > innerWidth || view.top < 0 || view.bottom > innerHeight) out.push('bảng ra ngoài màn hình')
        for (const li of b.querySelectorAll('ol > li')) for (const el of li.querySelectorAll('h3, p, button, small')) {
          const a = el.getBoundingClientRect(), c = li.getBoundingClientRect()
          if (a.bottom > c.bottom + 3 || a.right > c.right + 8 || a.bottom > view.bottom) out.push(`${el.textContent} tràn ${Math.round(a.bottom - c.bottom)}`)
        }
        return out
      })
      expect(spill).toEqual([])
      await next()
      await man(page, 2)
      await expect(stall(page, 5)).toHaveClass(/now/, { timeout: 20_000 })
      await page.waitForTimeout(2200) // các gian mọc lên xong
      for (let n = 1; n <= 11; n++) await expect(stall(page, n)).toBeInViewport({ ratio: .99 })
      if (touch) await page.getByRole('button', { name: '11 gian' }).click()
      for (const n of [1, 5, 11]) { await row(page, n).scrollIntoViewIfNeeded(); await expect(row(page, n)).toBeInViewport({ ratio: .99 }) }
      if (!touch) for (let n = 1; n <= 11; n++) await expect(row(page, n)).toBeInViewport({ ratio: .99 })
      await row(page, 5).click()
      await expect(page).toHaveURL('/gian/5')
    })
  })
}

test('trình duyệt thu hồi hình 3D thì Tí Nghé, trang chủ, bản đồ tự hiện lại', async ({ page }) => {
  await student(page, 2)
  const nghe = page.getByTestId('ti-nghe').locator('[data-live]'), k = nghe.locator('canvas')
  await expect(nghe).toHaveAttribute('data-live', 'true', { timeout: 25_000 })
  await loseScene(k)
  await sceneAlive(k)
  await expect(nghe).toHaveAttribute('data-live', 'true')

  const canh = page.locator('main[data-canh] > div').first().locator('canvas')
  await expect(page.locator('main[data-canh="ready"]')).toBeVisible()
  await loseScene(canh)
  await sceneAlive(canh)
  await expect(page.locator('main[data-canh="ready"]')).toBeVisible()

  await toMap(page)
  const fair = page.locator('[data-fair] canvas')
  await expect(stall(page, 3)).toBeVisible()
  await loseScene(fair)
  await sceneAlive(fair)
  await expect(page.locator('.pin')).toHaveCount(11)
  await stall(page, 3).click()
  await expect(page).toHaveURL('/gian/3')
})

test('hình 3D bị thu hồi hoài thì Tí Nghé còn ảnh, không bao giờ trống', async ({ page }) => {
  await student(page, 0)
  const nghe = page.getByTestId('ti-nghe').locator('[data-live]')
  for (let i = 0; i < 4; i++) {
    await expect(nghe).toHaveAttribute('data-live', 'true')
    await loseScene(nghe.locator('canvas'))
    await expect(nghe).toHaveAttribute('data-live', 'false')
  }
  await page.waitForTimeout(1500)
  await expect(nghe).toHaveAttribute('data-live', 'false')
  await expect(nghe.locator('img')).toBeVisible()
})
