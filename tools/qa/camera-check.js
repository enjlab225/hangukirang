// #54 카메라 회귀 점검(통과/실패). 정상 쉼터 온수기 가림 · 이름표 누르기 미끄러짐 · 옆으로 밀 때 내려다보기 · 손 뗀 뒤 정면 복귀 · 연속 상호작용과 이동 복귀.
// 사용: (저장소 루트에서 python3 -m http.server 8799 --bind 127.0.0.1) U=http://127.0.0.1:8799/seochon/?qa=1 node tools/qa/camera-check.js
// 화면은 모바일(384×832, 터치)과 PC(1280×800, 마우스) 두 가지로 돈다. 실패가 하나라도 있으면 종료 코드 1.
const { chromium } = require('playwright');
const U = process.env.U || 'http://127.0.0.1:8799/seochon/?qa=1';
const OUT = process.env.OUT || '';
const DEG = 180 / Math.PI, ad = (a, b) => { let d = (a - b) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };
async function open(b, vp) {
  const ctx = await b.newContext(vp.mobile ? { viewport: { width: 384, height: 832 }, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 800 } });
  const p = await ctx.newPage(); p.errs = [];
  /* 404는 주소를 남긴다. 음원(mp3 · ogg)은 공개 저장소에 넣지 않는 원칙이라 로컬 시험에서는 없을 수 있어 오류로 치지 않는다(CLAUDE.md 공개 저장소 주의) */
  p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/jsdelivr|ERR_|favicon|Failed to load resource/.test(m.text())) p.errs.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400 && !/\.(mp3|ogg|m4a)(\?|$)|jsdelivr|favicon/.test(r.url())) p.errs.push(r.status() + ' ' + r.url()); });
  await p.goto(U, { waitUntil: 'load', timeout: 90000 }); await p.waitForFunction(() => window.__hg && __hg.things.length, null, { timeout: 90000 });
  await p.evaluate(() => { document.querySelectorAll('audio,video').forEach(a => { a.muted = true; a.pause(); }); __hg.pause(); __hg.setInstantWarp(true);
    window.ad = (a, b) => { let d = (a - b) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };
    window.th = id => __hg.things.find(t => t.id === id);
    window.settle = () => { for (let i = 0; i < 7; i++) __hg.render(); return !!__hg.hidden; }; });
  return [ctx, p];
}
/* 손가락 하나로 누르고(x,y) → steps 번에 걸쳐 (dx,dy)만큼 밀고 → 뗀다. 모바일은 CDP 터치, PC는 마우스 */
async function drag(p, vp, x, y, dx, dy, steps = 6, gapMs = 12) {
  if (vp.mobile) {
    const c = await p.context().newCDPSession(p);
    const pt = (px, py) => [{ x: px, y: py, id: 1, radiusX: 4, radiusY: 4, force: 1 }];
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(x, y) });
    for (let i = 1; i <= steps; i++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(x + dx * i / steps, y + dy * i / steps) }); await p.waitForTimeout(gapMs); }
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await c.detach();
  } else {
    await p.mouse.move(x, y); await p.mouse.down();
    for (let i = 1; i <= steps; i++) { await p.mouse.move(x + dx * i / steps, y + dy * i / steps); await p.waitForTimeout(gapMs); }
    await p.mouse.up();
  }
  await p.waitForTimeout(30);
}
(async () => {
  const b = await chromium.launch(); const fails = [], log = [];
  const ok = (vp, name, cond, info) => { (cond ? log : fails).push((cond ? 'PASS ' : 'FAIL ') + vp.name + ' · ' + name + (info ? ' · ' + info : '')); };
  for (const vp of [{ name: 'mobile', mobile: true }, { name: 'pc', mobile: false }]) {
    const [ctx, p] = await open(b, vp);
    /* 1) 편의점 → 온수기: 캐릭터가 차양에 가리지 않고, 물 받는 동안 카메라가 돌거나 높이가 바뀌지 않는다 */
    const r1 = await p.evaluate(() => {
      const H = __hg, s = th('peakshop'), w = th('peakwater'); H.tp(s.ax, s.az, Math.PI); H.sim(30);
      H.town.hike.food = null; H.town.buyFood('gimbap'); H.activate('peakwater');
      let acted = false, y0 = null, rot = 0, dyMax = 0, py = null; for (let i = 0; i < 60 * 20; i++) { H.sim(1); const f = H.town.hike.food; if (f && f.water && !acted) { acted = true; y0 = H.cam.free; }
        if (acted) { rot = Math.max(rot, Math.abs(ad(H.cam.free, y0))); const cy = H.camera.position.y; if (py !== null) dyMax = Math.max(dyMax, Math.abs(cy - py)); py = cy; if (H.town.hike.food.wait <= 0 && i > 200) break; } }
      return { acted, hidden: settle(), yaw: H.cam.free * 180 / Math.PI, rotDuring: rot * 180 / Math.PI, dyMax };
    });
    ok(vp, '온수기 물 받기', r1.acted, ''); ok(vp, '온수기 앞 캐릭터 안 가림', !r1.hidden, 'yaw ' + r1.yaw.toFixed(0));
    ok(vp, '물 받는 동안 회전·높이 급변 없음', r1.rotDuring < 1 && r1.dyMax < .05, 'rot ' + r1.rotDuring.toFixed(1) + '° dy ' + r1.dyMax.toFixed(3));
    if (OUT) await p.screenshot({ path: OUT + '/' + vp.name + '-peakwater.png' });
    /* 2) 전망 의자 쪽 → 편의점 → 온수기 → 전망 의자(연속 상호작용과 이동 복귀). 끝마다 가림 · 내려다보기 각도 확인 */
    const r2 = await p.evaluate(() => {
      const H = __hg, out = []; const seat = H.things.filter(t => /^seat/.test(t.id) && Math.hypot(t.ax - th('peakwater').ax, t.az - th('peakwater').az) < 30)[0];
      const go = id => { const t = th(id); let a = 0; const o = t.act; t.act = function () { a++; t.act = o; return o.apply(this, arguments); }; H.activate(id); for (let i = 0; i < 60 * 30 && !a; i++) H.sim(1); H.sim(90);
        const C = H.camera.position, hd = Math.hypot(C.x - H.cam.fx, C.z - H.cam.fz); out.push({ id, a, mode: H.P.mode, hidden: settle(), elev: Math.atan2(C.y - H.cam.gy - H.cam.lookY, hd) * 180 / Math.PI }); };
      H.town.hike.food = null; if (seat) { H.tp(seat.ax, seat.az + 2, Math.PI); H.sim(30); }
      go('peakshop'); document.querySelector('#ctx button.go') && document.querySelector('#ctx button.go').click(); H.sim(10); go('peakwater'); if (seat) go(seat.id);
      /* 일어나 6m 걸어 나가기 */
      const g = H.clampToWalk(H.P.x - 6, H.P.z) || { x: H.P.x, z: H.P.z + 4 }; H.tapGround(g.x, g.z); H.sim(60 * 6);
      out.push({ id: 'walk-back', mode: H.P.mode, hidden: settle(), z: +H.cam.z.toFixed(2), t: +H.cam.t.toFixed(2) });
      return { out, seat: seat && seat.id };
    });
    r2.out.forEach(o => ok(vp, '연속 상호작용 ' + o.id, (o.a === undefined || o.a) && !o.hidden && (o.elev === undefined || o.elev < 40) && (o.z === undefined || (o.z === 1 && o.t === 0)), JSON.stringify(o)));
    /* 3) 손가락 입력: 옆으로 밀면(아래로 조금 흘러도) 내려다보기가 바뀌지 않는다 / 위아래로 밀면 바뀐다 / 손을 떼면 3초 안에 정면 기본으로 */
    const W = vp.mobile ? 384 : 1280, Hh = vp.mobile ? 832 : 800;
    await p.evaluate(() => { __hg.tp(0, 40, Math.PI); __hg.sim(60); __hg.render(); });
    const y0 = await p.evaluate(() => __hg.cam.free);
    await drag(p, vp, W * .3, Hh * .55, W * .35, Hh * .05, 8);
    const s3 = await p.evaluate(() => ({ yaw: __hg.cam.free, ut: __hg.cam.ut }));
    ok(vp, '옆으로 밀기 → 돌기만(내려다보기 그대로)', Math.abs(s3.yaw - y0) > .2 && s3.ut === 0, 'dyaw ' + ((s3.yaw - y0) * DEG).toFixed(0) + '° ut ' + s3.ut.toFixed(2));
    await p.evaluate(() => __hg.sim(60 * 4));
    const s4 = await p.evaluate(() => { const H = __hg, now = H.cam.free, P = H.P; H.tp(P.x, P.z, P.h); return { back: Math.abs(ad(now, H.cam.free)) }; });   // tp는 그 자리 기본(길) 방향으로 맞춘다 → 손 뗀 뒤 방향과 비교
    ok(vp, '손 뗀 뒤 4초 안에 정면 기본 방향', s4.back < .06, 'off ' + (s4.back * DEG).toFixed(1) + '°');
    await drag(p, vp, W * .5, Hh * .4, 0, Hh * .2, 8);
    const s5 = await p.evaluate(() => __hg.cam.ut);
    ok(vp, '위아래로 밀기 → 내려다보기 바뀜(수동 조작 유지)', s5 > .2, 'ut ' + s5.toFixed(2));
    await p.evaluate(() => __hg.sim(60 * 4)); const s6 = await p.evaluate(() => __hg.cam.ut + __hg.cam.t);
    ok(vp, '내려다보기도 손 떼면 기본으로', s6 < .01, 'ut+t ' + s6.toFixed(3));
    await drag(p, vp, W * .3, Hh * .5, W * .25, Hh * .15, 8);
    const s7 = await p.evaluate(() => __hg.cam.ut); ok(vp, '비스듬히 밀기 → 둘 다 바뀜', s7 > .05, 'ut ' + s7.toFixed(2)); await p.evaluate(() => __hg.sim(60 * 4));
    /* 4) 온수기 이름표를 누르다 손가락이 20px 밀림 → 화면은 그대로, 온수기는 눌림 */
    const chip = await p.evaluate(() => { const H = __hg, s = th('peakshop'); H.tp(s.ax + 1.2, s.az + .3, Math.PI); H.sim(40); H.town.hike.food = null; H.town.buyFood('gimbap'); H.sim(5); H.render(); H.sim(1);
      const c = th('peakwater').chip; if (!c || c.hidden || !c.offsetParent) return null; const r = c.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, yaw: H.cam.free }; });
    if (!chip) ok(vp, '온수기 이름표 보임', false, '이름표가 화면에 없음');
    else {
      await drag(p, vp, chip.x - 10, chip.y, 22, 4, 3, 10);
      const r4 = await p.evaluate(() => { const H = __hg, yawNow = H.cam.free, a = H.P.path.length > 0 || H.P.speed > 0 || !!H.P.pending; let w = false; for (let i = 0; i < 600; i++) { H.sim(1); if (H.town.hike.food && H.town.hike.food.water) { w = true; break; } } return { yaw: yawNow, walking: a, water: w }; });   // 방향은 손을 뗀 바로 그때 잰다
      ok(vp, '이름표 미끄러진 누르기 → 화면 그대로', Math.abs(ad(r4.yaw, chip.yaw)) < .02, 'dyaw ' + (ad(r4.yaw, chip.yaw) * DEG).toFixed(1) + '°');
      ok(vp, '이름표 미끄러진 누르기 → 온수기 사용됨', r4.water, '');
    }
    ok(vp, '콘솔 · 페이지 오류 0건', p.errs.length === 0, p.errs.slice(0, 3).join(' / '));
    await ctx.close();
  }
  log.forEach(l => console.log(l)); fails.forEach(l => console.log(l));
  console.log('\n' + log.length + ' 통과 · ' + fails.length + ' 실패');
  await b.close(); process.exit(fails.length ? 1 : 0);
})();
