/* 한국이랑 · 서촌이랑 동네 기능 22: 하단 '이동' — 걷기 · 뛰기 · 따릉이 타기
   - 걷기·뛰기: 기존 이동(바닥 누르기, 길 따라가기, 방향키)의 걷는 빠르기·달리는 빠르기를 그대로 쓴다. 고른 값은 저장한다(S.move)
     고르기 전에는 예전처럼 먼 길만 달린다
   - 따릉이 타기: 기존 대여 규칙(광화문 거치대에서 값을 한 번 내고 광화문 두 바퀴)을 그대로 연다.
     거치대 앞이 아니면 가장 가까운 대여소 이름과, 이 미리보기에서 실제로 빌릴 수 있는 거치대까지 걸어가는 단추를 보여 준다 */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const D = G.D, P = G.P, S = G.S(), el = G.el, btn = G.btn, hooks = G.hooks;
const bMove = document.querySelector('#b-move'); if (!bMove) return;
const BK = D.bikes, RT = BK.rental, HOME = RT.home;
const R = D.realMap && D.realMap.on ? D.realMap : null;
const rackThing = () => G.things.find(t => t.id === 'bikerack');
const gameNo = R ? (R.bikeStations.find(s => s.game) || {}).no : null;
const rackName = R ? '따릉이 ' + gameNo + ' · ' + R.bikeStations.find(s => s.game).name : BK.name + ' 거치대';
let open = null;   // null | 'menu' | 'bike'
let bikeNote = '';

function setOpen(v) { open = v; bMove.setAttribute('aria-expanded', v ? 'true' : 'false'); G.renderCtx(); }
function choose(mode) {
  S.move = mode; G.saveNow();
  if (P.path.length) P.pathRun = mode === 'run';   // 가는 중이면 바로 바뀐다
  G.hint(mode === 'run' ? '뛰어서 다녀요. 바닥을 누르거나 길 따라가기를 하면 뛰어가요' : '걸어서 다녀요. 먼 길도 천천히 걸어가요', 3800);
  setOpen(null);
}
/* 걸어서 닿는 거리(길찾기 길이). 길이 이어지지 않으면 Infinity */
function walkLen(x, z) {
  const c = G.clampToWalk(x, z); const p = G.findPath(P.x, P.z, c.x, c.z);
  return p.length ? G.pathLen(P.x, P.z, p) : (Math.hypot(P.x - c.x, P.z - c.z) < .5 ? 0 : Infinity);
}
function bike() {
  const br = api.bikeRide;
  if (!br) { G.hint('따릉이 대여소가 아직 준비되지 않았어요', 3600); setOpen(null); return; }
  if (br.state.on) { G.hint('이미 따릉이를 타는 중이에요. 내리려면 아래 "그만 타기"를 눌러요', 3800); setOpen(null); return; }
  if (G.indoor()) { G.hint('따릉이는 밖에서 타요. 먼저 문으로 나가요', 3800); setOpen(null); return; }
  if (G.inPalace(P.x, P.z)) { G.hint('경복궁 안에서는 탈 수 없어요. 광화문 출구로 나간 뒤 다시 눌러요', 4200); setOpen(null); return; }
  if (api.skate && api.skate()) { G.hint('스케이트를 데스크에 반납한 뒤에 탈 수 있어요', 4200); setOpen(null); return; }
  const t = rackThing(); if (!t) { setOpen(null); return; }
  if (Math.hypot(P.x - HOME.x, P.z - HOME.z) < 2.8) { setOpen(null); G.activate(t); return; }   // 거치대 앞: 기존 대여 줄(값·타기)을 바로 연다
  /* 거치대 앞이 아니다: 가장 가까운 대여소와 빌릴 수 있는 거치대를 알려 준다 */
  const home = walkLen(HOME.x, HOME.z);
  let near = null;
  if (R) R.bikeStations.forEach(s => { const L = s.game ? home : walkLen(s.x, s.z); if (!near || L < near.L) near = { s, L }; });
  if (near && !near.s.game && near.L < home) bikeNote = '가장 가까운 대여소는 따릉이 ' + near.s.no + ' · ' + near.s.name + '이에요. 이 미리보기에서 빌릴 수 있는 곳은 ' + rackName + '뿐이에요';
  else bikeNote = '가장 가까운 대여소는 ' + rackName + '이에요';
  if (!isFinite(home)) bikeNote += '. 여기서는 걸어갈 길이 이어져 있지 않아요';
  setOpen('bike');
}
function goRack() { const t = rackThing(); setOpen(null); if (t) G.activate(t); G.hint(rackName + '까지 걸어가요. 도착하면 값이 보여요', 4200); }

bMove.addEventListener('click', () => { if (G.sheetOpen()) G.closeSheet(); setOpen(open ? null : 'menu'); });
hooks.ctx.unshift(ctx => {
  if (!open) return false;
  if (api.bikeRide && api.bikeRide.state.on) { open = null; bMove.setAttribute('aria-expanded', 'false'); return false; }
  if (open === 'menu') {
    const cur = S.move === 'run' ? 'run' : 'walk';
    ctx.appendChild(el('span', 'what wide', '어떻게 다닐까요?' + (S.move ? '' : ' (지금은 걷기 · 먼 길만 뛰어요)')));
    const b1 = btn(cur === 'walk' ? 'go' : 'sub', '걷기', () => choose('walk')), b2 = btn(cur === 'run' ? 'go' : 'sub', '뛰기', () => choose('run')), b3 = btn('sub', '따릉이 타기', bike);
    b1.setAttribute('aria-pressed', cur === 'walk' ? 'true' : 'false'); b2.setAttribute('aria-pressed', cur === 'run' ? 'true' : 'false');
    [b1, b2, b3].forEach(b => ctx.appendChild(b)); ctx.appendChild(btn('sub', '닫기', () => setOpen(null)));
    return true;
  }
  if (open === 'bike') {
    ctx.appendChild(el('span', 'what wide', bikeNote + '. 거치대에서 ' + RT.price + '냥을 내면 광화문을 ' + RT.laps + '바퀴 돌고 돌아와요'));
    ctx.appendChild(btn('go', '거치대까지 걸어가기', goRack)); ctx.appendChild(btn('sub', '닫기', () => setOpen(null)));
    return true;
  }
  return false;
});
/* 다른 것을 누르거나 멀리 걸어가면 접는다 */
hooks.manual.push(why => { if (open && why !== 'route') { open = null; bMove.setAttribute('aria-expanded', 'false'); } });
api.move = { mode: () => S.move || null, open: () => open, note: () => bikeNote };
});
})();
