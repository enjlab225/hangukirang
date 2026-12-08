/* 한국이랑 · 서촌이랑 전광판 정지 시안(16:9). 게임 속 전광판(town2.js)과 확인 페이지(ads/still.html)가 같이 쓴다.
   - 음식 사진이 화면의 60~70%를 차지하고, 접시 오른쪽과 아래는 화면 밖으로 이어진다(사진은 받은 투명 PNG를 키워 놓기만 한다: 광택·김·토핑을 더하지 않는다)
   - 바탕은 그림으로 그린 어두운 나무 판(사진 아님). 음식 위에는 상자·막을 얹지 않는다
   - 글자 위계: 메뉴명(가장 크게) → 가게명(한 단계 작게) → "연출 이미지"(아래 작게). 한글은 이미지에 굽지 않고 Pretendard로 얹는다
   - "가게 위치 보기"는 전광판을 누르면 열리는 상세 카드(town2.js)에만 둔다
   - frame(t): 6초 무음 영상용(아직 쓰지 않음). 정지 시안 확인 뒤 "메뉴명·가게명은 첫 화면부터, 사진은 한 방향 느린 확대 하나"로 다시 맞춘다
   - 사진이 아직 안 왔으면 호출하는 쪽이 기존 글자판을 그린다(정지 시안이 없어도 전광판은 돈다) */
