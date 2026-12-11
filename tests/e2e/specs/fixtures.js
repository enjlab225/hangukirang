// 회귀 시험 공용 도구
// - 모든 시험은 끝날 때 '페이지 오류 · 콘솔 오류 · 실패한 요청'을 자동 검사한다(검사를 끄는 옵션 없음).
// - game.open(): 서촌이랑을 ?qa=1 로 열고, 게임 준비(__hg)까지 기다린 뒤 window.Q 도구를 얹는다.
//   Q 도구는 tools/qa/qa-lib.js와 같은 방식(물건까지 실제로 걸어가 누르기, 창 단추 누르기)이다.
const base = require('@playwright/test');
const { expect } = base;

const READY_MS = +process.env.READY_MS || 60_000;     // 게임 준비 최대 대기(소프트웨어 WebGL 기준). 실제 걸린 시간은 보고서에 남긴다
// 이 작업 환경처럼 외부 CDN(글꼴)이 막힌 곳에서만 ALLOW_EXTERNAL_FAIL=1 로 외부 글꼴 실패를 '기록만' 한다. CI에서는 켜지 않는다.
const ALLOW_EXTERNAL_FAIL = process.env.ALLOW_EXTERNAL_FAIL === '1';
// 운영에서 Worker가 비공개 KV로 내주는 경로. 정적 서버로 시험할 때만 404를 허용한다(BASE_URL로 실제 주소를 시험할 때는 허용 안 함)
const WORKER_ONLY = process.env.BASE_URL ? null : /\/(audio|api)\//;

const INJ = () => {
  const H = __hg; H.pause(); H.setInstantWarp(true);
  const Q = window.Q = { ev: [], hints: [] };
  H.hooks.on.push((n, a) => Q.ev.push(n + (a && typeof a !== 'object' ? ':' + a : (a && a.id ? ':' + a.id : ''))));
  const hintEl = document.querySelector('#hint');
  if (hintEl) new MutationObserver(() => { const t = hintEl.textContent; if (t && Q.hints[Q.hints.length - 1] !== t) Q.hints.push(t); }).observe(hintEl, { childList: true, characterData: true, subtree: true });
  Q.sim = n => H.sim(n);
  Q.act = (id, max = 60 * 300) => { const t = H.things.find(x => x.id === id); if (!t) return 'NOTHING ' + id; if (t.enabled && !t.enabled()) return 'OFF ' + id; let a = 0; const o = t.act; t.act = function () { a++; t.act = o; return o.apply(this, arguments); }; H.activate(id); for (let i = 0; i < max && !a; i += 10) H.sim(10); H.sim(20); return a ? 'ok' : 'NOREACH ' + id + ' at ' + H.P.x.toFixed(1) + ',' + H.P.z.toFixed(1) + ' mode ' + H.P.mode; };
  Q.btns = () => [...document.querySelectorAll('#sheet button, #ctx button')].filter(b => b.offsetParent).map(b => b.textContent.trim());
  Q.click = re => { const r = new RegExp(re); const b = [...document.querySelectorAll('#sheet button, #ctx button')].filter(b => b.offsetParent && !b.disabled && r.test(b.textContent.trim())); if (!b.length) return 'NOBTN ' + re + ' have: ' + Q.btns().join('|'); b[0].click(); H.sim(10); return 'ok ' + b[0].textContent.trim(); };
  Q.state = () => ({ sheet: H.sheetOpen, mode: H.P.mode, seat: H.P.seat && H.P.seat.id, indoor: H.indoor && (H.indoor.id || true), x: +H.P.x.toFixed(1), z: +H.P.z.toFixed(1), btns: Q.btns().slice(0, 12), hint: Q.hints.slice(-3), ev: Q.ev.slice(-6) });
  Q.rep = (re, n) => { let k = 0; for (; k < n; k++) { const r = Q.click(re); if (!/^ok/.test(r)) break; H.sim(30); } return k; };
  Q.done = id => (H.town.daily.today().find(m => m.id === id) || {}).done;
  Q.coins = () => H.S.coins;
};

