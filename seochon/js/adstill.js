/* 한국이랑 · 서촌이랑 전광판 정지 시안(16:9). 게임 속 전광판(town2.js)과 확인 페이지(ads/still.html)가 같이 쓴다.
   - 음식 사진이 화면의 60~70%를 차지하고, 접시 오른쪽과 아래는 화면 밖으로 이어진다(사진은 받은 투명 PNG를 키워 놓기만 한다: 광택·김·토핑을 더하지 않는다)
   - 바탕은 그림으로 그린 어두운 나무 판(사진 아님). 음식 위에는 상자·막을 얹지 않는다
   - 글자 위계: 메뉴명(가장 크게) → 가게명(한 단계 작게) → "연출 이미지"(아래 작게). 한글은 이미지에 굽지 않고 Pretendard로 얹는다
   - "가게 위치 보기"는 전광판을 누르면 열리는 상세 카드(town2.js)에만 둔다
   - frame(t): 6초 무음 영상. 메뉴명·가게명은 첫 화면부터 그대로, 움직임은 사진의 한 방향 느린 확대 하나. 정지 컷 = 첫 장면
   - layout 'clinic': 의원 안내(한지색 바탕·남색 글자, 인물 사진은 비공개 에셋이라 이 컴퓨터에서만)
   - layout 'poster': 글자까지 들어 있는 받은 그림 한 장(경복궁 야간개장). 높이에 맞추고 오른쪽 끝만 잘림, 움직임은 느린 확대만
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

const LEN = 6, ease = k => k * k * (3 - 2 * k);
function draw(x, W, H, a, img) { frame(x, W, H, a, img, 0); }   // 정지 컷 = 영상 첫 장면
/* 6초 무음 영상의 t초 장면. 글자는 첫 장면부터 그대로 있고, 움직임은 그림의 느린 확대 한 가지(한 방향)뿐이다 */
function frame(x, W, H, a, img, t) {
  const k = ease(Math.max(0, Math.min(1, t / LEN)));
  if (a.layout === 'poster') { poster(x, W, H, a, img, k); return; }
  if (a.layout === 'clinic') { clinic(x, W, H, a, img); return; }
  if (a.layout === 'light') { light(x, W, H, a, img, k); return; }
  const P = a.photo || {}, ph = P.h || 1.25, z = 1 + (P.zoom == null ? .06 : P.zoom) * k, ax = (P.ax == null ? .4 : P.ax) * W, ay = (P.ay == null ? .6 : P.ay) * H;
  x.drawImage(wood(W, H, a.wood || '#3A2519', a.glow, a.shade), 0, 0);
  photo(x, W, H, img, ax + ((P.x || .8) * W - ax) * z, ay + ((P.y || .7) * H - ay) * z, ph * z);   // 접시 왼쪽(글자 쪽)을 기준점으로 커져서 글자 쪽으로 다가오지 않는다
  words(x, W, H, a, 1);
  mark(x, W, H, a);
}
/* 밝은 바탕 음식 광고(2026-12-10 대표: 검정 대신 흰 바탕, 깔끔한 여백의 감성 레이아웃. 남의 이미지를 따라 하지 않고 직접 그린 구성).
   - 한지보다 한 톤 흰 종이 바탕 + 아주 옅은 종이결, 음식 뒤에 큰 원(돌담색 옅게)과 작은 호박빛 원 하나
   - 음식은 접시 전체가 보이게 오른쪽에(투명 PNG를 키워 놓기만), 바닥에 부드러운 타원 그림자
   - 왼쪽 글자: 작은 꼬리표(장소) → 짧은 선 → 메뉴명(가장 크게, 먹빛 800) → 가게명(600) → 아래 "연출 이미지"
   art.light: { tag, photo: {x, y, h}, ring: [cx, cy, r] } */
