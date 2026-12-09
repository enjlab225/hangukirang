/* 한국이랑 · 서울 → 대전 기차 한 컷 (Issue #7)
   - 전국 지도에서 대전이랑 별을 누르면 창가 좌석 장면을 약 5초 보여 주고 대전역 서광장으로 들어간다.
   - 달걀(껍질 깨짐)과 사이다(기포)는 각각 한 번 누르면 짧게 반응한다. 안 눌러도 준비되면 그대로 도착한다.
   - 대전 진입 준비: 대전 길은 같은 페이지에 이미 지어져 있어 새로 내려받을 파일은 없다. 대신 도착 직전 한 프레임
     렌더러 컴파일(renderer.compile)로 첫 장면 끊김을 줄인다. 준비가 5초보다 늦으면 기차 화면과 도착 안내를 유지하고, 12초가 넘으면 그대로 들어간다.
   - 소리는 기존 소리 설정(G.tone · G.noise)을 따른다. 움직임 줄이기 설정이면 창밖 흐름과 기포를 멈춘다.
   - 색: 따뜻한 우드(#9a6a3f · #6b4526)와 크림(#f4ead2 · #fff6e0)만 쓴다. 모든 그림은 이 파일의 CSS · SVG다. 이미지 파일 없음. */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const D = G.D, P = G.P, hooks = G.hooks, PI = Math.PI;
const MIN_MS = 5000, MAX_MS = 12000;
let busy = false;

