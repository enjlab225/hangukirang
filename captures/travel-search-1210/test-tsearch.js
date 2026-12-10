// 상단 여행이랑 검색창 시험: 위치(i·엽전 사이), 준비 중 안내, 키 입력이 캐릭터를 움직이지 않는지, 주소 설정 시 새 창 주소
const { open } = require('./lib');
const OUT = process.env.HG_OUT || 'C:/hgtest/out';
const fs = require('fs'); fs.mkdirSync(OUT, { recursive: true });
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
(async () => {
  for (const vp of [{ width: 384, height: 832 }, { width: 412, height: 915 }, { width: 360, height: 780 }]) {
    const { browser, page, errors } = await open({ save: null, vp });
    await page.waitForTimeout(1200);
    const r = await page.evaluate(() => {
      const b = s => document.querySelector(s).getBoundingClientRect();
      return { s: b('#ysearch'), a: b('#about'), c: b('#cheer') };
    });
    ok(r.s.left >= r.a.right - 1 && r.s.right <= r.c.left + 1, `${vp.width}: 검색창이 i(${r.a.right|0})와 엽전(${r.c.left|0}) 사이 ${r.s.left|0}~${r.s.right|0}`);
    ok(r.s.width >= 200, `${vp.width}: 검색창 폭 ${r.s.width|0}px`);
    if (vp.width === 384) {
      await page.screenshot({ path: OUT + '/ysearch_idle.png' });
      // 입력 중 W·A·S·D가 캐릭터를 움직이지 않음
      const p0 = await page.evaluate(() => JSON.stringify(window.__hg.keys));
      await page.tap('#ysearch-q');
      await page.keyboard.down('KeyW'); await page.waitForTimeout(200); const held = await page.evaluate(() => JSON.stringify(window.__hg.keys)); await page.keyboard.up('KeyW'); ok(!/"u":true/.test(held), '입력창에서 W를 누르고 있어도 이동 키 안 눌림 ' + held); await page.fill('#ysearch-q', ''); await page.keyboard.type('wasd 경복궁', { delay: 30 });
      await page.waitForTimeout(400);
      const val = await page.inputValue('#ysearch-q');
      ok(val === 'wasd 경복궁', '글자가 그대로 들어감: ' + val);
      const p1 = await page.evaluate(() => JSON.stringify(window.__hg.keys));
      ok(p0 === p1, '입력 중 캐릭터 그대로 ' + p0 + ' → ' + p1);
      await page.screenshot({ path: OUT + '/ysearch_typing.png' });
      await page.tap('#ysearch button');
      await page.waitForTimeout(300);
      const m = await page.evaluate(() => ({ t: document.querySelector('#ysearch-msg').textContent, on: document.querySelector('#ysearch-msg').classList.contains('show') }));
      ok(m.on && /준비 중/.test(m.t), '주소 없을 때 준비 중 안내: ' + m.t);
      ok(!errors.some(e => /popup/.test(e)), '주소 없을 때 새 창 안 열림');
      await page.screenshot({ path: OUT + '/ysearch_soon.png' });
    }
    ok(errors.filter(e => !/404/.test(e)).length === 0, `${vp.width}: 오류 없음 ` + errors.join(' | '));
    await browser.close();
  }
  // 주소를 설정했을 때: 검색어가 붙은 https 주소로 새 창이 열린다(실제 사이트 대신 같은 서버의 빈 주소)
  {
    const { browser, page, errors } = await open({ save: null, vp: { width: 384, height: 832 },
      before: p => p.addInitScript(() => { window.YEOHAENG = { name: '여행이랑', url: 'https://example.com/search', param: 'q', extra: { from: 'hangukirang' }, notice: '' }; }) });
    await page.route('https://example.com/**', r => r.fulfill({ status: 200, body: 'ok' }));
    await page.waitForTimeout(800);
    await page.tap('#ysearch-q'); await page.keyboard.type('통인시장');
    const [pop] = await Promise.all([page.context().waitForEvent('page'), page.tap('#ysearch button')]);
    const u = pop.url();
    ok(u === 'https://example.com/search?q=%ED%86%B5%EC%9D%B8%EC%8B%9C%EC%9E%A5&from=hangukirang', '새 창 주소: ' + u);
    const bad = await page.evaluate(() => window.__ysearch.target.call(null, 'x'));
    ok(/^https:/.test(bad), 'https 주소만 만든다');
    await browser.close();
  }
  console.log(fail ? `실패 ${fail}` : '모두 통과'); process.exit(fail ? 1 : 0);
})();
