import type { GameModule } from '@/stall/types'
import { Game } from './Game'
import { Poster } from './Poster'

const game: GameModule = {
  Poster,
  Game,
  practiceScript: ['em tự ném'],
  practiceSteps: [
    { say: 'Em giữ trong cảnh, kéo xuống cho vòng đỏ nằm dưới chân chú vịt nhé!', target: 'canh', wait: { event: 'dang-keo' } },
    { say: 'Vòng đỏ nằm đúng chỗ rồi thì thả tay ra!', target: 'canh', wait: { event: 'xong-luot' } },
    { say: 'Vịt ở gần thì kéo ngắn, cúp ở xa thì kéo dài.', target: 'thuoc', wait: 'next' },
    { say: 'Trúng hay trượt, bảng cũng tự ghi cho em.', target: 'bang', wait: 'next' },
    { say: 'Trúng đủ ba loại là được 3 huy chương!', wait: 'next', art: 'medal' },
  ],
  coachSteps: [
    { say: 'Lần này tính thật nè. Em nhắm vòng đỏ rồi thả tay!', target: 'canh', wait: { event: 'xong-luot' } },
    { say: 'Em thử cả vịt, chai và cúp cho đủ ba huy chương nha!', target: 'canh', wait: { event: 'het-luot' } },
    { say: 'Đủ 10 vòng! Em nhìn bảng để trả lời nhé.', target: 'buoc-ke', wait: { event: 'dien-xong' } },
  ],
}
export default game
