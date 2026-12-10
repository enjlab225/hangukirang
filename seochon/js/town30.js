/* 한국이랑 · 서촌이랑 동네 기능 30: 교보문고 광화문(data.js realMap.links.kyobo)
   - 광장 남쪽 끝에서 동쪽 횡단보도를 건너 교보생명빌딩 앞. 건물 벽에 광화문글판(글은 한국이랑이 쓴 한 줄), 지하로 내려가는 입구
   - 안(떨어진 자리에 짓고 문으로 오간다): 벽을 두른 높은 서가, 가운데 긴 독서 책상과 의자, 평대, 천장 조명
   - 서가 이름표(시 · 한국 이야기 · 서울 산책 · 어린이 · 한국어 배우기)를 누르면 책 목록, 고르면 쪽을 넘기며 읽는다.
     책은 저작권 보호 기간이 끝난 옛 시(윤동주 · 김소월 · 정지용)와 한국이랑이 쓴 글만 넣는다
   - 독서 책상 의자에 앉아 책상을 누르면 앉아서 읽기
   - 빈백 독서 쉼터(남서쪽): 빈백에 비스듬히 누워 책을 펼친다
   - 신간 진열대(남동쪽): 교보문고 'MD의 선택' 신간 10권을 두 줄로 세워 둔다. 표지 사진은 쓰지 않고(저작권) 제목 · 지은이만 색 표지에 적는다.
     누르면 두 줄 목록, 책을 고르면 교보문고 상품 페이지 링크(새 창). 책 내용은 게임에 넣지 않는다 */
