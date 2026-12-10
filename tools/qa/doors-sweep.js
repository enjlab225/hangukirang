// 사용: U=<주소>?qa=1 [ONLY=정규식] node tools/qa/doors-sweep.js (playwright 필요)
// 모든 문 드나들기 점검: 문마다 새 창. 문 앞 6칸 떨어진 길에서 문 누르기 → 걸어가 들어가기(시간) → 안쪽 나가기 문 누르기 → 바깥 문 앞 길 위로 나오는지
const { chromium } = require('playwright');
const U = process.env.U || 'http://127.0.0.1:8799/seochon/?qa=1';
const ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  const open = async () => { const ctx = await b.newContext({ viewport: { width: 384, height: 832 }, isMobile: true, hasTouch: true }); const p = await ctx.newPage(); p.errs = [];
    p.on('pageerror', e => p.errs.push(e.message)); await p.goto(U, { waitUntil: 'load', timeout: 90000 }); await p.waitForFunction(() => window.__hg && __hg.things.length, null, { timeout: 90000 }); return [ctx, p]; };
  let [ctx, p] = await open();
  const pairs = await p.evaluate(() => { const T = __hg.things, out = [];
    T.forEach(t => { if (t.culled) return; let m;
      if ((m = /^shopdoor:(.*)$/.exec(t.id)) && t.enabled()) out.push([t.id, 'shopexit:' + m[1]]);
      if (t.id === 'kb:in') out.push(['kb:in', 'kb:out']);
      if (t.id === 'door:palace-in') out.push(['door:palace-in', 'fc:out']);
    }); return out; });
  await ctx.close();
  for (const [inId, outId] of pairs) {
    if (ONLY && !ONLY.test(inId)) continue;
    [ctx, p] = await open();
    const r = await p.evaluate(([inId, outId]) => {
      const H = __hg; H.pause(); H.setInstantWarp(true);
      const hintEl = document.querySelector('#hint'), hints = [];
      new MutationObserver(() => hints.push(hintEl.textContent)).observe(hintEl, { childList: true, characterData: true, subtree: true });
      const t = H.things.find(x => x.id === inId);
      // 문 앞에서 문을 등지고 6칸 뒤(길 위가 아니면 문 앞 자리)에서 시작
      let start = null;
      for (const k of [5, 3.5, 2]) { for (const a of [t.ah + Math.PI, t.ah + Math.PI / 2, t.ah - Math.PI / 2, t.ah + Math.PI * .75, t.ah - Math.PI * .75]) {
        const cx = t.ax + Math.sin(a) * k, cz = t.az + Math.cos(a) * k;
        if (H.inWalk(cx, cz)) { H.tp(cx, cz, t.ah); H.sim(5); start = { x: +cx.toFixed(1), z: +cz.toFixed(1) }; break; } } if (start) break; }
      if (!start) { H.tp(t.ax, t.az, t.ah); H.sim(5); start = { x: t.ax, z: t.az, fallback: true }; }
      hints.length = 0;
      const jump = (a) => Math.hypot(H.P.x - a.x, H.P.z - a.z);
      const run = (id, max) => { const s = { x: H.P.x, z: H.P.z }; let prev = { x: H.P.x, z: H.P.z }, f = 0, stuck = 0; H.activate(id);
        for (; f < max; f++) { H.sim(1); const d = Math.hypot(H.P.x - prev.x, H.P.z - prev.z); if (d > 6) return { ok: true, sec: +(f / 60).toFixed(1) }; if (d < 1e-4 && H.P.mode !== 'warp') stuck++; else stuck = 0; prev = { x: H.P.x, z: H.P.z }; if (stuck > 120) break; }
        return { ok: false, sec: +(f / 60).toFixed(1), mode: H.P.mode, at: [+H.P.x.toFixed(1), +H.P.z.toFixed(1)] }; };
      const standOn = H.inWalk(t.ax, t.az); const a = run(inId, 60 * 40); H.sim(30);
      const inside = { x: H.P.x, z: H.P.z, room: H.indoor }; const offA = hints.filter(h => /길 밖/.test(h)).length; hints.length = 0;
      const o = H.things.find(x => x.id === outId);
      if (!a.ok || !o) return { a, o: !!o };
      const c = run(outId, 60 * 40); H.sim(90);
      const back = { x: +H.P.x.toFixed(2), z: +H.P.z.toFixed(2) }, distDoor = +Math.hypot(back.x - t.x, back.z - t.z).toFixed(1);
      // 나온 뒤 한 걸음: 화면 아래쪽 바닥을 누른 것처럼 문 반대쪽 2칸으로
      const backOn0 = H.inWalk(H.P.x, H.P.z); const offC = hints.filter(h => /길 밖/.test(h)).length;
      // 다시 들어가기(한 번 더 드나들어도 되는지)
      const d2 = run(inId, 60 * 20);
            return { start, standOn, backOn0, a, inside: inside.room, offA, c, back, distDoor, offC, again: d2.ok };
    }, [inId, outId]);
    const bad = !r.a || !r.a.ok || !r.c || !r.c.ok || r.offA || r.offC || r.distDoor > 4 || !r.backOn0 || !r.again || p.errs.length;
    console.log((bad ? 'BAD ' : 'ok  ') + inId + ' ' + JSON.stringify(r) + (p.errs.length ? ' ERR ' + p.errs.join(';') : ''));
    await ctx.close();
  }
  await b.close();
})();
