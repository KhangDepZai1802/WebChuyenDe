import type { TutorialApi } from './types'

/** Nối trò chơi với phần hướng dẫn: trò báo việc và vùng của vật thể, phần hướng dẫn đọc. */
export type Stage = { api: TutorialApi; elementOf(id: string): HTMLElement | null; rectOf(id: string): DOMRect | null; onEvent(f: (event: string) => void): () => void }

export function createStage(): Stage {
  const rects = new Map<string, () => DOMRect | null>(), listeners = new Set<(e: string) => void>()
  const elementOf = (id: string) => document.querySelector<HTMLElement>(`[data-tut="${CSS.escape(id)}"]`)
  return {
    api: {
      emit: event => listeners.forEach(f => f(event)),
      registerTarget(id, rect) {
        rects.set(id, rect)
        return () => void (rects.get(id) === rect && rects.delete(id))
      },
    },
    elementOf,
    rectOf: id => rects.get(id)?.() ?? elementOf(id)?.getBoundingClientRect() ?? null,
    onEvent(f) {
      listeners.add(f)
      return () => void listeners.delete(f)
    },
  }
}
