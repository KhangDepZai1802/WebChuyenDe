import { play } from '@/sound/sound'
import type { Live } from '@/stall/SceneSlot'
import { createClassroom } from '@/stall/classroom'
import { isCalm } from '@/three/quality'
import { restAngle, slotAt } from './rules'
import { CALM_SPIN_SECS, ease, SPIN_SECS, type WheelView } from './view'

const RAD = Math.PI / 180

/** Lớp học có vòng quay. */
export async function createWheelScene(host: HTMLElement, onLost: () => void): Promise<WheelView & Live> {
  const room = await createClassroom(host, {
    model: 'wheel',
    onLost,
    lift: 0.075,
    tall: [4.4, 1.95],
    framing(look, aspect) {
      const wide = aspect >= 1
      if (look === 'play') return { see: aspect > 1.5 ? [5.6, 3.75, 0.5, 2.12] : wide ? [5.4, 4.5, 0.55, 2] : [4.1, 3.9, 0.15, 2.08], hero: [wide ? 2.35 : 1.62, 1, wide ? 0.92 : 0.66, -0.42] }
      return wide ? { see: [8.6, 4.9, 0, 2.2], hero: [2.2, 0.9, 1, -0.42] } : { see: [4.2, 7.4, 0, 1.75], hero: [-1.12, 2.1, 0.82, 0.38] }
    },
    prize: k => [0, 2.85 - k * 0.55, 0.4 + k * 1.35, 0.25 + k * 0.95],
  })
  const spin = room.node('spin'), pointer = room.node('pointer'), secs = isCalm() ? CALM_SPIN_SECS : SPIN_SECS
  const planes = [{ o: room.node('plane_1'), y: 3.7, s: 1 }, { o: room.node('plane_2'), y: 4.1, s: -1 }]
  let time = 0, angle = 30, from = 30, to = 30, startedAt = -1, done: (() => void) | undefined, tip = 0
  room.run((dt, now) => {
    time = now
    const before = angle, spinning = startedAt >= 0
    if (spinning) {
      const k = Math.min(1, (now - startedAt) / secs)
      angle = from + (to - from) * ease(k)
      if (k === 1) {
        startedAt = -1
        room.canvas.dataset.slot = String(slotAt(angle))
        const finished = done
        done = undefined
        finished?.()
      }
    }
    if (Math.floor(angle / 60) !== Math.floor(before / 60)) { // kim nảy khi qua chốt
      tip = Math.min(0.5, 0.16 + Math.abs(angle - before) * 0.03)
      if (spinning) play('tach')
    }
    tip *= Math.exp(-dt * 9)
    spin.rotation.z = angle * RAD
    pointer.rotation.z = tip
    for (const { o, y, s } of planes) {
      o.rotation.set(Math.sin(now * 1.1 + s) * 0.16 + 0.15, Math.sin(now * 0.5) * 0.3, Math.sin(now * 0.8 + s) * 0.12 + 0.12 * s)
      o.position.y = y + Math.sin(now * 1.3 + s) * 0.12
    }
    return spinning
  })
  return {
    win: room.win, cheer: room.cheer, wave: room.wave, dispose: room.dispose,
    show(look) {
      startedAt = -1
      done = undefined
      room.show(look)
    },
    spinTo(slot, then) {
      from = angle
      to = restAngle(angle, slot)
      startedAt = time
      done = then
      delete room.canvas.dataset.slot
    },
  }
}
