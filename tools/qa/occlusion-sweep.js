const { chromium } = require('playwright');
const URL = process.env.URL || 'http://127.0.0.1:8799/seochon/?qa=1';
const OUT = process.env.OUT || 'r'; const TAG = process.env.TAG || 'before'; const FILTER = process.env.FILTER || 'market';
const SHOTS = +(process.env.SHOTS || 6);
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 384, height: 832 }, isMobile: true, hasTouch: true });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL, { waitUntil: 'load', timeout: 90000 }); await p.waitForFunction(() => window.__hg && __hg.things.length, null, { timeout: 90000 });
  const pts = await p.evaluate(F => { document.querySelectorAll('audio,video').forEach(a => { a.muted = true; a.pause(); }); __hg.pause(); __hg.setInstantWarp(true);
    const re = new RegExp(F); return __hg.things.filter(t => !t.room && !t.local && re.test(t.id + ' ' + t.label) && isFinite(t.ax)).map(t => ({ id: t.id, x: t.ax, z: t.az, h: t.ah || 0 })); }, FILTER);
  console.log('points', pts.length);
  const res = []; let shots = 0;
  for (const pt of pts) for (const dh of (process.env.DH ? JSON.parse(process.env.DH) : [0, .6, -.6])) {
    const r = await p.evaluate(([pt, dh]) => { const H = __hg; H.tp(pt.x, pt.z, pt.h + dh); H.cam.free = H.cam.yaw = pt.h + dh; H.sim(40);
      for (let i = 0; i < 12; i++) H.render();
      const gl = H.gl(); const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
      const grab = () => { const a = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
      const hid = H.hidden; if (!hid) return { hid };
      H.xray.n = 1; const a = grab();   // rendered with cut (last frame)
      H.render(); // n=2: no recheck; hidden still true → cut on
      const a2 = grab(); H.xray.hidden = false; H.xray.n = 1; H.render(); const c = grab(); H.xray.hidden = true;
      let n = 0; for (let i = 0; i < a2.length; i += 4) if (Math.abs(a2[i] - c[i]) + Math.abs(a2[i + 1] - c[i + 1]) + Math.abs(a2[i + 2] - c[i + 2]) > 60) n++;
      return { hid, pct: +(100 * n / (w * h)).toFixed(1), occ: (H.xray.occ || []).length, cam: H.camera.position.toArray().map(v => +v.toFixed(1)) }; }, [pt, dh]);
    r.id = pt.id; r.dh = +dh.toFixed(2); res.push(r);
    if (r.hid && shots < SHOTS && r.pct > 3) { shots++; await p.evaluate(() => { __hg.xray.n = 1; __hg.render(); }); await p.screenshot({ path: `${OUT}/${TAG}-${pt.id.replace(/[^\w-]/g, '_')}-${r.dh}.png` }); }
  }
  const hid = res.filter(r => r.hid); console.log('hidden', hid.length, '/', res.length);
  hid.sort((a, b) => b.pct - a.pct).slice(0, 25).forEach(r => console.log(r.id, r.dh, 'cut%', r.pct, 'occ', r.occ));
  require('fs').writeFileSync(`${OUT}/${TAG}-${FILTER.replace(/\W/g, '_')}.json`, JSON.stringify(res));
  console.log('errs', errs); await b.close();
})();
