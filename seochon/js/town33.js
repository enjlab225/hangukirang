/* 한국이랑 · 서촌이랑 동네 기능 33: 광화문광장 이순신 장군 동상 옆 구세군 자선냄비(그림만, 결제·모금 없음)
   - 동상 받침 동쪽 옆, 보행로 바깥쪽 가장자리에 삼각대와 붉은 냄비를 놓는다. 동상 정면 시야와 걷는 길(동상 서쪽 옆 첫 화면 자리)은 비운다.
   - 냄비를 누르면(가까이 가서) 아래 줄에 "구세군 공식 후원 페이지 열기" 링크만 나온다. 링크는 구세군 공식 주소 하나뿐이고,
     우리 사이트에서는 엽전을 내거나 돈을 받거나 모금을 세지 않는다. 구세군 로고·상표 그림은 쓰지 않았다(붉은 냄비 모양만 새로 그린 것).
   - 링크는 진짜 <a> 요소라서, 눌렀을 때 새 탭이 팝업 차단 없이 열린다. */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, W = G.W, P = G.P, el = G.el, btn = G.btn;
const URL_OFFICIAL = 'https://www.thesalvationarmy.or.kr/kettle/2026';
const yi = D.statues.find(s => s.id === 'yi'); if (!yi) return;
const KX = yi.x - 6.2, KZ = yi.z - .7;   // 2026-12-10 대표: 이순신 동상 왼쪽(서쪽). 첫 화면에서 걷는 길(x -2.6 줄)은 비우고, 냄비 오른쪽(동쪽)에 종 치는 사람을 둔다
const g = new THREE.Group(); g.position.set(KX, 0, KZ); g.scale.setScalar(1.2); G.outG.add(g);   // 폰 화면에서 작아 놓치기 쉬워 1.2배(받침·판은 동상 받침 바깥 0.6m 이상 유지)
const dark = 0x2d2f33, red = 0xd9453a, redD = 0xa8332a, wood = 0x8a6a45, gold = 0xe8b84a, cream = 0xfff3d6, pink = 0xf59aa0;
// 삼각대: 실제 거리 자선냄비처럼 검은 다리 셋이 위 꼭짓점에서 모이고 아래로 넓게 벌어진다(위로 좁아지는 지지대). 냄비는 꼭짓점에서 사슬로 매단다
const TOP = 1.95, FOOT = .92, up = new THREE.Vector3(0, 1, 0);
for (let i = 0; i < 3; i++) {
  const a = i * Math.PI * 2 / 3 + .5, bx = Math.sin(a) * FOOT, bz = Math.cos(a) * FOOT, L = Math.hypot(FOOT, TOP);
  const leg = W.part(g, W.uCyl, dark, bx / 2, TOP / 2, bz / 2, .03, L, .03);
  leg.quaternion.setFromUnitVectors(up, new THREE.Vector3(-bx, TOP, -bz).normalize());
  W.part(g, W.uSph, dark, bx, .03, bz, .05, .03, .05);   // 발끝
}
W.part(g, W.uSph, dark, 0, TOP, 0, .07, .07, .07);              // 꼭짓점 이음새
W.part(g, W.uCyl, dark, 0, (TOP + 1.2) / 2, 0, .012, TOP - 1.2, .012);   // 걸이 사슬
// 냄비: 동글동글 통통한 붉은 몸통, 검은 테두리, 흰 털 둘레와 금빛 동전 구멍(산타 모자 같은 느낌)
W.part(g, W.uSph, red, 0, .72, 0, .5, .46, .5); W.part(g, W.uCyl, dark, 0, .99, 0, .44, .07, .44); W.part(g, W.uCyl, dark, 0, .5, 0, .5, .035, .5);   // 검은 테두리와 배 둘레 띠(솥 느낌)
W.part(g, W.uCyl, dark, 0, 1.1, 0, .012, .2, .012); W.part(g, W.uSph, cream, 0, 1.03, 0, .3, .08, .3); W.part(g, W.uBox, gold, 0, 1.1, .02, .16, .03, .05);
W.part(g, W.uSph, cream, 0, 1.17, 0, .07, .07, .07);   // 위쪽 작은 방울
// 얼굴: 까만 눈 둘, 분홍 볼, 작은 입 (앞은 남쪽, 첫 화면에서 보이는 쪽). 2026-12-10 대표 요청으로 웃는 얼굴 이전 표정으로 되돌림
W.part(g, W.uSph, dark, -.17, .78, .45, .05, .055, .03); W.part(g, W.uSph, dark, .17, .78, .45, .05, .055, .03);
W.part(g, W.uSph, pink, -.3, .67, .4, .08, .045, .03); W.part(g, W.uSph, pink, .3, .67, .4, .08, .045, .03);
W.part(g, W.uBox, dark, 0, .64, .49, .1, .02, .02);
// 금빛 방울 하나를 냄비 테에 단다
W.part(g, W.uSph, gold, .38, .93, .18, .06, .06, .06);
// 알림판: 나무 말뚝과 크림색 판, 붉은 하트(글자는 누르면 아래 줄에 나온다). 벌어진 다리 바깥 앞쪽
const SX = -.98, SZ = .62;
W.part(g, W.uCyl, wood, SX, .42, SZ, .03, .84, .03); W.part(g, W.uBox, cream, SX, .95, SZ, .44, .3, .035);
W.part(g, W.uSph, red, SX - .06, .97, SZ + .024, .06, .06, .02); W.part(g, W.uSph, red, SX + .06, .97, SZ + .024, .06, .06, .02); W.part(g, W.uBox, red, SX, .91, SZ + .024, .09, .09, .02).rotation.z = Math.PI / 4;
// 바닥 받침(눈에 띄는 작은 원)
const pad = new THREE.Mesh(new THREE.CircleGeometry(1.05, 24), new THREE.MeshBasicMaterial({ color: 0xd8cbb7, transparent: true, opacity: .55, depthWrite: false })); pad.rotation.x = -Math.PI / 2; pad.position.y = .035; g.add(pad);
/* 종 치는 사람(자체 디자인 · 실제 단체 제복·로고 없음): 냄비 오른쪽에서 웃으며 손종을 흔든다. 호박색 겨울 외투, 빨간 목도리, 털모자 */
const ringer = W.buildAvatar({ top: 0xdba85f, pants: 0x353a38, shoe: 0x2a2320, hair: 0x2f2a28 });
ringer.root.position.set(KX + 1.55, 0, KZ + .25); ringer.root.rotation.y = -.25; G.outG.add(ringer.root);
W.part(ringer.head, W.uSphLo, 0x9d5144, 0, .2, -.01, .25, .17, .25);                    // 털모자
W.part(ringer.head, W.uSphLo, 0xf8f2e7, 0, .36, -.01, .07, .07, .07);                   // 모자 방울
W.part(ringer.body, W.uCyl, 0xc8453b, 0, .74, .01, .14, .06, .13);                       // 목도리
W.part(ringer.body, W.uBox, 0xc8453b, .07, .62, .14, .05, .16, .02).rotation.z = -.15;  // 목도리 끝
const bell = new THREE.Group(); bell.position.set(0, -.34, .02); ringer.armR.add(bell);
W.part(bell, W.uCyl, 0x5f3f2b, 0, .05, 0, .016, .1, .016);                               // 손잡이
{ const m = new THREE.Mesh(new THREE.CylinderGeometry(.03, .075, .1, 14), W.lam(0xe8b84a)); m.position.y = -.04; bell.add(m); }   // 금빛 종
ringer.mouth.scale.set(1.5, 1.5, 1.5);                                                    // 활짝 웃는 입
let ringT = 0;
G.hooks.update.push(dt => {
  if (!ringer.root.visible || Math.hypot(P.x - KX, P.z - KZ) > 60) return; ringT += dt;
  const sw = Math.sin(ringT * 9) * .35;                                                   // 종을 앞뒤로 딸랑딸랑
  ringer.armR.rotation.set(-1.1 + sw * .4, 0, -.15); bell.rotation.x = 1.1 + sw;
  ringer.armL.rotation.set(-.15, 0, .25 + Math.sin(ringT * 1.3) * .05);
  ringer.head.rotation.y = Math.sin(ringT * .7) * .25;
});
const ax = KX + .3, az = KZ + 2.0;   // 가까이 서는 자리: 냄비 남쪽 보행 공간(동상 받침 바깥)
let open = false;
const t = G.addThing({ id: 'kettle:salvation', reach: 14, label: '구세군 자선냄비', aria: '구세군 자선냄비 · 공식 후원 페이지 안내', x: KX, z: KZ, ringY: .03, ringR: .62, hitY: .85, hit: [1.9, 2.3, 1.9], labelY: 2.2, ax: ax, az: az, ah: Math.atan2(KX - ax, KZ - az), enabled: () => true,
  act: () => { open = true; G.hideHint(); G.renderCtx(); } });
G.hooks.update.push(() => { if (open && Math.hypot(P.x - KX, P.z - KZ) > 5.5) { open = false; G.renderCtx(); } });
G.hooks.ctx.push(ctx => {
  if (!open) return false;
  const w = el('span', 'what wide'); w.appendChild(el('b', '', '구세군 자선냄비 · ')); w.appendChild(document.createTextNode('여기서는 결제·모금을 하지 않아요. 공식 페이지에서 해요')); ctx.appendChild(w);
  const a = el('a', 'go', '구세군 공식 후원 페이지 열기'); a.href = URL_OFFICIAL; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.id = 'kettle-link';
  ctx.appendChild(a);
  ctx.appendChild(btn('sub', '닫기', () => { open = false; G.renderCtx(); })); return true;
});
api.kettle = { x: KX, z: KZ, url: URL_OFFICIAL, thing: t, isOpen: () => open };
});
})();
