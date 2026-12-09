/* 한국이랑 · 서촌이랑 동네 기능 24: 장소 카드(한국어·영어) · 가게 카드 · 쿠폰 · 자체 운영 가게
   - 지도 검색 결과(town.js resultBlock)에 붙는다. 한국어·영어 이름 모두 검색된다(places.keys)
   - 장소 카드: 한국어·영어 이름, 실제 주소, 연결 출구, 지도 앱에서 열기, 게임 속 체험 여부.
     '실제 걷는 길'과 '게임 속 이동'을 따로 적는다. 확인 중인 길은 확정 안내로 보여 주지 않는다
   - 가게 카드: 이름 · 위치 · 체험 여부 · 쿠폰. '혜택 보기'로 쿠폰(제공처·혜택·기간·조건·사용 방법)을 펼친다
     테스트 쿠폰은 미리보기 주소에서만 '테스트용'으로 보이고, 실제 쿠폰은 제휴 확인(confirmed) 뒤에만 보인다
   - 자체 운영 가게: 소개와 바깥 링크(확인 전이면 '연결 전'). 광고가 아니고 미션·보상과 묶지 않는다
   - 네이버 플레이스(shopCards[id].naver, 비워 둘 수 있다): 이름·지점·주소를 대조하고 공식 장소 주소를 확인한 실제 가게에만
     일반 글자 링크 한 줄. 쿠폰 노출을 최근 14일 안에 확인했으면 '네이버에서 쿠폰 확인', 아니면 '네이버에서 매장 정보 보기'.
     쿠폰 사진·문구·로고를 옮기지 않고, 네이버 내용을 가져오거나 끼워 넣지 않는다. 제휴·할인 보장으로 쓰지 않는다
   - 온라인 제휴 구매(shopCards[id].buy, 비워 둘 수 있다): 운영자가 승인 채널(D.affiliates, approved: true)에서 발급받은
     링크만, 원문 그대로 href에 넣는다(주소 바꾸기 · 중간 경유 · 쿠키 없음). 승인 채널이 아니거나 발급 링크가 없으면 버튼을 숨긴다.
     켜지면 카드 맨 위에 '제휴 광고' 고지와 그 업체의 필수 문구를 보인다
   - 게임 속 가상 가게(협업 전 partner 간판)와 자체 운영 가게에는 두 링크 모두 붙이지 않는다. 여는 것은 사용자가 직접 누를 때만
   데이터는 D.cards · D.shopCards · D.coupons · D.affiliates(도시마다 따로 둔다) */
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
const HC = window.HGCard, line = HC.line, mapLink = HC.link;   // 공용 카드(shared/placecard.js). 대전이랑도 같이 쓴다

/* 네이버 플레이스 · 온라인 제휴 구매 */
const AFF = D.affiliates || {};
const NAVER_PLACE = /^https:\/\/(map\.naver\.com\/p\/entry\/place\/\d+|(m\.|pcmap\.)?place\.naver\.com\/[a-z]+\/\d+(\/home)?)$/;   // 공식 장소 주소만(검색·단축 주소 안 됨)
const filled = v => typeof v === 'string' && v.trim() !== '';
const realShop = p => !p.own && !(p.partner && !(D.partners[p.partner] && D.partners[p.partner].collab === true));
const daysSince = d => /^\d{4}-\d{2}-\d{2}$/.test(d || '') ? (Date.parse(kday()) - Date.parse(d)) / 864e5 : Infinity;
function naverOf(p, s) {
  const n = s.naver, c = n && n.checked;
  if (!n || !c || !realShop(p) || !filled(n.url) || !NAVER_PLACE.test(n.url)) return null;
  if (!filled(c.name) || !filled(c.branch) || !filled(c.addr) || !(daysSince(c.on) >= 0)) return null;   // 이름 · 지점 · 주소 · 확인한 날
  const seen = daysSince(n.couponSeen); const coupon = seen >= 0 && seen <= 14;
  if (!coupon && n.infoLink === false) return null;   // 쿠폰을 못 봤을 때 생략하고 싶으면 infoLink: false
  return { url: n.url, coupon, label: coupon ? '네이버에서 쿠폰 확인' : '네이버에서 매장 정보 보기' };
}
function buyOf(p, s) {
  const k = s.buy, a = k && AFF[k.via];
  if (!k || !a || a.approved !== true || !realShop(p) || !filled(a.name) || !filled(a.notice) || !filled(k.url) || !filled(k.issued)) return null;
  if (!/^https:\/\/\S+$/.test(k.url)) return null;
  let host = ''; try { host = new URL(k.url).hostname; } catch (e) { return null; }
  if (!(a.hosts || []).includes(host)) return null;               // 승인 채널이 발급하는 주소의 도메인만
  if (a.linkRe && !new RegExp(a.linkRe).test(k.url)) return null;   // 발급 링크 형식(알면 적는다). 공식 몰 일반 주소는 걸러진다
  return { url: k.url, name: a.name, notice: a.notice };
}
function rawLink(label, url, cls, rel) {   // href에 원문 문자열을 그대로 넣는다
  const a = el('a', cls, label); a.setAttribute('href', url); a.target = '_blank'; a.rel = rel; return a;
}

/* 장소 카드 */
function placeCard(p, c, b, row) {
  const k = HC.place(c); b.insertBefore(k.en, b.children[1] || null); b.appendChild(k.box); k.links.forEach(a => row.appendChild(a));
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
  const nv = naverOf(p, s);
  box.appendChild(line('쿠폰 Coupon', cs.length ? cs.length + '장' + (cs.some(c => c.test) ? ' · 테스트용' : '') : nv && nv.coupon ? '한국이랑 쿠폰은 없어요' : '없어요'));
  if (nv) {
    const q = el('p', 'kv naver'); q.appendChild(el('b', '', '네이버 ')); q.appendChild(rawLink(nv.label, nv.url, 'plain', 'noopener noreferrer')); box.appendChild(q);
    box.appendChild(el('p', 'small', '한국이랑 제휴가 아니에요. 내용과 조건은 네이버에서 바뀔 수 있어요'));
  }
  const by = buyOf(p, s);
  if (by) {
    const ad = el('div', 'affnote'); const t = el('p', 'ad'); t.appendChild(el('b', '', '제휴 광고:')); t.appendChild(document.createTextNode(' 이 링크로 구매하면 한국이랑이 수수료를 받을 수 있어요'));
    ad.appendChild(t); ad.appendChild(el('p', 'small', by.notice));
    const h = b.querySelector('h3'); b.insertBefore(ad, h ? h.nextSibling : b.firstChild);   // 카드 맨 위(이름 바로 아래)
    row.appendChild(rawLink(by.name + '에서 구매 · 제휴 링크', by.url, 'ext buy', 'sponsored noopener noreferrer'));
  }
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
