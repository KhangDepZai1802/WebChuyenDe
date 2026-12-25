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

const SIZES = [[320, 568], [344, 882], [360, 640], [390, 780], [640, 360], [667, 375], [812, 375], [658, 925], [768, 1024], [700, 640], [1024, 500], [1280, 600], [1366, 768]]
/** Ở mọi cỡ màn, các phần này nằm gọn trong màn hình và không đè nhau. `more` kiểm thêm ở từng cỡ. */
export async function expectLayout(page: Page, sels: string[], more?: () => Promise<void>) {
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
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight), `${w}×${h}: trang bị cuộn`).toBe(true)
      await more?.()
    }).toPass({ timeout: 5000 })
  }
}
