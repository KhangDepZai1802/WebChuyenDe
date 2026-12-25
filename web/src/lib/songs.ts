import 'server-only'
import { readdir } from 'node:fs/promises'
import { join } from 'node:path'

const DIR = join(/* turbopackIgnore: true */ process.cwd(), 'public', 'music'), KINDS = /\.(mp3|m4a|ogg|wav)$/i
/** Tệp nhạc do thầy cô tự chép vào `public/music`, không nằm trong kho mã. Chưa chép thì trả null. */
export async function findSong(name: 'quang-truong' | 'phong', dir = DIR): Promise<string | null> {
  const files = await readdir(dir).catch(() => [])
  const file = files.find(f => KINDS.test(f) && f.replace(KINDS, '').toLowerCase() === name)
  return file ? `/music/${encodeURIComponent(file)}` : null
}
