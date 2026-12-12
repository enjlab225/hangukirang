/* 한국이랑 · 충돌(2026-12-12 대표: "아직도 벽 뚫고 다니고 사람끼리 통과해")
   1) 몸 충돌: 걷는 구역(D.walk) 안이라도 실제로 그려진 벽 · 담 · 매대 · 기둥이 몸 높이(발 위 0.35~1.5m)를 막으면 지나가지 못한다.
   2) 카메라 충돌: 캐릭터 → 카메라 사이를 실제 벽 · 지붕이 막으면 카메라를 그 앞으로 당긴다(벽 속으로 들어가 원형 구멍이 보이지 않게).
   3) 사람끼리: 걷는 사람(NPC)끼리 · NPC와 내 캐릭터가 겹치지 않게 서로 옆으로 비켜 간다(겉보기 위치만 살짝 옮긴다).
   방법: 그려진 메시의 삼각형을 16m 칸마다 필요할 때(처음 가까이 갈 때) 0.25m 격자로 굽는다. 라이브러리 없음.
   - body: 몸 높이를 막는 칸(1) · cam: 그 칸에서 막힌 높이의 아래 · 위(카메라가 그 사이면 막힘)
   사람 · 누르기용 보이지 않는 상자 · 투명한 것 · 글자판(noXray) · 아주 작은 소품은 넣지 않는다 */
