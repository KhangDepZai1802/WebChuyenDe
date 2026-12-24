import type { GameModule } from '@/stall/types'
import { Game } from './Game'
import { Poster } from './Poster'

const game: GameModule = {
  Poster,
  Game,
  practiceScript: [1], // ô may mắn, `data-tut` bên dưới theo màu vàng
  practiceSteps: [
    { say: 'Chào em! Trúng ô cỏ bốn lá là có huy chương đó!', wait: 'next', art: 'medal' },
    { say: 'Em bấm nút Quay nhé!', target: 'buoc-ke', wait: { event: 'quay' } },
    { say: 'Xem vòng quay kìa! Kim sẽ dừng ở màu nào đây?', target: 'canh', wait: { event: 'cho-danh-dau', watch: true } },
    { say: 'Kim chỉ màu vàng. Em chạm vào màu vàng trong bảng nha!', target: 'o-1', wait: { event: 'danh-dau' } },
    { say: 'Bảng có thêm một vạch rồi. Mỗi vạch là một lần quay.', target: 'hang-1', wait: 'next' },
    { say: 'Em giỏi lắm! Giờ mình quay thật 10 lượt nhé!', wait: 'next' },
  ],
  coachSteps: [
    { say: 'Lượt này tính thật nè. Em bấm Quay nha!', target: 'buoc-ke', wait: { event: 'quay' } },
    { say: 'Xem kim dừng ở màu nào rồi chạm vào màu đó trong bảng nhé!', target: 'buoc-ke', wait: { event: 'danh-dau' } },
    { say: 'Đúng rồi! Em cứ quay rồi đánh dấu cho đủ 10 lượt nha!', target: 'buoc-ke', wait: { event: 'het-luot' } },
    { say: 'Đủ 10 lượt! Em đếm vạch, bấm + cho đủ số lần rồi bấm Kiểm tra.', target: 'buoc-ke', wait: { event: 'dien-xong' } },
  ],
}
export default game
