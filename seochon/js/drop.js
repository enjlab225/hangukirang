/* 한국이랑 · 손에 든 산 물건 버리기(2026-12-12 대표: "컵라면 왜 계속 들고 다녀. X 버튼으로 사발면 · 군고구마 등 손에 산 것 버리게")
   - 걷는 중에 산 것을 들고 있으면 화면 왼쪽 아래에 '✕ ○○ 버리기' 단추가 뜬다. 누르면 손이 빈다(값은 돌려주지 않는다)
   - 대상: 인왕산 쉼터 컵라면(town4), 포장 봉투(군고구마 · 붕어빵 · 시장 간식 등, town.js), 빵 수레 빵(town5)
   - 앉아 있을 때 · 사는 중 · 실내 식사 중에는 뜨지 않는다(식탁에 펼친 것은 그대로 먹는다)
   game.js 앞에서 읽는다(HG.town.parts) */
(function () {
'use strict';
if (!window.HG || !HG.town || !HG.town.parts) return;
HG.town.parts.push(function (G, api) {
  const P = G.P, D = G.D;
  const st = document.createElement('style');
  st.textContent = '#dropBtn{position:fixed;left:10px;bottom:calc(150px + env(safe-area-inset-bottom));z-index:6;min-height:44px;max-width:60vw;padding:0 14px 0 10px;border-radius:999px;' +
    'background:rgba(24,20,16,.78);color:#fff6e0;border:1px solid rgba(255,246,224,.5);font:600 14px/1.2 var(--f-display,sans-serif);display:flex;align-items:center;gap:6px;box-shadow:0 2px 8px rgba(0,0,0,.25)}' +
    '#dropBtn[hidden]{display:none}#dropBtn b{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:#f8f2e7;color:#353a38;font-size:15px;font-weight:700}';
  document.head.appendChild(st);
  const bt = document.createElement('button'); bt.id = 'dropBtn'; bt.type = 'button'; bt.hidden = true; document.body.appendChild(bt);
  const held = () => {
    const out = [];
    const hk = api.hike; if (hk && hk.food && api.leftCup && api.leftCup()) out.push({ name: '컵라면', drop: api.dropFood });
    const bags = api.bags ? api.bags() : []; if (bags.length && !(api.job && api.job())) { const m = api.shopOf && api.shopOf(bags[0].shop); out.push({ name: bags.length > 1 ? '봉투 ' + bags.length + '개' : ((m && m.item) || '포장') + ' 봉투', drop: api.dropBags }); }
    if (api.dog && api.dog.bread) out.push({ name: '빵', drop: api.dropBread });
    return out.filter(h => typeof h.drop === 'function');
  };
  let cur = [], tick = 0, key = '';
  bt.addEventListener('click', e => { e.preventDefault(); const names = cur.map(h => h.name); let n = 0; cur.forEach(h => { if (h.drop()) n++; });
    if (n) { G.hint(names.join(' · ') + '을(를) 버렸어요. 손이 비었어요', 3200); if (G.sfx && G.sfx.pop) G.sfx.pop(); } cur = []; key = ''; bt.hidden = true; });
  G.hooks.update.push(() => {
    if (++tick % 10) return;
    const ok = P.mode === 'free' && !(G.indoor && G.indoor()) && !(G.sheetOpen && G.sheetOpen());
    cur = ok ? held() : [];
    const k = cur.map(h => h.name).join(' · ');
    if (k !== key) { key = k; bt.textContent = ''; if (k) { const x = document.createElement('b'); x.textContent = '✕'; x.setAttribute('aria-hidden', 'true'); bt.appendChild(x); bt.appendChild(document.createTextNode(k + ' 버리기')); bt.setAttribute('aria-label', '손에 든 ' + k + ' 버리기'); } }
    bt.hidden = !k;
  });
  api.dropBtn = { el: bt, held };
});
})();