(function () {
'use strict';
HG.collide = function (o) {
  const THREE = o.THREE, root = o.root, groundY = o.groundY, isPerson = o.isPerson;
  const TS = 16, CS = .25, N = TS / CS;          // 칸 16m, 격자 0.25m → 칸마다 64×64
  const BODY_LO = .35, BODY_HI = 1.5;            // 몸 높이 띠(발 위)
  const tiles = new Map(), tkey = (i, j) => i * 65536 + j;
  let index = null, built = 0;
  const _v = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _bb = new THREE.Box3();

  /* 넣을 메시 고르기 */
  function visibleChain(m) { let v = m; while (v) { if (!v.visible) return false; v = v.parent; } return true; }
  function pick(m) {
    if (!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh || m.isSprite) return false;
    if (m.userData && (m.userData.thing || m.userData.noXray || m.userData.noCollide)) return false;
    const mt = m.material; if (!mt || Array.isArray(mt) || mt.visible === false) return false;
    if (mt.transparent && mt.opacity < .5) return false;
    if (!m.geometry || !m.geometry.attributes || !m.geometry.attributes.position) return false;
    if (!m.visible || isPerson(m)) return false;
    return true;
  }
  /* 메시를 덮는 16m 칸에 메시 번호를 넣어 둔다 */
  /* 세로 면의 대부분(80%)이 메시 가운데를 향하면 안쪽 껍데기: 바깥에서는 면이 뒤로 돌아 그려지지 않는다 */
  function inward(m, bb) {
    const g = m.geometry, pos = g.attributes.position, idx = g.index, cnt = idx ? idx.count : pos.count; if (cnt > 6000) return false;
    const cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2, mw = m.matrixWorld; let inn = 0, tot = 0;
    for (let t = 0; t < cnt; t += 3) {
      _a.fromBufferAttribute(pos, idx ? idx.getX(t) : t).applyMatrix4(mw); _b.fromBufferAttribute(pos, idx ? idx.getX(t + 1) : t + 1).applyMatrix4(mw); _c.fromBufferAttribute(pos, idx ? idx.getX(t + 2) : t + 2).applyMatrix4(mw);
      const ux = _b.x - _a.x, uy = _b.y - _a.y, uz = _b.z - _a.z, vx = _c.x - _a.x, vy = _c.y - _a.y, vz = _c.z - _a.z, nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, nl = Math.hypot(nx, ny, nz);
      if (!nl || Math.abs(ny) / nl > .6) continue; tot++;
      const mx = (_a.x + _b.x + _c.x) / 3 - cx, mz = (_a.z + _b.z + _c.z) / 3 - cz; if (nx * mx + nz * mz < 0) inn++;
    }
    return tot >= 4 && inn / tot > .8;
  }
  let objN = 0, uid = 0;
  function buildIndex() {
    index = new Map(); built = performance.now(); objN = 0; rebuilds++;
    root.updateMatrixWorld(true);
    root.traverse(m => { objN++;
      if (!pick(m)) return;
      const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox();
      _bb.copy(g.boundingBox).applyMatrix4(m.matrixWorld);
      const sx = _bb.max.x - _bb.min.x, sy = _bb.max.y - _bb.min.y, sz = _bb.max.z - _bb.min.z;
      if (Math.max(sx, sz) < .12 && sy < .3) return;                    // 아주 작은 소품
      if (sy < .3 && _bb.max.y < .5) return;                            // 바닥 · 판석 · 낮은 턱
      if (m.material.side === THREE.FrontSide && inward(m, _bb)) return;   // 안쪽을 보는 껍데기(밖에서는 보이지 않는 예전 실내 벽 등)
      const big = Math.max(sx, sz) >= 1.2 && sy >= .8;                  // 카메라를 막는 큰 것(벽 · 지붕 · 차양)
      if (!m.userData._cid) m.userData._cid = ++uid; const e = { m, big, id: m.userData._cid, nb: !!m.userData.noBody };   // noBody: 땅 덩어리(산비탈 채움)는 카메라만 막고 몸은 막지 않는다
      for (let i = Math.floor(_bb.min.x / TS); i <= Math.floor(_bb.max.x / TS); i++) for (let j = Math.floor(_bb.min.z / TS); j <= Math.floor(_bb.max.z / TS); j++) {
        const k = tkey(i, j); let a = index.get(k); if (!a) index.set(k, a = []); a.push(e);
      }
    });
  }
  /* 한 칸 굽기 */
  function bake(i, j) {
    if (!index) buildIndex();
    const own = o.debug ? new Int32Array(N * N) : null, body = new Uint8Array(N * N), lo = new Float32Array(N * N).fill(1e9), hi = new Float32Array(N * N).fill(-1e9);
    const x0 = i * TS, z0 = j * TS, gy = new Float32Array(N * N);
    for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) gy[b * N + a] = groundY(x0 + (a + .5) * CS, z0 + (b + .5) * CS);
    const all = index.get(tkey(i, j)) || [], list = all.filter(e => visibleChain(e.m)), sig = sigOf(list);
    let steep = true;
    const markCell = (cx, cz, ylo, yhi, big) => {
      const a = Math.floor((cx - x0) / CS), b = Math.floor((cz - z0) / CS); if (a < 0 || b < 0 || a >= N || b >= N) return;
      const n = b * N + a, g = gy[n];
      if (steep && !cur.nb && yhi > g + BODY_LO && ylo < g + BODY_HI) { body[n] = 1; if (own) own[n] = cur.id; if (dbg && dbg.n === n && dbg.i === i && dbg.j === j) dbg.out.push({ id: cur.id, ylo, yhi, g, tri: [_a.toArray(), _b.toArray(), _c.toArray()].map(v => v.map(q => +q.toFixed(2))) }); }
      if (big) { if (ylo < lo[n]) lo[n] = ylo; if (yhi > hi[n]) hi[n] = yhi; }
    };
    let cur = null;
    for (let q = 0; q < list.length; q++) {
      cur = list[q]; const { m, big } = list[q], g = m.geometry, pos = g.attributes.position, idx = g.index, mw = m.matrixWorld;
      const cnt = idx ? idx.count : pos.count;
      for (let t = 0; t < cnt; t += 3) {
        const ia = idx ? idx.getX(t) : t, ib = idx ? idx.getX(t + 1) : t + 1, ic = idx ? idx.getX(t + 2) : t + 2;
        _a.fromBufferAttribute(pos, ia).applyMatrix4(mw); _b.fromBufferAttribute(pos, ib).applyMatrix4(mw); _c.fromBufferAttribute(pos, ic).applyMatrix4(mw);
        const mnx = Math.min(_a.x, _b.x, _c.x), mxx = Math.max(_a.x, _b.x, _c.x), mnz = Math.min(_a.z, _b.z, _c.z), mxz = Math.max(_a.z, _b.z, _c.z);
        if (mxx < x0 || mnx > x0 + TS || mxz < z0 || mnz > z0 + TS) continue;
        const ylo = Math.min(_a.y, _b.y, _c.y), yhi = Math.max(_a.y, _b.y, _c.y);
        if (yhi - ylo < .02 && yhi < .5) continue;                       // 바닥면
        const area2 = (_b.x - _a.x) * (_c.z - _a.z) - (_c.x - _a.x) * (_b.z - _a.z);
        /* 몸은 가파른 면(벽 · 옆면)만 막는다. 완만한 면(산비탈 · 탁자 윗면 · 지붕)은 몸을 막지 않는다 */
        const ux = _b.x - _a.x, uy = _b.y - _a.y, uz = _b.z - _a.z, vx = _c.x - _a.x, vy = _c.y - _a.y, vz = _c.z - _a.z;
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, nl = Math.hypot(nx, ny, nz) || 1; steep = Math.abs(ny) / nl < .6;
        if ((!steep || list[q].nb) && !big) continue;
        /* 세로로 선 면(벽): 위에서 보면 선분. 세 변을 0.1m 간격으로 찍는다(넓은 면도 가장자리는 같은 방식) */
        const edge = (p, r) => { const L = Math.hypot(r.x - p.x, r.z - p.z), n = Math.max(1, Math.ceil(L / .1));
          for (let s = 0; s <= n; s++) { const k = s / n, x = p.x + (r.x - p.x) * k, z = p.z + (r.z - p.z) * k;
            if (Math.abs(area2) < .02) markCell(x, z, ylo, yhi, big); else { const y = p.y + (r.y - p.y) * k; markCell(x, z, y - .05, y + .05, big); } } };
        edge(_a, _b); edge(_b, _c); edge(_c, _a);
        if (Math.abs(area2) >= .02) {   // 비스듬하거나 누운 면(지붕 · 차양 · 탁자 윗면): 덮는 칸마다 그 자리의 높이
          const ax0 = Math.max(mnx, x0), ax1 = Math.min(mxx, x0 + TS - 1e-4), az0 = Math.max(mnz, z0), az1 = Math.min(mxz, z0 + TS - 1e-4);
          for (let cx = Math.floor((ax0 - x0) / CS); cx <= Math.floor((ax1 - x0) / CS); cx++) for (let cz = Math.floor((az0 - z0) / CS); cz <= Math.floor((az1 - z0) / CS); cz++) {
            const px = x0 + (cx + .5) * CS, pz = z0 + (cz + .5) * CS;
            const w1 = ((_b.x - px) * (_c.z - pz) - (_c.x - px) * (_b.z - pz)) / area2, w2 = ((_c.x - px) * (_a.z - pz) - (_a.x - px) * (_c.z - pz)) / area2, w3 = 1 - w1 - w2;
            if (w1 < -.001 || w2 < -.001 || w3 < -.001) continue;
            const y = _a.y * w1 + _b.y * w2 + _c.y * w3; markCell(px, pz, y - .05, y + .05, big);
          }
        }
      }
    }
    const T = { body, own, lo, hi, sig, i, j, at: performance.now() }; tiles.set(tkey(i, j), T); return T;
  }
  let dbg = null;
  function why(x, z) { const i = Math.floor(x / TS), j = Math.floor(z / TS), a = Math.floor((x - i * TS) / CS), b = Math.floor((z - j * TS) / CS); dbg = { i, j, n: b * N + a, out: [] }; bake(i, j); const o = dbg.out; dbg = null; return o; }
  function tile(x, z) { const i = Math.floor(x / TS), j = Math.floor(z / TS); return tiles.get(tkey(i, j)) || bake(i, j); }
  function cellOf(x, z) { const T = tile(x, z), a = Math.floor((x - Math.floor(x / TS) * TS) / CS), b = Math.floor((z - Math.floor(z / TS) * TS) / CS); return { T, n: Math.min(N - 1, b) * N + Math.min(N - 1, a) }; }
  /* 몸이 이 자리에 설 수 있나(벽 · 매대 · 기둥이 몸 높이를 막지 않나). r: 몸 반지름(네 방향 점도 본다) */
  function ownerAt(x, z) { const c = cellOf(x, z); return c.T.own ? c.T.own[c.n] : 0; }
  function bodyHit(x, z, r) {
    const c = cellOf(x, z); if (c.T.body[c.n]) return true;
    if (r) for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .785, q = cellOf(x + Math.cos(a) * r, z + Math.sin(a) * r); if (q.T.body[q.n]) return true; }
    return false;
  }
  /* 선분이 몸 높이에서 막히지 않나 */
  function bodySeg(ax, az, bx, bz, r) { const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / .12)); for (let s = 0; s <= n; s++) { const k = s / n; if (bodyHit(ax + (bx - ax) * k, az + (bz - az) * k, r)) return false; } return true; }
  /* 카메라 선분: (ax,ay,az) 캐릭터 쪽 → (bx,by,bz) 카메라. 처음 막히는 곳까지의 거리 비율(0~1), 막힘 없으면 1 */
  function camClear(ax, ay, az, bx, by, bz) {
    const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / .12));
    for (let s = 1; s <= n; s++) { const k = s / n, x = ax + (bx - ax) * k, z = az + (bz - az) * k, y = ay + (by - ay) * k, c = cellOf(x, z);
      if (c.T.hi[c.n] > y && c.T.lo[c.n] < y) return Math.max(0, (s - 1) / n); }
    return 1;
  }
  /* 카메라 자리 한 점이 막혔나 */
  function camAt(x, z, y) { const c = cellOf(x, z); return c.T.hi[c.n] > y && c.T.lo[c.n] < y; }
  function sigOf(list) { let s = list.length; for (let k = 0; k < list.length; k++) s = (s * 31 + list[k].id) % 1000000007; return s; }
  /* 장면이 바뀌면 다시 굽는다: 새로 지은 물건(물건 수가 바뀜)은 목록부터, 가까이 가면 보이는 묶음(시장 소품 등)은 그 칸만 */
  let chkT = 0, idxT = 0, rebuilds = 0;
  function refresh(x, z, dt) {
    if (!index) return;
    /* 가까운 칸은 미리 하나씩 굽는다(한 프레임에 한 칸: 갤럭시에서 걷다가 끊기지 않게) */
    const i0 = Math.floor(x / TS), j0 = Math.floor(z / TS);
    outer: for (let r = 0; r <= 2; r++) for (let i = i0 - r; i <= i0 + r; i++) for (let j = j0 - r; j <= j0 + r; j++) if (!tiles.has(tkey(i, j))) { bake(i, j); break outer; }
    if ((chkT += dt) < .5) return; chkT = 0;
    /* 새로 지은 물건이 생겼으면(물건 수가 바뀜) 목록을 다시 만든다. 3초에 한 번까지 */
    if ((idxT += .5) >= 3) { let n = 0; root.traverse(() => { n++; }); if (n !== objN) { idxT = 0; buildIndex(); } }
    for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) { const T = tiles.get(tkey(i, j)); if (!T) continue; const all = index.get(tkey(i, j)) || []; if (sigOf(all.filter(e => visibleChain(e.m))) !== T.sig) bake(i, j); }
  }
  function reset() { index = null; tiles.clear(); }
  return { ownerAt, bodyHit, bodySeg, camClear, camAt, reset, refresh, why, entry: id => { for (const a of (index ? index.values() : [])) for (const e of a) if (e.id === id) return e; return null; }, stats: () => ({ rebuilds, tiles: tiles.size, meshes: index ? [...index.values()].reduce((s, a) => s + a.length, 0) : 0, built }), TS, CS };
};

