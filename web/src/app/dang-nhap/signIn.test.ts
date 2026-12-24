import { AuthApiError, AuthRetryableFetchError } from '@supabase/supabase-js'
import { expect, test, vi } from 'vitest'
import { signIn } from './signIn'

const wrong = new AuthApiError('Invalid login credentials', 400, 'invalid_credentials')
const tooMany = new AuthApiError('Request rate limit reached', 429, 'over_request_rate_limit')
const noNet = new AuthRetryableFetchError('Failed to fetch', 0)

function setup(...answers: (Error | null)[]) {
  const send = vi.fn(async (c: { email: string; password: string }) => ({ error: c && answers.shift() || null }))
  const waits: number[] = []
  const onBusy = vi.fn()
  return { send, waits, onBusy, deps: { send, sleep: async (ms: number) => void waits.push(ms), onBusy } }
}

test('đúng thì vào, tên được chuẩn hóa trước khi gửi', async () => {
  const s = setup(null)
  expect(await signIn(' Minh An ', 'taodo123', s.deps)).toBe('ok')
  expect(s.send).toHaveBeenCalledWith({ email: 'minhan@tinghe.invalid', password: 'taodo123' })
})
test('sai mật khẩu thì báo sai, không thử lại', async () => {
  const s = setup(wrong)
  expect(await signIn('minhan', 'x', s.deps)).toBe('wrong')
  expect(s.send).toHaveBeenCalledTimes(1)
})
test('để trống hoặc tên có ký tự lạ thì báo sai mà không gửi đi', async () => {
  const s = setup()
  expect(await signIn('', '', s.deps)).toBe('wrong')
  expect(await signIn('minh@an', 'taodo123', s.deps)).toBe('wrong')
  expect(s.send).not.toHaveBeenCalled()
})
test('bị chặn vì đông thì chờ 2, 4, 8 giây rồi mới chịu thua', async () => {
  const s = setup(tooMany, tooMany, tooMany, tooMany)
  expect(await signIn('minhan', 'taodo123', s.deps)).toBe('busy')
  expect(s.waits.map(w => Math.floor(w / 1000))).toEqual([2, 4, 8])
  expect(s.onBusy).toHaveBeenCalled()
})
test('bị chặn một lần rồi vào được', async () => {
  const s = setup(tooMany, null)
  expect(await signIn('minhan', 'taodo123', s.deps)).toBe('ok')
})
test('các máy không thử lại cùng một lúc', async () => {
  const waits = new Set<number>()
  for (let i = 0; i < 20; i++) { const s = setup(tooMany, null); await signIn('minhan', 'taodo123', s.deps); waits.add(s.waits[0]) }
  expect(waits.size).toBeGreaterThan(10)
})
test('mất mạng', async () => {
  expect(await signIn('minhan', 'taodo123', setup(noNet).deps)).toBe('offline')
})
test('rớt mạng ngay lúc tải phần đăng nhập thì báo mất mạng chứ không treo', async () => {
  expect(await signIn('minhan', 'taodo123', { send: () => Promise.reject(new TypeError('Failed to fetch dynamically imported module')) })).toBe('offline')
})
