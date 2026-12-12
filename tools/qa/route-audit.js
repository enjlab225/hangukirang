// #57 단계1 동선 전수 점검: 바깥 걷는 구역(이름별) 목록과 연결, 대표 지점 사이를 실제로 걸어서(바닥 누르기) 매 프레임 잰다.
// 재는 것: 도착, 끼임(2초 동안 20cm 못 감), 걷는 구역 밖으로 나감(벽 통과), 한 프레임 순간이동, 사람(NPC)과 겹침(30cm 안),
//          카메라 내려다보기 최대(57° 한도)·초당 회전·한 프레임 높이 변화·캐릭터와 거리(드론 시점)·확대, 캐릭터 높이(공중부양)·크기, 도착 뒤 가림.
// 사용: U=http://127.0.0.1:8799/seochon/?qa=1 OUT=route.json [VP=pc] node tools/qa/route-audit.js
const { chromium } = require('playwright');
const U = process.env.U || 'http://127.0.0.1:8799/seochon/?qa=1', PC = process.env.VP === 'pc';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext(PC ? { viewport: { width: 1366, height: 768 } } : { viewport: { width: 384, height: 832 }, isMobile: true, hasTouch: true });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/jsdelivr|ERR_/.test(m.text())) errs.push(m.text()); });
  await p.goto(U, { waitUntil: 'load', timeout: 90000 }); await p.waitForFunction(() => window.__hg && __hg.things.length, null, { timeout: 90000 });
  if (!(await p.evaluate(() => !!HG.collide))) await p.addScriptTag({ url: new URL('js/collide.js', U).href });   // 수정 전 판에서도 같은 기준(실제 벽 메시)으로 벽 통과를 잰다
  const res = await p.evaluate(() => {
    const H = __hg, D = HG.data, P = H.P, DEG = 180 / Math.PI; H.pause(); H.setInstantWarp(true); document.querySelectorAll('audio,video').forEach(a => { a.muted = true; a.pause(); });
    const ad = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
    const PPL = HG.world.people || [], v3 = new THREE.Vector3();
    const visible = o => { for (let v = o; v; v = v.parent) if (!v.visible) return false; return true; };
    const out = D.walk.filter(w => !w.indoor);
    /* 2026-12-12 충돌: 실제로 그려진 벽 · 매대 메시 안으로 몸이 들어간 프레임(wallHit), 화면 가까이 NPC끼리 30cm 안으로 겹친 횟수(npcPair) */
    const G = HG.game, PS = new Set(PPL); PS.add(H.avatar.root);
    const COL = H.col || HG.collide({ THREE: G.THREE, root: G.outG, groundY: G.groundY, isPerson: m => { for (let o = m; o; o = o.parent) if (PS.has(o)) return true; return false; } });
    const nearStand = (x, z) => H.things.some(t => !t.room && Math.hypot(t.ax - x, t.az - z) < .45) || D.seats.some(s => !s.indoor && Math.hypot(s.ax - x, s.az - z) < .45);
    const wp = [], wi = [];
    const ctr = w => w.seg ? { x: (w.ax + w.bx) / 2, z: (w.az + w.bz) / 2 } : { x: (w.x1 + w.x2) / 2, z: (w.z1 + w.z2) / 2 };
    const area = w => w.seg ? Math.hypot(w.bx - w.ax, w.bz - w.az) * w.hw * 2 : (w.x2 - w.x1) * (w.z2 - w.z1);
    // 1) 목록과 연결: 시작점에서 모든 구역 가운데로 길이 있는가
    const start = { x: P.x, z: P.z }, inv = {}, unreach = [];
    out.forEach(w => { const n = w.name || '(이름 없음)'; const c = H.clampToWalk(ctr(w).x, ctr(w).z); const ok = H.inWalk(c.x, c.z) && (H.findPath(start.x, start.z, c.x, c.z).length > 0);
      const g = inv[n] || (inv[n] = { name: n, zones: 0, unreach: 0, rep: null, area: 0 }); g.zones++; if (!ok) { g.unreach++; unreach.push({ id: w.id, name: n, x: +c.x.toFixed(1), z: +c.z.toFixed(1), palace: !!w.palace }); }
      if (area(w) > g.area || (ok && !g.ok)) { if (!g.ok || ok) { g.area = area(w); g.rep = { x: c.x, z: c.z, id: w.id }; g.ok = ok; } } });
    // 2) 대표 지점 순회(가까운 곳부터), 구간마다 걸어 보기
    const todo = Object.values(inv).filter(g => g.rep), legs = []; let cur = { x: start.x, z: start.z };
    const S0 = H.avatar.root.scale.x;
    while (todo.length) {
      todo.sort((a, b) => Math.hypot(a.rep.x - cur.x, a.rep.z - cur.z) - Math.hypot(b.rep.x - cur.x, b.rep.z - cur.z));
      const g = todo.shift(), t = Object.assign({}, g.rep), dist0 = Math.hypot(t.x - cur.x, t.z - cur.z);
      // 지금 자리에서 걸어서 못 가는 곳(궁 안·교보문고 안처럼 문으로 들어가는 곳, 끊긴 골목)은 그 자리로 옮겨 다음 구간의 출발점으로만 쓴다
      if (!H.findPath(cur.x, cur.z, t.x, t.z).length) { legs.push({ name: g.name, island: true, at: [+t.x.toFixed(1), +t.z.toFixed(1)] }); cur = { x: t.x, z: t.z }; continue; }
      // 너무 먼 구간은 목적지 25~40m 앞 길 위로 옮겨 놓고 걷는다(시간 절약, 이동 단추와 같은 효과)
      if (dist0 > 45) { const path = H.findPath(cur.x, cur.z, t.x, t.z); let q = null, acc = 0, px = t.x, pz = t.z; for (let i = path.length - 1; i >= 0 && !q; i--) { const a = i ? path[i - 1] : cur; acc += Math.hypot(a.x - px, a.z - pz); px = a.x; pz = a.z; if (acc > 30) q = { x: a.x, z: a.z }; } if (!q) q = path.length > 1 ? path[path.length - 2] : cur; cur = q; }
      H.tp(cur.x, cur.z, 0); H.sim(20); if (H.closeSheet) H.closeSheet();
      const m = { name: g.name, from: [+cur.x.toFixed(1), +cur.z.toFixed(1)], to: [+t.x.toFixed(1), +t.z.toFixed(1)], reached: false, sec: 0, stuck: 0, offWalk: 0, jumps: 0, npcHit: 0, maxElev: 0, maxYawRate: 0, maxDy: 0, maxCamD: 0, maxZoom: 0, maxFloat: 0, scaleOff: 0, hiddenEnd: false, warp: false, modes: {} };
      H.tapGround(t.x, t.z); if (P.path.length) { const e = P.path[P.path.length - 1]; t.x = e.x; t.z = e.z; m.to = [+t.x.toFixed(1), +t.z.toFixed(1)]; }   // 가까이 누르면 10걸음까지 늘려 가는 규칙(reachOut) → 실제 목적지 기준
      let px = P.x, pz = P.z, py = null, pyaw = null, hist = [], stuckRun = 0, inStart = true;
      for (let f = 0; f < 60 * 75; f++) {
        H.sim(1); m.modes[P.mode] = (m.modes[P.mode] || 0) + 1; if (P.mode === 'warp') { m.warp = true; px = P.x; pz = P.z; py = null; continue; }
        if (!H.inWalk(P.x, P.z)) m.offWalk++;
        if (!H.indoor && P.mode === 'free' && (H.bodyBlocked ? H.bodyBlocked(P.x, P.z) : COL.bodyHit(P.x, P.z, .1) && !nearStand(P.x, P.z))) { if (inStart) m.startIn = (m.startIn || 0) + 1; else { m.wallHit = (m.wallHit || 0) + 1; if (!m.wallAt) m.wallAt = [+P.x.toFixed(1), +P.z.toFixed(1)]; } }
        else inStart = false;   // 대표 지점(출발점)이 벽 그림 안에 찍혀 있으면 빠져나오는 동안은 따로 센다(startIn)
        if (f % 10 === 0) { wp.length = 0; wi.length = 0; for (let i = 0; i < PPL.length; i++) { const r = PPL[i]; if (r === H.avatar.root || !r.parent || r.isMesh || !visible(r)) continue; r.getWorldPosition(v3); if ((v3.x - P.x) ** 2 + (v3.z - P.z) ** 2 < 400) { wp.push(v3.x, v3.z, v3.y); wi.push(i); } }
          for (let i = 0; i < wp.length; i += 3) for (let j = i + 3; j < wp.length; j += 3) if ((wp[i] - wp[j]) ** 2 + (wp[i + 1] - wp[j + 1]) ** 2 < .09 && Math.abs(wp[i + 2] - wp[j + 2]) < 1) { m.npcPair = (m.npcPair || 0) + 1; (m.pairAt = m.pairAt || []).length < 6 && m.pairAt.push([wi[i / 3], wi[j / 3], +wp[i].toFixed(1), +wp[i + 1].toFixed(1)]); } }
        const step = Math.hypot(P.x - px, P.z - pz); if (step > .6) m.jumps++;
        else if (step > .05) { const n = Math.ceil(step / .1); for (let k = 1; k < n; k++) if (!H.inWalk(px + (P.x - px) * k / n, pz + (P.z - pz) * k / n)) { m.offWalk++; break; } }
        px = P.x; pz = P.z;
        for (let i = 0; i < PPL.length; i++) { const r = PPL[i]; if (r === H.avatar.root || !r.parent || !visible(r)) continue; r.getWorldPosition(v3); if ((v3.x - P.x) ** 2 + (v3.z - P.z) ** 2 < .09 && Math.abs(v3.y - H.avatar.root.position.y) < 1) { m.npcHit++; break; } }
        const C = H.camera.position, cam = H.cam, gy = cam.gy || 0, hd = Math.hypot(C.x - cam.fx, C.z - cam.fz);
        if (!H.indoor && !cam.cut) { const el = Math.atan2(C.y - gy - cam.lookY, hd) * DEG; m.maxElev = Math.max(m.maxElev, el);
          if (py !== null) { m.maxDy = Math.max(m.maxDy, Math.abs(C.y - py)); m.maxYawRate = Math.max(m.maxYawRate, Math.abs(ad(cam.yaw, pyaw)) * DEG * 60); }
          py = C.y; pyaw = cam.yaw; m.maxCamD = Math.max(m.maxCamD, Math.hypot(C.x - P.x, C.y - H.avatar.root.position.y, C.z - P.z)); m.maxZoom = Math.max(m.maxZoom, cam.z || 0); }
        if (P.mode === 'free' && !P.seat) m.maxFloat = Math.max(m.maxFloat, H.avatar.root.position.y - (H.town._gy || 0));
        if (Math.abs(H.avatar.root.scale.x - S0) > .01) m.scaleOff++;
        hist.push([P.x, P.z]); if (hist.length > 120) hist.shift();
        const dT = Math.hypot(P.x - t.x, P.z - t.z);
        if (dT < 1.2 && P.speed < .05) { m.reached = true; m.sec = +(f / 60).toFixed(1); break; }
        if (hist.length === 120 && Math.hypot(P.x - hist[0][0], P.z - hist[0][1]) < .2 && dT > 1.2) { stuckRun++; if (stuckRun === 1) m.stuckAt = [+P.x.toFixed(1), +P.z.toFixed(1)]; if (stuckRun > 60) break; } else stuckRun = 0;
        m.sec = +(f / 60).toFixed(1);
      }
      m.stuck = stuckRun > 0; if (!m.reached) m.endAt = [+P.x.toFixed(1), +P.z.toFixed(1), +Math.hypot(P.x - t.x, P.z - t.z).toFixed(1)];
      H.sim(60); for (let i = 0; i < 6; i++) H.render(); m.hiddenEnd = !!H.hidden;
      m.maxElev = Math.round(m.maxElev); m.maxYawRate = Math.round(m.maxYawRate); m.maxDy = +m.maxDy.toFixed(2); m.maxCamD = +m.maxCamD.toFixed(1); m.maxZoom = +m.maxZoom.toFixed(2); m.maxFloat = +m.maxFloat.toFixed(2);
      legs.push(m); cur = { x: P.x, z: P.z };
    }
    const doors = Object.keys(D.interiors || {}).map(id => ({ id, name: D.partners[D.interiors[id].partner] ? D.partners[D.interiors[id].partner].signName : id }));
    return { outZones: out.length, groups: Object.values(inv).map(g => ({ name: g.name, zones: g.zones, unreach: g.unreach })), unreach, legs, doors, blocks: (D.blocks || []).length };
  });
  require('fs').writeFileSync(process.env.OUT || 'route.json', JSON.stringify({ U, vp: PC ? 'pc' : 'mobile', res, errs }, null, 1));
  const L = res.legs.filter(m => !m.island), bad = L.filter(m => !m.reached || m.stuck || m.offWalk || m.jumps || m.maxElev > 57.5 || m.maxYawRate > 240 || m.maxDy > .5 || m.maxFloat > .35 || m.scaleOff || m.hiddenEnd);
  console.log('구역', res.outZones, '이름', res.groups.length, '시작점에서 길 없는 구역', res.unreach.length, '걸은 구간', L.length, '문·끊긴 곳으로 옮긴 구간', res.legs.length - L.length, '표시', bad.length, 'NPC겹침구간', L.filter(m => m.npcHit).length, '벽통과 프레임', L.reduce((a, m) => a + (m.wallHit || 0), 0), '벽통과 구간', L.filter(m => m.wallHit).length, '출발점이 벽 안(빠져나옴)', L.filter(m => m.startIn).length, 'NPC끼리 겹침', L.reduce((a, m) => a + (m.npcPair || 0), 0), '도착 못함', L.filter(m => !m.reached).length, '페이지오류', errs.length);
  bad.forEach(m => console.log(JSON.stringify(m)));
  await b.close();
})();
