import { expect, test } from '@playwright/test'
import { PASSWORD } from '../helpers'
import { loseScene, newStudent, sceneAlive, signInAs } from './util'

test('chưa đăng nhập thì trang nào cũng về trang đăng nhập', async ({ page }) => {
  for (const path of ['/', '/gian/1', '/giao-vien/thong-ke']) {
    await page.goto(path)
    await expect(page).toHaveURL('/dang-nhap')
  }
})
test('sai mật khẩu thì Tí Nghé nhắc, không nói sai ô nào', async ({ page }) => {
  const s = await newStudent()
  await page.goto('/dang-nhap', { waitUntil: 'networkidle' })
  await page.getByLabel('Tên đăng nhập').fill(s.username)
  await page.getByLabel('Mật khẩu', { exact: true }).fill('sairoi')
  await page.keyboard.press('Enter')
  await expect(page.getByText('Tên hoặc mật khẩu chưa đúng, em thử lại nhé.', { exact: true })).toBeVisible()
})
test('vào được bằng tên gõ hoa có khoảng trắng, tải lại vẫn còn', async ({ page }) => {
  const s = await newStudent('Gia Huy')
  await signInAs(page, ` ${s.username.toUpperCase()} `, PASSWORD, true)
  await expect(page.getByText('Gia Huy', { exact: true })).toBeVisible()
  await page.reload()
  await expect(page.getByText('Gia Huy', { exact: true })).toBeVisible()
  await page.goto('/dang-nhap')
  await expect(page).toHaveURL('/')
})
test('học sinh không vào được trang giáo viên', async ({ page }) => {
  await signInAs(page, (await newStudent()).username)
  await page.goto('/giao-vien/tai-khoan')
  await expect(page).toHaveURL('/')
})
test('đổi bạn khác rồi bấm Back không thấy dữ liệu cũ', async ({ page }) => {
  await signInAs(page, (await newStudent('Bảo Ngọc')).username)
  await page.getByRole('button', { name: 'Đổi bạn khác' }).click()
  await expect(page).toHaveURL('/dang-nhap')
  await page.goBack()
  await expect(page.getByText('Bảo Ngọc')).toHaveCount(0)
})
test('đăng nhập được dù phần 3D không tải được', async ({ page }) => {
  await page.route('**/*.glb*', r => r.abort())
  const s = await newStudent('Không Ba Đê')
  await page.goto('/dang-nhap', { waitUntil: 'networkidle' })
  await page.getByLabel('Tên đăng nhập').fill(s.username)
  await page.getByLabel('Mật khẩu', { exact: true }).fill(PASSWORD)
  await page.getByRole('button', { name: 'Xem mật khẩu' }).click()
  await expect(page.getByLabel('Mật khẩu', { exact: true })).toHaveAttribute('type', 'text')
  await page.getByRole('button', { name: 'Vào hội chợ' }).click()
  await expect(page.getByText('Không Ba Đê', { exact: true })).toBeVisible()
})

test('Tí Nghé quay lưng khi em gõ mật khẩu, bấm vào cổng thì được trả lời', async ({ page }) => {
  await page.goto('/dang-nhap', { waitUntil: 'networkidle' })
  await expect(page.locator('main[data-canh="ready"]')).toBeVisible({ timeout: 20_000 })
  await page.getByLabel('Mật khẩu', { exact: true }).focus()
  await expect(page.getByRole('status')).toContainText('Mình quay lưng rồi')
  await page.getByLabel('Tên đăng nhập').focus()
  await expect(page.getByRole('status')).toContainText('tên đăng nhập')
})
test('máy bật chế độ giảm chuyển động thì vào thẳng, không bay', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await signInAs(page, (await newStudent('Bình Yên')).username, PASSWORD, true)
  await expect(page.getByText('Bình Yên', { exact: true })).toBeVisible()
})

for (const [width, height] of [[320, 568], [360, 640], [375, 667], [390, 844], [430, 932], [768, 1024], [852, 857], [700, 700], [640, 360], [844, 390], [932, 430], [1280, 577], [1366, 641], [1920, 950]] as const) test(`trang đăng nhập vừa màn ${width}x${height}, lời Tí Nghé không che ô nhập`, async ({ page }) => {
  await page.setViewportSize({ width, height })
  await page.goto('/dang-nhap')
  await expect(page.locator('main[data-canh="ready"]')).toBeVisible({ timeout: 20_000 })
  const form = page.locator('form')
  await form.evaluate(f => Promise.all(f.getAnimations().map(a => a.finished)))
  await expect(form).toBeInViewport({ ratio: .99 })
  expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(0) // không phải cuộn
  await expect(page.getByText('Quên mật khẩu?')).toBeInViewport({ ratio: .99 })
  const say = (await page.getByRole('status').boundingBox())!
  expect(say.x + say.width).toBeLessThanOrEqual(width)
  for (const name of ['Tên đăng nhập', 'Mật khẩu']) {
    const box = (await page.getByLabel(name, { exact: true }).boundingBox())!
    expect(say.x + say.width <= box.x || say.y + say.height <= box.y || say.y >= box.y + box.height).toBe(true)
  }
})

test('trình duyệt thu hồi hình 3D thì cổng tự hiện lại', async ({ page }) => {
  await page.goto('/dang-nhap')
  const k = page.locator('main > div canvas')
  await expect(page.locator('main[data-canh="ready"]')).toBeVisible()
  await loseScene(k)
  await sceneAlive(k)
  await expect(page.locator('main[data-canh="ready"]')).toBeVisible()
})
