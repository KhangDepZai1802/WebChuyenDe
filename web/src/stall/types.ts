import type { Medals } from '@/lib/progress'
import type { TutorialApi, TutorialStep } from '@/tutorial/types'

/** `stats` là bảng số liệu của lần chơi, tối đa khoảng 8.000 ký tự khi đổi ra JSON. */
export type GameResult = { medals: Medals; stats: Record<string, unknown> }
export type GameProps = {
  mode: 'practice' | 'real'
  /** Kết quả sắp sẵn cho lượt chơi thử. */
  script?: unknown[]
  tutorial: TutorialApi
  /** Chỉ lần gọi đầu tiên được tính. Lượt chơi thử gọi cũng không sao. */
  onFinish(r: GameResult): void
}
export type GameModule = {
  Poster: React.ComponentType
  Game: React.ComponentType<GameProps>
  /** Chơi thử lần đầu: mờ màn hình, chỉ sáng chỗ cần bấm. */
  practiceSteps: TutorialStep[]
  practiceScript: unknown[]
  /** Lời nhắc lúc chơi thật lần đầu. */
  coachSteps: TutorialStep[]
}
