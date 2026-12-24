import { afterEach, expect, test, vi } from 'vitest'
import { uuid } from './uuid'

afterEach(() => vi.unstubAllGlobals())
test('không có randomUUID (mở bằng địa chỉ mạng nội bộ) vẫn ra mã đúng chuẩn, không trùng', () => {
  const real = globalThis.crypto
  vi.stubGlobal('crypto', { getRandomValues: real.getRandomValues.bind(real) })
  const list = Array.from({ length: 200 }, uuid)
  for (const id of list) expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
  expect(new Set(list).size).toBe(200)
})
