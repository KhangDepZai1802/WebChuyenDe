import { expect, test } from '@playwright/test'
import { admin, login, person, wipe } from '../helpers'
import { signInAs } from './util'

test.beforeEach(async ({ page }) => {
  await wipe()
  await person('cogiao', 'Cô Giáo', 'teacher')
  await signInAs(page, 'cogiao')
  await page.goto('/giao-vien/tai-khoan', { waitUntil: 'networkidle' })
})
const usernames = async () => (await admin.from('profiles').select('username').eq('role', 'student').order('username')).data!.map(p => p.username)

test('dán danh sách, sửa, bấm đúp tạo, nhận phiếu', async ({ page }) => {
  await page.getByLabel('Tên học sinh, mỗi dòng một em').fill('1. Nguyễn Minh An\n2. Trần Minh Ân\n\n3. Lê Bảo Ngọc')
  await page.getByRole('button', { name: 'Xem trước' }).click()
  const rows = page.getByRole('list', { name: 'Xem trước' }).getByRole('listitem')
  await expect(rows).toHaveCount(3)
  await expect(rows.nth(1).getByLabel('Tên đăng nhập')).toHaveValue('minhan2')
  await rows.nth(2).getByLabel('Tên đăng nhập').fill('minhan')
  await expect(page.getByText('Tên đăng nhập này đã có người dùng').first()).toBeVisible()
  await rows.nth(2).getByLabel('Tên đăng nhập').fill('ngoc.4a')
  const password = await rows.nth(2).getByLabel('Mật khẩu').inputValue()
  await page.getByRole('button', { name: 'Tạo 3 tài khoản' }).dblclick()
  const slips = page.getByRole('region', { name: 'Phiếu tài khoản' })
  await expect(slips.getByRole('listitem')).toHaveCount(3)
  await expect(slips.getByText(password)).toBeVisible()
  await expect(page.getByText('Cả lớp: 3 em')).toBeVisible()
  expect(await usernames()).toEqual(['minhan', 'minhan2', 'ngoc.4a'])
  await login('ngoc.4a', password)

  await page.emulateMedia({ media: 'print' })
  await expect(page.getByRole('button', { name: 'In phiếu' })).toBeHidden()
  await expect(slips.getByText(password)).toBeVisible()
  await page.emulateMedia({ media: 'screen' })

  await page.getByRole('link', { name: 'Hội chợ' }).click()
  await page.waitForURL('/')
  await page.goBack()
  await expect(page.getByText('Cả lớp: 3 em')).toBeVisible()
  await expect(slips).toHaveCount(0)
})

test('đặt mật khẩu mới rồi xóa, có hỏi lại', async ({ page }) => {
  await person('minhan', 'Minh An')
  await page.reload({ waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Sửa Minh An' }).click()
  await page.getByLabel('Mật khẩu mới').fill('chuoi456')
  await page.getByRole('button', { name: 'Lưu' }).click()
  await expect(page.getByRole('region', { name: 'Phiếu tài khoản' }).getByText('chuoi456')).toBeVisible()
  await login('minhan', 'chuoi456')

  await page.getByRole('button', { name: 'Sửa Minh An' }).click()
  await page.getByRole('button', { name: 'Xóa tài khoản' }).click()
  await expect(page.getByText('Mọi huy chương của em sẽ mất và không lấy lại được.')).toBeVisible()
  await page.getByRole('button', { name: 'Không xóa' }).click()
  expect(await usernames()).toEqual(['minhan'])
  await page.getByRole('button', { name: 'Xóa tài khoản' }).click()
  await page.getByRole('button', { name: 'Xóa hẳn' }).click()
  await expect(page.getByText('Cả lớp: 0 em')).toBeVisible()
  expect(await usernames()).toEqual([])
})
