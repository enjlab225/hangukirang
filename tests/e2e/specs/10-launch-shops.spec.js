// Issue #67(실행 기획 v2.0) 출시 필수: '실제 확인된 상점 · 주소 · 정보 출처 · 확인일, 미확인 상점 제거'를 자동으로 막는 관문.
// - 실재가 확인되지 않은 게임 속 가게(#61 5절 목록)는 길 · 간판 · 문 · 지도 · 검색 어디에서도 사람에게 보이거나 들어갈 수 없어야 한다.
//   (데이터 · 실내 코드 자체를 지울지는 대표 결정 대기. 이 시험은 '보이지 않음'만 지킨다)
// - 문이 열려 들어갈 수 있는 실제 장소와 지도 카드에 나오는 실제 가게는 모두 조사표(RESEARCH.md · docs/research)에 이름이 있어야 한다.
// - 메뉴 · 상품 카드는 출처 주소와 확인일이 있어야 하고, 바깥 링크는 새 창 + noopener 여야 한다.
const { test, expect } = require('./fixtures');

// #61 보고 5절의 실재 미확인 · 가상 가게(seochon-remap.js FAKE와 같은 목록) + 시장 안 자리 미확인 가판대
const UNVERIFIED = ['hanbok', 'nine', 'adis', 'salo', 'caramel', 'bogeul', 'samgye', 'bakery', 'chinese', 'maru'];
const MARKET_UNVERIFIED = ['mandu', 'gangjeong'];
// 상호가 아닌 게임 속 시설 · 공공장소(RESEARCH.md 7절 기존 결정). 조사표 대조 대상이 아니다
const NOT_A_SHOP = ['table', 'yamcart', 'bikes', 'hikecrew', 'runcrew', 'ghru', 'pexit', 'gjj', 'plaza', 'station', 'food', 'saju', 'hyw', 'palace', 'market', 'valley', 'anguk', 'bukchon', 'yunboseon', 'deoksu', 'doldam'];
const SRC_DOCS = ['/seochon/RESEARCH.md', '/docs/research/57-places-2026-12-11.md'];
const norm = s => String(s || '').replace(/\s+/g, '');

test('실재 미확인 가게는 간판 · 문 · 지도 · 검색 어디에도 보이지 않고 들어갈 수 없다', async ({ game }) => {
  await game.open();
  const r = await game.eval(({ ids, mk }) => {
    const D = HG.data, H = __hg;
    const all = ids.concat(mk);
    return {
      openInteriors: ids.filter(i => D.interiors[i] && !D.interiors[i].closed),
      visiblePlaces: D.places.filter(p => all.includes(p.id) && !(p.hidden && p.nomap)).map(p => p.id),
      signs: D.shops.filter(s => all.includes(s.partner)).map(s => s.partner),
      enterDoors: H.things.filter(t => ids.some(i => t.id === 'shopdoor:' + i) && (!t.enabled || t.enabled())).map(t => t.id),
      windowWork: (D.windowWork || []).filter(w => all.includes(w.shop)).map(w => w.shop)
    };
  }, { ids: UNVERIFIED, mk: MARKET_UNVERIFIED });
  expect(r).toEqual({ openInteriors: [], visiblePlaces: [], signs: [], enterDoors: [], windowWork: [] });
});

test('들어갈 수 있는 실제 장소와 지도에 보이는 가게는 모두 조사표(출처 · 확인일)에 있다', async ({ page, game }) => {
  await game.open();
  const docs = [];
  for (const u of SRC_DOCS) { const res = await page.request.get(u); expect(res.ok(), u).toBeTruthy(); docs.push(await res.text()); }
  // 조사표마다 기준일(확인일)이 적혀 있어야 한다
  docs.forEach((t, i) => expect(t, SRC_DOCS[i] + ' 기준일').toMatch(/(기준일|확인일|조사일)[^\n]*20\d\d-\d\d-\d\d/));
  const text = norm(docs.join('\n'));
  const r = await game.eval(skip => {
    const D = HG.data;
    const open = Object.keys(D.interiors).filter(k => !D.interiors[k].closed).map(k => ({ id: k, name: D.interiors[k].name || '' }));
    const cards = D.places.filter(p => !p.hidden && p.name && skip.indexOf(p.id) < 0).map(p => ({ id: p.id, name: p.name }));
    return { open, cards };
  }, NOT_A_SHOP);
  expect(r.open.length, '문이 열린 실제 장소 수').toBeGreaterThan(20);
  const missing = r.open.concat(r.cards).filter(x => !x.name || text.indexOf(norm(x.name)) < 0).map(x => x.id + ':' + x.name);
  expect(missing, '조사표에 없는 이름').toEqual([]);
});

test('메뉴 · 상품 카드는 출처 주소와 확인일이 있고 바깥 링크는 안전하게 열린다', async ({ page, game }) => {
  await game.open();
  const r = await game.eval(() => {
    const GD = HG.goods, bad = [];
    if (!/^20\d\d-\d\d-\d\d$/.test(GD.asOf || '')) bad.push('asOf ' + GD.asOf);
    Object.keys(GD.shops).forEach(k => { const s = GD.shops[k];
      if (!s.addr) bad.push(k + ' 주소 없음');
      if (!s.src || !s.src.length || s.src.some(x => !/^https:\/\//.test(x[1]))) bad.push(k + ' 출처 없음');
      (s.items || []).forEach(it => { if (it.url && !/^https:\/\//.test(it.url)) bad.push(k + ' 링크 ' + it.url); }); });
    (GD.benefits || []).forEach(b => { if (!b.src || !b.src.length) bad.push('혜택 ' + b.title + ' 출처 없음'); });
    return { n: Object.keys(GD.shops).length, bad };
  });
  expect(r.n).toBeGreaterThan(0);
  expect(r.bad).toEqual([]);
  // 화면에 그려진 바깥 링크(있는 것만): 새 창 + noopener
  const links = await page.$$eval('a[target="_blank"]', as => as.map(a => ({ href: a.href, rel: a.rel })));
  expect(links.filter(l => !/noopener/.test(l.rel))).toEqual([]);
});