/* 사람끼리 비켜 가기(2026-12-12). 각 사람의 위치는 그 사람을 움직이는 코드(거리 사람 · 궁 관광객 · 동행 등)가 정하고,
   여기서는 그 위에 겉보기 옆걸음(offset)만 더한다. 매 프레임 그 코드보다 먼저 지난번에 더한 만큼을 빼 두고(pre), 뒤에 새로 더한다(post).
   - 마주 오는 사람은 0.7초 앞을 내다보고 서로 오른쪽으로 비켜 지나간다. 서 있는 사람은 걷는 사람끼리는 움직이지 않고, 내 캐릭터가 파고들 때만 살짝 비켜 준다.
   - 비켜선 자리가 길 밖이거나 벽 · 매대에 걸리면 옮기지 않는다. 비킬 일이 없으면 천천히 제자리로 돌아온다 */
HG.crowdAvoid = function (o) {
  const people = o.people, player = o.player, ok = o.ok, R = .34, LOOK = .7, MAXO = .9, NEAR2 = 45 * 45;
  const st = new Map();   // root → { bx, bz(owner 위치), ox, oz, fx, fz(지난번 최종), vx, vz }
  const vis = r => { let v = r; while (v) { if (!v.visible) return false; v = v.parent; } return true; };
  function pre() {
    st.forEach((s, r) => { if (s.on && r.position.x === s.fx && r.position.z === s.fz) { r.position.x = s.lx; r.position.z = s.lz; } s.on = false; });
  }
  const fx = [], fixed = new Map(), _w = { x: 0, z: 0 };
  const act = [], par = new Map();   // 부모 묶음 → 지난 프레임 위치 · 방향(움직이는 묶음인지 보려고)
  function post(dt) {
    if (!(dt > 0)) return;
    const pl = player(); act.length = 0; fx.length = 0;
    par.forEach(q => { q.seen = false; });
    for (let i = 0; i < people.length; i++) {
      const r = people[i]; if (!r || r.isMesh || !r.parent || r === pl.root) continue;
      /* 부모 묶음(덕수궁 · 궁 안처럼 자리 옮겨 지은 묶음)의 좌표계를 거쳐 실제 위치로 잰다. 부모가 프레임마다 움직이면(따릉이 · 썰매에 탄 사람) 뺀다 */
      const e = r.parent.matrixWorld.elements; let q = par.get(r.parent);
      if (!q) { q = { t: [e[0], e[2], e[8], e[10], e[12], e[14]], still: 0 }; par.set(r.parent, q); }
      if (!q.seen) { q.seen = true; const t = q.t; const moved = Math.abs(t[4] - e[12]) > 1e-4 || Math.abs(t[5] - e[14]) > 1e-4 || Math.abs(t[0] - e[0]) > 1e-5 || Math.abs(t[1] - e[2]) > 1e-5;
        q.still = moved ? 0 : q.still + 1; q.t = [e[0], e[2], e[8], e[10], e[12], e[14]]; q.det = e[0] * e[10] - e[8] * e[2]; }
      if (q.still < 2 || Math.abs(q.det) < 1e-6) { const s0 = st.get(r); if (s0) { s0.ox = 0; s0.oz = 0; }
        /* 움직이는 묶음에 탄 사람(행렬 · 따릉이)은 옮기지 않고, 다른 사람이 비키는 장애물로만 쓴다 */
        if (vis(r)) { const me = r.matrixWorld.elements; _w.x = me[12]; _w.z = me[14]; const dx = _w.x - pl.x, dz = _w.z - pl.z; if (dx * dx + dz * dz < NEAR2) { const f = fixed.get(r) || { me: true, mv: true, ox: 0, oz: 0, vx: 0, vz: 0 }; if (f.bx !== undefined) { f.vx = (_w.x - f.bx) / dt; f.vz = (_w.z - f.bz) / dt; if (Math.hypot(f.vx, f.vz) > 6) { f.vx = 0; f.vz = 0; } } f.bx = _w.x; f.bz = _w.z; f.t = 1; fixed.set(r, f); fx.push(f); } }
        continue; }
      /* cnode: 인스턴스 군중(palacelife)의 사람 상태. 그 기준 위치에 비킴(ox, oz)을 더해 그린다 */
      const cn = r.userData.cnode, lx = cn ? cn.x : r.position.x, lz = cn ? cn.z : r.position.z, ly = r.position.y, wx = e[0] * lx + e[4] * ly + e[8] * lz + e[12], wz = e[2] * lx + e[6] * ly + e[10] * lz + e[14];
      const dx = wx - pl.x, dz = wz - pl.z; if (dx * dx + dz * dz > NEAR2 || !vis(r)) continue;
      let s = st.get(r); if (!s) { s = { bx: wx, bz: wz, lx, lz, ox: 0, oz: 0, vx: 0, vz: 0, fx: NaN, fz: NaN }; st.set(r, s); }
      const vx = (wx - s.bx) / dt, vz = (wz - s.bz) / dt;
      if (Math.hypot(vx, vz) > 6) { s.vx = 0; s.vz = 0; s.ox = 0; s.oz = 0; } else { s.vx += (vx - s.vx) * Math.min(1, dt * 6); s.vz += (vz - s.vz) * Math.min(1, dt * 6); }   // 순간이동한 사람은 새로 시작
      s.bx = wx; s.bz = wz; s.lx = lx; s.lz = lz; s.q = q; s.r = r; s.cn = cn; s.mv = Math.hypot(s.vx, s.vz) > .25; s.px = 0; s.pz = 0; s.urg = false; act.push(s);
    }
    const P = { bx: pl.x, bz: pl.z, ox: 0, oz: 0, vx: pl.vx, vz: pl.vz, mv: Math.hypot(pl.vx, pl.vz) > .25, me: true };
    const all = act.concat([P], fx);
    for (let a = 0; a < act.length; a++) {
      const A = act[a];
      for (let b = 0; b < all.length; b++) {
        const B = all[b]; if (B === A || (b < act.length && b < a)) continue;
        const both = !A.mv && !B.mv && !B.me;   // 둘 다 서 있으면 아주 깊이 겹친 것(0.4m 안)만 떼어 놓는다(벤치에 나란히 앉은 사람은 그대로)
        const ax = A.bx + A.ox, az = A.bz + A.oz, bx = B.bx + B.ox, bz = B.bz + B.oz;
        let dx = ax - bx, dz = az - bz; const d0 = Math.hypot(dx, dz); if (d0 > 3.2) continue;
        /* 지금 겹침 + 0.7초 뒤 겹침(마주 오는 사람) */
        const fx = dx + (A.vx - B.vx) * LOOK, fz = dz + (A.vz - B.vz) * LOOK, d1 = Math.hypot(fx, fz);
        const need = both ? .4 : 2 * R, pen0 = need - d0, pen1 = both ? 0 : (need + .15) - d1;
        if (pen0 <= 0 && pen1 <= 0) continue;
        let ux, uz;
        if (pen0 > 0 && d0 > 1e-3) { ux = dx / d0; uz = dz / d0; }
        else { const rvx = A.vx - B.vx, rvz = A.vz - B.vz, rl = Math.hypot(rvx, rvz) || 1; ux = rvz / rl; uz = -rvx / rl; if (ux * dx + uz * dz < 0) { ux = -ux; uz = -uz; } }   // 상대 속도에 직각, 이미 치우친 쪽으로
        const k = Math.max(pen0, pen1 * .6);
        const wa = B.me ? 1 : (A.mv === B.mv ? .5 : pen0 > 0 ? .5 : A.mv ? 1 : 0), wb = B.me ? 0 : 1 - wa;   // 걷는 사람이 길가에 막혀 못 비키고 이미 닿았으면 서 있는 사람도 반 걸음 비킨다
        if (B.me && pen0 > 0) A.urg = true;   // 내 캐릭터(또는 행렬)와 이미 겹쳤으면 다음 프레임을 기다리지 않고 바로 비킨다
        A.px += ux * k * wa; A.pz += uz * k * wa; if (!B.me) { B.px -= ux * k * wb; B.pz -= uz * k * wb; }
      }
    }
    const kk = Math.min(1, dt * 5), back = Math.exp(-dt / .9);   // 원래 길 밖에 서 있던 사람(궁 마당 군중 등)은 길 검사 없이 그 자리 둘레로 비킨다
    for (let a = 0; a < act.length; a++) {
      const s = act[a]; let nx, nz;
      if (s.px || s.pz) { const k2 = s.urg ? 1 : kk; nx = s.ox + s.px * k2; nz = s.oz + s.pz * k2; } else { nx = s.ox * back; nz = s.oz * back; } s.urg = false;
      const l = Math.hypot(nx, nz); if (l > MAXO) { nx *= MAXO / l; nz *= MAXO / l; }
      if ((nx || nz) && !ok(s.bx + nx, s.bz + nz) && ok(s.bx, s.bz)) { nx = s.ox * back; nz = s.oz * back; if (!ok(s.bx + nx, s.bz + nz)) { nx = 0; nz = 0; } }
      if (Math.abs(nx) < 1e-4 && Math.abs(nz) < 1e-4) { nx = 0; nz = 0; }
      s.ox = nx; s.oz = nz;
      /* 실제 좌표의 비킴(nx, nz)을 부모 좌표로 바꿔 더한다 */
      const t = s.q.t, inv = 1 / s.q.det, lnx = (t[3] * nx - t[2] * nz) * inv, lnz = (-t[1] * nx + t[0] * nz) * inv;
      if (s.cn) { s.cn.ox = lnx; s.cn.oz = lnz; }
      s.r.position.x = s.lx + lnx; s.r.position.z = s.lz + lnz; s.fx = s.r.position.x; s.fz = s.r.position.z; s.on = true;
    }
    if (st.size > 400) st.forEach((s, r) => { if (!r.parent) st.delete(r); });
  }
  return { pre, post, st };
};
})();
