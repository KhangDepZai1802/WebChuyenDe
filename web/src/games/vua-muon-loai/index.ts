import type { GameModule } from '@/stall/types'
import { Game } from './Game'
import { Poster } from './Poster'

const game: GameModule = {
  Poster,
  Game,
  practiceScript: ['đúng con em chọn'],
  practiceSteps: [
    { say: 'Em bấm từng gương mặt để xem, thích bạn nào thì bấm Chọn nhé!', target: 'buoc-ke', wait: { event: 'da-chon' } },
    { say: 'Tay đua của em biểu diễn kìa!', target: 'san-khau', wait: { event: 'vao-choi', watch: true } },
    { say: 'Chạm vào xí ngầu để tung!', target: 'buoc-ke', wait: { event: 'tung' } },
    { say: 'Xí ngầu đang lăn. Em nhìn số chấm nha!', target: 'canh', wait: { event: 'cho-danh-dau', watch: true } },
    { say: 'Xí ngầu ra mấy chấm? Chạm số đó trong bảng, tay đua sẽ chạy.', target: 'buoc-ke', wait: { event: 'danh-dau' } },
    { say: 'Tay đua của em tiến một bước rồi!', target: 'canh', wait: { event: 'chay-xong', watch: true } },
    { say: 'Con nào tới bước 5 trước là thắng. Giờ đua thật nha!', wait: 'next', art: 'medal' },
  ],
  coachSteps: [
    { say: 'Lần này tính thật nè. Em chọn tay đua nào?', target: 'buoc-ke', wait: { event: 'da-chon' } },
    { say: 'Em tung xí ngầu, đếm chấm rồi chạm số đó trong bảng nhé!', target: 'buoc-ke', wait: { event: 'danh-dau' } },
    { say: 'Em cứ tung tiếp tới khi có bạn chạm bước 5 nha!', target: 'buoc-ke', wait: { event: 'het-luot' } },
    { say: 'Có bạn về đích rồi! Em đếm vạch, bấm + cho đủ rồi bấm Kiểm tra.', target: 'buoc-ke', wait: { event: 'dien-xong' } },
  ],
}
export default game
