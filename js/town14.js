/* 한국이랑 · 서촌이랑 동네 기능 14: 유리창 너머 작업 장면 — 카라멜커피(커피 내리기), 서촌 영화루(웍 볶기), 효녀빵집(빵 반죽)
   가게 앞으로 0.72m 내민 유리 진열창을 짓고, 그 안에서 주인이 일한다. 창틀·선반에 두께가 있고, 밤에는 안쪽이 따뜻하게 밝다.
   풍경이다: 누를 수 없고, 걷는 길(z -1 ~ 8)을 침범하지 않는다 */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, W = G.W, P = G.P, hooks = G.hooks, clamp = G.clamp;
const glass = new THREE.MeshBasicMaterial({ color: 0xd8ecf2, transparent: true, opacity: .16, depthWrite: false }), warm = new THREE.MeshLambertMaterial({ color: 0xf6e7c6 }), glowM = new THREE.MeshBasicMaterial({ color: 0xffd08a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
const steamM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5, depthWrite: false });
const allG = new THREE.Group(); G.outG.add(allG);
const box = (g, mat, x, y0, z, w, h, d) => { const m = new THREE.Mesh(W.uBox, mat); m.position.set(x, y0 + h / 2, z); m.scale.set(w, h, d); g.add(m); return m; };
const scenes = (D.windowWork || []).map((cfg, idx) => {
  const s = D.shops.find(k => (k.partner || k.name) === cfg.shop); if (!s) return null;
  const N = s.side === 'N', front = N ? -1.8 : 8.8, o = N ? 1 : -1, cx = s.x + s.w * .17, Wd = 2.6, Dp = .72, g = new THREE.Group(); g.position.set(cx, 0, front); g.rotation.y = N ? 0 : Math.PI; allG.add(g);
  /* 아래부터는 가게 벽에서 길 쪽(+z)으로 짓는다 */
  const trim = W.lam(s.trim), wood = W.lam(0x8a6a48), woodL = W.lam(0xc9a877);
  box(g, trim, 0, 0, Dp / 2, Wd + .12, .42, Dp + .06); [[0, Dp + .03, Wd + .2, .1], [0, .03, Wd + .2, .1]].forEach(a => box(g, trim, a[0], 2.02, a[1], a[2], .12, a[3])); [-1, 1].forEach(k => box(g, trim, k * (Wd / 2 + .05), 2.02, Dp / 2, .1, .12, Dp + .1)); box(g, glass, 0, 2.06, Dp / 2, Wd, .02, Dp).renderOrder = 4;   // 아랫단, 윗테(두께)와 유리 지붕: 위에서 내려다보는 화면에서도 안이 보이게
  [-1, 1].forEach(k => [0.04, Dp].forEach(z => box(g, trim, k * (Wd / 2), .42, z, .09, 1.6, .09)));                      // 네 귀 기둥
  box(g, trim, 0, 1.24, Dp, Wd, .05, .06);                                                                             // 가로 창살
  box(g, glass, 0, .42, Dp, Wd - .09, 1.6, .02).renderOrder = 4; [-1, 1].forEach(k => { box(g, glass, k * (Wd / 2), .42, Dp / 2, .02, 1.6, Dp - .1).renderOrder = 4; });
  box(g, warm, 0, .42, .03, Wd - .1, 1.6, .04); box(g, woodL, 0, 1.5, .1, Wd - .3, .05, .14); [-.8, -.3, .3, .8].forEach((x, i) => box(g, W.lam([0xc8553d, 0xe9dcc0, 0x7b5a3c, 0xd9a441][i]), x, 1.55, .1, .16, .18 + (i % 2) * .06, .1));   // 안쪽 벽과 선반
  box(g, wood, 0, .42, Dp - .2, Wd - .2, .42, .3); box(g, woodL, 0, .84, Dp - .2, Wd - .14, .04, .34);                    // 작업대(높이 0.88)
  const glow = box(g, glowM, 0, .42, Dp + .02, Wd - .1, 1.6, .02); glow.renderOrder = 5;
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1, 18), glowM); pool.rotation.x = -Math.PI / 2; pool.position.set(0, .05, Dp + 1.2); pool.scale.set(1.9, 1.2, 1); pool.renderOrder = 2; g.add(pool);
  const plate = W.sign(g, cfg.plate, 0, 2.3, Dp + .08, 'S', { w: 1.5, h: .3, bg: s.sign[0], fg: s.sign[1], border: true });
  /* 주인 */
  const A = W.buildAvatar({ top: cfg.top, pants: 0x3a3f47, shoe: 0x2a2a2a, hair: cfg.hair, bun: !!cfg.bun, apron: cfg.apron, hat: cfg.hat || 0 }); A.root.position.set(0, 0, .2); A.shadow.visible = false; g.add(A.root);
  const st = { speed: 0, phase: 0, gait: 0, time: idx * 1.7, reachL: 0, reachR: 0, bow: 0, look: 0, headY: 0, stir: 0, stirA: 0, wave: 0 }, T = Dp - .2, top = .88;
  const sc = { cfg, g, A, st, cx, wz: front + o * .2, N, clock: idx * 2.3, parts: {} }, pr = sc.parts;
  if (cfg.act === 'brew') {
    box(g, W.lam(0x2b2320), .12, top, T, .2, .02, .2); pr.cup = W.part(g, W.uCyl, 0xf4ecd8, .12, top + .08, T, .06, .12, .06); W.part(g, W.uCyl, 0x7b5a3c, .12, top + .2, T, .075, .1, .075); W.part(g, W.uCyl, 0x2b2320, .12, top + .26, T, .085, .015, .085);   // 받침, 잔, 드리퍼
    [-.7, -.45].forEach((x, i) => W.part(g, W.uCyl, i ? 0xc98a3a : 0xf4ecd8, x, top + .07, T, .05, .1, .05)); box(g, W.lam(0x3a2a22), .75, top, T, .26, .22, .2);   // 빈 잔들, 원두 통
    pr.kettle = new THREE.Group(); pr.kettle.position.set(0, -.27, .06); A.armR.add(pr.kettle); W.part(pr.kettle, W.uCyl, 0xb9bcc0, 0, 0, 0, .06, .1, .06); const sp = W.part(pr.kettle, W.uCyl, 0xb9bcc0, 0, .0, .09, .012, .16, .012); sp.rotation.x = 1.1;
    pr.steam = [0, 1, 2].map(i => { const m = new THREE.Mesh(W.uSphLo, steamM.clone()); m.scale.setScalar(.04); g.add(m); return m; });
  } else if (cfg.act === 'wok') {
    box(g, W.lam(0x4a4f57), 0, top, T, .7, .08, .3); pr.flame = new THREE.Mesh(new THREE.ConeGeometry(.12, .22, 8), new THREE.MeshBasicMaterial({ color: 0xff8a3a, transparent: true, opacity: .85 })); pr.flame.position.set(-.05, top + .16, T); g.add(pr.flame);
    pr.wok = new THREE.Group(); pr.wok.position.set(0, -.3, .12); A.armL.add(pr.wok); const bowl = W.part(pr.wok, W.uSph, 0x2b2f36, 0, 0, .1, .2, .07, .2); W.part(pr.wok, W.uCyl, 0x2b2f36, 0, .01, -.08, .02, .02, .1).rotation.x = Math.PI / 2;
    pr.bits = [0xe9a23b, 0x4f8f5b, 0xc8553d, 0xf1d98a, 0x8a5a33].map(c => W.part(pr.wok, W.uSphLo, c, 0, .05, .1, .03));
    pr.ladle = W.part(A.armR, W.uCyl, 0x9aa0a6, 0, -.34, .08, .012, .26, .012); pr.ladle.rotation.x = .9;
    [-.9, .85].forEach((x, i) => W.part(g, W.uCyl, i ? 0xf4ecd8 : 0xc8553d, x, top + .06, T, .11, .1, .11));   // 양념 통, 그릇
  } else {
    box(g, W.lam(0xf4ecd8), 0, top, T, 1.3, .015, .3); pr.dough = W.part(g, W.uSph, 0xf3e2bd, 0, top + .08, T, .19, .09, .15);                      // 밀가루 뿌린 판과 반죽
    [-.85, -.6].forEach((x, i) => W.part(g, W.uSph, 0xe9c98a, x, top + .06, T - i * .05, .09, .06, .08)); const pin = W.part(g, W.uCyl, 0xc9a877, .8, top + .04, T, .035, .5, .035); pin.rotation.z = Math.PI / 2; pin.rotation.y = .3;   // 빚어 둔 빵, 밀대
    pr.puff = [0, 1].map(() => { const m = new THREE.Mesh(W.uSphLo, steamM.clone()); m.scale.setScalar(.03); g.add(m); return m; });
  }
  return sc;
}).filter(Boolean);

