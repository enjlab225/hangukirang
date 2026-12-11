// 한국이랑 회귀 시험 설정. 실행: tests/e2e 에서 `npm test` (자세한 방법은 tests/README.md)
// 화면 두 가지: mobile(갤럭시 크기 384×832, 터치) · pc(1366×768, 마우스)
const { defineConfig } = require('@playwright/test');
const PORT = +process.env.PORT || 8799;
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];   // GPU 없는 CI에서도 WebGL이 돌게(소프트웨어 렌더링)
module.exports = defineConfig({
  testDir: './specs',
  timeout: 180_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : 3,
  retries: 0,   // 실패를 재시도로 덮지 않는다(불안정한 시험은 고쳐야 할 대상)
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }], ['json', { outputFile: 'test-results/results.json' }]],
  use: {
    baseURL: process.env.BASE_URL || `http://127.0.0.1:${PORT}`,
    launchOptions: { args: GL },
    screenshot: 'only-on-failure',
    trace: 'off',
    locale: 'ko-KR',
    timezoneId: 'Asia/Seoul',
  },
  projects: [
    { name: 'mobile', use: { viewport: { width: 384, height: 832 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 } },
    { name: 'pc', use: { viewport: { width: 1366, height: 768 }, isMobile: false, hasTouch: false, deviceScaleFactor: 1 } },
  ],
  webServer: process.env.BASE_URL ? undefined : {
    command: 'node serve.js',
    url: `http://127.0.0.1:${PORT}/seochon/`,
    reuseExistingServer: !process.env.CI,
    env: { PORT: String(PORT) },
  },
});
