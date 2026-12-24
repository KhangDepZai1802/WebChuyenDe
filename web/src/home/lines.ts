// Mọi lời của Tí Nghé ở trang chủ. Đổi chữ ở đây.
import { GAMES } from '@/lib/games'
import type { Progress } from '@/lib/progress'

export type Man = 0 | 1 | 2
export type Who = { name: string; teacher: boolean; progress: Progress; touch: boolean }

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

/** Các câu gợi ý trong hộp chat. `go` là đưa em tới màn đó. */
type Reply = { a: string; go?: Man }
export const ASKS: ({ q: string } & Reply)[] = [
  { q: 'Chơi thế nào?', a: 'Mỗi gian là một trò. Lần đầu vào gian nào, mình sẽ chỉ em từng bước ở gian đó.' },
  { q: 'Huy chương để làm gì?', a: 'Mỗi gian có 3 huy chương. Em chơi càng khéo thì càng được nhiều!' },
  { q: 'Đưa mình tới bản đồ', a: 'Đi thôi! Bám chắc vào nha!', go: 2 },
  { q: 'Kể chuyện vui đi', a: 'Mình tung đồng xu xem có được ăn cỏ không. Sấp thì ăn, ngửa thì… ăn luôn!' },
]

/** Em tự gõ câu hỏi: có một trong các từ này (không dấu) thì đáp câu đó. Xét từ trên xuống. */
const KNOWN: [RegExp, string | string[] | ((w: Who) => Reply)][] = [
  [/quen mat khau|doi mat khau|mat khau/, 'Chuyện mật khẩu thì em nhờ thầy cô đặt lại giúp nhé. Đừng nói mật khẩu cho bạn khác nha!'],
  [/ban do|\bmap\b|di choi|vao choi/, () => ASKS[2]],
  [/huy chuong|diem|\bsao\b/, () => ASKS[1]],
  [/bao nhieu gian|may gian|11 gian/, 'Hội chợ có 11 gian chia làm 3 khu. Em chơi xong gian này thì gian kế mới mở.'],
  [/gian nao|toi luot|choi gi|tiep theo/, w => w.teacher || w.progress.current === null ? { a: 'Gian nào cũng mở hết rồi, em thích gian nào thì vào gian đó!' } : { a: `Em đang tới gian ${w.progress.current}: ${GAMES[w.progress.current - 1].name}. Mình đưa em tới bản đồ nha!`, go: 2 }],
  [/xac suat|co the|chac chan|kha nang/, 'Xác suất là đoán xem chuyện gì dễ xảy ra hơn. Hộp có nhiều banh đỏ nhất thì dễ bốc trúng banh đỏ nhất!'],
  [/thong ke|kiem dem|bieu do|\bcot\b|\bvach\b/, 'Thống kê là đếm rồi ghi lại cho dễ nhìn. Mỗi lần ra thì gạch một vạch, cột nào cao nhất là ra nhiều nhất.'],
  [/bai hoc|\bhoc\b/, () => ({ a: 'Bài học nằm trên bảng phấn đó. Mình đưa em tới liền!', go: 1 })],
  [/cach choi|choi the nao|choi sao|lam sao|huong dan|giup/, () => ASKS[0]],
  [/chuyen vui|\bvui\b|cuoi|dua di/, ['Mình tung đồng xu xem có được ăn cỏ không. Sấp thì ăn, ngửa thì… ăn luôn!', 'Đố em xí ngầu có mấy mặt? Sáu mặt, mà mặt nào cũng không có mũi!', 'Mình bốc banh nhắm mắt mà lần nào cũng trúng. Trúng… cái hộp!']],
  [/ban la ai|ten gi|may la ai|ti nghe/, 'Mình là Tí Nghé, chú nghé con dắt em đi hội chợ toán học!'],
  [/\bchao\b|\bhi\b|hello|\balo\b|xin chao/, 'Chào em! Hôm nay em muốn đi chơi gian nào?'],
  [/cam on|thank/, 'Hihi, không có chi! Có gì cứ hỏi mình nha.'],
  [/tam biet|\bbye\b/, 'Tạm biệt em! Mai lại vào chơi với mình nhé!'],
]
export const LOST = 'Câu này mình chưa biết. Em hỏi thầy cô nhé, hoặc bấm thử mấy câu ở dưới nè.'
const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

/** Đáp câu em gõ. `turn` để cùng một câu hỏi thì lần sau nghe chuyện khác. */
export function answer(text: string, who: Who, turn = 0): Reply {
  const t = plain(text), hit = KNOWN.find(([re]) => re.test(t))?.[1]
  if (!hit) return { a: LOST }
  return typeof hit === 'function' ? hit(who) : Array.isArray(hit) ? { a: hit[turn % hit.length] } : { a: hit }
}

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
