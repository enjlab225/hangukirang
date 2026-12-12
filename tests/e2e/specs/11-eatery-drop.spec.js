// GitHub #57 추가(2026-12-12 대표 실제 플레이): 가게마다 대표 메뉴 주문 → 받기 → 앉기 → 먹기가 사라졌고, 북촌손만두에 사장님이 없고 주문이 안 됐다.
// 원인: 실측 지도(12-10)로 바꾸며 실제 가게 실내가 '구경만' 하는 방(shopsin.js)이 됐다. eatery.js가 실제 식당 · 카페를 예전 주문 부품(game.js)에 다시 잇는다.
// 같은 날 대표: 컵라면 · 군고구마 등 손에 든 산 물건을 X 단추로 버리기(drop.js).
const { test, expect } = require('./fixtures');

const EATERIES = ['rs-sonmandu', 'rs-tosok', 'rs-yeonghwa', 'rs-hyoja', 'rs-janchi', 'rs-gyedan', 'rs-memil', 'rs-nuha', 'rs-croquette', 'rs-starbucks', 'rs-intelli', 'rs-mk2'];

test('실제 식당 · 카페마다 사장님이 있고, 대표 메뉴를 주문하면 가져다주고 앉아서 끝까지 먹는다', async ({ game }) => {
  test.setTimeout(240000);
  await game.open();
  const rows = await game.eval(ids => {
    __hg.pause(); __hg.setInstantWarp(true); const out = [];
    for (const id of ids) {
      const r = { id }; __hg.S.coins = 999; __hg.S.meal = null;
      const door = __hg.things.find(t => t.id === 'shopdoor:' + id); r.door = !!door && door.enabled(); if (!r.door) { out.push(r); continue; }
      const c = __hg.clampToWalk(door.ax + 3, door.az + 3) || { x: door.ax, z: door.az }; __hg.tp(c.x, c.z, 0); __hg.sim(10);
      __hg.activate('shopdoor:' + id); __hg.sim(1500); r.inside = __hg.indoor === id; r.staff = !!__hg.staffs[id];
      __hg.activate('seat:' + id + '-e1'); __hg.sim(400); r.sat = __hg.P.mode === 'sit';
      const menu = HG.data.partners[id].menu || []; r.menu = menu.length;
      __hg.activate('menu:' + id); __hg.sim(3);
      const b = [...document.querySelectorAll('button')].find(x => x.offsetParent && menu[0] && x.textContent.trim() === menu[0].name + ' ' + menu[0].price + '냥');
      const coins0 = __hg.S.coins; if (b) b.click(); __hg.sim(3); r.paid = coins0 - __hg.S.coins === (menu[0] ? menu[0].price : -1);
      __hg.sim(900); r.served = !!__hg.meal && __hg.meal.state === 'served';
      for (let k = 0; k < 12 && __hg.meal && __hg.meal.state !== 'done'; k++) { const it = menu.find(i => i.id === __hg.meal.item) || {};
        if (it.mixTurns && __hg.meal.mix < 1) { __hg.activate('bowl:' + id); __hg.sim(2); __hg.addMix(Math.PI * 2 * it.mixTurns + 1, .5); __hg.sim(5); }
        __hg.activate('bowl:' + id); __hg.sim(150); }
      r.ate = !!__hg.meal && __hg.meal.state === 'done';
      __hg.activate('shopexit:' + id); __hg.sim(600); r.out = __hg.indoor === null; __hg.S.meal = null; out.push(r);
    }
    return out;
  }, EATERIES);
  for (const r of rows) expect(r, r.id).toEqual({ id: r.id, door: true, inside: true, staff: true, sat: true, menu: r.menu, paid: true, served: true, ate: true, out: true });
  for (const r of rows) expect(r.menu, r.id + ' 메뉴').toBeGreaterThan(0);
});

test('손에 든 컵라면 · 포장 봉투는 X 단추로 버린다(앉아 있으면 단추가 없다)', async ({ page, game }) => {
  await game.open();
  const before = await game.eval(() => { __hg.pause(); __hg.S.coins = 500; const A = HG.townApi;
    A.addBag('yam', 'test-yam'); A.buyFood(HG.data.peakShop.combos[0].id); __hg.tp(0, 40, Math.PI); __hg.sim(30);
    const bt = document.getElementById('dropBtn'); return { shown: !!bt && !bt.hidden, text: bt ? bt.textContent : '' }; });
  expect(before.shown).toBe(true); expect(before.text).toContain('컵라면'); expect(before.text).toContain('봉투');
  await page.locator('#dropBtn').click();
  const after = await game.eval(() => { __hg.sim(20); const A = HG.townApi; return { bags: A.bags().length, food: !!A.hike.food, cup: A.leftCup(), shown: !document.getElementById('dropBtn').hidden }; });
  expect(after).toEqual({ bags: 0, food: false, cup: false, shown: false });
});
