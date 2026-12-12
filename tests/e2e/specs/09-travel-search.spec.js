// 여행이랑 검색창(Issue #63): 상황별 추천 문구가 바뀌고, 입력 중에는 멈추고, 누르면 조건(q·region)을 넘긴다.
// 여행이랑 운영 주소는 아직 없다(대표 결정 전). 시험에서만 https 시험 주소를 넣고 window.open을 가로채 넘긴 주소를 확인한다.
const { test, expect } = require('./fixtures');

const tap = async (page, sel, testInfo) => { const l = page.locator(sel); if (testInfo.project.use.hasTouch) await l.tap(); else await l.click(); };

test('추천 문구가 몇 초마다 바뀌고, 검색창을 누르거나 글자를 치는 동안은 멈춘다', async ({ page, game }) => {
  await game.open({ live: true });
  await page.evaluate(() => __hg.closeSheet());
  const ph = () => page.locator('#ysearch-q').getAttribute('placeholder');
  const first = await ph();
  expect(first).toBeTruthy();
  await expect.poll(ph, { timeout: 15_000, message: '4초쯤 뒤 문구가 바뀌어야 함' }).not.toBe(first);
  await page.locator('#ysearch-q').focus();
  const held = await ph();
  await page.waitForTimeout(9_000);
  expect(await ph(), '검색창을 누른 동안 문구가 그대로여야 함').toBe(held);
  await page.locator('#ysearch-q').fill('경복');
  await page.locator('#ysearch-q').blur();
  await page.waitForTimeout(9_000);
  expect(await ph(), '글자가 들어 있는 동안 문구가 그대로여야 함').toBe(held);
});

test('밤에는 밤 추천 문구, 낮에는 낮 추천 문구가 나온다', async ({ page, game }) => {
  await game.open({ live: true });
  const night = await page.evaluate(() => { HG.townApi.setPreview(true); const s = new Set(); for (let i = 0; i < 12; i++) { __ysearch.showTip(); s.add(__ysearch.tip()); } return [...s]; });
  expect(night).toContain('서촌 밤 산책 코스');
  expect(night).not.toContain('아이와 서촌 나들이');
  const day = await page.evaluate(() => { HG.townApi.setPreview(false); const s = new Set(); for (let i = 0; i < 12; i++) { __ysearch.showTip(); s.add(__ysearch.tip()); } return [...s]; });
  expect(day).toContain('아이와 서촌 나들이');
  expect(day).not.toContain('서촌 밤 산책 코스');
});

test('글자 없이 돋보기를 누르면 보이던 추천 문구와 지역(seochon)을 새 창 주소로 넘긴다', async ({ page, game }, testInfo) => {
  await game.open({ live: true });
  await page.evaluate(() => { __hg.closeSheet(); window.__opened = []; window.open = (u, t, f) => { window.__opened.push([u, t, f]); return null; }; __ysearch.config.url = 'https://trip.example/'; });
  // 느린 CI(초당 몇 프레임)에서는 tip을 읽고 누르기까지 4초가 넘을 수 있어, 이 시험에서는 순환 타이머를 멈추고 '보이던 문구'를 고정한다
  const tip = await page.evaluate(() => { clearInterval(__ysearch.tipTimer); return __ysearch.tip(); });
  expect(await page.locator('#ysearch-q').getAttribute('placeholder')).toBe(tip);
  await tap(page, '#ysearch button[type=submit]', testInfo);
  const [[u, t, f]] = await page.evaluate(() => window.__opened);
  const url = new URL(u);
  expect(url.searchParams.get('q')).toBe(tip);
  expect(url.searchParams.get('region')).toBe('seochon');
  expect(t).toBe('_blank'); expect(f).toContain('noopener');   // 새 창: 게임 화면·진행은 그대로 남는다
  // 직접 친 글자가 있으면 그 글자를 넘긴다
  await page.locator('#ysearch-q').fill('아이와 서촌 1박2일');
  await page.locator('#ysearch-q').press('Enter');
  const last = await page.evaluate(() => window.__opened.at(-1)[0]);
  expect(new URL(last).searchParams.get('q')).toBe('아이와 서촌 1박2일');
});

test('여행이랑 주소가 비어 있으면 어디로도 나가지 않고 준비 중 안내만 뜬다', async ({ page, game }, testInfo) => {
  await game.open({ live: true });
  await page.evaluate(() => { __hg.closeSheet(); window.__opened = []; window.open = u => { window.__opened.push(u); return null; }; });
  await tap(page, '#ysearch button[type=submit]', testInfo);
  await expect(page.locator('#ysearch-msg')).toHaveClass(/show/);
  await expect(page.locator('#ysearch-msg')).toContainText('준비 중');
  expect(await page.evaluate(() => window.__opened.length)).toBe(0);
});
