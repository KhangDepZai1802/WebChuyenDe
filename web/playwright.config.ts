import { defineConfig } from '@playwright/test'

process.loadEnvFile('.env.local')

export default defineConfig({
  testDir: './tests/e2e',
  globalSetup: './tests/e2e/setup.ts',
  timeout: 60_000,
  fullyParallel: true,
  expect: { timeout: 10_000 },
  workers: 3,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:3100', locale: 'vi-VN', channel: 'chrome', trace: 'retain-on-failure' },
  projects: [
    { name: 'chung', testIgnore: /giao-vien/ },
    // đếm cả lớp nên chạy sau cùng, từng bài một
    { name: 'giao-vien', testMatch: /giao-vien/, dependencies: ['chung'], fullyParallel: false, workers: 1 },
  ],
  webServer: { command: 'npm run dev -- -p 3100', url: 'http://localhost:3100/dang-nhap', reuseExistingServer: true, timeout: 120_000 },
})
