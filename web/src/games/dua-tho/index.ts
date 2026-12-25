import type { GameModule } from '@/stall/types'
import { Game } from './Game'
import { Poster } from './Poster'

const game: GameModule = {
  Poster,
  Game,
  practiceScript: [[3, 4]], // tổng lẻ, `data-tut` bên dưới theo ô Lẻ
  practiceSteps: [
    { say: 'Hai bạn thỏ sắp đua. Em đoán bạn nào thắng?', target: 'buoc-ke', wait: { event: 'da-chon' } },
    { say: 'Bạn thỏ em chọn khoe sức mạnh kìa!', target: 'san-khau', wait: { event: 'vao-duong-dua', watch: true } },
    { say: 'Em chạm vào hai xí ngầu nhé!', target: 'buoc-ke', wait: { event: 'tung' } },
    { say: 'Xí ngầu đang lăn. Em nhìn số chấm nha!', target: 'canh', wait: { event: 'cho-danh-dau', watch: true } },
    { say: '3 cộng 4 bằng 7. Số 7 là số lẻ, em chạm vào ô Lẻ nha!', target: 'o-1', wait: { event: 'danh-dau' } },
    { say: 'Thỏ Lẻ tiến một bước! Bạn nào tới ô số 5 trước là thắng.', target: 'canh', wait: { event: 'chay-xong', watch: true } },
    { say: 'Đoán đúng thỏ thắng, em được 3 huy chương. Giờ mình đua thật nhé!', wait: 'next', art: 'medal' },
  ],
  coachSteps: [
    { say: 'Lần này tính thật nè. Em đoán bạn nào thắng?', target: 'buoc-ke', wait: { event: 'da-chon' } },
    { say: 'Em tung xí ngầu, cộng lại rồi chạm vào ô Chẵn hoặc Lẻ nhé!', target: 'buoc-ke', wait: { event: 'danh-dau' } },
    { say: 'Em cứ tung tiếp tới khi có bạn chạm ô số 5 nha!', target: 'buoc-ke', wait: { event: 've-dich' } },
    { say: 'Có bạn về đích rồi! Em đếm vạch, bấm + cho đủ rồi bấm Kiểm tra.', target: 'buoc-ke', wait: { event: 'dien-xong' } },
  ],
}
export default game