(function () {
'use strict';
HG.town.parts.push(function (G, api, X) {
const THREE = G.THREE, D = G.D, W = G.W, C = W.C, P = G.P, S = G.S(), el = G.el, btn = G.btn, R = D.realMap, KB = R && R.on && R.links && R.links.kyobo;
if (!KB) { api.kyobo = { on: false }; return; }
const Z = 'kb30', OUT = G.outG, PI = Math.PI, O = KB.in, DR = KB.door;
const box = (x, y, z, sx, sy, sz, col) => W.box(Z, x, y, z, sx, sy, sz, col);
const ib = (x, y, z, sx, sy, sz, col) => W.box(Z, O.x + x, y, O.z + z, sx, sy, sz, col);   // 매장 안(가운데 기준)
let seed = 30; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
if (!S.kyobo || typeof S.kyobo !== 'object') S.kyobo = { read: [] };
if (!Array.isArray(S.kyobo.read)) S.kyobo.read = [];

/* ---------- 책 ---------- */
const PD = '저작권 보호 기간이 끝난 시', OWN = '한국이랑이 쓴 글';
const BOOKS = [
  { id: 'seosi', sec: 'poem', title: '서시', by: '윤동주', year: '1941', src: PD, pages: [
    '죽는 날까지 하늘을 우러러\n한 점 부끄럼이 없기를,\n잎새에 이는 바람에도\n나는 괴로워했다.',
    '별을 노래하는 마음으로\n모든 죽어 가는 것을 사랑해야지\n그리고 나한테 주어진 길을\n걸어가야겠다.\n\n오늘 밤에도 별이 바람에 스치운다.'] },
  { id: 'newroad', sec: 'poem', title: '새로운 길', by: '윤동주', year: '1938', src: PD, pages: [
    '내를 건너서 숲으로\n고개를 넘어서 마을로\n\n어제도 가고 오늘도 갈\n나의 길 새로운 길',
    '민들레가 피고 까치가 날고\n아가씨가 지나고 바람이 일고\n\n나의 길은 언제나 새로운 길\n오늘도…… 내일도……\n\n내를 건너서 숲으로\n고개를 넘어서 마을로'] },
  { id: 'azalea', sec: 'poem', title: '진달래꽃', by: '김소월', year: '1925', src: PD, pages: [
    '나 보기가 역겨워\n가실 때에는\n말없이 고이 보내 드리우리다\n\n영변에 약산\n진달래꽃\n아름 따다 가실 길에 뿌리우리다',
    '가시는 걸음걸음\n놓인 그 꽃을\n사뿐히 즈려밟고 가시옵소서\n\n나 보기가 역겨워\n가실 때에는\n죽어도 아니 눈물 흘리우리다'] },
  { id: 'sanyuhwa', sec: 'poem', title: '산유화', by: '김소월', year: '1925', src: PD, pages: [
    '산에는 꽃 피네\n꽃이 피네\n갈 봄 여름 없이\n꽃이 피네\n\n산에\n산에\n피는 꽃은\n저만치 혼자서 피어 있네',
    '산에서 우는 작은 새요\n꽃이 좋아\n산에서\n사노라네\n\n산에는 꽃 지네\n꽃이 지네\n갈 봄 여름 없이\n꽃이 지네'] },
  { id: 'gangbyeon', sec: 'poem', title: '엄마야 누나야', by: '김소월', year: '1922', src: PD, pages: [
    '엄마야 누나야 강변 살자\n뜰에는 반짝이는 금모래 빛\n뒷문 밖에는 갈잎의 노래\n엄마야 누나야 강변 살자'] },
  { id: 'lake', sec: 'poem', title: '호수', by: '정지용', year: '1930년대', src: PD, pages: [
    '얼굴 하나야\n손바닥 둘로\n폭 가리지만\n\n보고 싶은 마음\n호수만 하니\n눈 감을 수밖에'] },
  { id: 'gwanghwa', sec: 'story', title: '광화문 이야기', by: '한국이랑', src: OWN, pages: [
    '1395년, 조선은 한양에 새 궁궐 경복궁을 지었어요. 궁의 남쪽 정문이 광화문이에요. "임금의 큰 덕이 온 나라를 비춘다"는 뜻을 담았대요.',
    '광화문 앞 넓은 길은 옛날 육조거리예요. 나라 일을 맡은 관청들이 길 양쪽에 늘어서 있었어요. 지금은 그 자리에 광화문광장이 있어요.',
    '광장 가운데에는 세종대왕 동상(2009년)과 이순신 장군 동상(1968년)이 한 줄로 서 있어요. 세종대왕은 1446년 훈민정음을 펴냈어요.',
    '광장 남쪽 끝에서 길을 건너면 이 책방이 있어요. 북쪽을 보면 광화문 너머로 북악산이 보여요. 책을 덮고 나가면, 이야기 속 길을 직접 걸어 봐요.'] },
  { id: 'hong', sec: 'story', title: '홍길동 이야기', by: '옛이야기 · 한국이랑이 다시 씀', src: '옛이야기 줄거리를 ' + OWN, pages: [
    '옛날 조선에 홍길동이라는 아이가 살았어요. 재주가 많았지만 아버지를 아버지라, 형을 형이라 부르지 못했어요. 신분 때문이었어요.',
    '길동은 집을 떠나 산속 도적 무리의 우두머리가 되었어요. 무리 이름은 활빈당. 욕심 많은 벼슬아치의 곳간을 털어 가난한 사람들에게 나눠 주었어요.',
    '나라에서 길동을 잡으려 했지만, 길동은 도술로 몸을 여럿으로 나누어 사람들을 놀라게 했어요.',
    '마침내 길동은 바다 건너 율도국으로 가서 모두가 고르게 사는 나라를 세웠대요. 오래전부터 전해 오는 이야기예요.'] },
  { id: 'seochon', sec: 'walk', title: '서촌 한 바퀴', by: '한국이랑', src: OWN, pages: [
    '경복궁역 2번 출구로 나오면 세종마을 음식문화거리예요. 골목마다 작은 식당이 이어져요. 배가 고프면 여기서 시작해요.',
    '자하문로를 따라 북쪽으로 걸으면 통인시장. 시장 안 도시락 카페에서 엽전으로 반찬을 골라 담아요.',
    '옥인길을 따라 서쪽으로 오르면 길 끝이 수성동계곡이에요. 겸재 정선이 그림으로 남긴 곳이에요. 계곡에서 인왕산으로 올라갈 수 있어요.',
    '돌아오는 길에는 대림미술관 앞을 지나 경복궁 서쪽 담을 따라 걸어요. 담 너머로 지붕 끝이 보여요.'] },
  { id: 'deoksu', sec: 'walk', title: '덕수궁 돌담길 산책', by: '한국이랑', src: OWN, pages: [
    '광화문광장 남쪽 끝에서 세종대로를 따라 남쪽으로 걸으면 서울광장 건너편에 대한문이 있어요. 덕수궁의 정문이에요.',
    '대한문 안에는 중화전, 서쪽에는 돌로 지은 석조전이 있어요. 궁 안에 서양식 건물이 함께 있는 것이 덕수궁의 특징이에요.',
    '대한문 왼쪽에서 궁 담을 따라 서쪽으로 걸으면 덕수궁 돌담길이에요. 가을에는 은행잎이 노랗게 깔려요.'] },
  { id: 'haechi', sec: 'kids', title: '해치는 어디 있을까?', by: '한국이랑', src: OWN, pages: [
    '해치는 옳고 그름을 가려낸다는 상상의 동물이에요. 머리에 뿔이 하나 있고, 몸에는 비늘이 있어요.',
    '광화문 앞에도 해치가 앉아 있어요. 궁을 지키고, 나쁜 기운이 들어오지 못하게 한대요.',
    '오늘 동네를 걸으면서 해치를 몇 마리 찾을 수 있을까요? 찾으면 살짝 인사해 줘요. "안녕, 해치야!"'] },
  { id: 'hangul', sec: 'lang', title: '처음 만나는 한글 · First Hangul', by: '한국이랑', src: OWN, pages: [
    '한글은 자음 14개와 모음 10개로 시작해요.\nHangul starts with 14 consonants and 10 vowels.\n\nㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅅ ㅇ ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ\nㅏ ㅑ ㅓ ㅕ ㅗ ㅛ ㅜ ㅠ ㅡ ㅣ',
    '자음과 모음을 모으면 글자가 돼요.\nPut a consonant and a vowel together.\n\nㄱ + ㅏ = 가 (ga)\nㄴ + ㅏ = 나 (na)\nㄷ + ㅏ = 다 (da)',
    '오늘 써 볼 말\nWords for today\n\n안녕하세요 — Hello\n감사합니다 — Thank you\n이거 주세요 — This one, please\n맛있어요 — It\'s delicious',
    '길에서 쓰는 말\nOn the street\n\n여기가 어디예요? — Where is this?\n화장실 어디예요? — Where is the restroom?\n경복궁 어떻게 가요? — How do I get to Gyeongbokgung?'] }
];
/* 교보문고 신간: 2026-12-10에 교보문고 '신상품 > MD의 선택 > 국내도서'(2026년 12월 2주)에서 고른 10권.
   잡지 · 만화 · 수험서는 뺐다. 새 주가 되면 이 목록만 바꾼다(제목 · 지은이 · 출판사 · 상품 번호) */
const NEW_AS_OF = '2026년 12월 2주', NEW_SRC = 'https://store.kyobobook.co.kr/new/md/domestic';
const NEW_BOOKS = [
  { t: '철학의 귀환', by: '고명섭', pub: '글항아리', id: 'S000222102302', col: 0x2f4b6e },
  { t: '베토벤의 손끝에서', by: '김문경', pub: '풍월당', id: 'S000222102100', col: 0x6b4d8a, soon: true },
  { t: '대한민국 민중미술사', by: '홍지석 외', pub: '혜화1117', id: 'S000222091080', col: 0xb5523d },
  { t: '슈퍼히어로는 누구의 세계를 구하는가', by: '김형식', pub: '메멘토', id: 'S000222163624', col: 0x3a2a22 },
  { t: '백년 쓰는 뇌', by: '마지드 포투히 외', pub: '더퀘스트', id: 'S000222141476', col: 0x2f6f5e },
  { t: '에반의 쾌속 레시피', by: '에반(하상희)', pub: '부키', id: 'S000222083411', col: 0xd9a441 },
  { t: '운이 좋아지는 도감', by: '구와나 마사노리 외', pub: '서교책방', id: 'S000222102023', col: 0x4f8f5b },
  { t: '아이는 어른이 없는 곳에서 자란다', by: '이보윤', pub: '바다출판사', id: 'S000222090320', col: 0x8fa7b3 },
  { t: '오늘은 어떤 이야기 먹을까', by: '나카가와 히데코 외', pub: '비채', id: 'S000222120239', col: 0xc8553d },
  { t: '교과서가 쉬워지는 한국사여행', by: '홍수연 외', pub: '길벗', id: 'S000222102187', col: 0x526454 }
];
const newUrl = b => 'https://product.kyobobook.co.kr/detail/' + b.id;
const LIGHT = c => (((c >> 16) & 255) * .3 + ((c >> 8) & 255) * .59 + (c & 255) * .11) > 150;
/* 표지에 쓸 두 줄: 띄어쓰기 중 가운데에 가까운 곳에서 나눈다 */
function twoLines(t) { if (t.length <= 7) return [t]; let best = -1; for (let i = 0; i < t.length; i++) if (t[i] === ' ' && (best < 0 || Math.abs(i - t.length / 2) < Math.abs(best - t.length / 2))) best = i; return best < 0 ? [t] : [t.slice(0, best), t.slice(best + 1)]; }
const SECS = [
  { id: 'poem', name: '시', x: -18, z: -17.2, face: 'S' },
  { id: 'story', name: '한국 이야기', x: -6, z: -17.2, face: 'S' },
  { id: 'walk', name: '서울 산책', x: 6, z: -17.2, face: 'S' },
  { id: 'kids', name: '어린이', x: 18, z: -17.2, face: 'S' },
  { id: 'lang', name: '한국어 배우기 · Korean', x: -28.2, z: 2, face: 'E' }
];

/* ---------- 바깥: 횡단보도, 교보생명빌딩, 광화문글판, 지하 입구 ---------- */
const ZM = z => HG.plazaMap ? HG.plazaMap.mapZ(z) : z;   // 숫자로 적은 바깥 자리: 광장 실제 거리로(plaza-real.js). DR(문)은 데이터라 이미 옮겼다
const kx = W.zebra; kx(Z, 16.1, ZM(64), 9.4, 3.2, 'z');
{ const a = ZM(49.85), b = ZM(66.15); box(23.7, -.2, (a + b) / 2, 2.9, .212, b - a, 0xc9c4b8); } box(15.8, -.2, ZM(64), 14.6, .05, 3.4, 0x6f716c);
(function tower() {
  const x = 32, z = ZM(59), w = 13.2, d = 13.2, h = 30, BR = 0x5b4a3c;
  box(x, 0, z, w, h, d, BR);
  for (let u = -w / 2 + .8; u < w / 2 - .5; u += 1.1) box(x - w / 2 - .03, 1.2, z + u, .08, h - 2.4, .32, 0x463a30);   // 세로 줄
  for (let y = 4; y < h - 1; y += 2.6) box(x - w / 2 - .02, y, z, .05, .9, d - 1.2, 0x2f3338);                    // 창 줄
  box(x, h, z, w + .3, .5, d + .3, 0x3e342c);
  /* 지하로 내려가는 입구: 유리 지붕과 계단 */
  box(DR.x + .1, 0, DR.z, .6, .2, 4.4, C.stoneD); box(DR.x + .2, 2.6, DR.z, 1.6, .12, 5.2, C.glass);
  [-2.4, 2.4].forEach(dz => W.cyl(Z, DR.x - .5, 0, DR.z + dz, .06, 2.6, 0x2f3338, 6));
  box(DR.x + .45, 0, DR.z, .1, 2.4, 3.4, 0x2a2420);
})();
W.sign(OUT, '교보문고 광화문 ↓', DR.x - .6, 2.95, DR.z, 'W', { w: 2.6, h: .46, bg: 0x353a38, fg: 0xf8f2e7, border: true });
/* 광화문글판: 실제 글판의 글은 계절마다 바뀌고 저작권이 있어, 여기에는 한국이랑이 쓴 한 줄을 건다 */
box(25.32, 11, ZM(59), .1, 5.2, 11.4, 0xf4ecd8);
W.sign(OUT, '오늘도 한 쪽씩, 천천히 걸어요', 25.25, 14.2, ZM(59), 'W', { w: 10.6, h: 1.3, bg: 0xf4ecd8, fg: 0x2a2018 });
W.sign(OUT, '광화문글판 자리 · 한국이랑 글', 25.25, 12.3, ZM(59), 'W', { w: 5.6, h: .6, bg: 0xf4ecd8, fg: 0x6b5844 });

/* ---------- 매장 안 ---------- */
const FLOOR = 0xd9c4a0, WALL = 0xefe8da, SHELF = 0x9c6b3e, SHELFD = 0xc9a77c;
ib(0, -.22, 4, 62, .22, 46, FLOOR);
for (let x = -28; x <= 28; x += 4) ib(x, .002, 4, .04, .004, 46, 0xc9b38e);   // 마루 결
/* 천장: 아래에서 보이는 면만, 조명을 받지 않는 밝은 색(그늘져 어두워 보이지 않게) */
{ const cg = new THREE.Mesh(new THREE.PlaneGeometry(62, 46), new THREE.MeshBasicMaterial({ color: 0xeae4d8 })); cg.rotation.x = PI / 2; cg.position.set(O.x, 6.6, O.z + 4); OUT.add(cg);
  const lg = new THREE.InstancedMesh(new THREE.PlaneGeometry(4, 1.2), new THREE.MeshBasicMaterial({ color: 0xfffdf2 }), 35); let k = 0; const mm = new THREE.Matrix4(), qq = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), PI / 2), vv = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  for (let x = -24; x <= 24.1; x += 8) for (let z = -12; z <= 22; z += 8) { mm.compose(vv.set(O.x + x, 6.58, O.z + z), qq, one); lg.setMatrixAt(k++, mm); } lg.count = k; OUT.add(lg); }
ib(0, 0, -19, 62, 6.6, .6, WALL); ib(-30.6, 0, 4, .6, 6.6, 46, WALL); ib(30.6, 0, 4, .6, 6.6, 46, WALL); ib(0, 0, 27, 62, 6.6, .6, WALL);
/* 벽 서가: 높은 책장 + 색색의 책등 */
const SPINE = [0xb5523d, 0x2f4b6e, 0x2f6f5e, 0xd9a441, 0x6b4d8a, 0xe9e2cf, 0x3a2a22, 0x8fa7b3, 0xc8553d, 0x4f8f5b];
function shelfRun(alongX, a1, a2, c, inward) {   // alongX: x 방향으로 늘어선 책장(북쪽 벽), 아니면 z 방향(동 · 서 벽)
  const len = a2 - a1, mid = (a1 + a2) / 2;
  const bk = c - inward * .32; if (alongX) ib(mid, 0, bk, len, 5.2, .26, SHELFD); else ib(bk, 0, mid, .26, 5.2, len, SHELFD);   // 얇은 뒤판
  for (let y = .3; y < 5; y += .82) {
    if (alongX) ib(mid, y, c + inward * .06, len, .06, .7, SHELF); else ib(c + inward * .06, y, mid, .7, .06, len, SHELF);
    for (let t = a1 + .1; t < a2 - .15;) { const w = .15 + rnd() * .14, hh = .5 + rnd() * .24, col = SPINE[Math.floor(rnd() * SPINE.length)];
      if (alongX) ib(t + w / 2, y + .06, c + inward * .02, w, hh, .5, col); else ib(c + inward * .02, y + .06, t + w / 2, .5, hh, w, col);
      t += w + (rnd() < .06 ? .25 : .005); }
  }
}
shelfRun(true, -28, 28, -18.2, 1); shelfRun(false, -14, 22, -29.8, 1); shelfRun(false, -14, 22, 29.8, -1);
/* 서가 이름표(위) */
[['시', -18], ['한국 이야기', -6], ['서울 산책', 6], ['어린이', 18]].forEach(a => W.sign(OUT, a[0], O.x + a[1], 5.55, O.z - 17.68, 'S', { w: 3.2, h: .6, bg: 0x2a5a3a, fg: 0xfff3d6, border: true }));
W.sign(OUT, '한국어 배우기 · Korean', O.x - 29.28, 5.55, O.z + 2, 'E', { w: 4, h: .6, bg: 0x2a5a3a, fg: 0xfff3d6, border: true });
[['소설', -8], ['인문 · 역사', 4], ['여행', 16]].forEach(a => W.sign(OUT, a[0], O.x + 29.28, 5.55, O.z + a[1], 'W', { w: 3, h: .6, bg: 0x4a4f57, fg: 0xfff3d6 }));
[['과학', -4], ['예술', 12]].forEach(a => W.sign(OUT, a[0], O.x - 29.28, 5.55, O.z + a[1], 'E', { w: 2.6, h: .6, bg: 0x4a4f57, fg: 0xfff3d6 }));
/* 가운데 긴 독서 책상(통나무 한 판 느낌)과 의자 */
ib(0, .72, 0, 25.6, .16, 2.6, 0x9c6b3e); for (let x = -12; x <= 12.1; x += .9) ib(x, .885, 0, .5, .004, 2.5, rnd() < .5 ? 0xa8774a : 0x92633a);
[-11, -4, 4, 11].forEach(x => ib(x, 0, 0, .9, .72, 1.6, 0x7a5232));
D.seats.filter(s => s.kyobo && !s.beanbag).forEach(s => { const dz = s.z - O.z > 0 ? 1 : -1;
  W.box(Z, s.x, 0, s.z, .5, .42, .5, 0x5f3f2b); W.box(Z, s.x, .42, s.z, .56, .06, .56, 0x8a5d3b); W.box(Z, s.x, .42, s.z + dz * .27, .56, .6, .06, 0x8a5d3b); });
for (let i = 0; i < 14; i++) { const x = -12 + rnd() * 24, z = (rnd() - .5) * 1.8; ib(x, .89, z, .42, .05, .3, SPINE[Math.floor(rnd() * SPINE.length)]); }
/* 평대(낮은 책 진열대) */
[[-18, 8], [18, 8], [-18, -7], [18, -7]].forEach(t => { ib(t[0], 0, t[1], 6, .85, 2.6, 0xe9e2cf); ib(t[0], .85, t[1], 6.2, .06, 2.8, SHELF);
  for (let u = -2.6; u <= 2.6; u += .62) for (let v = -.9; v <= .9; v += .6) ib(t[0] + u, .91, t[1] + v, .5, .06 + rnd() * .05, .4, SPINE[Math.floor(rnd() * SPINE.length)]); });
W.sign(OUT, '오늘의 책', O.x - 18, 1.6, O.z + 9.4, 'S', { w: 1.8, h: .42, bg: 0xb5523d, fg: 0xfff3d6 });
/* 들어오는 계단(남쪽) */
for (let k = 0; k < 6; k++) ib(0, k * .35, 20 + k * .9, 8, .35, .9, 0xc9c4b8);
ib(-4.2, 0, 22.2, .3, 2.6, 5.4, 0x9a9a96); ib(4.2, 0, 22.2, .3, 2.6, 5.4, 0x9a9a96);
W.sign(OUT, '나가기 · 광화문 사거리 ↑', O.x, 3.5, O.z + 19.2, 'N', { w: 3.4, h: .5, bg: 0x2f4b6e, fg: 0xfff3d6 });
W.sign(OUT, '교보문고 광화문', O.x, 5.6, O.z + 26.6, 'N', { w: 5, h: .9, bg: 0x353a38, fg: 0xf8f2e7, border: true });
/* 책 고르는 사람들(가만히 서서 책을 본다) */
/* 신간 표지(그림 없이): 책 색 바탕에 굵은 제목 두 줄, 아래에 작은 글씨로 지은이 */
function cover(b, fg) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 320; const x = c.getContext('2d'), F = '"Pretendard Variable","Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif', ink = '#' + fg.toString(16).padStart(6, '0');
  x.fillStyle = '#' + b.col.toString(16).padStart(6, '0'); x.fillRect(0, 0, 256, 320); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, 0, 14, 320);
  x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle';
  const L = twoLines(b.t); L.forEach((ln, i) => { let fs = 40; x.font = '800 ' + fs + 'px ' + F; const w = x.measureText(ln).width; if (w > 216) { fs *= 216 / w; x.font = '800 ' + fs + 'px ' + F; } x.fillText(ln, 135, 120 + (i - (L.length - 1) / 2) * 50); });
  x.globalAlpha = .55; x.fillRect(95, 200, 80, 3); x.globalAlpha = 1;
  x.font = '600 24px ' + F; let w = x.measureText(b.by).width; if (w > 216) x.font = '600 ' + (24 * 216 / w) + 'px ' + F; x.fillText(b.by, 135, 250);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4;
  return new THREE.Mesh(new THREE.PlaneGeometry(.74, .9), new THREE.MeshBasicMaterial({ map: t }));
}
/* 빈백 독서 쉼터: 둥근 깔개, 빈백 셋, 스탠드 조명, 작은 이름표 */
{ const rug = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshLambertMaterial({ color: 0xc9b089 })); rug.rotation.x = -PI / 2; rug.scale.set(7.2, 2.6, 1); rug.position.set(O.x - 17.5, .012, O.z + 14.2); OUT.add(rug);
  const BAG = [0xb5523d, 0x526454, 0xdba85f];
  D.seats.filter(s => s.beanbag).forEach((s, i) => { const c = BAG[i % 3];
    W.ball(Z, s.x, .14, s.z - .15, .64, .2, .68, c);              // 바닥에 퍼진 아랫부분(앉는 자리)
    W.ball(Z, s.x, .3, s.z - .72, .54, .4, .28, c);               // 등을 받치는 뒤쪽 둔덕
    W.ball(Z, s.x, .1, s.z + .42, .42, .1, .24, c);               // 발 쪽으로 흘러내린 자락
  });
  W.cyl(Z, O.x - 24.6, 0, O.z + 15.4, .04, 1.9, 0x2f3338, 6); W.ball(Z, O.x - 24.6, 2.0, O.z + 15.4, .32, .22, .32, 0xfff3d6);
  W.sign(OUT, '빈백 독서 쉼터', O.x - 24.6, 2.55, O.z + 15.4, 'N', { w: 2.4, h: .46, bg: 0x2a5a3a, fg: 0xfff3d6 }); }