const css = document.createElement('style');
css.textContent = `
#train{position:fixed;inset:0;z-index:60;background:#3a2718;color:#fff6e0;font-family:var(--f-body);display:flex;flex-direction:column;opacity:0;transition:opacity .35s;touch-action:manipulation;user-select:none;-webkit-user-select:none}
#train.on{opacity:1}
#train .win{position:relative;flex:1 1 56%;margin:max(10px,env(safe-area-inset-top)) 12px 0;border-radius:18px 18px 6px 6px;border:10px solid #8a5a33;border-bottom-width:14px;background:linear-gradient(#bcd9d4 0%,#e9efdd 62%,#efe2bd 100%);overflow:hidden;box-shadow:inset 0 0 0 2px #6b4526,0 4px 0 #5a3a20}
#train .lay{position:absolute;left:0;bottom:0;width:200%;height:100%;background-repeat:repeat-x;animation:trs linear infinite}
#train .hill1{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='100' viewBox='0 0 400 100' preserveAspectRatio='none'%3E%3Cpath d='M0 100V62Q60 24 130 58T270 50T400 62V100Z' fill='%238fae9b'/%3E%3C/svg%3E");background-size:50% 52%;background-position:0 100%;animation-duration:34s;opacity:.85}
#train .hill2{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='100' viewBox='0 0 400 100' preserveAspectRatio='none'%3E%3Cpath d='M0 100V50Q80 12 160 48T320 40T400 50V100Z' fill='%236f9a82'/%3E%3C/svg%3E");background-size:50% 40%;background-position:0 100%;animation-duration:15s}
#train .poles{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='200' viewBox='0 0 160 200'%3E%3Crect x='76' y='20' width='6' height='180' fill='%236b4526'/%3E%3Crect x='56' y='34' width='46' height='5' fill='%236b4526'/%3E%3C/svg%3E");background-size:25% 86%;background-position:0 100%;animation-duration:2.2s}
@keyframes trs{from{transform:translateX(0)}to{transform:translateX(-50%)}}
#train .sun{position:absolute;right:16%;top:12%;width:44px;height:44px;border-radius:50%;background:#f6d98d;box-shadow:0 0 28px 10px rgba(246,217,141,.55)}
#train .bar{position:absolute;left:50%;top:0;bottom:0;width:8px;margin-left:-4px;background:#8a5a33}
#train .glare{position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.22) 0 14%,transparent 14% 24%,rgba(255,255,255,.12) 24% 28%,transparent 28%)}
#train .route{position:absolute;left:0;right:0;top:0;padding:10px 14px;text-align:center;font-weight:800;font-size:clamp(17px,4.6vw,24px);color:#fff6e0;text-shadow:0 1px 6px rgba(60,38,20,.75)}
#train .route small{display:block;font-weight:600;font-size:.62em;opacity:.95;margin-top:2px}
#train .seat{position:relative;flex:0 0 38%;margin:0 12px max(10px,env(safe-area-inset-bottom));border-radius:6px 6px 18px 18px;background:linear-gradient(#b27a47,#9a6a3f 18%,#8a5a33);box-shadow:inset 0 3px 0 #c58e57}
#train .cloth{position:absolute;left:8%;right:8%;bottom:14%;height:46%;border-radius:10px;background:#f4ead2;box-shadow:0 2px 0 #d8c8a4}
#train .snack{position:absolute;bottom:calc(14% + 12px);border:0;background:none;padding:6px;cursor:pointer;color:inherit;font:inherit;display:flex;flex-direction:column;align-items:center;min-width:88px;min-height:88px;touch-action:manipulation}
#train .snack:focus-visible{outline:2px solid #fff6e0;outline-offset:2px;border-radius:12px}
#train .snack svg{width:76px;height:76px;overflow:visible;transition:transform .18s}
#train .snack span{margin-top:2px;font-weight:700;font-size:13px;color:#4a2f1a;background:#fff6e0;border-radius:999px;padding:3px 10px;white-space:nowrap}
#train .snack:active svg{transform:scale(.94)}
#train .egg{left:20%}#train .cider{right:20%}
#train .snack.done{cursor:default}
#train .shellL,#train .shellR{transition:transform .5s ease-out,opacity .5s}
#train .egg .shellL,#train .egg .shellR{opacity:0}#train .egg.done .shellL,#train .egg.done .shellR{opacity:1}#train .egg.done .whole{opacity:0}
#train .egg.done .shellL{transform:translate(-9px,-7px) rotate(-22deg)}
#train .egg.done .shellR{transform:translate(9px,-6px) rotate(24deg)}
#train .egg .crack{opacity:0;transition:opacity .15s}#train .egg.done .crack{opacity:1}
#train .egg .white{opacity:0;transition:opacity .25s .15s}#train .egg.done .white{opacity:1}
#train .egg.shake svg{animation:trsh .22s 2}
@keyframes trsh{0%,100%{transform:rotate(0)}30%{transform:rotate(-7deg)}70%{transform:rotate(7deg)}}
#train .bub{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}
#train .bub i{position:absolute;bottom:56%;width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.9);border:1px solid rgba(110,170,175,.8);opacity:0}
#train .cider.done .bub i{animation:trb 1.3s ease-out forwards}
@keyframes trb{0%{opacity:0;transform:translateY(0) scale(.6)}20%{opacity:1}100%{opacity:0;transform:translateY(-58px) scale(1.15)}}
#train .cider .lvl{transition:transform .9s .2s}#train .cider.done .lvl{transform:translateY(7px)}
#train .arr{position:absolute;left:12px;right:12px;bottom:calc(100% + 10px);margin:0 auto;max-width:360px;padding:8px 14px;border-radius:12px;background:rgba(58,39,24,.86);border:1px solid rgba(255,246,224,.4);text-align:center;font-weight:700;font-size:15px;opacity:0;transform:translateY(6px);transition:opacity .4s,transform .4s}
#train .arr.on{opacity:1;transform:none}
#train .bar2{position:absolute;left:14px;right:14px;top:10px;height:5px;border-radius:3px;background:rgba(58,39,24,.45);overflow:hidden}
#train .bar2 b{display:block;height:100%;width:0;background:#f6d98d;border-radius:3px}
@media (prefers-reduced-motion:reduce){#train .lay{animation:none}#train .cider.done .bub i{animation:none;opacity:0}#train .egg.shake svg{animation:none}}
@media (orientation:landscape) and (max-height:480px){#train .win{flex-basis:48%}#train .seat{flex-basis:46%}#train .snack svg{width:56px;height:56px}#train .snack{min-width:72px;min-height:72px}}
`;
document.head.appendChild(css);

