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
const KX = yi.x + 2.9, KZ = yi.z - 1.0;   // 이순신 동상 받침 동쪽 옆 약 1.7m(받침 x 1.25 끝), 첫 화면(동상 서쪽 옆에서 북쪽을 봄)에서 동상 오른쪽에 함께 보이는 자리
const g = new THREE.Group(); g.position.set(KX, 0, KZ); g.scale.setScalar(1.4); G.outG.add(g);   // 폰 화면에서 작아 놓치기 쉬워 1.4배(받침·판은 동상 받침 바깥 0.6m 이상 유지)
const dark = 0x2d2f33, red = 0xc8402f, redD = 0x9c2f23, wood = 0x8a6a45;
// 삼각대: 세 다리가 위에서 모인다
for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + .5, leg = W.part(g, W.uCyl, dark, Math.sin(a) * .28, .78, Math.cos(a) * .28, .026, 1.62, .026); leg.rotation.set(Math.cos(a) * .2, 0, -Math.sin(a) * .2); }
W.part(g, W.uCyl, dark, 0, 1.58, 0, .05, .05, .05);
W.part(g, W.uCyl, dark, 0, 1.3, 0, .008, .6, .008);   // 걸이 사슬
// 냄비: 붉은 몸통, 어두운 테두리와 뚜껑, 동전 구멍 자리
W.part(g, W.uSphLo, red, 0, .86, 0, .34, .26, .34); W.part(g, W.uCyl, dark, 0, 1.07, 0, .3, .03, .3); W.part(g, W.uSphLo, redD, 0, 1.1, 0, .22, .07, .22); W.part(g, W.uBox, dark, 0, 1.15, .1, .1, .018, .03);
// 알림판: 나무 말뚝과 붉은 판(글자는 누르면 아래 줄에 나온다)
W.part(g, W.uCyl, wood, -.62, .42, .34, .03, .84, .03); W.part(g, W.uBox, red, -.62, .92, .34, .42, .24, .035); W.part(g, W.uBox, 0xfff3d6, -.62, .92, .362, .32, .11, .01);
// 바닥 받침(눈에 띄는 작은 원)
const pad = new THREE.Mesh(new THREE.CircleGeometry(.75, 20), new THREE.MeshBasicMaterial({ color: 0xd8cbb7, transparent: true, opacity: .55, depthWrite: false })); pad.rotation.x = -Math.PI / 2; pad.position.y = .035; g.add(pad);
const ax = KX + .3, az = KZ + 2.0;   // 가까이 서는 자리: 냄비 남쪽 보행 공간(동상 받침 바깥)
let open = false;
const t = G.addThing({ id: 'kettle:salvation', reach: 14, label: '구세군 자선냄비', aria: '구세군 자선냄비 · 공식 후원 페이지 안내', x: KX, z: KZ, ringY: .03, ringR: .62, hitY: .85, hit: [1.5, 1.9, 1.5], labelY: 1.75, ax: ax, az: az, ah: Math.atan2(KX - ax, KZ - az), enabled: () => true,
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
