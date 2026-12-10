/* 한국이랑 · 서촌이랑 동네 기능 26: 진짜 지하철 출구
   보도에 뚫린 계단 입구, 땅 밑으로 내려가는 계단과 손잡이, 둘레 돌난간, 비를 막는 유리 덮개, 노선색 번호판.
   땅에 구멍을 내지 않고 스텐실로 '구멍 자리'에만 땅 밑 계단을 그린다:
     1) 구멍 판(색 없음)이 보이는 화소에 스텐실 1을 찍는다(앞을 가린 사람·기둥은 깊이 검사로 빠진다)
     2) 스텐실 1인 화소만 깊이를 맨 뒤로 되돌린다
     3) 땅 밑 계단·벽·바닥을 스텐실 1인 화소에만 그린다
   불투명 물체를 다 그린 뒤(renderOrder 크게) 그려서 앞에 선 사람·덮개 기둥이 잘리지 않는다.
   자료: data.js subwayExits(역, 번호, 가운데 x·z, 나가는 쪽 dir: 'N'·'S'·'E'·'W' = 계단을 올라와 바라보는 쪽) */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, W = G.W, D = G.D, C = W.C;
const LIST = (D.subwayExits || []).filter(e => !e.realMap || (D.realMap && D.realMap.on !== false));
if (!LIST.length) { api.subwayExits = { n: 0 }; return; }
const ZU = 'subUp', ZP = 'subPit';
const IW = 1.7, IL = 3.8, WT = .15, WH = .95, STEPS = 12, RISE = .19, TREAD = .27, DEEP = STEPS * RISE;
const DIRS = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };
const LINE = { 3: 0xef7c1c, 5: 0x996cac };

/* 땅 밑(스텐실 안)에 그릴 재질 */
const sten = m => Object.assign(m, { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc, stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp, stencilZPass: THREE.KeepStencilOp });
const holeMat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp });
const clearMat = sten(new THREE.ShaderMaterial({
  vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w * 0.99999; }',
  fragmentShader: 'void main(){ gl_FragColor = vec4(0.0); }', colorWrite: false, depthWrite: true, depthFunc: THREE.AlwaysDepth
}));

