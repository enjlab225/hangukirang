/* 한국이랑 · 서촌이랑 전광판 정지 시안(16:9). 게임 속 전광판(town2.js)과 확인 페이지(ads/still.html)가 같이 쓴다.
   - 메뉴 사진 1장(오른쪽) · 메뉴명 1줄 · 가게명 1줄(왼쪽). 사진은 받은 투명 PNG를 잘라 줄이기만 했다(광택·김·토핑을 더하지 않는다)
   - 한글은 이미지에 굽지 않고 글자로 얹는다. 글꼴은 Pretendard(제목 800, 보조 600)
   - 사진이 아직 안 왔으면 호출하는 쪽이 기존 글자판을 그린다(정지 시안이 없어도 전광판은 돈다) */
(function () {
'use strict';
window.HG = window.HG || {};
const F = '"Pretendard Variable", Pretendard, "Malgun Gothic", sans-serif';
function fit(x, s, w, size, maxW) { let z = size; x.font = w + ' ' + z + 'px ' + F; while (z > 8 && x.measureText(s).width > maxW) { z -= 1; x.font = w + ' ' + z + 'px ' + F; } return z; }
function text(x, s, X, Y, o) { x.save(); fit(x, s, o.w, o.size, o.maxW); x.fillStyle = o.color; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillText(s, X, Y); x.restore(); }
function draw(x, W, H, a, img) {
  const u = H / 100, L = W * .055, colW = W * .37;
  x.fillStyle = a.bg; x.fillRect(0, 0, W, H);
  const g = x.createRadialGradient(W * .7, H * .53, H * .05, W * .7, H * .53, H * .8); g.addColorStop(0, a.glow); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);   // 바탕만 은은하게
  if (img) { const h = H * .76, w = img.width * h / img.height; x.imageSmoothingQuality = 'high'; x.drawImage(img, W * .7 - w / 2, H * .53 - h / 2, w, h); }   // 접시는 잘리지 않게, 오른쪽 여백 약 3%
  text(x, a.shop, L, H * .25, { w: 800, size: 15 * u, color: a.accent, maxW: W * .46 });   // 가게명: 접시 왼쪽 위 빈 곳까지 넓게 써서 멀리서도 읽히게
  text(x, a.kicker, L, H * .48, { w: 600, size: 6.4 * u, color: a.fg, maxW: colW });
  text(x, a.menu, L, H * .73, { w: 800, size: 22 * u, color: a.fg, maxW: colW });
  if (a.mark) {
    x.save(); x.font = '600 ' + (4.4 * u) + 'px ' + F; const tw = x.measureText(a.mark).width, pw = tw + 4 * u, ph = 7.2 * u, x0 = W - 3.4 * u - pw, y0 = 3.4 * u;
    x.fillStyle = 'rgba(0,0,0,.45)'; x.beginPath(); if (x.roundRect) x.roundRect(x0, y0, pw, ph, ph / 2); else x.rect(x0, y0, pw, ph); x.fill();
    x.fillStyle = a.fg; x.textBaseline = 'middle'; x.fillText(a.mark, x0 + 2 * u, y0 + ph / 2 + .2 * u); x.restore();
  }
}
/* 웹 글꼴(Pretendard 동적 부분집합)은 글자 묶음별로 늦게 받아진다. 그리기 전에 쓰는 글자를 굵기별로 미리 받는다 */
function fonts(a) {
  if (!document.fonts || !document.fonts.load) return Promise.resolve();
  const s = [a.shop, a.kicker, a.menu, a.mark].filter(Boolean).join('');
  return Promise.all(['800', '600'].map(w => document.fonts.load(w + ' 40px "Pretendard Variable"', s))).catch(() => {});
}
HG.adStill = { draw, fonts };
})();
