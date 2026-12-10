/* 한국이랑 · 서촌이랑 · 오늘의 쿠폰(오른쪽 위 엽전 아래 쿠폰 단추)
   ── 쿠폰 데이터는 두 곳뿐이다 ──
   1) 게임 안 쿠폰(엽전 · 냥): 이 파일 맨 위 DAILY. 한국 날짜가 바뀌면 다음 줄로 돌아가며 하루 한 줄씩 나온다.
      - kind 'bonus': 받기를 누르면 바로 엽전이 들어온다(하루 한 번)
      - kind 'back' : 받아 두면 오늘(한국 시간) 안에 그 종류의 첫 결제 때 엽전을 돌려준다. 돌려주는 값은 낸 값을 넘지 않는다
        for 는 결제 이름 앞머리(town 파일들이 charge에 넘기는 id의 '-' 앞): 아래 CAT 참고. 'any'는 아무 결제
   2) 실제 가게 · 제휴 쿠폰: shopgoods.js 의 HG.goods.coupons. confirmed: true 이고 기간 안인 것만 보인다.
      지금은 확인된 것이 없어 0장이고, 쿠폰함에는 '없어요' 안내만 나온다. 지어내지 않는다.
      항목 모양 예: { id, shop: '가게 이름', benefit: '혜택 한 줄', from: 'YYYY-MM-DD', to: 'YYYY-MM-DD', cond: '조건', how: '쓰는 법',
                     src: [['출처 이름', 'https://…']], confirmed: true, affiliate: false, program: '(제휴면) affiliate.js 업체 키', url: '(있으면) 바깥 링크', urlLabel: '링크 글자' }
      affiliate: true 인 항목은 affiliate.js 스위치(켜진 업체 · 허용 도메인)를 통과해야 링크가 붙고, 항상 '수수료를 받을 수 있음'이 붙는다.
   결제는 게임 엽전(냥)만. 실제 돈 · 실제 할인과 관계없다 */