/* 신간 진열대: 뒤판, 두 줄 선반, 표지가 보이게 세운 책 10권(색 표지에 제목 · 지은이) */
{ const NX = O.x + 18, NZ = O.z + 12.9;
  W.box(Z, NX, 0, NZ, 6.6, 2.5, .3, SHELF); W.box(Z, NX, 0, NZ + .25, 6.6, .3, .5, SHELF);
  [.55, 1.55].forEach(y => W.box(Z, NX, y - .06, NZ + .25, 6.4, .06, .38, SHELFD));
  NEW_BOOKS.forEach((b, i) => { const row = i < 5 ? 1 : 0, k = i % 5, x = NX - 2.56 + k * 1.28, y = .55 + row * 1.0, fg = LIGHT(b.col) ? 0x2a2018 : 0xfff3d6;
    const m = cover(b, fg); m.position.set(x, y + .44, NZ + .27); m.rotation.x = -.12; OUT.add(m); });
  W.sign(OUT, '신간 · 교보문고 MD의 선택', NX, 2.78, NZ + .2, 'S', { w: 4.2, h: .5, bg: 0xb5523d, fg: 0xfff3d6, border: true }); }
const folk = [[-17.6, -14.8, PI, 0xd9a441], [-5.2, -15, PI, 0x6b4d8a], [7.4, -14.6, PI, 0x2f6f5e], [-26.6, 4, -PI / 2, 0xc8553d], [14.8, 15.2, PI, 0x8fa7b3], [26.2, -6, PI / 2, 0x3a2a22]].map(f => {
  const A = W.buildAvatar({ top: f[3], pants: 0x23262b, shoe: 0x2a2320, hair: 0x2a2320, lite: true }); A.root.position.set(O.x + f[0], 0, O.z + f[1]); A.root.rotation.y = f[2]; OUT.add(A.root);
  W.part(A.armR, W.uBox, SPINE[Math.floor(rnd() * 10)], 0, -.3, .1, .14, .18, .03);
  const n = { A, speed: 0, phase: 0, gait: 0, time: rnd() * 5, reachL: .5, reachR: .55, headY: 0, look: .45, bow: .08 }; W.poseAvatar(A, n); return n; });
