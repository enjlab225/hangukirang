// 사용: U=<주소>?qa=1 node tools/qa/missions-guide.js · 2026-12-11
// 미션 창 '길 안내' 단추: 누르면 그 장소까지 실제로 걸어가는지(막힘·길 밖 안내 없이)
const { chromium, open } = require('./qa-lib');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  const [c0, p0] = await open(b); const ids = await p0.evaluate(() => HG.data.daily.pool.map(m => m.id)); await c0.close();
  await Promise.all([0, 1, 2, 3].map(async w => { for (let i = w; i < ids.length; i += 4) { const id = ids[i]; const [ctx, p] = await open(b);
    const r = await p.evaluate(id => { const H = __hg, P = H.P, m = HG.data.daily.pool.find(x => x.id === id); H.closeSheet(); H.town.daily.force([id]); H.town.daily.open();
      const hs = []; let last = ''; const hEl = document.querySelector('#hint');
      const c = Q.click('길 안내'); let f = 0; for (; f < 60 * 400; f += 30) { H.sim(30); const h = hEl.textContent; if (h !== last) { last = h; hs.push(h); } if (!P.path.length && !(H.town.route && H.town.route()) && f > 120) break; }
      const pl = H.town.place && H.town.place(m.guide); const at = m.at && H.things.find(t => t.id === m.at);
      const tgt = at ? { x: at.ax, z: at.az } : pl ? { x: pl.x !== undefined ? pl.x : (pl.at || {}).x, z: pl.z !== undefined ? pl.z : (pl.at || {}).z } : null;
      return { c, sec: Math.round(f / 60), x: +P.x.toFixed(1), z: +P.z.toFixed(1), dist: tgt && tgt.x !== undefined ? +Math.hypot(P.x - tgt.x, P.z - tgt.z).toFixed(1) : null, bad: hs.filter(h => /막혀|길 밖/.test(h)), hints: hs.slice(-2) }; }, id);
    console.log((r.bad.length || (r.dist !== null && r.dist > 8) ? 'CHECK ' : 'ok    ') + id + ' ' + JSON.stringify(r).slice(0, 400) + (p.errs.length ? ' ERR ' + p.errs.join(';') : '')); await ctx.close(); } }));
  await b.close(); })();
