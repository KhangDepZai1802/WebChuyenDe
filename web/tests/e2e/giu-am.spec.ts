import { expect, test } from '@playwright/test'

test('tác vụ hằng ngày: không có mã đúng thì bị từ chối, có mã thì chạy và không lộ dữ liệu', async ({ playwright }) => {
  const api = await playwright.request.newContext({ baseURL: 'http://localhost:3100' }) // chưa đăng nhập
  const call = (authorization?: string) => api.get('/api/giu-am', { headers: authorization ? { authorization } : {}, maxRedirects: 0 })
  for (const bad of [undefined, 'Bearer sai', 'Bearer ', 'Bearer undefined', process.env.CRON_SECRET!]) expect((await call(bad)).status()).toBe(401)
  const ok = await call(`Bearer ${process.env.CRON_SECRET}`)
  expect(ok.status()).toBe(200)
  expect(await ok.text()).toBe('ok')
})