const EGG = `<svg viewBox="0 0 80 80" aria-hidden="true"><ellipse cx="40" cy="73" rx="22" ry="4" fill="rgba(90,58,32,.25)"/>
<g class="white"><ellipse cx="40" cy="46" rx="22" ry="27" fill="#fffaf0"/><ellipse cx="40" cy="52" rx="10" ry="12" fill="#f3c969"/></g>
<g class="whole"><path d="M40 16C26 20 17 36 18 50 19 62 28 71 40 71 52 71 61 62 62 50 63 36 54 20 40 16Z" fill="#efdcb8" stroke="#b79468" stroke-width="1.6"/><ellipse cx="32" cy="34" rx="5" ry="9" fill="#fff6e0" opacity=".55"/></g>
<g class="shellL"><path d="M40 16C26 20 17 36 18 50 19 62 28 71 40 71L36 56 42 46 35 36 41 26Z" fill="#e9d2ad" stroke="#b79468" stroke-width="1.6"/></g>
<g class="shellR"><path d="M40 16C54 20 63 36 62 50 61 62 52 71 40 71L36 56 42 46 35 36 41 26Z" fill="#f0dcba" stroke="#b79468" stroke-width="1.6"/></g>
<path class="crack" d="M41 26 35 36 42 46 36 56 40 71" fill="none" stroke="#8a5a33" stroke-width="2"/></svg>`;
const CIDER = `<svg viewBox="0 0 80 80" aria-hidden="true"><ellipse cx="40" cy="74" rx="14" ry="3.5" fill="rgba(90,58,32,.25)"/>
<rect x="31" y="4" width="18" height="8" rx="2" fill="#2f7d6b"/><path d="M33 12h14v10c6 6 9 12 9 22v24q0 6-6 6H30q-6 0-6-6V44c0-10 3-16 9-22Z" fill="#cfe9e2" stroke="#7fb3a8" stroke-width="2"/>
<g class="lvl"><path d="M26 40h28v28q0 4-4 4H30q-4 0-4-4Z" fill="#b6ddd5"/></g><rect x="26" y="46" width="28" height="14" fill="#fff6e0" opacity=".92"/><text x="40" y="57" text-anchor="middle" font-size="9.5" font-weight="800" fill="#2f7d6b" style="font-family:inherit">사이다</text></svg>`;

function sfxTap(kind) {
  if (kind === 'egg') { G.noise(.05, 3200, 2, .1); G.noise(.05, 2600, 2, .08, .09); G.tone(520, .05, 'triangle', .05, .02, 300); }
  else { G.tone(600, .05, 'sine', .08); G.noise(.35, 5200, 1.2, .06, .05); G.noise(.2, 4400, 1.5, .05, .3); G.tone(420, .12, 'sine', .05, .55, 260); }
}