window.HG = window.HG || {};
(function () {
'use strict';
const CAT = {
  any: '아무 결제', bag: '포장마차 · 시장 간식', meal: '식당 한 끼', lunch: '통인시장 도시락', camel: '카멜커피', bake: '빵집', bread: '빵집',
  mart: '편의점', thousand: '천원숍', bath: '서촌탕 매점', peak: '인왕산 쉼터 편의점', hbrent: '한복 빌리기', hbbuy: '한복 사기', bike: '따릉이', biketrip: '따릉이'
};
/* 하루 한 줄. 이름 · 한 줄 설명 · 받으면 생기는 일 */
const DAILY = [
  { theme: '골목 산책의 날', list: [
    { id: 'walk', kind: 'bonus', amt: 30, name: '골목 산책 엽전', note: '받으면 바로 30냥이 들어와요' },
    { id: 'snack', kind: 'back', amt: 15, for: ['bag'], name: '간식 15냥 돌려받기', note: '포장마차 · 시장 간식을 처음 살 때' } ] },
  { theme: '시장 나들이의 날', list: [
    { id: 'market', kind: 'bonus', amt: 20, name: '시장 장바구니 엽전', note: '받으면 바로 20냥이 들어와요' },
    { id: 'lunch', kind: 'back', amt: 10, for: ['lunch', 'meal'], name: '한 끼 10냥 돌려받기', note: '통인시장 도시락이나 식당 한 끼를 처음 살 때' } ] },
  { theme: '한복 입는 날', list: [
    { id: 'hanbok', kind: 'bonus', amt: 20, name: '고운 옷 엽전', note: '받으면 바로 20냥이 들어와요' },
    { id: 'hbrent', kind: 'back', amt: 30, for: ['hbrent', 'hbbuy'], name: '한복 30냥 돌려받기', note: '한복을 처음 빌리거나 살 때' } ] },
  { theme: '따릉이 타는 날', list: [
    { id: 'ride', kind: 'bonus', amt: 20, name: '바람길 엽전', note: '받으면 바로 20냥이 들어와요' },
    { id: 'bike', kind: 'back', amt: 10, for: ['bike', 'biketrip'], name: '따릉이 10냥 돌려받기', note: '따릉이를 처음 탈 때' } ] },
  { theme: '빵 굽는 날', list: [
    { id: 'bread', kind: 'bonus', amt: 20, name: '고소한 엽전', note: '받으면 바로 20냥이 들어와요' },
    { id: 'cafe', kind: 'back', amt: 15, for: ['camel', 'bake', 'bread'], name: '카페 · 빵 15냥 돌려받기', note: '카멜커피나 빵집에서 처음 살 때' } ] },
  { theme: '동네 장보는 날', list: [
    { id: 'shop', kind: 'bonus', amt: 20, name: '동네 가게 엽전', note: '받으면 바로 20냥이 들어와요' },
    { id: 'mart', kind: 'back', amt: 15, for: ['mart', 'thousand', 'bath', 'peak'], name: '장보기 15냥 돌려받기', note: '편의점 · 천원숍 · 서촌탕 매점 · 쉼터 편의점에서 처음 살 때' } ] },
  { theme: '서촌 한 바퀴의 날', list: [
    { id: 'round', kind: 'bonus', amt: 40, name: '한 바퀴 엽전', note: '받으면 바로 40냥이 들어와요' },
    { id: 'any', kind: 'back', amt: 10, for: ['any'], name: '아무 결제 10냥 돌려받기', note: '오늘 처음 엽전을 쓸 때' } ] }
];
HG.dailyCoupons = { DAILY, CAT };

HG.town.parts.push(function (G, api, X) {
const S = G.S(), hooks = G.hooks, el = G.el, btn = G.btn;
const GD = window.HG.goods || {}, AF = window.HG.affiliate;
const kday = () => X.kstNow().toISOString().slice(0, 10);
const dayNo = d => Math.floor(Date.parse(d + 'T00:00:00Z') / 864e5);
const todaySet = () => DAILY[((dayNo(kday()) % DAILY.length) + DAILY.length) % DAILY.length];
const bt = document.getElementById('coupon');
/* 저장: 오늘 받은 쿠폰 · 쓴 쿠폰. 날짜가 바뀌면 비운다 */
function box() {
  const d = kday();
  if (!S.coupons || S.coupons.day !== d) { S.coupons = { day: d, got: {}, used: {} }; }
  return S.coupons;
}
function realCoupons() {
  const d = kday();
  return (GD.coupons || []).filter(c => c.confirmed === true && (!c.from || d >= c.from) && (!c.to || d <= c.to));
}
function waiting() { const b = box(); return todaySet().list.filter(c => !b.got[c.id]).length; }
function badge() {
  if (!bt) return; const n = waiting(); bt.classList.toggle('new', n > 0);
  bt.setAttribute('aria-label', '오늘의 쿠폰' + (n ? ' · 받을 쿠폰 ' + n + '장' : ' · 모두 받음'));
}
function take(c) {
  const b = box(); if (b.got[c.id]) return;
  if (c.kind === 'bonus') {
    if (G.grant('cpn-' + b.day + '-' + c.id, c.amt)) { G.coinDelta('+' + c.amt); G.sfx.coin(); }
    b.got[c.id] = 1; b.used[c.id] = 1;
    G.hint('쿠폰을 받았어요 · 엽전 +' + c.amt + '냥', 3200);
  } else {
    b.got[c.id] = 1;
    G.hint('쿠폰함에 담았어요 · ' + (c.for[0] === 'any' ? '오늘 첫 결제' : c.for.map(k => CAT[k]).filter((v, i, a) => a.indexOf(v) === i).join(' · ') + ' 첫 결제') + ' 때 ' + c.amt + '냥을 돌려받아요', 4200);
  }
  G.saveNow(); badge(); redraw();
}
/* 결제가 끝나면(game.js charge) 받아 둔 '돌려받기' 쿠폰을 하나 쓴다 */
hooks.charged = (id, amt) => {
  const b = box(), pre = String(id).split('-')[0];
  const c = todaySet().list.find(c => c.kind === 'back' && b.got[c.id] && !b.used[c.id] && (c.for.indexOf('any') >= 0 || c.for.indexOf(pre) >= 0));
  if (!c || !(amt > 0)) return;
  const back = Math.min(c.amt, amt); b.used[c.id] = 1;
  if (G.grant('cpnback-' + b.day + '-' + c.id, back)) {
    setTimeout(() => { G.coinDelta('+' + back); G.hint('쿠폰 사용 · ' + back + '냥을 돌려받았어요', 3600); }, 1900);
  }
  G.writeSave(); badge();
};
let sheetRef = null;
function redraw() { if (G.sheetOpen() === 'coupon' && sheetRef) { sheetRef.textContent = ''; draw(sheetRef); } }
function draw(sheet) {
  sheetRef = sheet; const b = box(), set = todaySet();
  const head = el('header'); const t = el('h2', '', '오늘의 쿠폰'); t.id = 'sheet-t'; head.appendChild(t);
  const x = btn('x round', '×', G.closeSheet); x.setAttribute('aria-label', '쿠폰함 닫기'); x.title = '닫기'; head.appendChild(x); sheet.appendChild(head);
  sheet.appendChild(el('p', 'lead', b.day.slice(5).replace('-', '월 ') + '일 · ' + set.theme));
  set.list.forEach(c => {
    const got = !!b.got[c.id], used = !!b.used[c.id];
    const card = el('div', 'tk' + (got ? ' got' : ''));
    const l = el('div', 'tl'); l.appendChild(el('b', 'amt', c.amt + '냥')); l.appendChild(el('span', 'kd', c.kind === 'bonus' ? '바로 받기' : '돌려받기')); card.appendChild(l);
    const m = el('div', 'tm'); m.appendChild(el('p', 'tn', c.name)); m.appendChild(el('p', 'td', c.note)); card.appendChild(m);
    let label = '받기';
    if (got && c.kind === 'bonus') label = '받았어요';
    else if (got && used) label = '썼어요';
    else if (got) label = '담았어요';
    const go = btn('tb', label, () => take(c)); go.disabled = got; go.setAttribute('aria-label', c.name + ' · ' + label); card.appendChild(go);
    sheet.appendChild(card);
  });
  sheet.appendChild(el('p', 'use', '게임 속 엽전(냥) 쿠폰이에요. 한국 시간 자정에 새 쿠폰으로 바뀌고, 받지 않은 쿠폰은 넘어가지 않아요.'));
  /* 실제 가게 · 제휴 쿠폰(확인된 것만) */
  const rc = realCoupons();
  const sec = el('div', 'real'); sec.appendChild(el('p', 'rh', '실제 가게 쿠폰 · ' + (rc.length ? rc.length + '장' : '없어요')));
  if (!rc.length) sec.appendChild(el('p', 'small', GD.couponNote || '지금 확인된 매장 쿠폰은 없어요.'));
  rc.forEach(c => {
    const d = el('div', 'coupon');
    d.appendChild(el('p', 'benefit', c.benefit));
    if (c.shop) d.appendChild(el('p', 'small', '제공 · ' + c.shop));
    if (c.from || c.to) d.appendChild(el('p', 'small', '기간 · ' + (c.from || '') + ' ~ ' + (c.to || '') + ' (한국 시간)'));
    if (c.cond) d.appendChild(el('p', 'small', '조건 · ' + c.cond));
    if (c.how) d.appendChild(el('p', 'small', '쓰는 법 · ' + c.how));
    (c.src || []).forEach(s => { const p = el('p', 'small'); p.appendChild(document.createTextNode('출처 · ')); const a = el('a', '', s[0]); a.href = s[1]; a.target = '_blank'; a.rel = 'noopener'; p.appendChild(a); d.appendChild(p); });
    let url = c.url;
    if (url && c.affiliate === true) url = AF && c.program && AF.isOn(c.program) && AF.urlOk(c.program, url) ? url : null;   // 제휴 링크는 affiliate.js 스위치를 통과한 것만
    if (url) {
      const a = el('a', 'ext', c.urlLabel || '쿠폰 보러 가기'); a.href = url; a.target = '_blank'; a.rel = c.affiliate === true ? 'sponsored noopener' : 'noopener'; d.appendChild(a);
      if (c.affiliate === true) d.appendChild(el('p', 'small', '제휴 링크 · 구매 시 한국이랑이 수수료를 받을 수 있음'));
    }
    sec.appendChild(d);
  });
  sheet.appendChild(sec);
}
hooks.sheets = hooks.sheets || {};
hooks.sheets.coupon = draw;
if (bt) bt.addEventListener('click', () => { G.openSheet('coupon'); bt.setAttribute('aria-expanded', G.sheetOpen() === 'coupon' ? 'true' : 'false'); });
hooks.on.push(name => { if (name === 'sheetClosed' && bt) bt.setAttribute('aria-expanded', 'false'); });
/* 자정이 지나면 배지를 다시 켠다 */
let lastDay = kday(); setInterval(() => { const d = kday(); if (d !== lastDay) { lastDay = d; badge(); redraw(); } }, 30e3);
badge();
api.coupons = { box, todaySet, realCoupons, take };
});
})();
