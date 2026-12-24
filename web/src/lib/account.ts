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

const HEAD = /^(stt|tt|số tt|số thứ tự|mã.*|họ( và)? tên.*|họ( và)? (đệm|tên đệm|chữ lót)|họ|đệm|tên|tên đệm|chữ lót|tên học sinh|học sinh|giới tính|nam\/nữ|ngày sinh.*|năm sinh|lớp|ghi chú|dân tộc)$/i
const NAME_HEAD = /^(họ.*|tên|tên học sinh|học sinh)$/i
const GIVEN_HEAD = /^(tên|đệm|tên đệm|chữ lót)$/i
/** Không phải tên: để trống, số, mã học sinh, ngày sinh, tên lớp. */
const notName = (cell: string) => !cell || /^\S*\d\S*$/.test(cell) || /^lớp\s/i.test(cell)
const oneWord = (cell: string) => !/\s/.test(cell)

/** Mỗi dòng một em; chịu được số thứ tự, dòng trống và bảng dán từ Excel, kể cả khi họ và tên nằm ở hai cột. */
export function parseNames(text: string): string[] {
  let rows = text.split(/\r?\n/)
    .map(line => line.split('\t').map(c => c.replace(/\s+/g, ' ').trim().replace(/^(\d+(\s*[.)/:-]\s*|\s+)|[-•*+]\s*)(?=\p{L})/u, '')))
    .filter(cells => cells.some(Boolean))
  // một ô chỉ có chữ "Tên" hay "Họ" ở dòng đầu là tiêu đề; các dòng sau thì không xét, phòng khi trùng tên thật
  const head = rows[0]?.some(c => HEAD.test(c)) ? rows[0] : null
  if (head) rows = rows.slice(1)
  if (!rows.length) return []

  const width = Math.max(...rows.map(r => r.length)), column = (i: number) => rows.map(r => r[i] ?? '')
  const columns = Array.from({ length: width }, (_, i) => i)
  const filled = (i: number) => column(i).filter(c => !notName(c)).length >= rows.length / 2
  const main = (head ? columns.find(i => NAME_HEAD.test(head[i] ?? '')) : undefined) ?? columns.find(filled) ?? 0
  /** Cột kế bên có phải phần tên còn lại không, ví dụ "Nguyễn Minh" rồi tới "An". */
  const isRest = (i: number) => {
    if (head) return GIVEN_HEAD.test(head[i] ?? '')
    const cells = column(i).filter(Boolean)
    if (!filled(i) || !cells.every(c => !notName(c) && oneWord(c))) return false
    const values = new Set(cells.map(c => c.toLowerCase()))
    if (cells.length > 2 && values.size === 1) return false // cả lớp giống nhau thì là ghi chú
    return !(values.has('nữ') && values.size <= 2) && !(cells.length > 2 && [...values].every(v => v === 'nam' || v === 'nữ'))
  }
  let end = main + 1
  while (end < width && isRest(end) && (head || end === main + 1)) end++

  return rows.map(r => {
    const name = r.slice(main, end).filter(c => !notName(c)).join(' ')
    return name || (r.find(c => !notName(c)) ?? '')
  }).filter(Boolean)
}

/** Supabase bắt buộc có email. Đuôi `.invalid` không bao giờ là địa chỉ thật nên không gửi thư đi đâu được. */
export const EMAIL_SUFFIX = '@tinghe.invalid'
export const toEmail = (username: string) => normalizeUsername(username) + EMAIL_SUFFIX
