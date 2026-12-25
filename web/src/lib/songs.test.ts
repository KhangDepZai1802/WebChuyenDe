import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { findSong } from './songs'

let dir = ''
beforeEach(async () => { dir = await mkdtemp(join(tmpdir(), 'nhac-')) })
afterEach(() => rm(dir, { recursive: true }))

test('chưa chép nhạc thì không có bài nào', async () => {
  expect(await findSong('phong', dir)).toBeNull()
  expect(await findSong('phong', join(dir, 'khong-co'))).toBeNull()
})
test('đuôi tệp nào nghe được trên web cũng nhận, tệp khác thì bỏ qua', async () => {
  await writeFile(join(dir, 'phong.txt'), '')
  await writeFile(join(dir, 'phong-cu.mp3'), '')
  expect(await findSong('phong', dir)).toBeNull()
  await writeFile(join(dir, 'Phong.M4A'), '')
  await writeFile(join(dir, 'quang-truong.mp3'), '')
  expect(await findSong('phong', dir)).toBe('/music/Phong.M4A')
  expect(await findSong('quang-truong', dir)).toBe('/music/quang-truong.mp3')
})
