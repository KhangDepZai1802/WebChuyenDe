import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

try {
  process.loadEnvFile(fileURLToPath(new URL('./.env.local', import.meta.url)))
} catch {
  // chưa có khóa thì vẫn chạy được phần unit
}

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig({
  resolve: { alias: { '@': at('./src'), 'server-only': at('./tests/empty.ts') } },
  test: {
    projects: [
      { extends: true, test: { name: 'unit', include: ['src/**/*.test.ts'] } },
      // chung một cơ sở dữ liệu nên chạy lần lượt từng file
      { extends: true, test: { name: 'db', include: ['tests/db/**/*.test.ts'], fileParallelism: false, testTimeout: 30_000, hookTimeout: 60_000 } },
    ],
  },
})
