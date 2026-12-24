const MAX = 20

/** Bỏ dấu và đổi sang chữ thường. */
export const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/[đĐ]/g, 'd').toLowerCase()

export const normalizeUsername = (s: string) => plain(s).replace(/\s+/g, '')

export const isValidUsername = (s: string) => /^[a-z0-9.]{3,20}$/.test(s)

export const isValidPassword = (s: string) => s.length >= 6 && s.length <= 72

export function suggestUsername(name: string, taken: Set<string>): string {
  const words = plain(name).replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean)
  let base = words.slice(-2).join('').slice(0, MAX) || 'hocsinh'
  if (base.length < 3) base = 'hs' + base
  if (!taken.has(base)) return base
  for (let n = 2; ; n++) {
    const s = base.slice(0, MAX - String(n).length) + n
    if (!taken.has(s)) return s
  }
}

const WORDS = ['meocon', 'cuncon', 'thotrang', 'gautruc', 'voicon', 'nghecon', 'canhcut', 'cavang', 'ruacon', 'ongmat', 'bocau', 'socnau',
  'taodo', 'chuoi', 'xoai', 'duahau', 'dautay', 'camsanh', 'dualuoi', 'mangcut', 'khethom', 'nhanlong', 'oihong', 'maptim']

const random = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32

export function suggestPassword(rand: () => number = random): string {
  return WORDS[Math.floor(rand() * WORDS.length)] + String(Math.floor(rand() * 1000)).padStart(3, '0')
}

/** Mỗi dòng một em; chịu được số thứ tự, dòng trống và các cột dán từ Excel. */
export function parseNames(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map(line => line
      .split('\t')
      .map(cell => cell.trim().replace(/^(\d+\s*[.)/:-]?|[-•*+])\s*/, '').replace(/\s+/g, ' ').trim())
      .find(Boolean) ?? '')
    .filter(Boolean)
}

/** Supabase bắt buộc có email. Đuôi `.invalid` không bao giờ là địa chỉ thật nên không gửi thư đi đâu được. */
export const EMAIL_SUFFIX = '@tinghe.invalid'
export const toEmail = (username: string) => normalizeUsername(username) + EMAIL_SUFFIX
