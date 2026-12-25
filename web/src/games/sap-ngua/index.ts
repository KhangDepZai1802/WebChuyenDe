import type { GameModule } from '@/stall/types'
import { Game } from './Game'
import { Poster } from './Poster'

const game: GameModule = {
  Poster,
  Game,
  practiceScript: ['đúng ý em'],
  practiceSteps: [
    { say: 'Đồng xu có mặt sấp hoa sen và mặt ngửa cười tươi.', target: 'canh', wait: 'next' },
    { say: 'Em đoán mặt nào thì gõ trống bên đó nhé!', target: 'buoc-ke', wait: { event: 'bat-dau' } },
    { say: 'Đồng xu bay lên rồi! Mình xem ra mặt gì nha.', target: 'canh', wait: { event: 'xong-luot', watch: true } },
    { say: 'Đoán đúng là đèn lồng sáng lên, bảng tự thêm một vạch.', target: 'bang', wait: 'next' },
    { say: 'Đúng 2, 4 và 8 lần là có huy chương. Giờ mình chơi thật nha!', wait: 'next', art: 'medal' },
  ],
  coachSteps: [
    { say: 'Lượt này tính thật nè. Em đoán sấp hay ngửa?', target: 'buoc-ke', wait: { event: 'xong-luot' } },
    { say: 'Em cứ đoán cho đủ 10 lượt nha!', target: 'buoc-ke', wait: { event: 'het-luot' } },
    { say: 'Đủ 10 lượt! Em nhìn bảng xem mặt nào ra nhiều hơn.', target: 'buoc-ke', wait: { event: 'dien-xong' } },
  ],
}
export default game
