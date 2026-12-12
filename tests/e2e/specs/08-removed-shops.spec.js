// Issue #61(2026-12-12 대표 직접 확인): 실제 대응처가 없는 가상 상점 서촌 편의점(옛 이름 편의점24) · 서촌탕 · 서촌 천원숍을 게임에서 뺐다.
// 간판 · 입장 문 · 실내 물건 · 지도/검색 · 가게 앞 벤치 · 쿠폰 문구 · 제휴 칸 어디에도 다시 나오지 않는지, 예전 저장값이 남아 있어도 게임이 뜨는지 본다.
const { test, expect } = require('./fixtures');

const NAMES = /편의점24|서촌 편의점|서촌탕|서촌 온탕|천원숍/;   // '인왕산 쉼터 편의점'은 상호가 아닌 게임 속 시설이라 남긴다
const IDS = ['mart', 'bath', 'thousand'];

test('지운 가상 상점 세 곳이 데이터 · 물건 · 실내 · 지도 · 쿠폰 어디에도 없다', async ({ game }) => {
  await game.open();
  const r = await game.eval(({ re, ids }) => {
    const RE = new RegExp(re), D = HG.data, H = __hg;
    const seen = new WeakSet(), texts = [];   // 3D 객체 · 순환 참조는 건너뛰고 글자 데이터만 모은다(JSON.stringify는 three.js toJSON을 불러 넘친다)
    (function walk(v, path) { if (typeof v === 'string') { if (RE.test(v)) texts.push(path + ': ' + v.slice(0, 60)); return; }
      if (!v || typeof v !== 'object' || seen.has(v) || (v.constructor !== Object && !Array.isArray(v))) return; seen.add(v);
      Object.keys(v).forEach(k => { if (RE.test(k)) texts.push(path + '.' + k); walk(v[k], path + '.' + k); }); })(D, 'data');
    return {
      dataText: texts,
      interiors: ids.filter(i => D.interiors[i] || (H.IN && H.IN[i]) || (H.rooms && H.rooms[i])),
      partners: ids.filter(i => D.partners[i]),
      places: D.places.filter(p => ids.includes(p.id) || ids.includes(p.partner)).map(p => p.id),
      shops: D.shops.filter(s => ids.includes(s.partner)).map(s => s.partner),
      rules: ids.filter(i => D.placeRules && D.placeRules[i]),
      things: H.things.filter(t => ids.includes(t.room) || /^(martcounter|bathcounter|thousandcounter|shopexit:(mart|bath|thousand))$/.test(t.id) || RE.test((t.label || '') + ' ' + (t.aria || ''))).map(t => t.id),
      seats: D.seats.filter(s => RE.test(s.label || '')).map(s => s.id),
      affiliate: HG.affiliate && HG.affiliate.places ? Object.keys(HG.affiliate.places).filter(k => ids.includes(k)) : []
    };
  }, { re: NAMES.source, ids: IDS });
  expect(r).toEqual({ dataText: [], interiors: [], partners: [], places: [], shops: [], rules: [], things: [], seats: [], affiliate: [] });
});

test('지운 가게에서 산 봉투 · 주문이 예전 저장값에 남아 있어도 게임이 뜨고 그 기록만 빠진다', async ({ page, game }) => {
  await game.open();
  await game.eval(() => {
    __hg.S.bags.push({ id: 'old-mart', shop: 'triangle', left: 2, open: false }, { id: 'old-bath', shop: 'sikhye', left: 3, open: false });
    __hg.S.meal = { id: 'old-meal', shop: 'mart', item: 'triangle', state: 'ordered', mix: 0, bites: 2, side: 3, seat: 'x' };
    __hg.saveNow();
  });
  await page.reload(); await game.open();
  await expect(page.locator('#fail')).toBeHidden();
  const s = await game.eval(() => { __hg.sim(120); return { bags: __hg.S.bags.map(b => b.shop), meal: __hg.S.meal || null, coins: __hg.S.coins }; });
  expect(s).toEqual({ bags: [], meal: null, coins: 300 });
});
