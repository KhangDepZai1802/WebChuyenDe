import type { TutorialStep } from './types'

export const MAX_SAY = 90
export type Engine = ReturnType<typeof createEngine>

export function createEngine(steps: TutorialStep[]) {
  for (const s of steps) if (s.say.length > MAX_SAY) throw new Error(`Lời thoại dài quá ${MAX_SAY} ký tự: "${s.say}"`)
  let step = 0
  const listeners = new Set<() => void>()
  const go = (to: number) => {
    step = to
    listeners.forEach(f => f())
  }
  return {
    get step() { return step },
    get done() { return step >= steps.length },
    next() {
      if (steps[step]?.wait === 'next') go(step + 1)
    },
    emit(event: string) {
      const wait = steps[step]?.wait
      if (typeof wait === 'object' && wait.event === event) go(step + 1)
    },
    skip() {
      if (step < steps.length) go(steps.length)
    },
    subscribe(f: () => void) {
      listeners.add(f)
      return () => void listeners.delete(f)
    },
  }
}
