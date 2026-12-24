import type { GameModule } from '@/stall/types'
import { Game } from './Game'
import { Poster } from './Poster'

const game: GameModule = {
  Poster,
  Game,
  practiceScript: [1], // banh đỏ, `data-tut` bên dưới theo màu đỏ
  practiceSteps: [
    { say: 'Đây là hộp có 8 quả banh. Ba quả giấu huy chương đó!', wait: 'next', art: 'medal' },
    { say: 'Banh trốn màu hết rồi. Em chạm vào một quả bất kì nhé!', target: 'buoc-ke', wait: { event: 'bat-dau' } },
    { say: 'Xem kìa, màu đang hiện ra!', target: 'canh', wait: { event: 'cho-danh-dau', watch: true } },
    { say: 'Banh màu đỏ. Em chạm vào màu đỏ trong bảng nha!', target: 'o-1', wait: { event: 'danh-dau' } },
    { say: 'Bảng có thêm một vạch rồi. Banh về hộp, mình lắc lại từ đầu.', target: 'hang-1', wait: 'next' },
    { say: 'Em giỏi lắm! Giờ mình bốc thật 10 lượt nhé!', wait: 'next' },
  ],
  coachSteps: [
    { say: 'Lượt này tính thật nè. Em chọn một quả banh nha!', target: 'buoc-ke', wait: { event: 'bat-dau' } },
    { say: 'Xem banh ra màu gì rồi chạm vào màu đó trong bảng nhé!', target: 'buoc-ke', wait: { event: 'danh-dau' } },
    { say: 'Em cứ bốc rồi đánh dấu cho đủ 10 lượt nha!', target: 'buoc-ke', wait: { event: 'het-luot' } },
    { say: 'Đủ 10 lượt! Em đếm vạch, bấm + cho đủ số lần rồi bấm Kiểm tra.', target: 'buoc-ke', wait: { event: 'dien-xong' } },
  ],
}
export default game