const paperCache = {};
function paper(W, H, c1, c2) {
  const key = W + 'x' + H + c1 + c2; if (paperCache[key]) return paperCache[key];
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, W * .4, H); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fillRect(0, 0, W, H);
  let s = 11; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < W * H / 260; i++) { x.fillStyle = rnd() < .5 ? 'rgba(120,100,70,.035)' : 'rgba(255,255,255,.25)'; x.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 1.5, 1 + rnd() * 1.5); }   // 종이결(아주 옅게)
  return (paperCache[key] = c);
}
function light(x, W, H, a, img, k) {
  const u = H / 100, L = a.light || {}, P = L.photo || {}, R = L.ring || [.71, .52, .43];
  x.drawImage(paper(W, H, L.bg || '#FFFDF8', L.bg2 || '#F6F0E4'), 0, 0);
  /* 음식 뒤 큰 원과 작은 호박빛 원(겹친 종이 오린 느낌) */
  x.save(); x.fillStyle = L.ringColor || '#EFE5D3'; x.beginPath(); x.arc(R[0] * W, R[1] * H, R[2] * H, 0, Math.PI * 2); x.fill();
  x.globalAlpha = .9; x.fillStyle = L.dot || '#F1D9AE'; x.beginPath(); x.arc(R[0] * W - R[2] * H * .78, R[1] * H + R[2] * H * .62, R[2] * H * .17, 0, Math.PI * 2); x.fill(); x.restore();
  if (img) {
    const z = 1 + (P.zoom == null ? .04 : P.zoom) * k, h = H * (P.h || .82) * z, w = img.width * h / img.height, cx = (P.x || .71) * W, cy = (P.y || .54) * H;
    x.save(); const sg = x.createRadialGradient(cx, cy + h * .44, 0, cx, cy + h * .44, w * .5); sg.addColorStop(0, 'rgba(70,50,30,.28)'); sg.addColorStop(1, 'rgba(70,50,30,0)');
    x.translate(0, 0); x.fillStyle = sg; x.save(); x.translate(cx, cy + h * .44); x.scale(1, .22); x.translate(-cx, -(cy + h * .44)); x.beginPath(); x.arc(cx, cy + h * .44, w * .5, 0, Math.PI * 2); x.fill(); x.restore();   // 바닥 그림자(납작한 타원)
    x.imageSmoothingQuality = 'high'; x.shadowColor = 'rgba(60,40,20,.22)'; x.shadowBlur = H * .035; x.shadowOffsetY = H * .012; x.drawImage(img, cx - w / 2, cy - h / 2, w, h); x.restore();
  }
  const X0 = W * .07, ink = L.fg || '#2B2F2D', acc = L.accent || '#9D5144';   // 어두운 판용 a.fg·a.accent·a.words는 쓰지 않는다
  if (L.tag) text(x, L.tag, X0, H * .3, { w: 600, size: 4.2 * u, color: acc, maxW: W * .36 });
  x.fillStyle = ink; x.globalAlpha = .85; x.fillRect(X0, H * .345, 7 * u, .55 * u); x.globalAlpha = 1;
  const m = Object.assign({ y: .5, size: 15, maxW: .36 }, L.menu), sh = Object.assign({ y: .615, size: 6.2, maxW: .36 }, L.shop);
  text(x, a.menu, X0, H * m.y, { w: 800, size: m.size * u, color: ink, maxW: W * m.maxW });
  text(x, a.shop, X0, H * sh.y, { w: 600, size: sh.size * u, color: L.fg2 || '#5B5F58', maxW: W * sh.maxW });
  if (a.mark) text(x, a.mark, X0, H * .9, { w: 500, size: 3.4 * u, color: '#8C8579', maxW: W * .3 });
}
/* 받은 그림을 통째로 쓰는 광고(글자가 그림에 들어 있다). 화면 높이에 맞추고 왼쪽(제목 쪽)을 붙여, 16:9보다 넓은 만큼은 오른쪽 끝만 잘린다.
   확대는 기준점(anchor: 그림 속 제목 쪽)을 중심으로 해서 제목이 화면 밖으로 밀려나지 않는다 */
function poster(x, W, H, a, img, k) {
  x.fillStyle = a.bg || '#000'; x.fillRect(0, 0, W, H); if (!img) return;
  const z = 1 + (a.zoom == null ? .05 : a.zoom) * k, an = a.anchor || [.08, .3], h = H * z, w = img.width * h / img.height, ax = an[0] * W, ay = an[1] * H;
  x.save(); x.imageSmoothingQuality = 'high'; x.drawImage(img, ax - ax * z, ay - ay * z, w, h); x.restore();
  if (a.note) { x.save(); const u = H / 100; x.font = '600 ' + (3.6 * u) + 'px ' + F; x.textAlign = 'right'; x.textBaseline = 'alphabetic'; x.fillStyle = 'rgba(248,242,231,.9)'; x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowBlur = 1.4 * u; x.fillText(a.note, W - 3.2 * u, H - 3.2 * u); x.restore(); }
}
/* 의원 안내(지하철 광고풍): 한지색 바탕, 남색 글자, 오른쪽에 자체 일러스트 캐릭터(art.illust) 또는 인물 사진(art.img, 비공개 시안에서만). 이름 > 직함 > 주소. 효능·가격 같은 문구는 넣지 않는다.
   인물 사진은 비공개 에셋이라 공개 미리보기에는 없다 → 사진·원장 이름 줄 없이 의원 이름과 주소만 넓게 쓴다 */
