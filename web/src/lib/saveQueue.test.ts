import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { createSaveQueue, type Pending, type SendResult } from './saveQueue'

function memory(broken = false) {
  const m = new Map<string, string>()
  const guard = () => { if (broken) throw new Error('bị chặn') }
  return { m, getItem: (k: string) => (guard(), m.get(k) ?? null), setItem: (k: string, v: string) => (guard(), void m.set(k, v)), removeItem: (k: string) => (guard(), void m.delete(k)) }
}
const play = (id: string, userId = 'A', game = 1): Pending => ({ id, userId, game, medals: 2, stats: { lượt: 10 } })
const answers = (...list: SendResult[]) => vi.fn(async (p: Pending) => (p ? list.shift() ?? 'saved' : 'saved'))

describe('gửi kết quả', () => {
  test('giữ trong máy trước khi gửi', () => {
    const q = createSaveQueue({ storage: memory(), send: () => new Promise(() => {}) })
    void q.add(play('1'))
    expect(q.pending('A')).toEqual([play('1')])
  })
  test('gửi được hoặc máy chủ đã có rồi thì bỏ khỏi hàng chờ', async () => {
    const q = createSaveQueue({ storage: memory(), send: answers('saved', 'duplicate') })
    expect([await q.add(play('1')), await q.add(play('2'))]).toEqual(['saved', 'saved'])
    expect(q.pending('A')).toEqual([])
  })
  test('mất mạng thì giữ lại, có mạng thì gửi tiếp', async () => {
    const q = createSaveQueue({ storage: memory(), send: answers('network', 'saved') })
    expect(await q.add(play('1'))).toBe('retrying')
    expect(q.pending('A')).toHaveLength(1)
    expect(await q.flush('A')).toBe('saved')
    expect(q.pending('A')).toEqual([])
  })
  test('gian đã lưu từ máy khác thì báo và không gửi lại mãi', async () => {
    const send = answers('wrong_order')
    const q = createSaveQueue({ storage: memory(), send })
    expect(await q.add(play('1'))).toBe('elsewhere')
    await q.flush('A')
    expect(send).toHaveBeenCalledTimes(1)
  })
  test('hết phiên đăng nhập thì giữ lại, đăng nhập lại thì gửi được', async () => {
    const storage = memory()
    expect(await createSaveQueue({ storage, send: answers('auth') }).add(play('1'))).toBe('login')
    const after = createSaveQueue({ storage, send: answers('saved') })
    expect(after.pending('A')).toHaveLength(1)
    expect(await after.flush('A')).toBe('saved')
  })
  test('bấm đúp nút kết thúc chỉ gửi một lần', async () => {
    const send = answers()
    const q = createSaveQueue({ storage: memory(), send })
    await Promise.all([q.add(play('1')), q.add(play('1'))])
    await q.add(play('1'))
    expect(send).toHaveBeenCalledTimes(1)
  })
  test('hai gian chờ thì gửi đúng thứ tự', async () => {
    const send = answers('network', 'network')
    const q = createSaveQueue({ storage: memory(), send })
    await q.add(play('1', 'A', 1))
    await q.add(play('2', 'A', 2))
    send.mockClear()
    await q.flush('A')
    expect(send.mock.calls.map(c => c[0].game)).toEqual([1, 2])
  })
  test('không gửi nhầm kết quả của bạn khác trên cùng máy', async () => {
    const send = answers('network')
    const q = createSaveQueue({ storage: memory(), send })
    await q.add(play('1', 'A'))
    send.mockClear()
    await q.flush('B')
    expect(send).not.toHaveBeenCalled()
    expect(q.pending('A')).toHaveLength(1)
  })
  test('bộ nhớ máy hỏng hoặc bị chặn vẫn gửi được', async () => {
    const bad = memory()
    bad.m.set('hoi-cho.cho-gui', '{hỏng')
    expect(await createSaveQueue({ storage: bad, send: answers() }).add(play('1'))).toBe('saved')
    const q = createSaveQueue({ storage: memory(true), send: answers('network', 'saved') })
    expect(await q.add(play('1'))).toBe('retrying')
    expect(await q.flush('A')).toBe('saved')
  })
  test('hàm gửi ném lỗi thì coi như mất mạng', async () => {
    const q = createSaveQueue({ storage: memory(), send: async () => { throw new Error('x') } })
    expect(await q.add(play('1'))).toBe('retrying')
  })
})

describe('tự gửi lại', () => {
  beforeEach(() => void vi.useFakeTimers())
  afterEach(() => void vi.useRealTimers())
  test('cách nhau 2, 4, 8, 16, 30, 30 giây, xong thì thôi', async () => {
    const send = answers(...Array<SendResult>(7).fill('network'), 'saved')
    const q = createSaveQueue({ storage: memory(), send }), states: string[] = [], at: number[] = []
    await q.add(play('1'))
    const t0 = Date.now()
    send.mockImplementation(async () => { at.push((Date.now() - t0) / 1000); return at.length < 8 ? 'network' : 'saved' })
    const stop = q.watch('A', s => states.push(s), new EventTarget())
    await vi.advanceTimersByTimeAsync(300_000)
    expect(at).toEqual([0, 2, 6, 14, 30, 60, 90, 120])
    expect(states.at(-1)).toBe('saved')
    stop()
  })
  test('có mạng lại thì gửi ngay', async () => {
    const send = answers('network', 'network', 'saved')
    const q = createSaveQueue({ storage: memory(), send }), target = new EventTarget(), states: string[] = []
    await q.add(play('1'))
    q.watch('A', s => states.push(s), target)
    await vi.advanceTimersByTimeAsync(10)
    target.dispatchEvent(new Event('online'))
    await vi.advanceTimersByTimeAsync(10)
    expect(states).toEqual(['retrying', 'saved'])
  })
  test('không có gì chờ thì im lặng', async () => {
    const send = answers(), q = createSaveQueue({ storage: memory(), send }), states: string[] = []
    q.watch('A', s => states.push(s), new EventTarget())
    await vi.advanceTimersByTimeAsync(60_000)
    expect(send).not.toHaveBeenCalled()
    expect(states).toEqual([])
  })
})