/* 매장 안 손님들(2026-12-10 대표: 책 읽는 사람, 빈백에 누워 자는 사람, 누워서 책 보는 사람, 책장에서 책 고르는 사람 등 다양하게).
   지어낸 연출용 인물. 내가 앉는 의자 · 빈백(D.seats)은 비워 두고, 손님 자리는 따로 놓는다(막힌 자리는 D.blocks) */
const GUEST = [], clamp = G.clamp;
const guest = (o, x, z, h) => { const A = W.buildAvatar(Object.assign({ pants: 0x23262b, shoe: 0x2a2320, hair: 0x2a2320, lite: true, bun: false }, o)); A.root.position.set(O.x + x, 0, O.z + z); A.root.rotation.order = 'YXZ'; A.root.rotation.y = h; OUT.add(A.root);
  const n = { A, speed: 0, phase: 0, gait: 0, time: rnd() * 5, reachL: 0, reachR: 0, headY: 0, look: 0, bow: 0, sit: 0, k: GUEST.length }; GUEST.push(n); return n; };
const bookIn = (A, col, open) => open ? (W.part(A.armR, W.uBox, 0xfffaf0, -.08, -.3, .1, .3, .2, .02), W.part(A.armR, W.uBox, col, -.08, -.3, .09, .32, .22, .01))
                                      : W.part(A.armR, W.uBox, col, 0, -.3, .1, .14, .18, .03);