(function () {
'use strict';
window.HG = window.HG || {};
const F = '"Pretendard Variable", Pretendard, "Malgun Gothic", sans-serif';
function fit(x, s, w, size, maxW) { let z = size; x.font = w + ' ' + z + 'px ' + F; while (z > 8 && x.measureText(s).width > maxW) { z -= 1; x.font = w + ' ' + z + 'px ' + F; } return z; }
function text(x, s, X, Y, o) { x.save(); fit(x, s, o.w, o.size, o.maxW); x.fillStyle = o.color; x.globalAlpha = o.alpha == null ? 1 : o.alpha; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  if (o.shadow) { x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = o.shadow; x.shadowOffsetY = o.shadow * .25; }
  x.fillText(s, X, Y); x.restore(); }
const hexRGB = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const rgb = (c, k, a) => 'rgba(' + c.map(v => Math.max(0, Math.min(255, Math.round(v * k)))).join(',') + ',' + (a == null ? 1 : a) + ')';

/* 어두운 나무 판: 가로로 놓인 널빤지 몇 장, 결, 이음매. 씨앗 고정이라 매번 같은 판이 나온다 */
const woodCache = {};
function wood(W, H, base, glow, shade) {
  shade = shade == null ? .28 : shade; const key = W + 'x' + H + base + (glow || '') + shade; if (woodCache[key]) return woodCache[key];
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), col = hexRGB(base);
  let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const n = 5, ph = H / n * 1.08, off = -ph * .3;
  for (let i = 0; i <= n; i++) {
    const y0 = off + i * ph, k = .86 + rnd() * .28;
    const g = x.createLinearGradient(0, y0, 0, y0 + ph); g.addColorStop(0, rgb(col, k * 1.06)); g.addColorStop(1, rgb(col, k * .9)); x.fillStyle = g; x.fillRect(0, y0, W, ph);
    for (let j = 0; j < 46; j++) {   // 결: 판을 따라 흐르는 가는 물결선
      const yy = y0 + rnd() * ph, amp = ph * (.01 + rnd() * .04), fr = (1 + rnd() * 3) * Math.PI * 2 / W, p0 = rnd() * 6.3, lw = Math.max(1, H * (.0012 + rnd() * .003));
      x.strokeStyle = rnd() < .5 ? rgb(col, .62, .32) : rgb(col, 1.35, .12); x.lineWidth = lw; x.beginPath();
      for (let X = 0; X <= W; X += W / 64) { const Y = yy + Math.sin(X * fr + p0) * amp + Math.sin(X * fr * 3.1 + p0) * amp * .25; X ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke();
    }
    x.fillStyle = rgb(col, .38, .9); x.fillRect(0, y0 - H * .002, W, Math.max(1.5, H * .004));   // 널빤지 이음매
    const sx = rnd() * W; x.fillRect(sx, y0, Math.max(1, H * .003), ph);                          // 짧은 쪽 이음매
  }
  const v = x.createRadialGradient(W * .72, H * .62, H * .1, W * .6, H * .55, W * .8); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); x.fillStyle = v; x.fillRect(0, 0, W, H);   // 가장자리를 낮춘다
  const l = x.createLinearGradient(0, 0, W * .5, 0); l.addColorStop(0, 'rgba(0,0,0,' + shade + ')'); l.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = l; x.fillRect(0, 0, W * .5, H);                   // 글자 쪽(바탕)만 조금 더 어둡게
  if (glow) { const gx = glow[0] * W, gy = glow[1] * H, g2 = x.createRadialGradient(gx, gy, 0, gx, gy, glow[2] * H); g2.addColorStop(0, glow[3]); g2.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g2; x.fillRect(0, 0, W, H); }   // 사진 뒤 바탕만 은은하게 밝힌다(음식 위가 아님)
  return (woodCache[key] = c);
}

/* 사진: 화면 (cx, cy)에 접시 가운데, 높이는 화면의 hh배 */
function photo(x, W, H, img, cx, cy, hh) {
  if (!img) return; const h = H * hh, w = img.width * h / img.height;
  x.save(); x.imageSmoothingQuality = 'high'; x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = H * .05; x.shadowOffsetY = H * .015;   // 접시가 판 위에 놓인 그림자
  x.drawImage(img, cx - w / 2, cy - h / 2, w, h); x.restore();
}
function words(x, W, H, a, alpha) {   // 크기·자리는 광고마다 바꿀 수 있다(a.words). 기본값은 닭강정 기준
  const u = H / 100, L = W * .055, m = Object.assign({ y: .35, size: 20, maxW: .32 }, a.words && a.words.menu), s = Object.assign({ y: .51, size: 11.5, maxW: .335 }, a.words && a.words.shop);
  text(x, a.menu, L, H * m.y, { w: 800, size: m.size * u, color: a.fg, maxW: W * m.maxW, alpha, shadow: 2 * u });
  text(x, a.shop, L, H * s.y, { w: 800, size: s.size * u, color: a.accent, maxW: W * s.maxW, alpha, shadow: 1.4 * u });
}
function mark(x, W, H, a) { if (a.mark) text(x, a.mark, W * .055, H * .93, { w: 600, size: 4.4 * H / 100, color: a.fg, maxW: W * .3, alpha: .86 }); }

const LEN = 6;
function draw(x, W, H, a, img) { frame(x, W, H, a, img, LEN); }
/* 6초 영상의 t초 장면. 2초부터는 정지 컷과 같은 배치이고, t=6이 정지 컷 그대로다 */
function frame(x, W, H, a, img, t) {
  const P = a.photo || {}, ph = P.h || 1.25;
  x.drawImage(wood(W, H, a.wood || '#3A2519', a.glow, a.shade), 0, 0);
  if (t < 2) {   // 클로즈업: 접시 가운데 음식을 크게, 아주 천천히 다가간다(글자 없음, 연출 표시만)
    const z = P.close || 2, zz = ph * z * (1 + .05 * t / 2), fx = P.fx == null ? .5 : P.fx, fy = P.fy == null ? .5 : P.fy;
    if (img) { const h = H * zz, w = img.width * h / img.height; photo(x, W, H, img, W / 2 - (fx - .5) * w, H / 2 - (fy - .5) * h, zz); }
  } else {       // 정지 컷 화면: 사진이 아주 조금 커지다가 6초에 정지 컷 크기에서 멈춘다
    const k = Math.min(1, (t - 2) / 4), z = 1 - .035 * (1 - k * (2 - k)), fade = Math.min(1, (t - 2) / .5);
    photo(x, W, H, img, (P.x || .8) * W, (P.y || .7) * H, ph * z);
    words(x, W, H, a, fade);
  }
  mark(x, W, H, a);
}
/* 웹 글꼴(Pretendard 동적 부분집합)은 글자 묶음별로 늦게 받아진다. 그리기 전에 쓰는 글자를 굵기별로 미리 받는다 */
function fonts(a) {
  if (!document.fonts || !document.fonts.load) return Promise.resolve();
  const s = [a.shop, a.menu, a.mark].filter(Boolean).join('');
  return Promise.all(['800', '600'].map(w => document.fonts.load(w + ' 40px "Pretendard Variable"', s))).catch(() => {});
}
HG.adStill = { draw, frame, fonts, len: LEN };
})();
