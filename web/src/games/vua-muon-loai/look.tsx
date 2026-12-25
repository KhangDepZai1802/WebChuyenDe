import { HUES } from '@/games/xi-ngau/look'
import type { TallyRow } from '@/stall/TallyBoard'

export const NAMES = ['Capybara', 'Cá sấu', 'Hươu cao cổ', 'Khỉ đột', 'Sư tử', 'Rắn'] as const
/** Tên đứng giữa câu. */
export const small = (i: number) => NAMES[i][0].toLowerCase() + NAMES[i].slice(1)
// eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh rất nhỏ, chụp từ model
export const Face = ({ i }: { i: number }) => <img src={`/images/vua-muon-loai/${i + 1}.webp`} alt="" width={144} height={144} />
export const RACERS: TallyRow[] = HUES.map(([color, deep], i) => ({ name: String(i + 1), label: `${NAMES[i]} số ${i + 1}`, color, deep, ink: i === 2 ? '#4a2f00' : undefined, badge: <Face i={i} /> }))
