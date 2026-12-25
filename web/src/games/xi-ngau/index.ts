import type { GameModule } from '@/stall/types'
import { Game } from './Game'
import { Poster } from './Poster'

const game: GameModule = {
  Poster,
  Game,
  practiceScript: ['đúng số bí ẩn'],
  practiceSteps: [
    { say: 'Mỗi ống giữ một con số. Em chọn một ống làm số bí ẩn nhé!', target: 'buoc-ke', wait: { event: 'da-chon' } },
    { say: 'Ống có sao vàng là số bí ẩn của em đó!', target: 'san-khau', wait: { event: 'vao-choi', watch: true } },
    { say: 'Chạm vào xí ngầu để phóng nó lên!', target: 'buoc-ke', wait: { event: 'tung' } },
    { say: 'Xí ngầu đang giấu số. Mình chờ lớp vỏ tan ra nha!', target: 'canh', wait: { event: 'cho-danh-dau', watch: true } },
    { say: 'Xí ngầu ra mấy chấm? Em chạm số đó trong bảng, ống sẽ dâng 1 nấc.', target: 'buoc-ke', wait: { event: 'danh-dau' } },
    { say: 'Giọt màu bay vào ống rồi kìa!', target: 'canh', wait: { event: 'chay-xong', watch: true } },
    { say: 'Ra đúng số bí ẩn là có huy chương. Giờ chơi thật nha!', wait: 'next', art: 'medal' },
  ],
  coachSteps: [
    { say: 'Lần này tính thật nè. Em chọn số bí ẩn nào?', target: 'buoc-ke', wait: { event: 'da-chon' } },
    { say: 'Em phóng xí ngầu, đếm chấm rồi chạm số đó trong bảng nhé!', target: 'buoc-ke', wait: { event: 'danh-dau' } },
    { say: 'Em cứ phóng cho đủ 10 lần nha!', target: 'buoc-ke', wait: { event: 'het-luot' } },
    { say: 'Đủ 10 lần! Em đếm vạch, bấm + cho đủ rồi bấm Kiểm tra.', target: 'buoc-ke', wait: { event: 'dien-xong' } },
  ],
}
export default game