function clinic(x, W, H, a, img) {
  const u = H / 100, L = W * .06, g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, a.bg || '#F8F2E7'); g.addColorStop(1, a.bg2 || '#EFE6D6'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = a.accent || '#9D5144'; x.fillRect(L, H * .25, 9 * u, 1.2 * u);   // 짧은 단청색 선
  const pic = !!img || !!a.illust;
  if (img) { const h = H * 1.0, w = img.width * h / img.height; x.save(); x.imageSmoothingQuality = 'high'; x.drawImage(img, W * .78 - w / 2, H - h, w, h); x.restore(); }
  else if (a.illust) doctor(x, W * .78, H, H, a);
  const wide = pic ? 1 : 1.6;
  text(x, a.name, L, H * .42, { w: 800, size: 9.6 * u * (pic ? 1 : 1.25), color: a.fg || '#22324F', maxW: W * .5 * wide });
  if (pic) text(x, a.role, L, H * .56, { w: 600, size: 5.6 * u, color: a.fg2 || '#3E4C66', maxW: W * .5 });
  text(x, a.addr, L, H * (pic ? .69 : .58), { w: 600, size: 4.4 * u * (pic ? 1 : 1.25), color: a.fg3 || '#5E6470', maxW: W * .5 * wide });
}
/* 자체 일러스트 의사 캐릭터(실제 인물 사진·초상을 쓰지 않는다. 특정인을 닮게 그리지 않은 동그란 게임 캐릭터).
   흰 가운(팔은 몸 옆에 편하게 내림), 청진기, 웃는 얼굴. cx: 가운데, by: 발밑(아래 끝), h: 높이 */
