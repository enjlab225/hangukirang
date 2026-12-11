// 아래 띠 단추(지도·이동·엽전·소리)를 실제로 눌러 본다. 소리 끄기는 저장된다.
const { test, expect } = require('./fixtures');

const press = async (page, sel, testInfo) => { const l = page.locator(sel); if (testInfo.project.use.hasTouch) await l.tap(); else await l.click(); };

test('소리 단추를 누르면 꺼지고, 새로고침 뒤에도 꺼진 상태가 유지된다', async ({ page, game }, testInfo) => {
  await game.open({ live: true });
  await page.evaluate(() => __hg.closeSheet());
  const b = page.locator('#b-snd');
  await expect(b).toHaveAttribute('aria-pressed', 'true');
  await press(page, '#b-snd', testInfo);
  await expect(b).toHaveAttribute('aria-pressed', 'false');
  expect(await page.evaluate(() => __hg.S.soundOff)).toBe(true);
  await page.reload(); await game.open({ live: true });
  await expect(page.locator('#b-snd')).toHaveAttribute('aria-pressed', 'false');
  await press(page, '#b-snd', testInfo);
  await expect(page.locator('#b-snd')).toHaveAttribute('aria-pressed', 'true');
});

for (const [sel, name] of [['#b-map', '지도'], ['#b-coin', '엽전 지갑']]) {
  test(`${name} 단추를 누르면 창이 열리고 닫힌다`, async ({ page, game }, testInfo) => {
    await game.open({ live: true });
    await page.evaluate(() => __hg.closeSheet());
    await press(page, sel, testInfo);
    await expect.poll(() => page.evaluate(() => !!__hg.sheetOpen), { message: name + ' 창이 열려야 함' }).toBe(true);
    await expect(page.locator('#sheet')).toBeVisible();
    await expect(page.locator('#sheet')).toBeInViewport();
    await testInfo.attach(name, { body: await page.screenshot(), contentType: 'image/png' });
    await page.evaluate(() => __hg.closeSheet());
    await expect(page.locator('#sheet')).toBeHidden();
  });
}

test('이동 단추를 누르면 이동 방법 고르기가 펼쳐진다', async ({ page, game }, testInfo) => {
  await game.open({ live: true });
  await page.evaluate(() => __hg.closeSheet());
  await press(page, '#b-move', testInfo);
  await expect(page.locator('#b-move')).toHaveAttribute('aria-expanded', 'true');
});
