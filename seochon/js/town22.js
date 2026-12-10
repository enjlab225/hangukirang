/* 한국이랑 · 서촌이랑 동네 기능 22: 하단 '이동' — 걷기 · 뛰기 · 따릉이 타기
   - 걷기·뛰기: 기존 이동(바닥 누르기, 길 따라가기, 방향키)의 걷는 빠르기·달리는 빠르기를 그대로 쓴다. 고른 값은 저장한다(S.move)
     고르기 전에는 예전처럼 먼 길만 달린다
   - 따릉이 타기: 걷다가 힘들 때 지금 자리에서 갈 동네를 고르면 20냥에 20초씩 타고 간다(town9 bikeTrip).
     목록에는 동네마다 걸리는 초와 몇 번 타야 하는지를 보여 준다. 광장 거치대의 "광화문 두 바퀴"는 거치대를 직접 누를 때만 */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const D = G.D, P = G.P, S = G.S(), el = G.el, btn = G.btn, hooks = G.hooks;
const bMove = document.querySelector('#b-move'); if (!bMove) return;
let open = null;   // null | 'menu'

function setOpen(v) { open = v; bMove.setAttribute('aria-expanded', v ? 'true' : 'false'); G.renderCtx(); }
function choose(mode) {
  S.move = mode; G.saveNow();
  if (P.path.length) { P.pathRun = mode === 'run'; P.runLeft = mode === 'run' ? D.tune.runSteps / 2 * D.tune.runCycle : Infinity; }   // 가는 중이면 바로 바뀐다
  G.hint(mode === 'run' ? '뛰어서 다녀요. 한 번 누를 때마다 ' + D.tune.runSteps + '걸음씩 뛰고, 남은 길은 걸어가요' : '걸어서 다녀요. 먼 길도 천천히 걸어가요', 3800);
  setOpen(null);
}
function bike() {
  const bt = api.bikeTrip; setOpen(null);
  if (!bt) { G.hint('따릉이가 아직 준비되지 않았어요', 3600); return; }
  const why = bt.check(); if (why) { G.hint(why, 4000); return; }
  G.openSheet('biketo');
}
hooks.sheets = hooks.sheets || {};
hooks.sheets.biketo = sheet => {
  const bt = api.bikeTrip, TV = bt.cfg;
  sheet.appendChild(G.sheetHead('따릉이로 어디 갈까요?'));
  sheet.appendChild(el('p', 'sub', TV.price + '냥에 ' + TV.sec + '초씩 타요. ' + TV.sec + '초 안에 못 닿으면 그 자리에서 더 탈지, 내려서 걸을지 골라요'));
  const list = el('div', 'row wrap'); list.id = 'bike-dests';
  TV.dests.forEach(id => {
    const p = D.places.find(q => q.id === id), e = bt.estimate(id); if (!p || !e) return;
    const here = e.far < 2, no = !isFinite(e.far);
    const b = btn(here || no ? 'sub' : '', p.name + (here ? ' · 여기예요' : no ? ' · 길이 없어요' : ' · 약 ' + e.sec + '초 · ' + (e.rides > 1 ? TV.price + '냥씩 ' + e.rides + '번' : TV.price + '냥')), () => { G.closeSheet(); bt.start(id); });
    b.dataset.dest = id; if (here || no) b.disabled = true; list.appendChild(b);
  });
  sheet.appendChild(list);
  sheet.appendChild(el('p', 'small', '지금 ' + S.coins + '냥 · 타는 동안 내리려면 아래 "그만 타기"를 눌러요'));
};
bMove.addEventListener('click', () => { if (G.sheetOpen()) G.closeSheet(); setOpen(open ? null : 'menu'); });
hooks.ctx.unshift(ctx => {
  if (!open) return false;
  if ((api.bikeRide && api.bikeRide.state.on) || (api.bikeTrip && api.bikeTrip.state.on)) { open = null; bMove.setAttribute('aria-expanded', 'false'); return false; }
  if (open === 'menu') {
    const cur = S.move === 'run' ? 'run' : 'walk';
    ctx.appendChild(el('span', 'what wide', '어떻게 다닐까요?' + (S.move ? '' : ' (지금은 걷기 · 먼 길만 뛰어요)')));
    const b1 = btn(cur === 'walk' ? 'go' : 'sub', '걷기', () => choose('walk')), b2 = btn(cur === 'run' ? 'go' : 'sub', '뛰기', () => choose('run')), b3 = btn('sub', '따릉이 타기', bike);
    b1.setAttribute('aria-pressed', cur === 'walk' ? 'true' : 'false'); b2.setAttribute('aria-pressed', cur === 'run' ? 'true' : 'false');
    [b1, b2, b3].forEach(b => ctx.appendChild(b)); ctx.appendChild(btn('sub', '닫기', () => setOpen(null)));
    return true;
  }
  return false;
});
/* 다른 것을 누르거나 멀리 걸어가면 접는다 */
hooks.manual.push(why => { if (open && why !== 'route') { open = null; bMove.setAttribute('aria-expanded', 'false'); } });
api.move = { mode: () => S.move || null, open: () => open };
});
})();