const block = (x, z, rx, rz) => D.blocks.push({ id: 'kbguest' + D.blocks.length, x1: O.x + x - rx, x2: O.x + x + rx, z1: O.z + z - rz, z2: O.z + z + rz });
/* 1) 독서 책상 양 끝 의자에서 책 읽는 사람(책상 위에 펼친 책) */
[[-13.6, PI / 2, 0x2f6f5e, 0x5a3a2a], [13.6, -PI / 2, 0xc8553d, 0x2a2320]].forEach(a => { const x = a[0], e = Math.sign(x);
  W.box(Z, O.x + x, 0, O.z, .5, .42, .5, 0x5f3f2b); W.box(Z, O.x + x, .42, O.z, .56, .06, .56, 0x8a5d3b); W.box(Z, O.x + x + e * .27, .42, O.z, .06, .6, .56, 0x8a5d3b);
  ib(x - e * 1.15, .89, 0, .34, .02, .46, 0xfffaf0); ib(x - e * 1.15, .885, 0, .36, .015, .48, SPINE[2 + (e > 0 ? 3 : 0)]);   // 펼친 책
  block(x, 0, .35, .35); const n = guest({ top: a[2], hair: a[3] }, x, 0, a[1]); Object.assign(n, { sit: 1, atTable: true, bow: .16, look: .42 }); n.read = 'table'; });
/* 2) 바닥에 앉아 서가에 기대어 읽는 사람(서쪽 '한국어 배우기' 서가 앞) · 어린이 서가 앞에 앉은 아이 */
{ const n = guest({ top: 0xdba85f, pants: 0x3a4f6e, hair: 0x2a2320, bun: true }, -28.85, -9.5, PI / 2); Object.assign(n, { sit: 1, reachL: .62, reachR: .62, bow: -.12, look: .5, floor: true }); bookIn(n.A, SPINE[1], true); n.read = 'floor'; }
{ const n = guest({ top: 0xf2d36b, pants: 0x6fa8c7, hair: 0x3a2a22 }, 16.4, -16.9, 0); n.A.root.scale.setScalar(.8); Object.assign(n, { sit: 1, reachL: .6, reachR: .6, bow: .18, look: .45, floor: true }); bookIn(n.A, SPINE[3], true); n.read = 'floor'; }
/* 3) 두 번째 빈백 쉼터(서쪽 벽 앞): 누워서 자는 사람, 누워서 책 보는 사람. 등을 서쪽 벽에 두고 동쪽을 보며 비스듬히 눕는다 */
const BAG2 = [[-25.4, -2.6, 0x526454, 'sleep'], [-25.4, .9, 0xb5523d, 'read']];
{ const rug = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshLambertMaterial({ color: 0xc9b089 })); rug.rotation.x = -PI / 2; rug.scale.set(2.4, 3.6, 1); rug.position.set(O.x - 25.2, .012, O.z - .85); OUT.add(rug); }
let zzz = null;
BAG2.forEach(b => { const x = O.x + b[0], z = O.z + b[1], c = b[2];
  W.ball(Z, x + .15, .14, z, .68, .2, .64, c); W.ball(Z, x - .62, .32, z, .36, .46, .58, c); W.ball(Z, x + .42 + .1, .1, z, .24, .1, .42, c);
  block(b[0], b[1], .8, .75);
  const sleep = b[3] === 'sleep', n = guest(sleep ? { top: 0x8fa7b3, pants: 0x4a4f57, hair: 0x4a3a30 } : { top: 0xd65b6b, pants: 0x2d3340, hair: 0x2a2320, bun: true }, b[0] + .05, b[1], PI / 2);
  n.sit = 1; n.lie = sleep ? 1.0 : .85; n.A.root.rotation.x = -n.lie; n.A.root.position.y = -.12; n.A.root.position.x -= .05;
  if (sleep) { n.sleep = true; n.look = .25; W.part(n.A.body, W.uBox, SPINE[4], 0, .52, .2, .22, .04, .3).rotation.x = .3;   // 배 위에 엎어 둔 책
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 64; const g = cv.getContext('2d'); g.fillStyle = '#526454'; g.font = '800 44px "Pretendard Variable",sans-serif'; g.fillText('z', 30, 56); g.font = '800 30px "Pretendard Variable",sans-serif'; g.fillText('z', 66, 30);
    zzz = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false })); zzz.scale.set(.6, .3, 1); zzz.position.set(x + .1, 1.15, z); OUT.add(zzz); }
  else { Object.assign(n, { reachL: .75, reachR: .75, look: -.05 }); bookIn(n.A, SPINE[0], true); n.read = 'bag'; } });
