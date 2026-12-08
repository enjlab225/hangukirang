/* 한국이랑 · 서촌이랑 동네 기능 24: 장소 카드(한국어·영어) · 가게 카드 · 쿠폰 · 자체 운영 가게
   - 지도 검색 결과(town.js resultBlock)에 붙는다. 한국어·영어 이름 모두 검색된다(places.keys)
   - 장소 카드: 한국어·영어 이름, 실제 주소, 연결 출구, 지도 앱에서 열기, 게임 속 체험 여부.
     '실제 걷는 길'과 '게임 속 이동'을 따로 적는다. 확인 중인 길은 확정 안내로 보여 주지 않는다
   - 가게 카드: 이름 · 위치 · 체험 여부 · 쿠폰. '혜택 보기'로 쿠폰(제공처·혜택·기간·조건·사용 방법)을 펼친다
     테스트 쿠폰은 미리보기 주소에서만 '테스트용'으로 보이고, 실제 쿠폰은 제휴 확인(confirmed) 뒤에만 보인다
   - 자체 운영 가게: 소개와 바깥 링크(확인 전이면 '연결 전'). 광고가 아니고 미션·보상과 묶지 않는다
   데이터는 D.cards · D.shopCards · D.coupons(도시마다 따로 둔다) */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const D = G.D, el = G.el, btn = G.btn;
const CARDS = D.cards || {}, SHOPS = D.shopCards || {}, COUPONS = D.coupons || [];
const PREVIEW = /^preview-|^localhost$|^127\.0\.0\.1$/.test(location.hostname);
const kday = () => X.kstNow().toISOString().slice(0, 10);

function couponsOf(id) {
  const ids = (SHOPS[id] && SHOPS[id].coupons) || [], d = kday();
  return COUPONS.filter(c => ids.indexOf(c.id) >= 0 && (c.test ? PREVIEW : c.confirmed === true) && (!c.to || d <= c.to) && (!c.from || d >= c.from));
}
function line(label, text, cls) { const p = el('p', cls || 'kv'); p.appendChild(el('b', '', label + ' ')); p.appendChild(document.createTextNode(text)); return p; }
function mapLink(label, url) { const a = el('a', 'ext', label); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; }

/* 장소 카드 */
function placeCard(p, c, b, row) {
  const en = el('p', 'en', c.en + (c.line ? ' · ' + c.line : '')); en.lang = 'en'; b.insertBefore(en, b.children[1] || null);
  const box = el('div', 'card');
  box.appendChild(line('주소 Address', c.addr));
  const ae = el('p', 'small', c.addrEn); ae.lang = 'en'; box.appendChild(ae);
  c.exits.forEach(x => box.appendChild(line('출구 ' + x[0], x[1])));
  if (c.exitNote) box.appendChild(el('p', 'small', c.exitNote));
  box.appendChild(line('게임 체험 In-game', c.exp ? '있어요 · ' + c.exp : '없어요 · 겉모습과 간판만 있어요'));
  const w = el('p', 'kv'); w.appendChild(el('span', c.walk === 'ok' ? 'tag open' : 'tag soon', c.walk === 'ok' ? '실제 걷는 길' : '실제 걷는 길 · 확인 중'));
  w.appendChild(document.createTextNode(c.walk === 'ok' ? ' 위 출구에서 이 순서로 걸어가요' : ' 지도 앱과 대조하는 중이라 확정 안내가 아니에요. 실제로 갈 때는 아래 지도 앱 길찾기를 쓰세요. Real walking route is being verified: please use a map app.'));
  box.appendChild(w);
  const g = el('p', 'kv'); g.appendChild(el('span', 'tag game', '게임 속 이동')); g.appendChild(document.createTextNode(' ' + c.game + '. 게임 길은 실제 거리·시간과 달라요')); box.appendChild(g);
  b.appendChild(box);
  const q = encodeURIComponent(c.map || c.ko);
  row.appendChild(mapLink('구글 지도 Google Maps', 'https://www.google.com/maps/search/?api=1&query=' + q));
  row.appendChild(mapLink('네이버 지도', 'https://map.naver.com/p/search/' + q));
}
/* 가게 카드 · 쿠폰 */
function shopCard(p, s, b, row) {
  const box = el('div', 'card shop'); const name = p.partner && D.partners[p.partner] ? D.partners[p.partner].signName : p.name;
  if (s.own) {
    const h = el('p', 'kv'); h.appendChild(el('span', 'tag own', '자체 운영')); h.appendChild(document.createTextNode(' ' + s.intro)); box.appendChild(h);
    if (s.link) row.appendChild(mapLink('가게 누리집 열기', s.link)); else box.appendChild(line('바깥 링크', '주소와 링크를 확인한 뒤 연결해요(지금은 연결 전)'));
    box.appendChild(el('p', 'small', '광고가 아니에요. 링크를 누르지 않아도 미션과 보상은 그대로 받을 수 있어요'));
    b.appendChild(box); return;
  }
  box.appendChild(line('가게 Shop', name));
  if (!CARDS[p.id]) box.appendChild(line('위치', p.desc.split('. ')[0]));
  if (!CARDS[p.id]) box.appendChild(line('체험', s.exp ? '있어요 · ' + s.exp : '없어요 · 겉모습과 간판만'));
  const tg = b.querySelector('h3 .tag'); if (!s.exp && tg && p.state !== 'soon') { tg.className = 'tag soon'; tg.textContent = '겉모습만'; }
  const cs = couponsOf(p.id);
  box.appendChild(line('쿠폰 Coupon', cs.length ? cs.length + '장' + (cs.some(c => c.test) ? ' · 테스트용' : '') : '없어요'));
  b.appendChild(box);
  if (!cs.length) return;
  const more = el('div', 'coupons'); more.hidden = true; b.appendChild(more);
  cs.forEach(c => {
    const d = el('div', 'coupon'); if (c.test) d.appendChild(el('span', 'tag test', '테스트용 · 미리보기에서만'));
    d.appendChild(el('p', 'benefit', c.benefit));
    d.appendChild(line('제공', c.by)); d.appendChild(line('기간', c.from + ' ~ ' + c.to + ' (한국 시간)')); d.appendChild(line('조건', c.cond)); d.appendChild(line('쓰는 법', c.how));
    more.appendChild(d);
  });
  const t = btn('', '혜택 보기', () => { more.hidden = !more.hidden; t.textContent = more.hidden ? '혜택 보기' : '혜택 접기'; t.setAttribute('aria-expanded', more.hidden ? 'false' : 'true'); });
  t.setAttribute('aria-expanded', 'false'); row.insertBefore(t, row.firstChild);
}
api.card = {
  has: p => !!CARDS[p.id],
  decorate(p, b, row) {
    if (CARDS[p.id]) placeCard(p, CARDS[p.id], b, row);
    if (SHOPS[p.id]) shopCard(p, SHOPS[p.id], b, row);
    if (p.at && document.querySelector('#b-move')) row.appendChild(btn('', '이동 방법 고르기', () => { G.closeSheet(); document.querySelector('#b-move').click(); }));
  },
  coupons: couponsOf, preview: () => PREVIEW
};
});
})();
