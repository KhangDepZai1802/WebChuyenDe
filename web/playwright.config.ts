import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  workers: 3,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:3100', locale: 'vi-VN', trace: 'retain-on-failure' },
  webServer: { command: 'npm run dev -- -p 3100', url: 'http://localhost:3100/dang-nhap', reuseExistingServer: true, timeout: 120_000 },
})
