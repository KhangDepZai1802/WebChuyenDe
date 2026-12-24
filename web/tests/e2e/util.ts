import { randomUUID } from 'node:crypto'
import type { Page } from '@playwright/test'
import { PASSWORD, person } from '../helpers'

export const newStudent = (name = 'Minh An') => person('em' + randomUUID().slice(0, 8), name)

export async function signInAs(page: Page, username: string, password = PASSWORD) {
  await page.goto('/dang-nhap')
  await page.waitForLoadState('networkidle')
  await page.getByLabel('Tên đăng nhập').fill(username)
  await page.getByLabel('Mật khẩu', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Vào hội chợ' }).click()
  await page.waitForURL('/')
}
