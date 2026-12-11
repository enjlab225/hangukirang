// #54 상호작용 전체 카메라 점검(보고용): 바깥 물건마다 근처 길에서 걸어가 누르고(진입) 3초 머문 뒤 6m 걸어 나온다(복귀). 프레임마다 카메라를 잰다.
// 표시 기준: 서 있는 동안 저절로 돈 각도 standRot > 3°, 기본 내려다보기 maxElev > 40°, 한 프레임 높이 변화 maxDy > 0.5m, 끝에 캐릭터 가림 hiddenEnd, 복귀 뒤 확대·내려다보기 남음.
// 사용: U=http://127.0.0.1:8799/seochon/?qa=1 OUT=sweep.json node tools/qa/camera-sweep.js  (수정 전 주소로 한 번 더 돌려 표시된 물건을 비교한다)
const { chromium } = require('playwright');
const U = process.env.U || 'http://127.0.0.1:8799/seochon/?qa=1';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 384, height: 832 }, isMobile: true, hasTouch: true }); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/jsdelivr|ERR_/.test(m.text())) errs.push(m.text()); });
  await p.goto(U, { waitUntil: 'load', timeout: 90000 }); await p.waitForFunction(() => window.__hg && __hg.things.length, null, { timeout: 90000 });
  const res = await p.evaluate(() => {
    const H = __hg; H.pause(); H.setInstantWarp(true); document.querySelectorAll('audio,video').forEach(a => { a.muted = true; a.pause(); });
    const D = 180 / Math.PI, ad = (a, b) => { let d = (a - b) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };
    const rows = [];
    const list = H.things.filter(t => !t.local && !t.room && !/^(shopexit|look|menu|bowl|side|tongs|trays|mytray|bag|peakcup|peakside|kb|sal|goods|camel|bathcounter|martcounter|thousandcounter|bread|bakecounter|mirror|hanbokdesk)/.test(t.id));
    for (const t of list) {
      try {
        H.tp(0, 40, Math.PI); H.sim(5); if (H.indoor) { H.exitShop && H.exitShop(); H.sim(30); }
        if (H.closeSheet) H.closeSheet();
        const c = H.clampToWalk(t.ax + 5, t.az + 5) || { x: t.ax, z: t.az }; H.tp(c.x, c.z, Math.PI); H.sim(30);
        let acted = 0; const o = t.act; t.act = function () { acted++; t.act = o; return o.apply(this, arguments); };
        H.activate(t.id);
        const m = { id: t.id, standRot: 0, maxElev: 0, maxDy: 0, maxYawRate: 0, hiddenEnd: false, minDist: 99, indoor: false, acted: 0, };
        let py = null, pyaw = null, after = -1, phase = 'in';
        const meas = () => {
          const C = H.camera.position, cam = H.cam, P = H.P; if (H.indoor) { m.indoor = true; py = pyaw = null; return; }
          if (P.mode === 'warp') { py = pyaw = null; return; }
          const hd = Math.hypot(C.x - cam.fx, C.z - cam.fz), el = Math.atan2(C.y - cam.gy - cam.lookY, hd) * D;
          if (cam.t < .02 && cam.home === 0 && !cam.cut) m.maxElev = Math.max(m.maxElev, el);
          m.minDist = Math.min(m.minDist, Math.hypot(C.x - P.x, C.z - P.z));
          if (py !== null && cam.home === 0 && !cam.cut) { m.maxDy = Math.max(m.maxDy, Math.abs(C.y - py)); const yr = Math.abs(ad(cam.yaw, pyaw)) * D * 60; m.maxYawRate = Math.max(m.maxYawRate, yr);
            if (P.speed < .05 && P.mode !== 'sit' && P.rideLift < .01 && !P.driven) m.standRot += Math.abs(ad(cam.yaw, pyaw)) * D; }
          py = C.y; pyaw = cam.yaw;
        };
        for (let i = 0; i < 60 * 40 && !acted; i++) { H.sim(1); meas(); }
        m.acted = acted;
        for (let i = 0; i < 180; i++) { H.sim(1); meas(); }
        if (!H.indoor && H.P.mode !== 'warp') { for (let i = 0; i < 7; i++) H.render(); m.hiddenEnd = !!H.hidden; }
        // 복귀: 앉아 있으면 일어서고 6m 걸어 나간다
        if (H.closeSheet) H.closeSheet();
        if (!H.indoor) { const g = H.clampToWalk(H.P.x + 6, H.P.z + 6) || { x: H.P.x, z: H.P.z + 6 }; H.tapGround(g.x, g.z); for (let i = 0; i < 60 * 8; i++) { H.sim(1); meas(); } 
          m.backZoom = +H.cam.z.toFixed(2); m.backTilt = +H.cam.t.toFixed(2); m.backMode = H.P.mode; }
        m.standRot = Math.round(m.standRot); m.maxElev = Math.round(m.maxElev); m.maxDy = +m.maxDy.toFixed(2); m.maxYawRate = Math.round(m.maxYawRate); m.minDist = +m.minDist.toFixed(1);
        rows.push(m);
      } catch (e) { rows.push({ id: t.id, err: e.message }); }
    }
    return rows;
  });
  require('fs').writeFileSync(process.env.OUT || 'camsweep.json', JSON.stringify({ res, errs }, null, 1));
  const bad = res.filter(m => m.err || m.standRot > 3 || m.maxElev > 40 || m.maxDy > .5 || m.hiddenEnd || m.maxYawRate > 60 || m.backTilt > .02 || m.backZoom && Math.abs(m.backZoom - 1) > .02);
  console.log('things', res.length, 'flagged', bad.length, 'pageErrors', errs.length);
  bad.forEach(m => console.log(JSON.stringify(m)));
  await b.close();
})();
