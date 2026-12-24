// Chụp ảnh bản đồ nhỏ từ bản đồ 3D và ghi lại vị trí 11 gian. Cần: npm run dev -- -p 3100, và Supabase cục bộ.
// Chạy: npm run anh-ban-do
import { writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'
import sharp from 'sharp'
import { admin, PASSWORD, person } from '../tests/helpers'

const name = 'chup' + Date.now().toString(36), em = await person(name, 'Chụp ảnh'), browser = await chromium.launch({ channel: 'chrome' })
const spots: Record<string, number[][]> = {}
try {
  for (const [shape, width, height] of [['ngang', 1120, 700], ['doc', 520, 940]] as const) {
    const page = await browser.newPage({ viewport: { width, height }, baseURL: 'http://localhost:3100' })
    await page.goto('/dang-nhap', { waitUntil: 'networkidle' })
    await page.getByLabel('Tên đăng nhập').fill(name)
    await page.getByLabel('Mật khẩu', { exact: true }).fill(PASSWORD)
    await page.keyboard.press('Enter')
    await page.waitForURL('/')
    await page.goto('/dev/ban-do?anh')
    await page.locator('[data-ready=true]').waitFor({ state: 'attached' })
    await page.waitForTimeout(1500)
    // tâm mặt gian nằm dưới nhãn một chút
    spots[shape] = await page.locator('.pin b').evaluateAll((list, [w, h]) => list.map(b => { const r = b.getBoundingClientRect(); return [(r.x + r.width / 2) / w, (r.y + r.height / 2) / h].map(v => +(v * 100).toFixed(1)) }), [width, height])
    await page.addStyleTag({ content: '.pin, nextjs-portal { display: none !important }' })
    const png = await page.locator('[data-fair]').screenshot()
    await sharp(png).webp({ quality: 82 }).toFile(`public/images/mini-map-${shape}.webp`)
  }
} finally {
  await browser.close()
  await admin.auth.admin.deleteUser(em.id)
}
writeFileSync('src/ui/miniMapSpots.ts', `// Tạo tự động bởi scripts/shoot-mini-map.ts: vị trí nhãn 11 gian, phần trăm [ngang, dọc] của ảnh\nexport const SPOTS = {\n${Object.entries(spots).map(([k, v]) => `  ${k}: [${v.map(p => `[${p.join(', ')}]`).join(', ')}],`).join('\n')}\n}\n`)