function start() {
  if (busy) return;
  const dj = api.daejeon;
  if (!dj || !dj.on) { G.hint('대전이랑은 아직 준비 중이에요', 3000); return; }
  if (dj.inDJ && dj.inDJ()) { G.hint('이미 대전이랑이에요', 3000); return; }
  if (P.mode === 'warp') return;
  busy = true; G.closeSheet(); G.stopAuto && G.stopAuto();
  const root = document.createElement('div'); root.id = 'train'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', '서울에서 대전으로 가는 기차');
  root.innerHTML = '<div class="win"><div class="sun"></div><div class="lay hill1"></div><div class="lay hill2"></div><div class="lay poles"></div><div class="bar"></div><div class="glare"></div>' +
    '<div class="route">서울 → 대전<small>창가 자리에 앉았어요</small></div></div>' +
    '<div class="seat"><div class="arr" role="status" aria-live="polite"></div><div class="cloth"></div>' +
    '<button type="button" class="snack egg" aria-label="삶은 달걀 껍질 깨기">' + EGG + '<span>삶은 달걀</span></button>' +
    '<button type="button" class="snack cider" aria-label="사이다 마시기">' + CIDER + '<span>사이다</span><div class="bub">' +
    [30, 42, 50, 58, 36, 64].map((l, i) => '<i style="left:' + l + '%;animation-delay:' + (i * .12) + 's"></i>').join('') + '</div></button><div class="bar2"><b></b></div></div>';
  /* 진행 막대는 좌석 위쪽 가장자리에 둔다(5초 동안 차오름) */
  const seat = root.querySelector('.seat'), bar = root.querySelector('.bar2'); seat.insertBefore(bar, seat.firstChild); bar.style.top = '-9px'; bar.style.left = '0'; bar.style.right = '0';
  document.body.appendChild(root); requestAnimationFrame(() => root.classList.add('on'));
  const arr = root.querySelector('.arr'), fill = bar.firstChild, t0 = performance.now(); let ready = false, leaving = false;
  /* 입력 막기: 전체 화면 덮개가 아래 장면의 터치를 받고, 키보드는 여기서 먹는다(Tab은 두 간식 사이만) */
  const keyBlock = e => { if (e.key === 'Tab') return; e.stopPropagation(); if (e.key === 'Escape') e.preventDefault(); };
  window.addEventListener('keydown', keyBlock, true); window.addEventListener('keyup', keyBlock, true);
  const snack = (node, kind) => { let used = false; node.addEventListener('click', e => { e.stopPropagation(); if (used || leaving) return; used = true; node.classList.add('done'); node.setAttribute('aria-disabled', 'true'); node.setAttribute('aria-label', kind === 'egg' ? '삶은 달걀 껍질을 깼어요' : '사이다를 마셨어요');
    if (kind === 'egg' && !G.reduceMotion) { node.classList.add('shake'); setTimeout(() => node.classList.remove('shake'), 480); } sfxTap(kind); }); };
  snack(root.querySelector('.egg'), 'egg'); snack(root.querySelector('.cider'), 'cider');
  root.querySelector('.egg').focus({ preventScroll: true });
  ['pointerdown', 'pointerup', 'click', 'touchstart', 'wheel'].forEach(n => root.addEventListener(n, e => e.stopPropagation()));
  const warm = () => { try { G.renderer.compile(G.scene, G.camera); } catch (e) { /* 컴파일을 못 해도 입장에는 영향 없음 */ } ready = true; };
  setTimeout(warm, 300);
  const arrive = () => {
    if (leaving) return; leaving = true;
    const sp = D.daejeon.O, to = { x: sp.x + 117, z: sp.z + 1.2, h: PI / 2 };   // dj.js 의 대전역 서광장 출발점과 같은 자리
    root.classList.remove('on'); setTimeout(() => {
      P.mode = 'free'; G.warp(to, 'bell');
      window.removeEventListener('keydown', keyBlock, true); window.removeEventListener('keyup', keyBlock, true);
      root.remove(); busy = false; G.hint('대전역에 도착했어요', 3600);
    }, 380);
  };
  const tick = () => {
    if (leaving) return; const el = performance.now() - t0;
    fill.style.width = Math.min(100, el / MIN_MS * 100) + '%';
    if (el >= MIN_MS - 1200 && !arr.classList.contains('on')) { arr.textContent = ready ? '곧 대전역에 도착합니다' : '대전역 도착 안내 · 잠시만 기다려 주세요'; arr.classList.add('on'); }
    if (el >= MIN_MS && !ready) arr.textContent = '대전역에 도착했어요 · 내릴 준비 중이에요';
    if ((el >= MIN_MS && ready) || el >= MAX_MS) { arrive(); return; }
    setTimeout(tick, 100);
  };
  tick();
}

hooks.travel = id => { if (id === 'daejeon') start(); };
api.train = { start };
});
})();
