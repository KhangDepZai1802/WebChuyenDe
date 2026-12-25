import type { GameModule } from '@/stall/types'
import { Game } from './Game'
import { Poster } from './Poster'

const game: GameModule = {
  Poster,
  Game,
  practiceScript: [0, 1],
  practiceSteps: [
    { say: 'Bia cách 15 mét. Em giữ rồi kéo xuống tới khi kim đỏ chỉ số 15.', target: 'canh', wait: { event: 'dang-keo' } },
    { say: 'Kim đỏ tới số 15 thì thả tay ra là tên bay!', target: 'canh', wait: { event: 'xong-luot' } },
    { say: 'Có gió đẩy tên sang phải 1 vòng, em ngắm lệch sang trái 1 vòng nhé!', target: 'gio', wait: 'next' },
    { say: 'Điểm mỗi mũi tên tự ghi vào bảng, tổng điểm ở phía trên.', target: 'bang', wait: 'next' },
    { say: 'Đủ 20, 40 và 80 điểm thì mỗi lần được một huy chương!', wait: 'next', art: 'medal' },
  ],
  coachSteps: [
    { say: 'Mũi này tính thật nè. Em kéo tới số 15 rồi thả tay!', target: 'canh', wait: { event: 'xong-luot' } },
    { say: 'Trước khi kéo, em nhìn thẻ gió để biết ngắm lệch bên nào nha.', target: 'canh', wait: { event: 'het-luot' } },
    { say: 'Đủ 10 mũi! Em nhìn bảng để trả lời nhé.', target: 'buoc-ke', wait: { event: 'dien-xong' } },
  ],
}
export default game