/* 4) 책장에서 책 고르는 사람: 서가를 따라 천천히 걷다 멈춰 책을 꺼내 들여다보고 다시 걷는다(북쪽 '한국 이야기', 동쪽 '여행') */
const BROWSE = [{ o: { top: 0x6b4d8a, hair: 0x2a2320 }, a: [-12, -15.7], b: [-1.5, -15.7], h: PI }, { o: { top: 0x3f6aa8, pants: 0x3a3f47, hair: 0x8c8782 }, a: [26.6, 1], b: [26.6, 11], h: PI / 2 }];
const browsers = BROWSE.map((d, i) => { const n = guest(d.o, d.a[0], d.a[1], d.h); n.d = d; n.s = i * .4; n.dir = 1; n.stop = 1 + i * 2; n.hold = 0; n.bk = bookIn(n.A, SPINE[5 + i * 2], false); n.bk.visible = false;
  const dx = d.b[0] - d.a[0], dz = d.b[1] - d.a[1]; n.L = Math.hypot(dx, dz); n.ux = dx / n.L; n.uz = dz / n.L; n.yaw = d.h; return n; });
GUEST.forEach(n => { if (n.floor) n.A.root.position.y = -.42; W.poseAvatar(n.A, n); if (n.sleep) n.A.eyes.forEach(e => { e.scale.y = .006; }); });
G.hooks.update.push(dt => {
  if (G.indoor() || Math.abs(P.z - O.z) > 40 || Math.abs(P.x - O.x) > 45) return;   // 교보문고 안에 있을 때만 움직인다
  GUEST.forEach(n => { n.time += dt;
    if (n.d) {   // 책 고르는 사람
      if (n.stop > 0) { n.stop -= dt; const t = n.hold; n.hold += dt;
        n.reachR = t < 1 ? t : t < 5.5 ? .7 : Math.max(0, 6.5 - t); n.reachL = t > 1.2 && t < 5.5 ? .55 : 0; n.look = t < 1 ? -.35 * t : t < 5.5 ? .4 : 0; n.bk.visible = t > .9 && t < 5.8;   // 위 칸에서 꺼내 → 펼쳐 보고 → 꽂는다
        n.speed = 0; if (n.stop <= 0) n.hold = 0; }
      else { n.s += n.dir * .55 * dt; n.speed = .55; n.phase += .55 * dt * 3.6; n.reachL = n.reachR = 0; n.look = 0;
        if (n.s >= n.L || n.s <= 0) { n.s = clamp(n.s, 0, n.L); n.dir = -n.dir; }
        if (Math.random() < dt / 3.5) { n.stop = 6.8; n.hold = 0; } }
      const wx = O.x + n.d.a[0] + n.ux * n.s, wz = O.z + n.d.a[1] + n.uz * n.s, walkH = Math.atan2(n.ux * n.dir, n.uz * n.dir);
      n.A.root.position.set(wx, 0, wz); n.A.root.rotation.y += clamp(G.angDiff(n.stop > 0 ? n.yaw : walkH, n.A.root.rotation.y), -dt * 4, dt * 4);
      n.h = n.A.root.rotation.y;
    } else if (n.read) { n.headY = Math.sin(n.time * .3 + n.k) * .08; if (n.read !== 'table' && Math.sin(n.time * .5 + n.k) > .97) n.reachR = .55; else if (n.read !== 'table') n.reachR = n.read === 'bag' ? .75 : .62; }   // 가끔 쪽을 넘긴다
    W.poseAvatar(n.A, n);
    if (n.sleep) { n.A.eyes.forEach(e => { e.scale.y = .006; }); n.A.head.rotation.z = .32; n.A.body.position.y += Math.sin(n.time * 1.3) * .006; }   // 눈 감고 고개를 옆으로, 숨 쉬는 만큼만
  });
  if (zzz) { const t = (performance.now() / 1000) % 2.4; zzz.position.y = 1.1 + t * .12; zzz.material.opacity = Math.min(1, t * 2, (2.4 - t) * 1.5); }
});
const m = W.flushZone(Z); if (m) OUT.add(m);

