export type Zone = 1 | 2 | 3
export type Game = { no: number; name: string; zone: Zone }

const list: [string, Zone][] = [
  ['Vòng Quay May Mắn', 1],
  ['Bốc Banh Hên Xui', 1],
  ['Nhà Vô Địch Cuộc Đua Thỏ', 1],
  ['Xí Ngầu Bí Ẩn', 1],
  ['Vua Muôn Loài', 1],
  ['Sấp Ngửa Sân Đình', 2],
  ['Oẳn Tù Tì Cùng Chú Tễu', 2],
  ['Đĩa Sen Bí Ẩn', 2],
  ['Cung Thủ Hồng Tâm', 3],
  ['Loạt Sút Luân Lưu', 3],
  ['Hội Ném Vòng', 3],
]

export const GAMES: readonly Game[] = list.map(([name, zone], i) => ({ no: i + 1, name, zone }))
