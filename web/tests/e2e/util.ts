import { randomUUID } from 'node:crypto'
import { expect, type Locator, type Page } from '@playwright/test'
import { PASSWORD, person } from '../helpers'

export const newStudent = (name = 'Minh An') => person('em' + randomUUID().slice(0, 8), name)

const GATE = '**/models/gate.glb*'
/** Đăng nhập. Bài nào không thử trang đăng nhập thì bỏ cảnh cổng 3D cho nhanh; `gate` là xem đủ cảnh cổng mở. */
export async function signInAs(page: Page, username: string, password = PASSWORD, gate = false) {
  if (!gate) await page.route(GATE, r => r.abort())
  await page.goto('/dang-nhap')
  await page.waitForLoadState('networkidle')
  await page.getByLabel('Tên đăng nhập').fill(username)
  await page.getByLabel('Mật khẩu', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Vào hội chợ' }).click()
  await page.waitForURL('/')
  if (!gate) await page.unroute(GATE)
}

/** Vuốt thật bằng một ngón tay: -1 là vuốt lên. */
export async function swipe(page: Page, dir: 1 | -1) {
  const { width, height } = page.viewportSize()!, cdp = await page.context().newCDPSession(page), x = width / 2, y = height * (dir < 0 ? .7 : .3)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
  for (let i = 1; i < 7; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + dir * height * .05 * i }] })
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await cdp.detach()
}

/** Trình duyệt thu hồi một cảnh 3D (hay gặp khi mở nhiều thẻ, máy thiếu bộ nhớ). */
export const loseScene = (canvas: Locator) => canvas.evaluate(k => (k as HTMLCanvasElement).getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext())
/** Cảnh 3D đang vẽ được, không phải khung trống. */
export const sceneAlive = (canvas: Locator) => expect.poll(() => canvas.evaluate(k => !(k as HTMLCanvasElement).getContext('webgl2')!.isContextLost()).catch(() => false), { timeout: 15_000 }).toBe(true)

/** Nhãn màu trong bảng kiểm đếm nằm gọn trong cột tên, chữ không bị cắt. */
export async function expectChipsFit(page: Page) {
  const over = await page.locator('main tbody td:first-child button > span').evaluateAll(all => all.map(s => {
    const chip = s.getBoundingClientRect(), cell = s.closest('td')!.getBoundingClientRect()
    return { name: s.textContent, over: Math.max(chip.right - cell.right, cell.left - chip.left, s.scrollWidth - s.clientWidth) }
  }).filter(x => x.over > 0))
  expect(over, 'nhãn màu tràn khỏi cột tên').toEqual([])
}