let lit = 0;
hooks.update.push(dt => {
  const show = !G.indoor() && P.x < -60 && P.x > -125 && P.z > -8 && P.z < 14; allG.visible = show; if (!show) return;
  const night = X.isNight(); lit += ((night ? 1 : 0) - lit) * Math.min(1, dt * 2); glowM.opacity = .22 * lit; warm.emissive.setHex(night ? 0x6a5230 : 0x000000);
  scenes.forEach(sc => {
    const st = sc.st, pr = sc.parts, act = sc.cfg.act; st.time += dt; sc.clock += dt; const c = sc.clock % 8.2, near = Math.hypot(P.x - sc.cx, P.z - sc.wz) < 7.5;
    /* 0~5.2 일하기, 5.2~6.6 잠깐 쉬기, 6.6~8.2 고개 들어 인사(손님이 가까이 있을 때는 손도 흔든다) */
    const work = c < 5.2 ? Math.min(1, c / .5, (5.2 - c) / .4) : 0, greet = c > 6.6 ? Math.sin(Math.PI * (c - 6.6) / 1.6) : 0, kk = sc.N ? 1 : -1, toMe = clamp(Math.atan2((P.x - sc.cx) * kk, (P.z - sc.wz) * kk), -1.1, 1.1);
    st.headY = greet * (near ? toMe : .5) + (c >= 5.2 && c <= 6.6 ? Math.sin((c - 5.2) * 2.2) * .35 : 0); st.wave = near && greet > .25 ? greet : 0; st.bow = greet * .12; st.look = .28 * work;
    if (act === 'brew') { st.stir = work; st.stirA += dt * 3.2; st.reachL = .15 * work; st.reachR = 0;
      pr.steam.forEach((m, i) => { const u = ((st.time * .5 + i / 3) % 1); m.position.set(.12 + Math.sin(u * 6 + i) * .03, .88 + .3 + u * .38, .52); m.scale.setScalar(.03 + u * .05); m.material.opacity = work * .5 * (1 - u); }); }
    else if (act === 'wok') { const ts = Math.max(0, Math.sin(st.time * 5.6)), k = work; st.reachL = k * (.62 + .2 * ts); st.reachR = k * .55; st.bow = Math.max(st.bow, .08 * k);
      pr.bits.forEach((b, i) => { const u = (st.time * .9 + i * .21) % 1, up = k * Math.sin(Math.PI * u); b.position.set(Math.sin(i * 2.3) * .09, .05 + up * (.16 + (i % 3) * .05), .1 + Math.cos(i * 1.9) * .08); });
      pr.flame.scale.set(1 + .25 * Math.sin(st.time * 17), .5 + k * (.7 + .3 * Math.sin(st.time * 23)), 1); pr.flame.material.opacity = .35 + .5 * k; }
    else { const k = work, pu = Math.sin(st.time * 3.4), push = .5 + .5 * pu; st.reachL = st.reachR = k * (.5 + .3 * push); st.bow = Math.max(st.bow, k * (.1 + .12 * push));
      pr.dough.scale.set(.19 + .05 * push * k, .09 - .03 * push * k, .15 + .02 * push * k);
      pr.puff.forEach((m, i) => { const u = ((st.time * .7 + i * .5) % 1); m.position.set((i ? .22 : -.22), .9 + u * .16, .5); m.scale.setScalar(.02 + u * .05); m.material.opacity = k * .45 * (1 - u); }); }
    W.poseAvatar(sc.A, st);
  });
});
api.windowWork = { scenes: scenes.map(s => ({ shop: s.cfg.shop, act: s.cfg.act, x: s.cx, z: s.wz, st: s.st })), lit: () => lit, on: () => allG.visible };
});
})();
