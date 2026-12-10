// 오픈 전 점검: __hg.things 전부를 아이템마다 새 컨텍스트에서 activate(384×832). 사용: node tools/qa/load-check.js 로 ids.json을 만들고(또는 직접), U=<주소>?qa=1 NIGHT=1 W=4 I=0 node things-sweep.js
const { chromium } = require('playwright');
const fs = require('fs');
const URL = process.env.U || 'http://127.0.0.1:8799/seochon/?qa=1';
const NIGHT = process.env.NIGHT === '1';
const ids = JSON.parse(fs.readFileSync('ids.json'));
const W = +process.env.W || 4, me = +process.env.I || 0;
fs.mkdirSync('shots', { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  const out = [];
  for (let k = me; k < ids.length; k += W) {
    const id = ids[k]; const errs = [];
    const ctx = await b.newContext({ viewport: { width: 384, height: 832 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const p = await ctx.newPage();
    p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    p.on('pageerror', e => errs.push('PAGEERR: ' + e.message));
    let r;
    try {
      await p.goto(URL, { waitUntil: 'load', timeout: 60000 });
      await p.waitForFunction(() => window.__hg && __hg.things.length, null, { timeout: 30000 });
      await p.waitForTimeout(300);
      r = await p.evaluate(async ([id, night]) => {
        const H = __hg; H.pause(); H.setInstantWarp(true);
        if (night) H.town.setPreview(true);
        const t = H.things.find(t => t.id === id); if (!t) return { st: 'missing' };
        let acted = 0, actErr = null; const orig = t.act;
        t.act = function () { acted++; try { return orig.apply(this, arguments); } catch (e) { actErr = e.message + ' @ ' + (e.stack || '').split('\n')[1]; } };
        const en = (() => { try { return t.enabled(); } catch (e) { return 'ERR ' + e.message; } })();
        const runUntil = n => { for (let i = 0; i < n && !acted; i += 30) H.sim(30); };
        const ui = () => ({ sheet: H.sheetOpen, indoor: H.indoor && (H.indoor.id || H.indoor.key || true), mode: H.P.mode });
        const before = ui(), start = { x: H.P.x, z: H.P.z };
        H.activate(id); runUntil(60 * 90);
        let how = acted ? 'walk' : null;
        if (!acted) { H.tp(t.ax, t.az, H.P.h); H.activate(id); runUntil(60 * 20); if (acted) how = 'tp'; }
        H.sim(60);
        const vis = [...document.querySelectorAll('body *')].filter(e => { const s = getComputedStyle(e); return e.offsetParent && s.visibility !== 'hidden' && +s.opacity > 0 && e.children.length === 0 && e.innerText && e.innerText.trim(); }).map(e => e.innerText.trim()).join(' | ').slice(0, 600);
        return { st: acted ? 'ok' : 'noact', how, en, actErr, before, after: ui(), dist: Math.round(Math.hypot(H.P.x - start.x, H.P.z - start.z)), ui: vis };
      }, [id, NIGHT]);
      await p.evaluate(() => { __hg.step(1); });
      await p.screenshot({ path: `shots/${(NIGHT?'n_':'')}${id.replace(/[^a-z0-9_-]/gi, '_')}.png` });
    } catch (e) { r = { st: 'crash', e: e.message.slice(0, 300) }; }
    r.id = id; r.errs = errs.filter(x => !/GPU stall|cdn\.jsdelivr/.test(x));
    out.push(r); console.log(JSON.stringify({ id, st: r.st, how: r.how, en: r.en, actErr: r.actErr, errs: r.errs.length }));
    await ctx.close();
  }
  fs.writeFileSync(`res_${NIGHT?'n':'d'}_${me}.json`, JSON.stringify(out, null, 1));
  await b.close();
})();
