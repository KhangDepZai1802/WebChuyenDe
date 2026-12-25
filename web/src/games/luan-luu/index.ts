import type { GameModule } from '@/stall/types'
import { Game } from './Game'
import { Poster } from './Poster'

const game: GameModule = {
  Poster,
  Game,
  practiceScript: ['vào lưới'],
  practiceSteps: [
    { say: 'Em chọn một hướng để sút nhé!', target: 'buoc-ke', wait: { event: 'bat-dau' } },
    { say: 'Gấu trúc cũng đoán một hướng. Đoán sai là mình có bàn thắng!', target: 'canh', wait: { event: 'xong-luot', watch: true } },
    { say: 'Vào rồi! Bảng điểm tự thêm một vạch cho em.', target: 'bang', wait: 'next' },
    { say: 'Được 3, 5, 7 bàn là có huy chương. Giờ mình sút thật nha!', wait: 'next', art: 'medal' },
  ],
  coachSteps: [
    { say: 'Cú này tính thật nè. Em sút hướng nào?', target: 'buoc-ke', wait: { event: 'xong-luot' } },
    { say: 'Em cứ sút cho đủ 10 quả nha!', target: 'buoc-ke', wait: { event: 'het-luot' } },
    { say: 'Đủ 10 quả! Em nhìn bảng xem kết quả nào nhiều hơn.', target: 'buoc-ke', wait: { event: 'dien-xong' } },
  ],
}
export default game
