import type { Medals } from './progress'

export type Pending = { id: string; userId: string; game: number; medals: Medals; stats: Record<string, unknown> }
export type SendResult = 'saved' | 'duplicate' | 'wrong_order' | 'forbidden' | 'auth' | 'network'
export type SaveState = 'saved' | 'retrying' | 'elsewhere' | 'login'

const KEY = 'hoi-cho.cho-gui'
const WAITS = [2, 4, 8, 16, 30]
const STATE: Record<SendResult, SaveState> = { saved: 'saved', duplicate: 'saved', wrong_order: 'elsewhere', forbidden: 'elsewhere', auth: 'login', network: 'retrying' }
const keep = (r: SendResult) => r === 'auth' || r === 'network'

export type SaveQueue = ReturnType<typeof createSaveQueue>

/** Kết quả được ghi vào máy trước rồi mới gửi, chỉ xóa khi máy chủ đã trả lời dứt khoát. */
export function createSaveQueue({ storage, send }: { storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>; send(p: Pending): Promise<SendResult> }) {
  let memory: Pending[] = [] // dùng khi trình duyệt chặn bộ nhớ
  const settled = new Map<string, SaveState>()
  const running = new Map<string, Promise<SaveState>>()

  function read(): Pending[] {
    try {
      const list = JSON.parse(storage.getItem(KEY) ?? '[]')
      return Array.isArray(list) ? [...list, ...memory.filter(m => !list.some((p: Pending) => p.id === m.id))] : memory
    } catch {
      return memory
    }
  }
  function write(list: Pending[]) {
    memory = list
    try {
      if (list.length) storage.setItem(KEY, JSON.stringify(list))
      else storage.removeItem(KEY)
      memory = []
    } catch {
      // vẫn còn trong memory cho tới khi đóng trang
    }
  }
  const pending = (userId: string) => read().filter(p => p.userId === userId)

  async function drain(userId: string): Promise<SaveState> {
    let state: SaveState = 'saved'
    for (let p = pending(userId)[0]; p; p = pending(userId)[0]) {
      const item = p
      const result = await send(item).catch((): SendResult => 'network')
      state = STATE[result]
      if (keep(result)) return state
      settled.set(item.id, state)
      write(read().filter(o => o.id !== item.id))
    }
    return state
  }
  function flush(userId: string): Promise<SaveState> {
    const now = running.get(userId)
    if (now) return now
    const run = drain(userId).finally(() => running.delete(userId))
    running.set(userId, run)
    return run
  }

  return {
    pending,
    flush,
    async add(p: Pending): Promise<SaveState> {
      if (!settled.has(p.id) && !read().some(o => o.id === p.id)) write([...read(), p])
      let state = settled.get(p.id) ?? (await flush(p.userId))
      // lượt gửi đang chạy có thể kết thúc ngay trước khi kết quả này vào hàng
      if (!settled.has(p.id) && state === 'saved') state = await flush(p.userId)
      return settled.get(p.id) ?? state
    },
    /** Gửi lại cho tới khi hết hàng chờ. Trả về hàm dừng. */
    watch(userId: string, onState: (s: SaveState) => void, target: EventTarget = window): () => void {
      let timer: ReturnType<typeof setTimeout> | undefined, n = 0, stopped = false
      async function go() {
        clearTimeout(timer)
        if (stopped || !pending(userId).length) return
        const state = await flush(userId)
        if (stopped) return
        onState(state)
        if (state === 'retrying') timer = setTimeout(go, WAITS[Math.min(n++, WAITS.length - 1)] * 1000)
      }
      const online = () => { n = 0; void go() }
      target.addEventListener('online', online)
      void go()
      return () => {
        stopped = true
        clearTimeout(timer)
        target.removeEventListener('online', online)
      }
    },
  }
}
