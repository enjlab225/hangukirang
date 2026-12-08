/* 한국이랑 공용: 장소 카드(한국어·영어). 서촌이랑(seochon/js/town24.js)과 대전이랑(daejeon/)이 같이 쓴다.
   카드 데이터(도시마다 따로): { ko, en, line, addr, addrEn, addrOk, exits: [[출구, 설명]], exitNote, walk: 'ok'|'checking', game, exp, map }
   - addrOk가 false면 주소 옆에 '확인 중'을 붙인다
   - walk가 'ok'가 아니면 실제 걷는 길을 확정 안내로 보여 주지 않고 지도 앱 길찾기를 권한다
   - game: 게임 속 이동이 실제 길과 다른 점(따로 적는다) */
(function () {
'use strict';
const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
function line(label, text) { const p = mk('p', 'kv'); p.appendChild(mk('b', '', label + ' ')); p.appendChild(document.createTextNode(text)); return p; }
function link(label, url) { const a = mk('a', 'ext', label); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; }
function tagLine(cls, tag, text) { const p = mk('p', 'kv'); p.appendChild(mk('span', cls, tag)); p.appendChild(document.createTextNode(' ' + text)); return p; }
/* 돌려주는 것: en(영어 이름 줄), box(카드 본문), links(지도 앱 링크들) */
function place(c) {
  const en = mk('p', 'en', c.en + (c.line ? ' · ' + c.line : '')); en.lang = 'en';
  const box = mk('div', 'card');
  box.appendChild(line('주소 Address', c.addr + (c.addrOk === false ? ' (확인 중)' : '')));
  if (c.addrEn) { const ae = mk('p', 'small', c.addrEn); ae.lang = 'en'; box.appendChild(ae); }
  (c.exits || []).forEach(x => box.appendChild(line('출구 ' + x[0], x[1])));
  if (c.exitNote) box.appendChild(mk('p', 'small', c.exitNote));
  box.appendChild(line('게임 체험 In-game', c.exp ? '있어요 · ' + c.exp : '없어요 · 겉모습과 간판만 있어요'));
  box.appendChild(c.walk === 'ok' ? tagLine('tag open', '실제 걷는 길', '위 출구에서 이 순서로 걸어가요')
    : tagLine('tag soon', '실제 걷는 길 · 확인 중', '지도 앱과 대조하는 중이라 확정 안내가 아니에요. 실제로 갈 때는 아래 지도 앱 길찾기를 쓰세요. Real walking route is being verified: please use a map app.'));
  if (c.game) box.appendChild(tagLine('tag game', '게임 속 이동', c.game + '. 게임 길은 실제 거리·시간과 달라요'));
  const q = encodeURIComponent(c.map || c.ko);
  const links = [link('구글 지도 Google Maps', 'https://www.google.com/maps/search/?api=1&query=' + q), link('네이버 지도', 'https://map.naver.com/p/search/' + q)];
  return { en, box, links };
}
window.HGCard = { place, line, link };
})();
