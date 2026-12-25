import type { GameModule } from '@/stall/types'
import { Game } from './Game'
import { Poster } from './Poster'

const game: GameModule = {
  Poster,
  Game,
  practiceScript: ['cho em thắng'],
  practiceSteps: [
    { say: 'Búa đập kéo, kéo cắt bao, bao trùm búa.', target: 'canh', wait: 'next' },
    { say: 'Em chọn búa, kéo hay bao nhé!', target: 'buoc-ke', wait: { event: 'bat-dau' } },
    { say: 'Oẳn, tù, tì! Xem hai bên ra gì nha.', target: 'canh', wait: { event: 'xong-luot', watch: true } },
    { say: 'Em thắng là đèn lồng sáng lên, bảng tự thêm một vạch.', target: 'bang', wait: 'next' },
    { say: 'Hòa thì mình ra lại. Thắng đủ 2, 4, 8 lần là có huy chương.', wait: 'next', art: 'medal' },
  ],
  coachSteps: [
    { say: 'Lượt này tính thật nè. Em ra gì đây?', target: 'buoc-ke', wait: { event: 'xong-luot' } },
    { say: 'Em cứ đấu cho đủ 10 lượt nha!', target: 'buoc-ke', wait: { event: 'het-luot' } },
    { say: 'Đủ 10 lượt! Em nhìn bảng xem ai thắng nhiều lần hơn.', target: 'buoc-ke', wait: { event: 'dien-xong' } },
  ],
}
export default game
