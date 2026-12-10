/* 한국이랑 · 서촌이랑 전광판 광고(16:9, 무음, 한 편 7초) 그리기. 게임 속 전광판(town2.js)과 광고 미리보기(ads/preview.html)가 같이 쓴다.
   - 사진은 받은 투명 PNG를 그대로 합성한다(잘라 낸 것 말고는 손대지 않는다). 음식에 광택·김·토핑을 그려 넣지 않는다
   - 움직임은 사진의 느린 확대와 글자 전환뿐. 한글은 모두 여기서 글자로 얹는다(이미지 생성에 맡기지 않는다)
   - layout: 'food'(음식 사진 오른쪽, 글자 왼쪽) · 'poster'(지하철 광고풍, 사진 고정, 글자만 나타남) · 'place'(사진 없는 위치 안내 카드)
   draw(ctx, W, H, reel, t, img): t는 그 편이 시작한 뒤 흐른 초(0~7) */
(function () {
'use strict';
window.HG = window.HG || {};
const FD = 'Jua, "Gowun Dodum", sans-serif', FB = '"Gowun Dodum", Jua, sans-serif';
const cl = v => v < 0 ? 0 : v > 1 ? 1 : v, sm = v => { v = cl(v); return v * v * (3 - 2 * v); };
const ramp = (t, a, b) => sm((t - a) / (b - a));
function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }
function text(x, s, X, Y, o) {
  if (!s || o.alpha <= 0) return;
  x.save(); x.globalAlpha *= o.alpha == null ? 1 : o.alpha;
  let size = o.size; x.font = size + 'px ' + (o.font || FD); while (size > 8 && x.measureText(s).width > (o.maxW || 1e9)) { size -= 1; x.font = size + 'px ' + (o.font || FD); }
  x.fillStyle = o.color; x.textAlign = o.align || 'left'; x.textBaseline = 'alphabetic';
  if (o.shadow) { x.shadowColor = o.shadow; x.shadowBlur = size * .35; }
  x.fillText(s, X, Y); x.restore();
}
/* 사진: 기본 자리(가운데 cx,cy · 높이 hgt)에서 scale만큼 확대. 초점(fx,fy: 사진 안 비율)은 화면에서 같은 자리에 머문다 */
function photo(x, img, cx, cy, hgt, scale, fx, fy) {
  const bw = img.width * hgt / img.height, bh = hgt, px = cx - bw / 2 + fx * bw, py = cy - bh / 2 + fy * bh, w = bw * scale, h = bh * scale;
  x.imageSmoothingQuality = 'high'; x.drawImage(img, px - fx * w, py - fy * h, w, h);
}
function pill(x, s, X, Y, u, fg, bg, right) {
  x.save(); x.font = (4.6 * u) + 'px ' + FB; const tw = x.measureText(s).width, pw = tw + 4 * u, ph = 7.4 * u, x0 = right ? X - pw : X;
  x.fillStyle = bg; x.beginPath(); if (x.roundRect) x.roundRect(x0, Y, pw, ph, ph / 2); else x.rect(x0, Y, pw, ph); x.fill();
  x.fillStyle = fg; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText(s, x0 + 2 * u, Y + ph / 2 + .2 * u); x.restore();
}
const layouts = {
  /* 음식: 0~2초 가게·문구·메뉴, 2~5초 사진만 아주 천천히 확대, 5~7초 가게 이름을 크게 + 위치 안내(작게) */
  food(x, W, H, r, t, img) {
    const u = H / 100, L = W * .055, colW = W * (r.col || .36);
    x.fillStyle = r.bg; x.fillRect(0, 0, W, H);
    const g = x.createRadialGradient(W * r.px, H * r.py, H * .05, W * r.px, H * r.py, H * .78); g.addColorStop(0, r.glow); g.addColorStop(1, rgba(r.bg, 0)); x.fillStyle = g; x.fillRect(0, 0, W, H);   // 바탕만 은은하게(사진에는 효과 없음)
    if (img) photo(x, img, W * r.px, H * r.py, H * r.ph, 1 + (r.zoom - 1) * sm((t - 2) / 3), r.fx, r.fy);
    const A = 1 - ramp(t, 5, 5.5), B = ramp(t, 5.15, 5.8);
    text(x, r.shop, L, H * .2, { size: 10.5 * u, color: r.accent, alpha: A, maxW: colW });
    text(x, r.kicker, L, H * .47, { size: 7 * u, font: FB, color: r.fg, alpha: A, maxW: colW });
    text(x, r.menu, L, H * .71, { size: 21 * u, color: r.fg, alpha: A, maxW: colW });
    if (B > 0) {
      x.save(); x.globalAlpha = B; const band = x.createLinearGradient(0, 0, W * .78, 0); band.addColorStop(0, rgba(r.bg, .9)); band.addColorStop(.55, rgba(r.bg, .72)); band.addColorStop(1, rgba(r.bg, 0));
      x.fillStyle = band; x.fillRect(0, 0, W * .78, H); x.restore();   // 위아래 경계 없이 가로로만 옅어지는 띠
      text(x, r.shop, L, H * .56, { size: 17 * u, color: r.fg, alpha: B, maxW: W * .86, shadow: rgba(r.bg, .95) });
      text(x, r.end, L, H * .7, { size: 6.6 * u, font: FB, color: r.accent, alpha: B, maxW: W * .86, shadow: rgba(r.bg, .95) });
    }
    if (r.mark) pill(x, r.mark, W - 3.4 * u, 3.4 * u, u, '#fff', 'rgba(0,0,0,.45)', true);
  },
  /* 지하철 광고풍: 아이보리 바탕 · 짙은 남색 글씨. 사진은 고정하고 문구만 차례로 부드럽게 나타난다 */
  poster(x, W, H, r, t, img) {
    const u = H / 100, L = W * .06, colW = W * .55;
    x.fillStyle = r.bg; x.fillRect(0, 0, W, H);
    x.fillStyle = r.fg; x.fillRect(0, 0, W, 2.2 * u); x.fillRect(L, H * .44, W * .07, .9 * u);
    if (img) { const h = H * .96, w = img.width * h / img.height; x.drawImage(img, W * r.px - w / 2, H - h, w, h); }
    const a1 = ramp(t, .3, 1.1), a2 = ramp(t, 1.2, 2.0), a3 = ramp(t, 2.1, 2.9);
    text(x, r.lines[0], L, H * .38, { size: 10 * u, color: r.fg, alpha: a1, maxW: colW });
    text(x, r.lines[1], L, H * .58, { size: 6 * u, font: FB, color: r.fg, alpha: a2, maxW: colW });
    text(x, r.lines[2], L, H * .7, { size: 4.8 * u, font: FB, color: r.fg, alpha: a3 * .85, maxW: colW });
    if (r.mark) pill(x, r.mark, L, H - 11 * u, u, '#fff', rgba(r.fg, .8), false);
  },
  /* 위치 안내 카드: 기관명 · 주소만(사진·인물 없음) */
  place(x, W, H, r, t) {
    const u = H / 100, L = W * .07;
    x.fillStyle = r.bg; x.fillRect(0, 0, W, H); x.fillStyle = r.fg; x.fillRect(0, 0, W, 2.2 * u);
    const a = ramp(t, .2, .9);
    text(x, r.lines[0], L, H * .45, { size: 11 * u, color: r.fg, alpha: a, maxW: W * .86 });
    text(x, r.lines[1], L, H * .62, { size: 5.6 * u, font: FB, color: r.fg, alpha: a * .9, maxW: W * .86 });
    if (r.mark) pill(x, r.mark, L, H * .74, u, '#fff', rgba(r.fg, .8), false);
  }
};
function draw(x, W, H, r, t, img) { (layouts[r.layout] || layouts.food)(x, W, H, r, t, img); }
/* 웹 글꼴은 글자 묶음별로 늦게 받아진다. 그리기 전에 광고에 쓰는 글자를 두 글꼴로 미리 받아 둔다(안 그러면 글자마다 글꼴이 섞인다) */
function fonts(r) {
  if (!document.fonts || !document.fonts.load) return Promise.resolve();
  const s = [r.shop, r.kicker, r.menu, r.end, r.mark].concat(r.lines || []).filter(Boolean).join('');
  return Promise.all([document.fonts.load('40px Jua', s), document.fonts.load('40px "Gowun Dodum"', s)]).catch(() => {});
}
HG.adReel = { draw, fonts, len: 7 };
})();
