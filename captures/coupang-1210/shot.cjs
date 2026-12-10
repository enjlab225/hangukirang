const { chromium, devices } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const p = await b.newPage({ ...devices['Galaxy S9+'] });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://127.0.0.1:8799/seochon/benefits', { waitUntil: 'networkidle' });
  await p.waitForSelector('.hgcp-item');
  await p.locator('#coupang').scrollIntoViewIfNeeded();
  await p.getByRole('button', { name: '보조배터리' }).click();
  await p.waitForSelector('text=[견본] 보조배터리 상품 1');
  const h = await p.locator('h2', { hasText: '쿠팡에서' }).boundingBox();
  await p.evaluate(y => window.scrollTo(0, y - 10), h.y + (await p.evaluate(() => scrollY)));
  await p.screenshot({ path: 'benefits-mobile-mock.png' });
  const a = p.locator('.hgcp-go').first();
  console.log(JSON.stringify({ items: await p.locator('.hgcp-item').count(), rel: await a.getAttribute('rel'), target: await a.getAttribute('target'),
    notice: await p.locator('.hgcp-notice').textContent(), asof: await p.locator('.hgcp-asof').textContent(), errs }));
  await b.close();
})();
