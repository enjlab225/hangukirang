// 이동: 실제 터치(모바일)·클릭(PC)으로 바닥을 누르면 아바타가 걸어간다. 걷는 구역 밖으로 나가지 않는다.
const { test, expect } = require('./fixtures');

test('바닥을 누르면 아바타가 그쪽으로 걸어간다(실제 입력)', async ({ page, game }, testInfo) => {
  await game.open({ live: true });
  await page.evaluate(() => __hg.closeSheet());
  await page.waitForTimeout(500);
  const start = await page.evaluate(() => ({ x: __hg.P.x, z: __hg.P.z, f: __hg.stats.frames }));
  // 아바타 앞쪽 바닥: 화면 가운데 위쪽 길(첫 화면에서 광장 판석)
  const vp = page.viewportSize();
  const at = { x: Math.round(vp.width / 2), y: Math.round(vp.height * 0.52) };
  const hit = await page.evaluate(([x, y]) => __hg.pick(x, y), [at.x, at.y]);
  expect(Array.isArray(hit), '누른 곳이 물건이 아니라 바닥이어야 함: ' + JSON.stringify(hit)).toBeTruthy();
  if (testInfo.project.use.hasTouch) await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y);
  // 게임은 한 프레임을 최대 0.05초로 친다(game.js frame). CI의 소프트웨어 WebGL은 초당 3프레임 안팎이라 실제 시간 10초로는 0.8m밖에 못 간다(#57 원인 분석).
  // 그래서 '실제 시간'이 아니라 '누른 뒤 게임 프레임 150개'를 기다린 뒤 같은 기준(1m 넘게 이동)으로 본다. 기준은 그대로다
  await expect.poll(async () => page.evaluate(s => __hg.stats.frames - s.f >= 150 || Math.hypot(__hg.P.x - s.x, __hg.P.z - s.z) > 1, start), { timeout: 90_000, message: '누른 뒤 게임 프레임 150개가 지나야 함' }).toBe(true);
  const moved = await page.evaluate(s => Math.hypot(__hg.P.x - s.x, __hg.P.z - s.z), start);
  expect(moved, '누른 뒤 아바타가 움직여야 함').toBeGreaterThan(1);
  const onWalk = await page.evaluate(() => __hg.inWalk(__hg.P.x, __hg.P.z));
  expect(onWalk).toBeTruthy();
});

test('여러 곳을 눌러 걸어도 걷는 구역 안에 머문다', async ({ game }) => {
  await game.open();
  const r = await game.eval(() => {
    const H = __hg, out = [];
    const W = innerWidth, Hh = innerHeight;
    const pts = [[.5, .45], [.2, .55], [.8, .55], [.5, .7], [.35, .4], [.65, .4]];
    for (const [fx, fy] of pts) {
      H.render(); const hit = H.pick(W * fx, Hh * fy);
      if (!Array.isArray(hit)) continue;
      H.tapGround(hit[0], hit[1]); for (let i = 0; i < 600 && H.P.path && H.P.path.length; i++) H.sim(1); H.sim(30);
      out.push({ at: [+H.P.x.toFixed(1), +H.P.z.toFixed(1)], on: H.inWalk(H.P.x, H.P.z) });
    }
    return out;
  });
  expect(r.length).toBeGreaterThan(2);
  expect(r.filter(p => !p.on), '걷는 구역 밖에 선 자리').toEqual([]);
});
