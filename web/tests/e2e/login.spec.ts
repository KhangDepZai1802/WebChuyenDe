import { expect, test } from '@playwright/test'
import { PASSWORD } from '../helpers'
import { newStudent, signInAs } from './util'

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
  await expect(page.getByText('Tên hoặc mật khẩu chưa đúng, em thử lại nhé.')).toBeVisible()
})
test('vào được bằng tên gõ hoa có khoảng trắng, tải lại vẫn còn', async ({ page }) => {
  const s = await newStudent('Gia Huy')
  await signInAs(page, ` ${s.username.toUpperCase()} `)
  await expect(page.getByText('Gia Huy')).toBeVisible()
  await page.reload()
  await expect(page.getByText('Gia Huy')).toBeVisible()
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
  // em mới đang được Tí Nghé hướng dẫn vẫn phải đổi bạn được, lỡ đăng nhập nhầm
  await page.getByRole('dialog').getByRole('button', { name: 'Đổi bạn khác' }).click()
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
  await expect(page.getByText('Không Ba Đê')).toBeVisible()
})

test('cả khung đăng nhập vừa màn hình điện thoại nhỏ', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await page.goto('/dang-nhap')
  const help = (await page.getByText('Quên mật khẩu?').boundingBox())!
  expect(help.y + help.height).toBeLessThan(667)
})
