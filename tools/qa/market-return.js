// 지도 '통인시장 입구로' 복귀 버튼을 실제 클릭으로 눌러 도착 위치를 잰다(낮/밤). QA 시작 위치를 임의로 바꾸지 않는다.
// 사용: PW=<playwright-core 경로> node tools/qa/market-return.js  (서버: python3 -m http.server 8799)
const { chromium } = require(process.env.PW || 'playwright-core');
const base = process.env.U || 'http://127.0.0.1:8799/seochon/?qa=1';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
  let bad = 0;
  for (const night of [0, 1]) {
    const ctx = await b.newContext({ viewport: { width: 384, height: 832 }, isMobile: true, hasTouch: true }); const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/jsdelivr|ERR_|Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await p.goto(base + (night ? '&night=1' : ''), { waitUntil: 'load', timeout: 120000 });
    await p.waitForFunction(() => window.__hg && __hg.things.length, null, { timeout: 120000 });
    await p.evaluate(() => __hg.setInstantWarp(true));   // 페이드 대기만 생략. 좌표 변환은 그대로 거친다
    await p.screenshot({ path: `/tmp/ret-${night}-0start.png` });
    await p.locator('#b-map').click(); await p.waitForTimeout(500);
    console.log('buttons', JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('#sheet button')].map(b => b.textContent.trim())))); await p.getByRole('button', { name: '전국 지도' }).click(); await p.waitForTimeout(500);
    const btn = p.getByRole('button', { name: '통인시장 입구로' }); const has = await btn.count();
    if (!has) { console.log('night', night, 'NOBTN'); bad++; await ctx.close(); continue; }
    await btn.first().click(); await p.waitForTimeout(800);
    const r = await p.evaluate(() => { const H = __hg; return { x: +H.P.x.toFixed(2), z: +H.P.z.toFixed(2), h: +H.P.h.toFixed(2), mode: H.P.mode, inWalk: H.inWalk(H.P.x, H.P.z), ret: HG.data.returns.map(r => [r.id, +r.x.toFixed(2), +r.z.toFixed(2)]), zone: H.zoneName ? H.zoneName(H.P.x, H.P.z) : null }; });
    await p.screenshot({ path: `/tmp/ret-${night}-1market.png` });
    console.log(night ? '밤' : '낮', JSON.stringify(r), 'errs', JSON.stringify(errs));
    if (!r.inWalk || r.mode !== 'free' || errs.length) bad++;
    await ctx.close();
  }
  await b.close(); console.log(bad ? 'FAIL' : 'PASS'); process.exit(bad ? 1 : 0);
})();