function doctor(x, cx, by, h, a) {
  const s = h / 100, ink = '#353A38', skin = '#F4D2B4', coat = '#FFFFFF', coatL = '#E6E1D8', shirt = a.accent || '#9D5144', hair = '#2F2A28';
  x.save(); x.lineJoin = 'round'; x.lineCap = 'round';
  const P = (f) => { x.beginPath(); f(); };
  /* 몸통(가운): 아래가 화면 밖으로 이어지는 둥근 어깨 */
  P(() => { x.moveTo(cx - 30 * s, by); x.lineTo(cx - 30 * s, by - 34 * s); x.quadraticCurveTo(cx - 30 * s, by - 50 * s, cx - 14 * s, by - 52 * s); x.lineTo(cx + 14 * s, by - 52 * s); x.quadraticCurveTo(cx + 30 * s, by - 50 * s, cx + 30 * s, by - 34 * s); x.lineTo(cx + 30 * s, by); x.closePath(); });
  x.fillStyle = coat; x.fill(); x.lineWidth = 1.6 * s; x.strokeStyle = coatL; x.stroke();
  /* 셔츠 V와 옷깃 */
  P(() => { x.moveTo(cx - 9 * s, by - 52 * s); x.lineTo(cx, by - 38 * s); x.lineTo(cx + 9 * s, by - 52 * s); x.closePath(); }); x.fillStyle = shirt; x.fill();
  P(() => { x.moveTo(cx - 10 * s, by - 52 * s); x.lineTo(cx - 3 * s, by - 34 * s); x.lineTo(cx - 14 * s, by - 40 * s); x.closePath(); x.moveTo(cx + 10 * s, by - 52 * s); x.lineTo(cx + 3 * s, by - 34 * s); x.lineTo(cx + 14 * s, by - 40 * s); x.closePath(); }); x.fillStyle = coatL; x.fill();
  /* 청진기 */
  x.strokeStyle = ink; x.lineWidth = 1.4 * s; P(() => { x.moveTo(cx - 9 * s, by - 51 * s); x.quadraticCurveTo(cx - 15 * s, by - 34 * s, cx - 6 * s, by - 28 * s); }); x.stroke();
  x.fillStyle = '#9AA3AB'; P(() => x.arc(cx - 6 * s, by - 27 * s, 2.4 * s, 0, Math.PI * 2)); x.fill();
  /* 팔: 팔짱(가슴 앞 가로 띠 두 개)은 작은 화면에서 끈에 묶인 것처럼 보였다(2026-12-10 대표 지적) → 두 팔을 몸 옆에 편하게 내린다.
     소매 바깥선과 겨드랑이 주름만 그어 팔이 몸통과 따로 있는 것이 보이게 하고, 가슴을 가로지르는 선은 두지 않는다 */
  x.strokeStyle = '#D9D2C6'; x.lineWidth = 1.5 * s;
  [-1, 1].forEach(k => { P(() => { x.moveTo(cx + k * 21 * s, by - 46 * s); x.quadraticCurveTo(cx + k * 19 * s, by - 24 * s, cx + k * 20.5 * s, by); }); x.stroke(); });
  /* 가운 앞여밈과 단추, 왼쪽 가슴 주머니와 펜 */
  x.strokeStyle = '#DDD6CA'; P(() => { x.moveTo(cx, by - 38 * s); x.lineTo(cx, by); }); x.stroke();
  x.fillStyle = '#CFC7BA'; [-26, -14].forEach(d => { P(() => x.arc(cx + 2.6 * s, by + d * s, 1.3 * s, 0, Math.PI * 2)); x.fill(); });
  x.fillStyle = shirt; x.fillRect(cx + 9.4 * s, by - 38 * s, 1.8 * s, 7 * s);
  x.strokeStyle = '#D9D2C6'; x.lineWidth = 1.3 * s; P(() => { x.moveTo(cx + 7 * s, by - 33 * s); x.lineTo(cx + 16 * s, by - 33 * s); x.lineTo(cx + 15.5 * s, by - 25 * s); x.lineTo(cx + 7.5 * s, by - 25 * s); x.closePath(); }); x.fillStyle = coat; x.fill(); x.stroke();
  /* 목·얼굴 */
  x.fillStyle = skin; x.fillRect(cx - 5 * s, by - 58 * s, 10 * s, 8 * s);
  P(() => x.ellipse(cx, by - 72 * s, 16 * s, 17 * s, 0, 0, Math.PI * 2)); x.fill();
  P(() => x.ellipse(cx - 16 * s, by - 71 * s, 3 * s, 4 * s, 0, 0, Math.PI * 2)); x.fill(); P(() => x.ellipse(cx + 16 * s, by - 71 * s, 3 * s, 4 * s, 0, 0, Math.PI * 2)); x.fill();
  /* 머리카락: 짧고 둥근 앞머리 */
  x.fillStyle = hair; P(() => { x.moveTo(cx - 16.5 * s, by - 70 * s); x.quadraticCurveTo(cx - 18 * s, by - 92 * s, cx, by - 91 * s); x.quadraticCurveTo(cx + 18 * s, by - 92 * s, cx + 16.5 * s, by - 70 * s); x.quadraticCurveTo(cx + 14 * s, by - 80 * s, cx + 4 * s, by - 81 * s); x.quadraticCurveTo(cx - 6 * s, by - 79 * s, cx - 16.5 * s, by - 70 * s); x.closePath(); }); x.fill();
  /* 웃는 눈(∩)·볼·입 */
  x.strokeStyle = ink; x.lineWidth = 1.6 * s;
  P(() => x.arc(cx - 6 * s, by - 70 * s, 2.6 * s, Math.PI * 1.1, Math.PI * 1.9)); x.stroke(); P(() => x.arc(cx + 6 * s, by - 70 * s, 2.6 * s, Math.PI * 1.1, Math.PI * 1.9)); x.stroke();
  x.fillStyle = 'rgba(232,140,130,.45)'; P(() => x.ellipse(cx - 10 * s, by - 65 * s, 3.2 * s, 2 * s, 0, 0, Math.PI * 2)); x.fill(); P(() => x.ellipse(cx + 10 * s, by - 65 * s, 3.2 * s, 2 * s, 0, 0, Math.PI * 2)); x.fill();
  P(() => x.arc(cx, by - 64 * s, 4 * s, Math.PI * .15, Math.PI * .85)); x.stroke();
  x.restore();
}
/* 웹 글꼴(Pretendard 동적 부분집합)은 글자 묶음별로 늦게 받아진다. 그리기 전에 쓰는 글자를 굵기별로 미리 받는다 */
function fonts(a) {
  if (!document.fonts || !document.fonts.load) return Promise.resolve();
  const s = [a.shop, a.menu, a.mark, a.note, a.name, a.role, a.addr, a.light && a.light.tag].filter(Boolean).join('');
  return Promise.all(['800', '600'].map(w => document.fonts.load(w + ' 40px "Pretendard Variable"', s))).catch(() => {});
}
HG.adStill = { draw, frame, fonts, len: LEN };
})();