const test = base.test.extend({
  // 모든 시험에 자동으로 붙는 오류 수집 + 끝날 때 검사
  watch: [async ({ page }, use, testInfo) => {
    const w = { pageErrors: [], consoleErrors: [], badRequests: [], externalFails: [], allowedFails: [] };
    page.on('pageerror', e => w.pageErrors.push(e.message + (e.stack ? ' @ ' + e.stack.split('\n')[1] : '')));
    page.on('console', m => {
      if (m.type() !== 'error') return;
      const t = m.text();
      if (/^Failed to load resource/.test(t)) return;   // 어느 요청이 실패했는지는 아래 요청 검사가 주소와 함께 잡는다
      w.consoleErrors.push(t);
    });
    const sameOrigin = u => { try { return new URL(u).origin === new URL(page.url() || testInfo.project.use.baseURL).origin || new URL(u).hostname === '127.0.0.1'; } catch (e) { return false; } };
    const failed = (url, why) => {
      if (/^(data|blob):/.test(url)) return;
      if (sameOrigin(url)) { if (WORKER_ONLY && WORKER_ONLY.test(new URL(url).pathname)) w.allowedFails.push(why + ' ' + url); else w.badRequests.push(why + ' ' + url); }
      else if (ALLOW_EXTERNAL_FAIL) w.externalFails.push(why + ' ' + url); else w.badRequests.push(why + ' ' + url);
    };
    page.on('requestfailed', r => { const f = r.failure(); if (f && /ERR_ABORTED/.test(f.errorText)) return; failed(r.url(), f ? f.errorText : 'failed'); });   // 페이지를 닫거나 이동하며 끊은 요청(ERR_ABORTED)은 실패가 아니다
    page.on('response', r => { if (r.status() >= 400) failed(r.url(), String(r.status())); });
    await use(w);
    const note = (type, list) => list.length && testInfo.annotations.push({ type, description: list.slice(0, 10).join('\n') });
    note('외부 요청 실패(기록만, ALLOW_EXTERNAL_FAIL=1)', w.externalFails);
    note('Worker 전용 경로 404(정적 서버라 정상)', w.allowedFails);
    expect.soft(w.pageErrors, '페이지 오류(잡히지 않은 예외)').toEqual([]);
    expect.soft(w.consoleErrors, '콘솔 오류').toEqual([]);
    expect.soft(w.badRequests, '실패한 요청(4xx·5xx·끊김)').toEqual([]);
  }, { auto: true }],

  game: async ({ page }, use, testInfo) => {
    let failNow; const firstError = new Promise(r => { failNow = r; });
    page.on('pageerror', e => failNow(e.message));
    const g = {
      readyMs: null,
      async open(opts = {}) {
        const path = opts.path || '/seochon/?qa=1';
        if (opts.init) await page.addInitScript(opts.init, opts.initArg);
        const t0 = Date.now();
        await page.goto(path, { waitUntil: 'load', timeout: READY_MS });
        // 준비 전에 잡히지 않은 예외가 나면 60초를 기다리지 않고 바로 실패(오류 내용을 그대로 보여 준다)
        const ready = page.waitForFunction(() => window.__hg && __hg.things && __hg.things.length > 0, null, { timeout: READY_MS });
        const crash = firstError.then(m => { throw new Error('게임 준비 중 페이지 오류: ' + m); });
        crash.catch(() => {});
        await Promise.race([ready, crash]);
        g.readyMs = Date.now() - t0;
        testInfo.annotations.push({ type: '게임 준비 시간(ms)', description: String(g.readyMs) });
        if (opts.live) return g;   // 실제 시간으로 돌게 두기(입력·화면 시험)
        await page.evaluate(INJ);
        await page.evaluate(() => __hg.closeSheet());
        return g;
      },
      // Q 도구 한 단계 실행. 실패 문자열(NOTHING/OFF/NOREACH/NOBTN)이면 바로 시험 실패
      async step(expr) {
        const r = await page.evaluate(expr);
        if (typeof r === 'string' && /^(NOTHING|OFF|NOREACH|NOBTN)/.test(r)) {
          const st = await page.evaluate(() => Q.state());
          throw new Error(`단계 실패: ${expr} → ${r}\n상태: ${JSON.stringify(st)}`);
        }
        return r;
      },
      async steps(list) { for (const s of list) await g.step(s); },
      eval: (fn, arg) => page.evaluate(fn, arg),
      async shot(name) { await page.evaluate(() => window.__hg && __hg.render()); await testInfo.attach(name, { body: await page.screenshot(), contentType: 'image/png' }); },
    };
    await use(g);
  },
});

module.exports = { test, expect, INJ };
