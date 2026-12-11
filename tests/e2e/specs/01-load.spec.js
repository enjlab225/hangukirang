// 로딩 · 첫 화면 · 기본 화면 배치 (PC·모바일 둘 다)
const fs = require('fs'), path = require('path');
const { test, expect } = require('./fixtures');
const BASE_THINGS = path.join(__dirname, '..', 'baseline', 'things.json');

test('도시 선택 화면이 열리고 서촌이랑으로 들어가는 링크가 있다', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('a[href*="seochon"]').first()).toBeVisible();
});

test('서촌이랑이 열리고 게임이 준비된다(실패 안내 없음)', async ({ page, game }) => {
  await game.open({ live: true });
  await expect(page.locator('#world')).toBeVisible();
  await expect(page.locator('#fail')).toBeHidden();
  // 아래 띠 단추 4개(지도·이동·엽전·소리)가 화면 안에 보인다
  for (const id of ['#b-map', '#b-move', '#b-coin', '#b-snd']) {
    const b = page.locator(id);
    await expect(b).toBeVisible();
    await expect(b).toBeInViewport({ ratio: 1 });
  }
  // WebGL 문맥이 살아 있고 실제로 무언가를 그린다
  const gl = await page.evaluate(() => ({ lost: __hg.glLost, calls: (__hg.render(), __hg.drawCalls()) }));
  expect(gl.lost).toBeFalsy();
  expect(gl.calls).toBeGreaterThan(10);
  await game.shot('첫 화면');
});

test('가로로 넘치는 화면이 없다(가로 스크롤 없음)', async ({ page, game }) => {
  await game.open({ live: true });
  const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  expect(o.sw).toBeLessThanOrEqual(o.cw);
});

test('기준선: 눌러 볼 수 있는 물건이 사라지지 않는다', async ({ game }) => {
  await game.open();
  const ids = await game.eval(() => __hg.things.map(t => t.id).sort());
  if (process.env.UPDATE_BASELINE === '1') {
    fs.writeFileSync(BASE_THINGS, JSON.stringify(ids, null, 1) + '\n');
    test.info().annotations.push({ type: '기준선 갱신', description: ids.length + '개' });
    return;
  }
  const base = JSON.parse(fs.readFileSync(BASE_THINGS, 'utf8'));
  const missing = base.filter(id => !ids.includes(id));
  // 물건을 일부러 없앴다면 PR에 이유를 적고 기준선을 갱신한다(npm run baseline). 몰래 사라지면 실패
  expect(missing, '기준선에 있었는데 사라진 물건').toEqual([]);
  test.info().annotations.push({ type: '물건 수', description: `지금 ${ids.length} · 기준선 ${base.length} · 새로 생김 ${ids.filter(i => !base.includes(i)).length}` });
});

test('밤 화면으로 바꿔도 오류 없이 그린다', async ({ game }) => {
  await game.open();
  await game.eval(() => { __hg.town.setPreview(true); __hg.step(30); });
  expect(await game.eval(() => __hg.town.isNight())).toBeTruthy();
  await game.shot('밤 화면');
  await game.eval(() => { __hg.town.setPreview(false); __hg.step(30); });
});