/* ---------- 읽기 판 ---------- */
let pick = null, book = null, page = 0;
const inKB = () => { const x = P.seat ? P.seat.ax : P.x, z = P.seat ? P.seat.az : P.z; return G.inWalk(x, z) && z > O.z - 30 && z < O.z + 30 && Math.abs(x - O.x) < 40; };   // 빈백처럼 막힌 자리에 앉아 있으면 다가선 자리로 판단
G.hooks.sheets = G.hooks.sheets || {};
G.hooks.sheets.kyobo = sheet => {
  const head = el('header'); const t = el('h2', '', book ? book.title : '교보문고 · ' + (pick ? pick.name : '읽을 책 고르기')); t.id = 'sheet-t'; head.appendChild(t);
  const x = btn('x round', '×', G.closeSheet); x.setAttribute('aria-label', '책 덮기'); x.title = '책 덮기'; head.appendChild(x); sheet.appendChild(head);
  if (!book) {
    sheet.appendChild(el('p', 'small', '저작권이 끝난 옛 시와 한국이랑이 쓴 글만 읽을 수 있어요. 다른 책은 표지만 있어요.'));
    const list = BOOKS.filter(b => !pick || b.sec === pick.id), box2 = el('div', 'kblist');
    list.forEach(b => { const r = btn('kbitem', '', () => { book = b; page = 0; show('kyoboR'); }); r.appendChild(el('b', '', b.title)); r.appendChild(el('span', '', ' · ' + b.by + (S.kyobo.read.includes(b.id) ? ' · 읽음' : ''))); box2.appendChild(r); });
    sheet.appendChild(box2);
    sheet.appendChild(btn('kbnewbtn', '교보문고 신간 10권 보기 →', () => { show('kyoboNew'); })); return;
  }
};
/* 신간: 두 줄로 늘어선 책(옆으로 넘겨 본다). 고르면 교보문고 페이지로 가는 링크 */
let nb = null;
G.hooks.sheets.kyoboNew = sheet => {
  const head = el('header'); const t = el('h2', '', '교보문고 신간'); t.id = 'sheet-t'; head.appendChild(t);
  const x = btn('x round', '×', G.closeSheet); x.setAttribute('aria-label', '닫기'); x.title = '닫기'; head.appendChild(x); sheet.appendChild(head);
  sheet.appendChild(el('p', 'small', NEW_AS_OF + ' MD의 선택 10권 · 옆으로 넘겨 보고, 누르면 교보문고 링크'));
  const g = el('div', 'kbnew'); g.setAttribute('role', 'list');
  NEW_BOOKS.forEach(b => { const c = btn('kbnb', '', () => { nb = b; show('kyoboNB'); }); c.setAttribute('role', 'listitem');
    const cov = el('span', 'kbcov'); cov.style.background = '#' + b.col.toString(16).padStart(6, '0'); cov.style.color = LIGHT(b.col) ? '#2a2018' : '#fff3d6'; cov.textContent = b.t; c.appendChild(cov);
    c.appendChild(el('span', 'kbnby', b.by + (b.soon ? ' · 판매 예정' : ''))); c.setAttribute('aria-label', b.t + ', ' + b.by); g.appendChild(c); });
  sheet.appendChild(g); requestAnimationFrame(() => { sheet.scrollTop = 0; });
  const row = el('div', 'row kbnav'); row.appendChild(btn('sub', '← 읽을 책 목록', () => { show('kyobo'); })); sheet.appendChild(row);
};
G.hooks.sheets.kyoboNB = sheet => {
  const b = nb; if (!b) return;
  const head = el('header'); const t = el('h2', '', b.t); t.id = 'sheet-t'; head.appendChild(t);
  const x = btn('x round', '×', G.closeSheet); x.setAttribute('aria-label', '닫기'); x.title = '닫기'; head.appendChild(x); sheet.appendChild(head);
  sheet.appendChild(el('p', 'kbby', b.by + ' · ' + b.pub + (b.soon ? ' · 판매 예정' : '')));
  sheet.appendChild(el('p', 'small', '게임 안에서는 책 내용을 볼 수 없어요. 교보문고 페이지에서 책 소개와 미리보기를 볼 수 있어요(새 창).'));
  const row = el('div', 'row kbnav');
  const a = el('a', 'kblink', '교보문고에서 보기 ↗'); a.href = newUrl(b); a.target = '_blank'; a.rel = 'noopener noreferrer'; row.appendChild(a);
  row.appendChild(btn('sub', '신간 목록', () => { nb = null; show('kyoboNew'); })); sheet.appendChild(row);
};
G.hooks.sheets.kyoboR = sheet => {
  const b = book; if (!b) return;
  const head = el('header'); const t = el('h2', '', b.title); t.id = 'sheet-t'; head.appendChild(t);
  const x = btn('x round', '×', () => { book = null; G.closeSheet(); }); x.setAttribute('aria-label', '책 덮기'); x.title = '책 덮기'; head.appendChild(x); sheet.appendChild(head);
  sheet.appendChild(el('p', 'kbby', b.by + (b.year ? ' · ' + b.year : '') + ' · ' + b.src));
  const pg = el('p', 'kbpage', b.pages[page]); pg.setAttribute('aria-live', 'polite'); sheet.appendChild(pg);
  const row = el('div', 'row kbnav');
  const prev = btn('', '← 앞쪽', () => { if (page > 0) { page--; G.tone(900, .03, 'triangle', .03); show('kyoboR'); } }); prev.disabled = page === 0;
  const next = btn('go', page < b.pages.length - 1 ? '다음 쪽 →' : '다 읽었어요', () => {
    if (page < b.pages.length - 1) { page++; G.tone(900, .03, 'triangle', .03); show('kyoboR'); return; }
    if (!S.kyobo.read.includes(b.id)) { S.kyobo.read.push(b.id); G.saveNow(); G.emit('bookRead', b.id); }
    book = null; show('kyobo');
  });
  row.appendChild(prev); row.appendChild(el('span', 'kbpn', (page + 1) + ' / ' + b.pages.length)); row.appendChild(next);
  row.appendChild(btn('sub', '책 목록', () => { book = null; show('kyobo'); })); sheet.appendChild(row);
};
/* openSheet는 같은 이름이면 닫으므로, 쪽을 넘길 때는 닫았다가 다시 연다 */
const show = kind => { if (G.sheetOpen && G.sheetOpen() === kind) G.closeSheet(); G.openSheet(kind); };
function openShelf(sec) { pick = sec; book = null; G.hideHint(); show('kyobo'); }

/* ---------- 누르는 것 ---------- */
SECS.forEach(sc => {
  const E = sc.face === 'E', sx = O.x + sc.x, sz = O.z + sc.z;
  G.addThing({ id: 'kb:shelf:' + sc.id, label: sc.name + ' 서가', aria: sc.name + ' 서가에서 책 고르기', x: sx + (E ? .5 : 0), z: sz + (E ? 0 : .5), ringY: .04, ringR: .001, hitY: 2.2, hit: E ? [.6, 3.8, 6] : [6, 3.8, .6], labelY: 4.6, reach: 14, solid: true,
    ax: E ? sx + 2.4 : sx, az: E ? sz : sz + 2.6, ah: E ? -PI / 2 : PI, enabled: () => true, act: () => openShelf(sc) });
});
G.addThing({ id: 'kb:today', label: '오늘의 책', aria: '오늘의 책 펴 보기', x: O.x - 18, z: O.z + 8, ringY: .9, ringR: .001, hitY: .9, hit: [6, .5, 2.6], labelY: 2.1, reach: 12, solid: true,
  ax: O.x - 18, az: O.z + 10.4, ah: PI, enabled: () => true,
  act: () => { const k = Math.floor(Date.now() / 864e5) % BOOKS.length; pick = null; book = BOOKS[k]; page = 0; G.hideHint(); show('kyoboR'); } });
G.addThing({ id: 'kb:table', label: '책상 · 앉아서 읽기', aria: '독서 책상에서 책 고르기', x: O.x, z: O.z, ringY: .9, ringR: .001, hitY: .9, hit: [25, .4, 2.6], labelY: 1.6, local: true,
  enabled: () => P.mode === 'sit' && !!P.seat && !!P.seat.kyobo && !P.seat.beanbag, act: () => openShelf(null) });
G.addThing({ id: 'kb:new', label: '신간 · 교보문고', aria: '교보문고 신간 10권 보기', x: O.x + 18, z: O.z + 13.2, ringY: .04, ringR: .001, hitY: 1.2, hit: [6.6, 2.5, .6], labelY: 3.2, reach: 14, solid: true,
  ax: O.x + 18, az: O.z + 15.2, ah: PI, enabled: () => true, act: () => { G.hideHint(); nb = null; show('kyoboNew'); } });
/* 빈백에 누우면: 손에 책, 머리 위에 '책 펴기' */
const LEAN = .85, LIFT = -.12, BACK = .05; const bagHere = () => P.mode === 'sit' && !!P.seat && !!P.seat.beanbag;
const bagRead = G.addThing({ id: 'kb:bagread', label: '책 펴기', aria: '빈백에 누워 읽을 책 고르기', x: 0, z: 0, ringY: .9, ringR: .001, hitY: .9, hit: [.5, .4, .5], labelY: 1.5, local: true,
  enabled: () => bagHere(), act: () => openShelf(null) });