/* 지역 좌표(u: 나가는 쪽 앞, v: 오른쪽) → 세계 좌표. 상자는 방향에 맞춰 가로세로를 바꾼다 */
function frame(e) {
  const d = DIRS[e.dir], n = [-d[1], d[0]];
  const at = (u, v) => [e.x + d[0] * u + n[0] * v, e.z + d[1] * u + n[1] * v];
  const along = d[0] !== 0;   // 길이 방향이 x축이면 true
  const bx = (zn, u, v, y0, lu, lv, h, col) => { const p = at(u, v); W.box(zn, p[0], y0, p[1], along ? lu : lv, h, along ? lv : lu, col); };
  return { d, n, at, along, bx };
}
const holes = [];
LIST.forEach(e => {
  const F = frame(e), bx = F.bx, col = LINE[e.line || 3] || LINE[3];
  /* ----- 땅 밑: 계단(위가 나가는 쪽), 층계참, 양옆 벽, 안쪽 통로 ----- */
  const top = IL / 2;
  for (let i = 0; i < STEPS; i++) {
    const u1 = top - i * TREAD, y = -i * RISE, shade = 1 - i / STEPS * .55;
    const c = new THREE.Color(0xb9b2a5).multiplyScalar(shade).getHex();
    bx(ZP, u1 - TREAD / 2, 0, y - RISE - .02, TREAD, IW, RISE + .02, c);                                 // 디딤판
    bx(ZP, u1 - .03, 0, y - .012, .06, IW - .1, .014, new THREE.Color(0xd8b13a).multiplyScalar(shade).getHex());   // 미끄럼 막는 띠
  }
  const bottomU = top - STEPS * TREAD;
  bx(ZP, (bottomU - IL / 2 - 1.2) / 2, 0, -DEEP - .2, IL / 2 + bottomU + 1.2, IW, .2, 0x5a564f);     // 층계참(구멍 뒤 땅 밑까지)
  [-1, 1].forEach(s => bx(ZP, 0, s * (IW / 2 + .05), -DEEP - .2, IL + 2.4, .1, DEEP + .2, 0xd9d4c8)); // 양옆 벽(밝은 타일)
  [-1, 1].forEach(s => bx(ZP, 0, s * (IW / 2 - .02), -DEEP - .2, IL + 2.4, .04, .9, 0x8f8a80));      // 벽 아래 띠
  bx(ZP, -IL / 2 - 1.25, 0, -DEEP - .2, .1, IW + .2, DEEP + .2, 0xcfc8ba);                            // 안쪽 끝 벽
  bx(ZP, -IL / 2 - 1.19, 0, -DEEP, .02, IW * .6, 1.9, 0xfff1c8);                                       // 안쪽 통로 불빛
  /* 손잡이: 위에서 아래로 기울어진 쇠 난간 */
  [-1, 1].forEach(s => {
    const p0 = F.at(top - .1, s * (IW / 2 - .12)), p1 = F.at(bottomU, s * (IW / 2 - .12)), y0 = .85, y1 = -DEEP + .85;
    const len = Math.hypot(top - .1 - bottomU, y0 - y1), mx = (p0[0] + p1[0]) / 2, mz = (p0[1] + p1[1]) / 2, my = (y0 + y1) / 2, ang = Math.atan2(y0 - y1, top - .1 - bottomU);
    W.put(ZP, W.gBox(), 0xc9ccd0, mx, my, mz, F.along ? len : .05, .05, F.along ? .05 : len, 0, F.along ? 0 : -ang * F.d[1], F.along ? ang * F.d[0] : 0);
  });
  /* 구멍 판 */
  const hc = F.at(0, 0), hole = new THREE.Mesh(new THREE.PlaneGeometry(F.along ? IL : IW, F.along ? IW : IL), holeMat);
  hole.rotation.x = -Math.PI / 2; hole.position.set(hc[0], .06, hc[1]); hole.renderOrder = 50; G.outG.add(hole);   // 보도 판(윗면 0~.05)보다 살짝 위
  const clr = new THREE.Mesh(hole.geometry, clearMat); clr.rotation.x = -Math.PI / 2; clr.position.copy(hole.position); clr.renderOrder = 51; G.outG.add(clr);
  holes.push(hole, clr);
  const a = F.at(-IL / 2 - WT, -(IW / 2 + WT)), b = F.at(top + .1, IW / 2 + WT);   // 걷지 못하게 막는 자리
  (D.blocks = D.blocks || []).push({ id: 'exit:' + e.station + e.no, x1: Math.min(a[0], b[0]), x2: Math.max(a[0], b[0]), z1: Math.min(a[1], b[1]), z2: Math.max(a[1], b[1]) });

  /* ----- 땅 위: 돌난간(양옆·뒤), 노란 점자 블록, 유리 덮개, 번호판 ----- */
  [-1, 1].forEach(s => { bx(ZU, -.1, s * (IW / 2 + WT / 2), 0, IL + .2, WT, WH, 0x9e978a); bx(ZU, -.1, s * (IW / 2 + WT / 2), WH, IL + .3, WT + .06, .06, 0x6f6a62); });
  bx(ZU, -IL / 2 - WT / 2, 0, 0, WT, IW + WT * 2, WH, 0x9e978a); bx(ZU, -IL / 2 - WT / 2, 0, WH, WT + .06, IW + WT * 2 + .06, .06, 0x6f6a62);
  bx(ZU, top + .35, 0, 0, .5, IW, .012, 0xe2b630);                                              // 계단 앞 점자 블록
  const H1 = 2.75, H0 = 2.45, CL = IL + .5;                                                     // 덮개: 나가는 쪽이 조금 높다
  [[top + .15, 1], [top + .15, -1], [-IL / 2 - .1, 1], [-IL / 2 - .1, -1]].forEach(a => { const p = F.at(a[0], a[1] * (IW / 2 + WT / 2)); W.cyl(ZU, p[0], 0, p[1], .07, a[0] > 0 ? H1 : H0, 0x5d6066, 10); });
  const tilt = Math.atan2(H1 - H0, CL), rc = F.at(0, 0);
  [-1, 1].forEach(sd => { const p = F.at(0, sd * (IW / 2 + .4)); W.put(ZU, W.gBox(), 0x5d6066, p[0], (H0 + H1) / 2 + .06, p[1], F.along ? CL + .3 : .1, .1, F.along ? .1 : CL + .3, 0, F.along ? 0 : -tilt * F.d[1], F.along ? tilt * F.d[0] : 0); });   // 지붕 테두리 쇠틀(양옆)
  [[top + .15, H1], [-IL / 2 - .1, H0]].forEach(a => bx(ZU, a[0], 0, a[1], .1, IW + .9, .12, 0x5d6066));                                       // 앞뒤 가로대
  /* 번호판: 덮개 앞머리 위(노선색 네모 + 흰 번호), 옆으로 역 이름 띠 */
  const fp = F.at(top + .2, 0), face = e.dir;
  bx(ZU, top + .2, 0, H1 + .02, .08, IW + .9, .5, 0x2b2e33);
  W.sign(G.outG, String(e.no), fp[0] + F.d[0] * .05 + F.n[0] * -(IW / 2 + .05), H1 + .27, fp[1] + F.d[1] * .05 + F.n[1] * -(IW / 2 + .05), face, { w: .46, h: .46, bg: col, fg: 0xffffff });
  W.sign(G.outG, e.station, fp[0] + F.d[0] * .05 + F.n[0] * .3, H1 + .27, fp[1] + F.d[1] * .05 + F.n[1] * .3, face, { w: 1.9, h: .36, bg: 0x2b2e33, fg: 0xffffff });
  if (e.sub) { const sp = F.at(-.4, IW / 2 + WT + .01); W.sign(G.outG, e.sub, sp[0], .6, sp[1], F.along ? (F.n[1] > 0 ? 'S' : 'N') : (F.n[0] > 0 ? 'E' : 'W'), { w: 2.4, h: .3, bg: 0xf4f1ea, fg: 0x23262b, border: true }); }
});
/* 유리: 지붕과 양옆 판(반투명, 따로 한 덩어리) */
const glassMat = new THREE.MeshLambertMaterial({ color: 0xcfe6ec, transparent: true, opacity: .38, depthWrite: false, side: THREE.DoubleSide });
const glassG = new THREE.Group(); G.outG.add(glassG);
LIST.forEach(e => {
  const F = frame(e), H1 = 2.75, H0 = 2.45, CL = IL + .5, tilt = Math.atan2(H1 - H0, CL), rc = F.at(0, 0);
  const roof = new THREE.Mesh(W.uBox, glassMat); roof.scale.set(F.along ? CL : IW + .7, .03, F.along ? IW + .7 : CL); roof.position.set(rc[0], (H0 + H1) / 2 + .13, rc[1]);
  if (F.along) roof.rotation.z = tilt * F.d[0]; else roof.rotation.x = -tilt * F.d[1]; glassG.add(roof);
  [-1, 1].forEach(s => { const p = F.at(-.1, s * (IW / 2 + WT / 2)), side = new THREE.Mesh(W.uBox, glassMat); side.scale.set(F.along ? IL : .02, 1.45, F.along ? .02 : IL); side.position.set(p[0], WH + .78, p[1]); glassG.add(side); });
});
const up = W.flushZone(ZU); if (up) G.outG.add(up);
const pit = W.flushZone(ZP);
if (pit) { pit.material = sten(new THREE.MeshLambertMaterial({ vertexColors: true })); pit.renderOrder = 52; pit.frustumCulled = false; G.outG.add(pit); }
api.subwayExits = { n: LIST.length, list: LIST.map(e => e.station + ' ' + e.no) };
});
})();
