// 대상 가상 상점(편의점·서촌탕·천원숍) 흔적 조사
const { chromium } = require('playwright');
const U = process.env.U || 'http://127.0.0.1:8799/seochon/?qa=1';
const OUT = process.env.OUT || 'probe';
const vp = process.env.PC ? { width: 1366, height: 768 } : { width: 384, height: 832 };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: vp, isMobile: !process.env.PC, hasTouch: !process.env.PC }); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/jsdelivr|ERR_|404/.test(m.text())) errs.push(m.text()); });
  await p.goto(U, { waitUntil: 'load', timeout: 120000 }); await p.waitForFunction(() => window.__hg && __hg.things.length, null, { timeout: 120000 });
  const r = await p.evaluate(() => {
    const H = __hg, D = HG.data, RE = /편의점24|서촌 편의점|서촌탕|천원숍|온탕/;
    const ids = ['mart', 'bath', 'thousand'];
    const out = {};
    out.things = H.things.filter(t => RE.test((t.label || '') + (t.aria || '')) || ids.some(i => t.room === i || (t.id || '').indexOf(i) === 0)).map(t => ({ id: t.id, label: t.label, room: t.room, x: t.x && +t.x.toFixed(1), z: t.z && +t.z.toFixed(1), en: t.enabled ? !!t.enabled() : true }));
    out.places = D.places.filter(p => ids.includes(p.id) || ids.includes(p.partner)).map(p => ({ id: p.id, hidden: !!p.hidden, nomap: !!p.nomap }));
    out.shops = D.shops.filter(s => ids.includes(s.partner)).map(s => ({ p: s.partner, x: s.x, blank: !!s.blank }));
    out.interiors = ids.map(i => ({ id: i, exists: !!D.interiors[i], closed: D.interiors[i] && !!D.interiors[i].closed, IN: !!(H.IN && H.IN[i]), room: !!(H.rooms && H.rooms[i]) }));
    out.seats = D.seats.filter(s => /천원숍|서촌탕|편의점/.test(s.label || '')).map(s => s.id + ':' + s.label);
    // 장면 속 간판 글자(캔버스 텍스처) 찾기: userData/ name 탐색
    const names = []; H.scene.traverse(o => { let n = o.name || ''; try { n += ' ' + Object.values(o.userData || {}).filter(v => typeof v === 'string').join(' '); } catch (e) {} if (RE.test(n)) names.push(o.type + ':' + n.slice(0, 80)); });
    out.sceneNames = names.slice(0, 30);
    // 장면 안 메쉬 중 벤치 자리 근처
    const near = (x, z) => { let c = 0; H.scene.traverse(o => { if (!o.isMesh) return; const v = o.getWorldPosition(new o.position.constructor()); if (Math.hypot(v.x - x, v.z - z) < 1.2) c++; }); return c; };
    out.nearBench = { thousand: near(-52.7, 8.05), bath: near(-106.9, -0.72), mart: near(-56.3, -0.72) };
    const daily = (D.daily && D.daily.pool || []).filter(m => (t => RE.test(t) || ids.some(i => t.indexOf('"' + i + '"') >= 0))(JSON.stringify(m, (k, v) => (v && v.isObject3D) ? undefined : v))).map(m => m.id);
    out.daily = daily;
    out.monthly = (D.monthly.missions || []).filter(m => RE.test(JSON.stringify(m, (k, v) => (v && v.isObject3D) ? undefined : v))).map(m => m.id);
    out.coupons = HG.coupons ? 'present' : 'n/a';
    out.ruleOpen = D.placeRules ? ids.map(i => i + ':' + (D.placeRules[i] && D.placeRules[i].open)) : null;
    out.bodyText = RE.test(document.body.innerText) ? document.body.innerText.match(new RegExp('.{0,30}(' + RE.source + ').{0,30}', 'g')) : [];
    return out;
  });
  r.errs = errs; console.log(JSON.stringify(r, null, 1));
  // 사진: 각 자리 근처로 순간이동
  const spots = { thousand: [-52.7, 6.2, Math.PI], mart: [-56.3, 1.5, 0], bath: [-106.9, 1.6, 0] };
  for (const [k, s] of Object.entries(spots)) {
    await p.evaluate(s => { __hg.tp(s[0], s[1], s[2]); __hg.step(40); }, s); await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}-${k}.png` });
  }
  // 검색: 지도 검색 결과
  await b.close();
})();
