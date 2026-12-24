// Mọi lời của Tí Nghé ở trang chủ. Đổi chữ ở đây.
import { GAMES } from '@/lib/games'
import type { Progress } from '@/lib/progress'

export type Man = 0 | 1 | 2
type Who = { name: string; teacher: boolean; progress: Progress; touch: boolean }

export function hello(man: Man, { name, teacher, progress, touch }: Who): string {
  const move = touch ? 'Vuốt lên' : 'Lăn chuột xuống'
  if (man === 0) return `Chào ${name}! Mình là Tí Nghé. ${move} đi chơi với mình nhé!`
  if (man === 1) return 'Em bấm “Bốc banh” rồi xem cột nào cao nhất nha!'
  if (teacher) return 'Thầy cô bấm gian nào cũng vào được ạ.'
  if (progress.current === null) return 'Em chơi xong cả 11 gian rồi, giỏi quá! Thích gian nào thì bấm vào chơi lại nha.'
  return `Tới lượt gian ${progress.current}: ${GAMES[progress.current - 1].name}. Em bấm vào chơi nhé!`
}

/** Em ngồi yên lâu thì Tí Nghé nhắc lần lượt các câu này. */
export function nudges(man: Man, { teacher, progress, touch }: Who): string[] {
  const move = touch ? 'vuốt lên' : 'lăn chuột xuống'
  if (man === 0) return [`Em ơi, ${move} là tới bài học đó!`, touch ? 'Chạm thử vào mấy chữ to kia xem, vui lắm!' : 'Rê chuột qua mấy chữ to kia xem, vui lắm!', 'Mình đợi em nãy giờ nè, đi thôi!']
  if (man === 1) return ['Em bốc thử một quả banh đi, đoán xem ra màu gì?', `Xem xong rồi thì ${move} để tới bản đồ nha.`, 'Màu nào có nhiều banh nhất thì dễ ra nhất, em bốc thử nhiều lần xem!']
  const n = teacher ? null : progress.current
  return [n ? `Gian ${n} đang chờ em kìa!` : 'Bấm vào một gian để chơi nào!', 'Em cần gì thì bấm vào mình nhé!']
}

/** Bấm vào Tí Nghé thì hiện các câu hỏi này. `go` là đưa em tới màn đó. */
export const ASKS: { q: string; a: string; go?: Man }[] = [
  { q: 'Chơi thế nào?', a: 'Mỗi gian là một trò. Lần đầu vào gian nào, mình sẽ chỉ em từng bước ở gian đó.' },
  { q: 'Huy chương để làm gì?', a: 'Mỗi gian có 3 huy chương. Em chơi càng khéo thì càng được nhiều!' },
  { q: 'Đưa mình tới bản đồ', a: 'Đi thôi! Bám chắc vào nha!', go: 2 },
  { q: 'Kể chuyện vui đi', a: 'Mình tung đồng xu xem có được ăn cỏ không. Sấp thì ăn, ngửa thì… ăn luôn!' },
]

/** Bấm trúng món đồ nào thì Tí Nghé nói về món đó. */
const POKES: Record<string, string> = {
  chu: 'Oa, mấy chữ nhảy tưng tưng kìa!',
  SFerris: 'Đu quay đó! Ngồi trên cao thấy hết hội chợ luôn.',
  STent: 'Trong rạp có xiếc đó em!',
  SCups: 'Tách xoay! Mình ngồi một vòng là chóng mặt liền.',
  S1: 'Vòng quay này là gian số 1 đó. Quay trúng màu gì ta?',
  S2: 'Máy bốc banh! Em đoán xem ra màu gì?',
  S10: 'Sút vào! Gian này ở gần cuối bản đồ đó.',
  DDieA: 'Xí ngầu có 6 mặt, mặt nào cũng có thể ra hết.',
  DDieB: 'Xí ngầu có 6 mặt, mặt nào cũng có thể ra hết.',
  DCoin: 'Đồng xu chỉ có hai mặt: sấp hoặc ngửa.',
  KClock: 'Reng reng! Vào học thôi!',
  KGlobe: 'Quả địa cầu quay tít luôn!',
  KBooks: 'Sách này mình đọc hết rồi đó. Thiệt mà!',
  KAbacus: 'Bàn tính gảy lách cách, đếm vui ghê.',
}
export const poke = (name: string): string | undefined => POKES[name] ?? (name === 'D_balloon' ? 'Khinh khí cầu bay lên nào!' : undefined)