G.hooks.sat.push(seat => { if (!seat.kyobo) return false; if (!seat.beanbag) { G.hint('책상을 누르면 읽을 책을 골라요. 바닥을 누르면 일어나요', 4600); return true; } bagRead.x = seat.x; bagRead.z = seat.z + .7; G.syncThing(bagRead); G.hint('빈백에 기대어 누웠어요. 책 펴기를 누르면 읽을 책을 골라요. 신간 진열대도 둘러봐요', 5200); return true; });
/* 손에 든 책: 가슴 앞에서 두 손으로 잡는다. 읽는 동안은 펼치고, 쪽을 넘기면 오른쪽 장이 책등을 축으로 넘어가며 오른손이 따라간다.
   책 좌표: x = 좌우(책등 0), z = 위아래(읽는 사람에게서 먼 쪽 +), y = 종이 면. 몸 앞에서 얼굴 쪽으로 기울여 든다 */
const BK_COVER = 0xb5523d, BK_PAPER = 0xf6eedc, BK = { x: 0, y: .585, z: .225, tilt: -.55, w: .15, h: .2 };
const held = new THREE.Group(); held.position.set(BK.x, BK.y, BK.z); held.rotation.x = BK.tilt; G.avatar.body.add(held); held.visible = false;
const openB = new THREE.Group(), closedB = new THREE.Group(); held.add(openB); held.add(closedB);
[-1, 1].forEach(k => { W.part(openB, W.uBox, BK_COVER, k * BK.w / 2, -.012, 0, BK.w + .01, .008, BK.h + .012); W.part(openB, W.uBox, BK_PAPER, k * BK.w / 2, 0, 0, BK.w - .006, .016, BK.h - .006); });   // 겉장, 종이 묶음
W.part(openB, W.uBox, 0x8f3f2f, 0, -.006, 0, .012, .02, BK.h + .012);   // 책등
[-1, 1].forEach(k => [-.05, -.02, .01, .04].forEach(z => W.part(openB, W.uBox, 0xb9ad98, k * (BK.w / 2 + .005), .0085, z, BK.w * .7, .001, .006)));   // 글줄
const flipG = new THREE.Group(); flipG.position.y = .009; openB.add(flipG); W.part(flipG, W.uBox, BK_PAPER, -BK.w / 2, 0, 0, BK.w - .008, .003, BK.h - .01); flipG.visible = false;   // 넘어가는 장
W.part(closedB, W.uBox, BK_COVER, 0, 0, 0, BK.w + .01, .04, BK.h + .012); W.part(closedB, W.uBox, BK_PAPER, .006, 0, 0, BK.w - .004, .03, BK.h - .006);   // 덮은 책
let flip = 1, seen = '';
/* 팔을 책 양쪽 가장자리로: 몸 좌표에서 어깨→손 자리 방향으로 돌린다. 오른손은 장을 넘길 때 책 위로 들렸다 왼쪽으로 쓸고 돌아온다 */
const bodyPt = (x, y, z) => { const c = Math.cos(BK.tilt), sn = Math.sin(BK.tilt); return [BK.x + x, BK.y + y * c - z * sn, BK.z + y * sn + z * c]; };
const armTo = (arm, sx, pt) => { const vy = pt[1] - .69, vz = pt[2]; arm.rotation.set(Math.atan2(-vz, -vy), 0, Math.atan2(pt[0] - sx * .205, Math.hypot(vy, vz))); };   // 왼팔은 +x(아바타 왼쪽), 오른팔은 -x
G.addThing({ id: 'kb:in', label: '교보문고 광화문', aria: '교보문고로 내려가기', x: DR.x + .3, z: DR.z, ringY: .04, ringR: .6, hitY: 1.2, hit: [.4, 2.4, 3.4], labelY: 3.6, reach: 12, solid: true,
  ax: DR.x - 1.6, az: DR.z, ah: PI / 2, enabled: () => true, act: () => G.warp({ x: O.x, z: O.z + 15.6, h: PI }) });
G.addThing({ id: 'kb:out', label: '나가기 · 광화문 사거리', aria: '계단으로 올라가 광화문 사거리로 나가기', x: O.x, z: O.z + 19.6, ringY: .04, ringR: 1.0, hitY: 1.2, hit: [7.6, 2.4, .6], labelY: 2.8, reach: 12, solid: true,
  ax: O.x, az: O.z + 16.4, ah: 0, enabled: () => true, act: () => G.warp({ x: DR.x - 1.6, z: DR.z, h: -PI / 2 }) });

/* 안에 있는 동안은 낮 조명(지하 매장). 나오면 원래대로 */
let lit = false, lean = 0;
G.hooks.update.push(dt => {
  /* 빈백: 앉는 자세 위에 몸 전체를 뒤로 기울여 비스듬히 눕힌다(앉기 · 일어서기 동안 함께 움직인다) */
  const onBag = !!P.seat && !!P.seat.beanbag && (P.mode === 'sit' || P.mode === 'sitIn' || P.mode === 'sitOut'), k = onBag ? P.sit : 0, R0 = G.avatar.root;
  if (k > 0 || lean > 0) { lean = k; R0.rotation.order = 'YXZ'; R0.rotation.x = -LEAN * k; R0.position.y += LIFT * k;
    const back = BACK * k; R0.position.x += Math.sin(P.h) * -back; R0.position.z += Math.cos(P.h) * -back; if (!k) R0.rotation.x = 0; }
  const reading = !!book && G.sheetOpen && G.sheetOpen() === 'kyoboR' && inKB();
  held.visible = reading || (onBag && P.sit > .6); openB.visible = reading; closedB.visible = !reading;
  if (held.visible) {
    const key = reading ? book.id + ':' + page : ''; if (reading && key !== seen) { if (seen) flip = 0; seen = key; } if (!reading) seen = '';
    if (flip < 1) flip = Math.min(1, flip + dt / .6); const f = flip < 1 ? flip * flip * (3 - 2 * flip) : 1;
    flipG.visible = reading && flip < 1; flipG.rotation.z = -Math.PI * f;   // 오른쪽(-x) 장이 위로 들려 왼쪽(+x)으로 넘어간다
    const A = G.avatar, lift = reading ? Math.sin(Math.PI * f) : 0;
    armTo(A.armL, 1, bodyPt(BK.w * .82, -.01, -.03));
    armTo(A.armR, -1, lift > .01 ? bodyPt(BK.w * (-.75 + 1.3 * f), .03 + .09 * lift, -.02) : bodyPt(-BK.w * .82, -.01, -.03));
    A.head.rotation.x = Math.max(A.head.rotation.x, onBag ? .05 : .28);   // 책을 내려다본다
  }
  const here = inKB() && !G.indoor();
  if (here && !lit && P.mode !== 'warp') { lit = true; if (!api.walkMode()) api.setWalkMode('day'); }
  else if (!here && lit && P.mode !== 'warp') { lit = false; if (api.walkMode() === 'day' && !G.inPalace(P.x, P.z)) api.setWalkMode(null); }
  if (!here && G.sheetOpen && (G.sheetOpen() === 'kyobo' || G.sheetOpen() === 'kyoboR')) G.closeSheet();
});
api.kyobo = { on: true, books: BOOKS, newBooks: NEW_BOOKS, newUrl, secs: SECS, open: openShelf, read: () => S.kyobo.read.slice(), book: () => book, page: () => page, inKB };
});
})();
