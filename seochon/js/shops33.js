/* 한국이랑 · 서촌이랑 실제 가게 두 곳의 실내(가구 · 장식). 체험은 town37.js
   - 카멜커피 서촌점(효자로 31, 1·2층): 짙은 나무와 낡은 회벽, 옛 우체국 느낌의 나무 칸 선반(후기: 예전 우체국 건물을 고친 카페),
     창가 나무 바 · 아래는 돌을 쌓은 낮은 벽, 창밖 은행나무(후기: 창밖 은행나무). 계산대 · 커피 기계 · 크림 주전자, 2층 계단(장식)
   - 살로몬 트레일런 서울(통의동 4): 나무 톤 벽(후기: 우드톤 마감), 뒷벽 나무 선반에 한두 켤레씩. 오른쪽은 짧은 게임 트레일
     (나무 데크 → 흙길 → 돌담 옆 돌길). 로고 · 상표 무늬는 그리지 않는다
   모두 코드로 만든 작은 프로토타입 자산이다(사진 · 상업 자산을 쓰지 않는다) */
(function () {
'use strict';
if (!window.THREE || !HG.world || !HG.interior) return;
const D = HG.data, W = HG.world, C = W.C, F = HG.interior.furnish;
const box = W.box, cyl = W.cyl, ball = W.ball;
const STONE = [0xa59a88, 0x8f8676, 0xb8ad99, 0x9b927f];

/* 돌을 쌓은 낮은 벽: 길이 방향(axis 'x' 또는 'z')으로 크기가 조금씩 다른 돌 */
function stoneWall(zn, x, z, len, h, axis, seed) {
  let u = -len / 2, row = 0, k = seed || 0;
  for (let y = 0; y < h - .05; y += .22, row++) {
    u = -len / 2 + (row % 2 ? .12 : 0);
    while (u < len / 2 - .05) {
      const w = Math.min(.26 + ((k * 37) % 5) * .05, len / 2 - u); k++;
      const cx = axis === 'x' ? x + u + w / 2 : x, cz = axis === 'x' ? z : z + u + w / 2;
      box(zn, cx, y, cz, axis === 'x' ? w - .02 : .26, .2, axis === 'x' ? .26 : w - .02, STONE[k % 4]);
      u += w;
    }
  }
}

/* ---------- 카멜커피 서촌점 ---------- */
F.camelcoffee = function (zn, gz, I, g, name) {
  const ox = I.origin.x, oz = I.origin.z, d = I.size.d, hw = I.size.w / 2, WOOD = 0x5a3e2a, WOODL = 0x8a6444, PLASTER = 0xd8ccb2;
  /* 낡은 회벽 얼룩(벽에 붙인 얇은 판) */
  [[-3.05, 1.2, .45, .7], [-3.1, 2.45, .5, .3], [-.15, 1.3, .3, .5]].forEach(a => box(zn, ox + a[0], a[1], oz - d + .012, a[2], a[3], .01, PLASTER));   // 간판 · 선반과 안 겹치는 빈 벽에만
  /* 계산대(오른쪽 안쪽) · 커피 기계 · 크림 주전자 */
  const ct = I.counter, cx = ox + ct.x, cz = oz + ct.z;
  box(zn, cx, 0, cz, 2.6, .92, .95, WOOD); box(zn, cx, .92, cz, 2.7, .06, 1.05, WOODL);
  for (let i = 0; i < 6; i++) box(zn, cx - 1.15 + i * .46, .1, cz + .48, .04, .7, .02, 0x3b2a20);   // 앞판 세로 나무 줄
  box(zn, cx - .55, .98, cz - .2, .55, .42, .4, 0xb9bcc0); box(zn, cx - .55, 1.4, cz - .2, .6, .05, .45, 0x6f7378);   // 커피 기계
  [-.72, -.38].forEach(x => cyl(zn, cx + x, .98, cz + .02, .035, .12, 0x2b2f36, 8));
  cyl(zn, cx + .75, .98, cz - .05, .07, .18, 0xe9e4d8, 10); cyl(zn, cx + .75, 1.16, cz - .05, .045, .03, 0xe9e4d8, 10);   // 크림 주전자
  cyl(zn, cx + .35, .98, cz - .25, .16, .05, 0x8a6444, 14);   // 빵 접시
  /* 뒷벽: 차림표(이름만. 값은 게임 속 엽전) */
  W.sign(g, name, ox + 1.4, 2.62, oz - d + .03, 'S', { w: 2.4, h: .42, bg: 0x3b2a20, fg: 0xf1e3c4, border: true });
  W.sign(g, '카멜커피 · 헤리티지라떼 · 카멜말차', ox + 1.4, 2.16, oz - d + .03, 'S', { w: 2.6, h: .3, bg: 0xf4ecd8, fg: 0x3b2a20 });
  W.sign(g, '카멜초코 · 바나나 브레드', ox + 1.4, 1.84, oz - d + .03, 'S', { w: 2.6, h: .3, bg: 0xf4ecd8, fg: 0x3b2a20 });
  /* 옛 우체국 느낌: 나무 칸 선반(왼쪽 안쪽 벽) */
  const px = ox - 1.5, pz = oz - d + .2;
  box(zn, px, 0, pz, 2.2, 2.2, .34, WOOD);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) box(zn, px - .84 + c * .42, .9 + r * .3, pz + .1, .36, .24, .18, [0x3b2a20, 0x4a3324][(r + c) % 2]);
  [[-.6, 1.21], [.2, 1.51], [.62, 1.81]].forEach(a => box(zn, px + a[0], a[1], pz + .2, .2, .12, .03, 0xe9dcc0));   // 칸에 꽂힌 봉투 몇 장
  W.sign(g, '빈티지 · 나무 칸 선반', px, 2.4, pz + .19, 'S', { w: 1.5, h: .22, bg: 0xf4ecd8, fg: 0x5a3e2a });
  /* 창가(왼쪽 벽 = 효자로 쪽): 돌을 쌓은 낮은 벽 위 나무 바, 큰 창, 창밖 은행나무 */
  const wx = ox - hw + .02;
  stoneWall(zn, wx + .16, oz - 3.35, 4.6, .9, 'z', 3);
  box(zn, wx + .55, .9, oz - 3.35, .7, .07, 4.7, WOODL);
  [-2.5, -4.2].forEach(z => { cyl(zn, ox - 2.45, 0, oz + z, .2, .62, WOOD, 12); cyl(zn, ox - 2.45, .62, oz + z, .24, .06, WOODL, 12); });   // 창가 의자
  box(zn, wx + .02, .97, oz - 3.35, .05, 1.75, 4.6, 0xcfe6ec);   // 유리(밝은 판)
  [-1.1, -2.25, -3.4, -4.55, -5.6].forEach(z => box(zn, wx + .05, .95, oz + z, .08, 1.8, .07, WOOD));
  box(zn, wx + .05, 2.7, oz - 3.35, .1, .08, 4.7, WOOD); box(zn, wx + .05, .92, oz - 3.35, .1, .06, 4.7, WOOD);
  [[-1.8, 2.0], [-3.0, 1.6], [-4.3, 2.2], [-5.2, 1.7]].forEach(a => ball(gz, wx - .25, a[1], oz + a[0], .05, .5, .55, 0xe8c547));   // 창밖 노란 은행잎
  /* 2층 계단(장식): 오른쪽 벽 앞쪽 */
  for (let i = 0; i < 7; i++) box(zn, ox + hw - .3, i * .3, oz - 1.0 - i * .34, .5, .3, .34, WOODL);
  box(zn, ox + hw - .58, 0, oz - 2.2, .04, 2.6, .04, WOOD);
  W.sign(g, '2층 자리 · 게임에서는 1층만', ox + hw - .32, 2.55, oz - 3.5, 'W', { w: 1.7, h: .24, bg: 0xf4ecd8, fg: 0x5a3e2a });
  /* 알림: 실제 매장을 본뜬 게임 체험 */
  W.sign(g, '게임 속 체험 · 매장과 제휴 아님 · 실제 주문 · 결제 아님', ox - .7, 2.95, oz - d + .03, 'S', { w: 3.6, h: .24, bg: 0xf4ecd8, fg: 0x5a3e2a });
  /* 천장 등 */
  [-1.0, 1.4].forEach(x => { cyl(zn, ox + x, 2.95, oz - 3.2, .02, .25, 0x2b2f36, 6); ball(gz, ox + x, 2.88, oz - 3.2, .1, .08, .1, 0xffe2a8); });
  return {};
};

/* ---------- 살로몬 트레일런 서울 ---------- */
F.salomontr = function (zn, gz, I, g, name) {
  const ox = I.origin.x, oz = I.origin.z, d = I.size.d, hw = I.size.w / 2, WOOD = 0xa47c52, WOODD = 0x7a5a3c;
  /* 나무 톤 벽판 */
  for (let x = -hw + .25; x < hw; x += .5) box(zn, ox + x, 1.0, oz - d + .04, .46, 1.9, .03, x % 1 > .4 ? 0xb8916a : 0xae8860);
  /* 뒷벽 나무 선반: 한 칸에 한 켤레 */
  I.shelf.forEach(p => { box(zn, ox + p.x, .86, oz + p.z, .9, .06, .5, WOOD); box(zn, ox + p.x, 0, oz + p.z - .2, .06, .86, .06, WOODD); });
  W.sign(g, name, ox, 2.62, oz - d + .06, 'S', { w: 2.9, h: .46, bg: 0x2b2f36, fg: 0xf3efe6, border: true });
  W.sign(g, '공식 카탈로그 모델 이름 · 서촌점 재고 · 값 아님 · 게임 모형', ox, 2.18, oz - d + .06, 'S', { w: 3.8, h: .26, bg: 0xf3efe6, fg: 0x2b2f36 });
  /* 오른쪽 짧은 트레일: 나무 데크 → 흙길 → 돌담 옆 돌길 */
  const tx = ox + 2.35;
  for (let z = -1.0; z > -3.9; z -= .36) box(zn, tx, 0, oz + z, 1.6, .05, .3, z % .72 > -.36 ? 0x9c7a55 : 0x8a6a48);   // 나무 데크
  box(zn, tx, 0, oz - 4.85, 1.7, .03, 1.9, 0x8b6a4a); [[-.4, -4.4], [.3, -5.1], [-.1, -5.5], [.45, -4.2]].forEach(a => ball(zn, tx + a[0], .03, oz + a[1], .12, .04, .1, 0x6e5238));   // 흙길과 흙덩이
  for (let i = 0; i < 9; i++) ball(zn, tx - .6 + (i % 3) * .55 + (i % 2) * .1, .02, oz - 6.0 - Math.floor(i / 3) * .4, .2, .05, .16, STONE[i % 4]);   // 돌길
  stoneWall(zn, ox + hw - .2, oz - 4.6, 6.4, .66, 'z', 7);   // 돌담(오른쪽 벽 앞)
  [-1.6, -5.4].forEach(z => { cyl(zn, ox + hw - .55, 0, oz + z, .16, 1.4, WOODD, 8); ball(zn, ox + hw - .55, 1.7, oz + z, .45, .5, .45, C.leafD || 0x3f6b4a); });   // 작은 나무
  W.sign(g, '게임 트레일 · 나무 → 흙 → 돌', ox + hw - .32, 1.95, oz - 3.0, 'W', { w: 2.0, h: .26, bg: 0xf3efe6, fg: 0x2b2f36 });
  /* 왼쪽: 신어 볼 때 앉는 나무 의자(장식) · 거울 */
  box(zn, ox - hw + .45, 0, oz - 3.3, .5, .42, 1.8, WOOD);
  box(zn, ox - hw + .06, .3, oz - 5.0, .05, 1.7, .9, 0x3a3f47); box(zn, ox - hw + .09, .36, oz - 5.0, .03, 1.58, .78, C.glass);
  [-1.2, 1.2].forEach(x => { cyl(zn, ox + x, 3.0, oz - 4.2, .03, .16, 0x3a3f47, 8); ball(gz, ox + x, 2.98, oz - 4.2, .07, .05, .07, 0xfff0c4); });
  return {};
};
})();
