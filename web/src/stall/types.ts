import type { Medals } from '@/lib/progress'
import type { TutorialApi, TutorialStep } from '@/tutorial/types'

/** `stats` là bảng số liệu của lần chơi, tối đa 8.000 byte khi đổi ra JSON (chữ có dấu tốn 2 đến 3 byte); dài hơn thì bị bỏ, chỉ lưu huy chương. */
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
