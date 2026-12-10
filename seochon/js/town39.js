/* 한국이랑 · 서촌이랑 동네 기능 39: 장소 카드 아래 '여행 준비 · 제휴 링크' 칸(설정 affiliate.js)
   - 지도 검색 결과에서 사용자가 장소 카드를 열었을 때만 카드 맨 아래에 붙는다. 팝업 · 자동 재생 · 화면 가림 없음
   - 장소마다 어울리는 종류만(경복궁역 → 교통 · eSIM, 한옥 → 숙소, 다이소 → 준비물 …: affiliate.js places)
   - 승인되고 켜진 업체의 유효한 링크가 하나도 없으면 아무것도 그리지 않는다(지금은 전부 꺼짐 → 화면 변화 없음)
   - 미리보기 · 내 컴퓨터 주소에 ?affdemo=1 을 붙였을 때만 '시험용' 칸을 그려 모양을 확인한다(바깥 링크 없음, 수수료 없음) */
(function () {
'use strict';
HG.town.parts.push(function (G, api) {
const AF = window.HG.affiliate;
if (!AF || !AF.render || !api.card || !api.card.decorate) return;
const DEMO = AF.demo && AF.demo();
function demoList(place) {
  return (AF.places[place] || []).slice(0, 2).map((k, i) => ({ id: 'demo-' + k, program: i ? 'klook' : 'tripcom', kind: k,
    title: '(시험) ' + (AF.kindName[k] || k) + ' 추천 자리', url: '/ad-disclosure.html', note: '실제 링크 아님' }));
}
const base = api.card.decorate;
api.card.decorate = function (p, b, row) {
  base(p, b, row);
  const list = DEMO ? demoList(p.id) : AF.offersFor({ place: p.id, region: 'seochon', limit: 2 });
  const box = AF.render(list, { title: '여행 준비 · 제휴 링크', demo: DEMO });
  if (box) b.appendChild(box);
};
});
})();
