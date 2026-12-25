import type { GameModule } from '@/stall/types'
import { Game } from './Game'
import { Poster } from './Poster'

const game: GameModule = {
  Poster,
  Game,
  practiceScript: ['đúng ý em'],
  practiceSteps: [
    { say: 'Trên đĩa có 5 cánh sen. Cánh nào cũng có mặt đỏ và mặt trắng.', target: 'canh', wait: 'next' },
    { say: 'Lát nữa cánh đỏ hay cánh trắng nhiều hơn? Em chọn một bên nhé!', target: 'buoc-ke', wait: { event: 'bat-dau' } },
    { say: 'Ếch nhún cho cánh sen lật lung tung. Mình cùng đếm cánh đỏ nào!', target: 'canh', wait: { event: 'xong-luot', watch: true } },
    { say: 'Đoán đúng là đèn lồng sáng lên, bảng tự thêm một vạch.', target: 'bang', wait: 'next' },
    { say: 'Đúng 2, 4 và 8 lần là có huy chương. Giờ mình chơi thật nha!', wait: 'next', art: 'medal' },
  ],
  coachSteps: [
    { say: 'Lượt này tính thật nè. Đỏ hay trắng nhiều hơn?', target: 'buoc-ke', wait: { event: 'xong-luot' } },
    { say: 'Em cứ đoán cho đủ 10 lượt nha!', target: 'buoc-ke', wait: { event: 'het-luot' } },
    { say: 'Đủ 10 lượt! Em nhìn bảng xem màu nào thắng nhiều hơn.', target: 'buoc-ke', wait: { event: 'dien-xong' } },
  ],
}
export default game
