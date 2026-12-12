/* 한국이랑 · 서촌이랑 첫 구간 데이터
   좌표: x 동(+)·서(-), z 남(+)·북(-), 단위 m (아바타 키 약 1.3m 기준으로 압축한 거리)
   방향(heading): (sin h, cos h) 가 바라보는 쪽. 북 = PI, 서 = -PI/2, 동 = PI/2 */
window.HG = window.HG || {};
HG.data = {
  version: 1,
  storageKey: 'hangukirang.v1',
  oldStorageKeys: ['hangugirang.v1'],   // 2026-12-07 운영 판의 저장 이름. 기록이 없을 때만 한 번 읽어 온다

  /* 조정 가능한 이동·카메라 수치 */
  tune: {
    walkSpeed: 1.7,        // m/s
    runSpeed: 4.0,         // m/s
    walkSteps: 10,         // 바닥을 가까이 눌러도 적어도 이만큼 걷는다
    runSteps: 15,          // 뛰기: 한 번 누르면 이만큼 뛰고 나머지는 걷는다
    accelMs: 260,          // 0 → 달리기 속도까지
    decelMs: 220,          // 달리기 → 정지
    turnRate: 8,           // rad/s, 몸이 먼저 도는 속도
    pivotAngle: 1.75,      // 이 각도 이상 꺾으면 제자리에서 먼저 돈다
    runDistance: 7,        // 목적지가 이보다 멀면 달린다
    keyRunAfterMs: 450,    // 방향키를 이만큼 누르고 있으면 달린다
    walkCycle: 0.8,        // 걷기 한 사이클(두 걸음) 이동 거리
    runCycle: 1.7,
    nearDist: 8,         // 물건 강조·이름표가 켜지는 거리
    camFollow: 0.14,       // 카메라 감쇠 시간(초)
    camYawTime: 0.45
  },

  /* ================= 한국이랑 컬러표 =================
     색상값은 여기 한 곳에서만 고친다. world.js·game.js·town12.js는 이름으로만 가져다 쓴다.
     base: 기본 여섯 색(Radix Sand·Olive·Bronze·Amber 계열을 참고해 정한 값)
     mix: 기본 색에서 만든 짙고 옅은 단계 — [기준, 섞을 색, 섞는 비율 0~1]
     zones: 컬러표를 먼저 적용하는 장면의 구역(광화문 첫 화면, 통인시장 입구). 확인 후 전체 골목으로 넓힌다 */
  palette: {
    base: {
      stone: '#D8CBB7',     // 돌담 베이지: 광장 돌바닥, 궁 담장, 골목의 밝은 벽
      ink: '#353A38',       // 먹빛 기와: 기와, 어두운 간판 바탕, 밝은 UI 위 글자
      pine: '#526454',      // 소나무 녹색: 나무, 일부 창틀, 지도 버튼 포인트
      dancheong: '#9D5144', // 단청 적갈색: 궁 기둥, 도장, 일부 가게 간판
      amber: '#DBA85F',     // 연등 호박빛: 저녁 창문과 좌판 조명, 엽전 포인트
      hanji: '#F8F2E7'      // 한지 아이보리: 메뉴판, 지도 카드, 안내판, 어두운 UI 위 글자
    },
    mix: {
      stoneL: ['stone', 'hanji', .45], stoneD: ['stone', 'ink', .12], stoneDD: ['stone', 'ink', .28],
      inkL: ['ink', 'stone', .2], glass: ['ink', 'stone', .42],
      danD: ['dancheong', 'ink', .35], danL: ['dancheong', 'stone', .35],
      wood: ['dancheong', 'ink', .55], woodD: ['dancheong', 'ink', .72], woodL: ['amber', 'wood', .35],
      pineL: ['pine', 'stone', .3], grass: ['pine', 'stone', .5], pineUi: ['pine', 'hanji', .55], amberL: ['amber', 'hanji', .35]
    },
    zones: ['plaza', 'gate', 'st1', 'mk', 'archM', 'court'],
    /* 바깥 3D 재질 전체에 쓰는 바꿈표: world.js의 기본 재질 이름(C) → 컬러표 이름. 위 zones는 장면별로 더 세밀하게 덮어쓴다. 실내는 가게마다 따로 */
    materials: { stone: 'stone', stoneD: 'stoneD', stoneL: 'stoneL', sand: 'stone', base: 'stoneDD', wall: 'stone', wallBase: 'stoneD', cap: 'stoneL', plaster: 'stoneL',
      tile: 'ink', tileL: 'inkL', red: 'dancheong', redD: 'danD', redL: 'danL', green: 'pine', pine: 'pine', leaf: 'pineL', leafD: 'pine', grass: 'grass',
      wood: 'wood', woodD: 'woodD', woodL: 'woodL', ivory: 'hanji', glassD: 'glass' },
    /* 낮 빛: 재질 색이 그대로 읽히게 거의 흰빛(누렇지 않게). 안개는 멀리 있는 광화문 기와·기둥이 희게 바래지 않을 만큼만 */
    day: { sky: '#F1F3F4', ground: '#8F877A', skyI: .6, sun: '#FFF7EA', sunI: .6, fog: '#E6E4DC', fogNear: 130, fogFar: 380 },
    /* 밤: 재질 색은 그대로 두고 빛만 바꾼다. 하늘빛은 너무 푸르지 않게(돌·얼굴이 보라로 뜨지 않게), 호박빛은 좌판·창 둘레에만 */
    /* 주변 밝기(sky·ground·moon)는 호박빛과 따로 맞춘다: 길과 아바타가 읽히는 중간 밝기의 푸른 회색. 호박빛은 창·좌판 둘레(marketPool)와 시장 안 작은 등(marketLamp)에만 */
    night: { sky: '#A4ABC0', ground: '#55504A', skyI: .86, moon: '#C8CDE0', moonI: .24, marketPool: 'amber', marketPoolA: .2, marketPoolR: .9, marketPoolZ: 2.0, marketEmissive: '#0E0B08', marketLamp: .55, fog: '#39405F' },
    /* 12-11 대비 점검(WCAG, Radix Colors 단계 기준): 한지 글자가 가장 밝은 바닥(한지·하늘) 위에서도 4.5:1 이상 → 띠 .72, 안내·이름표 .7 */
    /* 지도·엽전·소리 띠: 작고 반투명하게. 밝은 돌바닥과 어두운 골목 위에서 모두 읽히게 바탕은 먹빛, 글자는 한지 */
    ui: { band: 'ink', bandA: .72, hintA: .7, bandStrongA: .84, text: 'hanji', line: 'hanji', lineA: .38, coin: 'amber', map: 'pineUi' }
  },
  spawn: { x: -2.6, z: 65.6, h: Math.PI },   // 첫 화면: 이순신 장군 동상 정면(남쪽) 앞, 동상 서쪽 옆 보행 공간. 북쪽을 보고 서서 동상 → 세종대왕 → 광화문이 한 줄로 보인다

  /* 광장 조형물(직접 만든 단순 모형. 실제 동상의 사진·3D 자료는 쓰지 않았다).
     실제 배치대로 두 동상 모두 광장 가운데 한 줄: 남쪽 끝(세종로 사거리 쪽)에 이순신 장군, 가운데쯤 세종대왕, 북쪽 끝 너머가 광화문 월대.
     거리는 모바일에서 걷기 좋게 줄였다(실제 광화문~세종대왕 약 350m, ~이순신 약 550m). 첫 화면 입장 지점은 이순신 동상 바로 북쪽 */
  statues: [
    { id: 'yi',     name: '이순신 장군 동상', x: 0,    z: 58.5, ax: -2.6, az: 62.6, ah: 2.6, say: '이순신 장군 동상이에요. 갑옷을 입고 긴 칼을 짚고 서 있어요. 실제 동상을 본떠 새로 만든 게임 속 모형이에요' },
    { id: 'sejong', name: '세종대왕 동상',   x: 0,    z: 28,   ax: -2.6, az: 31.8, ah: 2.6, say: '세종대왕 동상이에요. 앉아서 왼손에 책을 펴 들고 있어요. 실제 동상을 본떠 새로 만든 게임 속 모형이에요' } ],
  /* 걷는 구역 안에서 지나갈 수 없는 자리(동상 받침대). 길 찾기가 모서리를 돌아간다 */
  blocks: [ { id: 'yi', x1: -1.25, x2: 1.25, z1: 57.25, z2: 60.6 }, { id: 'sejong', x1: -1.8, x2: 1.8, z1: 26.55, z2: 29.5 }, { id: 'yamcart', x1: 5.1, x2: 8.9, z1: 41.95, z2: 44.45 } ],
  haechi: [ { x: -9.9, z: -2.4 }, { x: 9.9, z: -2.4 } ],
  /* 둘러볼 때 카메라가 가도 되는 빈 자리(걷지는 못하지만 건물이 없는 곳): 광장 양옆 잔디 띠와 남쪽 끝 */
  camOpen: [ { x1: -13.4, x2: 13.4, z1: 21, z2: 74 }, { x1: 9, x2: 13.4, z1: 8.5, z2: 21 }, { x1: -111.1, x2: -99.5, z1: -50.4, z2: -39.6 } ],   /* 마지막은 공동 식탁 마당 안쪽 */   // 광화문 월대 앞 좌우의 돌 해치
  /* 걸을 수 있는 구역(겹치는 부분이 서로 이어지는 통로) */
  walk: [
    { id: 'plaza',  name: '광화문광장',   x1: -9,     x2: 9,    z1: 6,    z2: 66 },
    { id: 'sajik',  name: '사직로 · 경복궁 앞', x1: -70.4, x2: 9, z1: -1, z2: 8 },
    { id: 'food',   name: '세종마을 음식문화거리', x1: -113.2, x2: -70, z1: -1, z2: 8 },   // 경복궁역 2번 출구 쪽에서 서쪽으로
    { id: 'jaha',   name: '자하문로', x1: -70.4, x2: -61, z1: -52, z2: -0.8 },             // 역 모퉁이에서 북쪽으로. 왼편(서쪽)에 통인시장
    { id: 'alley',  name: '통의동 자하문로4길', x1: -61.2, x2: -51.5, z1: -24.2, z2: -19.8 }, // 3·4번 출구 쪽 골목. 전시관이 있는 자리
    { id: 'jalley', name: '조용사 가는 골목', x1: -51.3, x2: -48.3, z1: 7.6, z2: 16.9, f: 2 },   // 사직로 남쪽, 역 출입구 옆의 짧은 골목(게임에서 만든 자리). 화면은 남쪽(일주문 쪽)을 본다
    { id: 'market', name: '통인시장',     x1: -128.5, x2: -98,  z1: 1.3,  z2: 5.7 },
    { id: 'court',  name: '공동 식탁 마당', x1: -134.6, x2: -128, z1: -1.6, z2: 8.6 },
    { id: 'pirun',  name: '필운대로',        x1: -119,   x2: -112.8, z1: -61,   z2: 8 },
    { id: 'ogin',   name: '옥인길',          x1: -152,   x2: -112.8, z1: -61,   z2: -55.5 },
    { id: 'malley', name: '서촌 안쪽 골목',  x1: -133.2, x2: -129.8, z1: -71.6, z2: -60.6 },
    /* 수성동계곡 입구와 인왕산 길(거리는 줄이고 방향만 실제처럼: 계곡 → 숲길 → 성곽 → 정상). f는 바라보는 쪽(1 서, 0 북, -1 동), y·gy는 땅 높이 */
    { id: 'valley', name: '수성동계곡 입구',   x1: -162, x2: -151.8, z1: -61, z2: -55.5, f: 1 },
    { id: 'tr1',    name: '인왕산 · 계곡길',   x1: -186, x2: -161.8, z1: -60, z2: -56, f: 1, gy: { axis: 'x', from: -172, to: -186, a: 0, b: 6 } },
    { id: 'tr1c',   name: '인왕산 · 계곡길',   x1: -190, x2: -185.8, z1: -60, z2: -56, f: 1, y: 6 },
    { id: 'tr2',    name: '인왕산 · 숲길',     x1: -190, x2: -186, z1: -84, z2: -59.8, f: 0, gy: { axis: 'z', from: -60, to: -84, a: 6, b: 14 } },
    { id: 'tr2c',   name: '인왕산 · 성곽길',   x1: -190, x2: -186, z1: -88, z2: -83.8, f: 1, y: 14 },
    { id: 'tr3',    name: '인왕산 · 성곽길',   x1: -214, x2: -189.8, z1: -88, z2: -84, f: 1, gy: { axis: 'x', from: -190, to: -214, a: 14, b: 26 } },
    { id: 'peak',   name: '인왕산 · 정상',     x1: -228, x2: -213.8, z1: -93, z2: -79, f: -1, y: 26 },
    /* 강아지런 길(광화문 → 율곡로 → 삼청로 → 삼청동 → 북촌 → 인사동 쪽 → 안국 → 율곡로 → 광화문). 달린 길이 지도에서 강아지 윤곽이 된다. f: 0 북, 1 서, -1 동, 2 남 */
    { id: 'yul',  name: '율곡로',           x1: 8.8,  x2: 110.5, z1: -1,    z2: 8,     f: -1 },   // 광화문 앞에서 동십자각 지나 안국역까지(거리는 줄였다)
    { id: 'dAB',  name: '안국동 골목',      x1: 59.5, x2: 64.5,  z1: -22.5, z2: -0.8,  f: 0 },
    { id: 'dBC',  name: '삼청로 가는 길',   x1: 51.5, x2: 64.5,  z1: -22.5, z2: -17.5, f: 1 },
    { id: 'dCD',  name: '삼청로',           x1: 51.5, x2: 56.5,  z1: -32.5, z2: -17.5, f: 0 },
    { id: 'dDE',  name: '삼청동',           x1: 51.5, x2: 90.5,  z1: -32.5, z2: -27.5, f: -1 },
    { id: 'dFG',  name: '삼청동 언덕길',    x1: 85.5, x2: 90.5,  z1: -44.5, z2: -27.5, f: 0 },
    { id: 'dGH',  name: '북촌',             x1: 85.5, x2: 98.5,  z1: -44.5, z2: -39.5, f: -1 },
    { id: 'dHI',  name: '북촌 한옥길',      x1: 93.5, x2: 98.5,  z1: -44.5, z2: -31.5, f: 2 },
    { id: 'dIJ',  name: '북촌',             x1: 93.5, x2: 110.5, z1: -36.5, z2: -31.5, f: -1 },
    { id: 'dJK',  name: '북촌 내리막',      x1: 105.5, x2: 110.5, z1: -36.5, z2: -19.5, f: 2 },
    { id: 'dKL',  name: '안국역 쪽',        x1: 95.5, x2: 110.5, z1: -24.5, z2: -19.5, f: 1 },
    { id: 'dLM',  name: '북촌로 · 안국역 2번 출구 쪽', x1: 95.5, x2: 100.5, z1: -24.5, z2: -0.8,  f: 2 },
    { id: 'dOP',  name: '감고당길',         x1: 87.5, x2: 92.5,  z1: -10.5, z2: -0.8,  f: 0 },
    { id: 'dPQ',  name: '감고당길',         x1: 67.5, x2: 92.5,  z1: -10.5, z2: -5.5,  f: 1 },
    { id: 'dQR',  name: '안국동',           x1: 67.5, x2: 72.5,  z1: -10.5, z2: -0.8,  f: 2 },
    /* 실측 지도 미리보기에서 더한 길: 우정국로(안국역 6번 출구 쪽 → 남쪽 조계사), 자하문로5길(토속촌 삼계탕), 통인시장 서쪽 입구(필운대로 쪽) */
    { id: 'ujg',    name: '우정국로 · 조계사 쪽', x1: 84.5, x2: 88.5, z1: 7.5, z2: 27.5, f: 2 },
    { id: 'jh5',    name: '자하문로5길',      x1: -80.2, x2: -70.2, z1: -15.4, z2: -12.8, f: 1 },
    { id: 'mkw',    name: '통인시장 서쪽 입구', x1: -113.2, x2: -106.2, z1: -46.6, z2: -43.4 },
    { id: 'dsf',    name: '다이소 경복궁역점 앞(3번 출구 옆)', x1: -60.2, x2: -55.2, z1: -7.3, z2: -0.6 },
    { id: 'woldae', name: '광화문 월대',   x1: -2.2,   x2: 2.2,  z1: -5,   z2: -0.6 },
    /* 경복궁 안(관람 입구로만 들어간다. 큰길과는 이어져 있지 않다) */
    { id: 'p2a',    name: '경복궁 · 금천 앞마당', palace: true, x1: -12, x2: 12, z1: -34,   z2: -24 },
    { id: 'bridge', name: '경복궁 · 영제교',     palace: true, x1: -2.2, x2: 2.2, z1: -37.6, z2: -33.6 },
    { id: 'p2b',    name: '경복궁 · 근정문 앞',  palace: true, x1: -12, x2: 12, z1: -44.5, z2: -37.2 },
    { id: 'gjm',    name: '경복궁 · 근정문',     palace: true, x1: -2,  x2: 2,  z1: -53, z2: -44 },
    { id: 'p3',     name: '경복궁 · 근정전 마당', palace: true, x1: -16, x2: 16, z1: -74,   z2: -52.6 },
    { id: 'p3w',    name: '경복궁 · 서쪽 행각 문', palace: true, x1: -31.4, x2: -15.6, z1: -68, z2: -64.5 },
    /* 경회루 동쪽 물가길(판석) → 향원정 연못가. 경회루·향원정 안으로 건너가는 다리는 특별관람 때만 열리므로 걷는 구역에 넣지 않았다 */
    { id: 'p5',     name: '경복궁 · 경회루 동쪽 물가길', palace: true, x1: -23.0, x2: -19.6, z1: -160.2, z2: -66 },
    { id: 'p6',     name: '경복궁 · 향원정 연못가', palace: true, x1: -23.0, x2: 14, z1: -160.6, z2: -155.6 },
    { id: 'p6e',    name: '경복궁 · 향원정 동쪽 물가', palace: true, x1: 10.4, x2: 14, z1: -186, z2: -155.6 },
    { id: 'p4',     name: '경복궁 · 경회루 연못가', palace: true, x1: -50, x2: -31, z1: -70.5, z2: -60.5 }
  ],

  /* 문: 앞에 서서 방향을 맞춘 뒤에만 들어간다. 스쳐 지나가면 들어가지 않는다 */
  doors: [
    { id: 'palace-in',  label: '관람 입구', x: 0,   z: -5.4,  ax: 0,   az: -4.4,  ah: Math.PI, to: { x: 0, z: -26, h: Math.PI } },
    { id: 'palace-out', label: '나가는 곳', x: 3.4, z: -25.3, ax: 2.5, az: -25.3, ah: Math.PI / 2, to: { x: 0, z: -4.4, h: 0 } }
  ],

  /* 낮 고궁 산책: 안내판 앞에 서면 한두 줄 설명 */
  walkSpots: [
    { id: 'yeongje', name: '영제교', x: 3.6,  z: -32.9, ax: 2.8,  az: -32.6, ah: Math.PI,
      text: '궁 안을 흐르는 금천을 건너는 돌다리예요. 물가의 돌짐승 천록이 나쁜 기운을 막는다고 해요.' },
    { id: 'gjmun',   name: '근정문', x: 4.4,  z: -43.6, ax: 3.6,  az: -43.2, ah: Math.PI,
      text: '근정전으로 들어가는 문이에요. 가운데 길은 왕만 다니던 어도예요.' },
    { id: 'pumgye',  name: '품계석', x: 5.6,  z: -55,   ax: 4.7,  az: -54.6, ah: Math.PI,
      text: '벼슬 등급을 새긴 돌이 양쪽에 12개씩 서 있어요. 동쪽에 문관, 서쪽에 무관이 줄을 섰어요.' },
    { id: 'gjjeon',  name: '근정전', x: 4.8,  z: -73.3, ax: 4.0,  az: -72.6, ah: Math.PI,
      text: '경복궁의 으뜸 건물이에요. 왕의 즉위식과 조회, 사신 맞이 같은 나라의 큰 행사를 열었어요.' },
    { id: 'ghru',    name: '경회루', x: -38,  z: -70.9, ax: -38.8, az: -69.8, ah: Math.PI,
      text: '연못 위에 세운 2층 누각이에요. 나라에 경사가 있거나 사신이 오면 여기서 잔치를 열었어요.' }
  ],

  /* 지도에서 바로 돌아갈 수 있는 지점 */
  returns: [
    { id: 'plaza',  name: '광화문광장', go: '광화문광장으로', x: 0, z: 40, h: Math.PI },
    { id: 'market', name: '통인시장 입구', go: '통인시장 입구로', x: -68, z: -45, h: -Math.PI / 2 }
  ],

  /* 바닥 발자국이 따라가는 큰길 */
  guide: [ [-2.6, 36], [-2.6, 12], [-3, 6.5], [-10, 3.8], [-40, 3.5], [-61, 3.5], [-65.5, 0], [-65.5, -41], [-67.5, -44.6], [-71, -45], [-99, -45], [-105, -45] ],

  lunch: { price: 10, slots: 3, name: '반찬 도시락' },   // 실제 통인시장 도시락카페는 엽전(1개 500원)으로 사는데, 게임은 ‘냥’이라 실제 값과 다르다

  trayStand: { x: -101.5, side: 'N' },

  banchan: [
    { id: 'tteok',   name: '기름떡볶이', color: '#c8452b', x: -104.5, side: 'S' },
    { id: 'egg',     name: '달걀말이', color: '#f2c94c',   x: -107.5, side: 'N' },
    { id: 'japchae', name: '잡채', color: '#a9744a',       x: -110.5, side: 'S' },
    { id: 'jeon',    name: '모둠전', color: '#e3b23c',     x: -113.5, side: 'N' },
    { id: 'gimbap',  name: '꼬마김밥', color: '#26331f',   x: -116.5, side: 'S' },
    { id: 'namul',   name: '시금치나물', color: '#3e7d3a', x: -119.5, side: 'N' }
  ],

  /* 좌석: 앞에 서서 방향을 맞춘 뒤 앉는다 */
  seats: [
    { id: 't1', kind: 'table', label: '빈 의자', x: -135.5, z: 0.4,  h: -Math.PI / 2, ax: -134.55, az: 0.4,  color: 0xc8553d },
    { id: 't2', kind: 'table', label: '빈 의자', x: -135.5, z: 2.45, h: -Math.PI / 2, ax: -134.55, az: 2.45, color: 0x3f6aa8 },
    { id: 't3', kind: 'table', label: '빈 의자', x: -135.5, z: 4.55, h: -Math.PI / 2, ax: -134.55, az: 4.55, color: 0xe2b33c },
    { id: 't4', kind: 'table', label: '빈 의자', x: -135.5, z: 6.6,  h: -Math.PI / 2, ax: -134.55, az: 6.6,  color: 0x4f8f5b },
    { id: 'b1', kind: 'bench', label: '광장 벤치', x: -9.75, z: 28, h: Math.PI / 2,  ax: -8.8, az: 28 },
    { id: 'b2', kind: 'bench', label: '광장 벤치', x: 9.75,  z: 22, h: -Math.PI / 2, ax: 8.8,  az: 22 },
    { id: 'b3', kind: 'bench', label: '광장 벤치', x: 9.75, z: 27.5, h: -Math.PI / 2, ax: 8.8, az: 27.5 },   // 2026-12-10 대표: 광장 가운데 벤치를 인도 끝(동쪽 가장자리)으로
    /* 통인시장 안 나무 의자: 닭강정 가게 맞은편, 좌판 사이. 남쪽(가게 쪽)을 보고 앉는다. own: 모양은 시장 쪽에서 따로 짓는다 */
    { id: 'tb1', kind: 'bench', drawn: true, ns: true, inner: true, label: '천원숍 앞 벤치', x: -52.7, z: 8.05, h: Math.PI, ax: -52.7, az: 7.1 },
    { id: 'bt1', kind: 'bench', drawn: true, ns: true, inner: true, label: '서촌탕 앞 벤치', x: -106.9, z: -0.72, h: 0, ax: -106.9, az: 0.25 },
    { id: 'cb1', kind: 'bench', drawn: true, ns: true, inner: true, label: '편의점 앞 벤치', x: -56.3, z: -0.72, h: 0, ax: -56.3, az: 0.25 },   // 서촌 편의점 앞. 모양은 town34.js가 그린다
    { id: 'bb1', kind: 'bench', drawn: true, ns: true, inner: true, label: '빵집 앞 벤치', x: -87.6, z: -0.72, h: 0, ax: -87.6, az: 0.25 },   // 효녀빵집 앞. 모양은 town17.js가 그린다
    { id: 'mb1', kind: 'bench', own: true, ns: true, inner: true, label: '시장 나무 의자', x: -94.25, z: -47.42, h: 0, ax: -94.25, az: -46.45 },
    { id: 'peak1', kind: 'bench', custom: true, label: '전망 의자', x: -215.3, z: -85.2, h: Math.PI / 2, ax: -216.3, az: -85.2 },
    { id: 'peak2', kind: 'bench', custom: true, label: '전망 의자', x: -215.3, z: -86.9, h: Math.PI / 2, ax: -216.3, az: -86.9 }
,
    /* 경복궁 안 벤치(town25.js가 그린다). 물가 벤치는 물을, 마당 벤치는 마당 가운데를 본다 */
    { id: 'pb1', kind: 'bench', custom: true, palace: true, label: '연못가 벤치', x: -19.85, z: -88,    h: -Math.PI / 2, ax: -20.8, az: -88 },
    { id: 'pb2', kind: 'bench', custom: true, palace: true, label: '연못가 벤치', x: -19.85, z: -132,   h: -Math.PI / 2, ax: -20.8, az: -132 },
    { id: 'pb3', kind: 'bench', custom: true, palace: true, ns: true, label: '향원정 앞 벤치', x: -8, z: -155.85, h: Math.PI, ax: -8, az: -156.8 },
    { id: 'pb4', kind: 'bench', custom: true, palace: true, ns: true, label: '향원정 앞 벤치', x: 5,  z: -155.85, h: Math.PI, ax: 5,  az: -156.8 },
    { id: 'pb5', kind: 'bench', custom: true, palace: true, label: '마당 벤치', x: -15.75, z: -58,  h: Math.PI / 2,  ax: -14.8, az: -58 },
    { id: 'pb6', kind: 'bench', custom: true, palace: true, label: '마당 벤치', x: 15.75,  z: -66,  h: -Math.PI / 2, ax: 14.8,  az: -66 },
    { id: 'pb7', kind: 'bench', custom: true, palace: true, label: '앞마당 벤치', x: -11.75, z: -29, h: Math.PI / 2,  ax: -10.8, az: -29 },
    { id: 'pb8', kind: 'bench', custom: true, palace: true, ns: true, label: '경회루 앞 벤치', x: -44, z: -70.25, h: Math.PI, ax: -44, az: -69.3 }
  ],
  /* 지하철 출구(town26.js): 계단 입구·덮개·번호판. dir은 계단을 올라와 바라보는 쪽. 3호선은 주황 */
  subwayExits: [   // 보도 폭에 맞춘 작은 출구(안쪽 폭 1.7칸). 큰길 보도는 걷는 구역 끝이라 지나갈 자리가 남는다
    { station: '경복궁역', no: 2, line: 3, x: -69.3, z: -11,  dir: 'N', sub: '통인시장 · 세종마을 음식문화거리' },
    { station: '경복궁역', no: 3, line: 3, x: -58.6, z: .05,  dir: 'W', sub: '다이소 · 통의동 · 대림미술관' },
    { station: '경복궁역', no: 4, line: 3, x: -46.5, z: .05,  dir: 'W', sub: '정부서울청사 별관' },
    { station: '경복궁역', no: 6, line: 3, x: -46,   z: 6.95, dir: 'W', sub: '정부서울청사' },
    { station: '경복궁역', no: 7, line: 3, x: -74,   z: 7.25, dir: 'E', sub: '세종마을 음식문화거리' },
    { station: '안국역',   no: 1, line: 3, x: 84.7,  z: -3.4, dir: 'W', sub: '서울공예박물관' },
    { station: '안국역',   no: 2, line: 3, x: 93.6,  z: -3.4, dir: 'W', sub: '북촌로 · 헌법재판소' },
    { station: '안국역',   no: 6, line: 3, x: 84.4,  z: 10.2, dir: 'W', sub: '조계사' }
  ],
  /* 경복궁 안 숨은 물건 찾기: 10개를 모두 찾으면 한 번만 100냥(town25.js). x·z는 물건 자리, ax·az는 서서 줍는 자리 */
  palaceHunt: { reward: 100, items: [
    { id: 'gat',      name: '갓',          where: '금천 앞마당',       x: 11.5,  z: -31.5, y: 0,   ax: 10.7,  az: -31.2, desc: '조선 시대 어른 남자가 쓰던 검은 모자예요. 말총이나 대나무를 가늘게 엮어 만들어요' },
    { id: 'norigae',  name: '노리개',      where: '근정문 앞',         x: -11.6, z: -39,   y: 0,   ax: -10.8, az: -39,   desc: '한복 저고리 고름이나 치마허리에 다는 장신구예요. 매듭과 술이 달려 있어요' },
    { id: 'binyeo',   name: '비녀',        where: '근정전 마당',       x: -7.5,  z: -63.3, y: 0,   ax: -7.5,  az: -62.4, desc: '쪽진 머리를 고정하는 긴 장신구예요. 끝에 꽃이나 용 모양을 새기기도 해요' },
    { id: 'beoseon',  name: '버선',        where: '근정전 마당',       x: 14.8,  z: -73.4, y: 0,   ax: 14,    az: -72.8, desc: '한복을 입을 때 신는 천 양말이에요. 앞코가 버선코처럼 살짝 올라가 있어요' },
    { id: 'dadeumi',  name: '다듬이 방망이', where: '서쪽 행각 문',    x: -29.5, z: -67.6, y: 0,   ax: -29,   az: -66.6, desc: '빨래한 옷감을 다듬잇돌에 올려 두드려 펴는 나무 방망이예요. 똑딱똑딱 소리가 났어요' },
    { id: 'buchae',   name: '부채',        where: '경회루 연못가',     x: -49.4, z: -61.2, y: 0,   ax: -48.6, az: -61.8, desc: '대나무 살에 한지를 붙인 부채예요. 태극 무늬 둥근 부채는 태극선이라고 해요' },
    { id: 'jangseung', name: '장승',       where: '경회루 동쪽 물가길', x: -18.0, z: -107, y: 0,   ax: -19.9, az: -107,  desc: '마을 어귀에 세워 마을을 지키던 나무 기둥이에요. 천하대장군·지하여장군이라고 써요' },
    { id: 'hahoe',    name: '하회탈',      where: '경회루 동쪽 물가길', x: -23.05, z: -143, y: .12, ax: -22.3, az: -143,  desc: '안동 하회마을 탈놀이에 쓰는 나무 탈이에요. 웃는 양반탈이 가장 잘 알려져 있어요' },
    { id: 'yeon',     name: '방패연',      where: '향원정 연못가',     x: -13.5, z: -162.4, y: 1.5, ax: -13.5, az: -160.2, desc: '가운데 둥근 구멍이 뚫린 네모난 연이에요. 바람이 구멍으로 빠져 잘 날아요' },
    { id: 'mapae',    name: '마패',        where: '향원정 동쪽 물가',   x: 13.6,  z: -185.4, y: .1, ax: 12.4,  az: -184.8, desc: '암행어사가 지니던 둥근 구리패예요. 새겨진 말의 수만큼 역에서 말을 빌릴 수 있었어요' }
  ] },
  npcSeat: { x: -137.1, z: 3.5, h: Math.PI / 2 },

  /* 협업 가게 설정: 정식 협업이 되면 여기 간판 이름과 메뉴만 바꾸면 된다(가격은 기획 초안) */
  /* ===== 엽전: 값과 지급 기준은 여기 한곳에서만 바꾼다 =====
     확정: 도시락 100, 휘핑라떼 50, 닭강정 포장 50, 월간 다섯 칸 완주 500.
     나머지 값은 새 단위에 맞춘 초안(미확정). 현금 결제는 없다. */
  prices: {
    lunch: 100, latte: 50, chicken: 50,
    jjajang: 100, jjamppong: 120, tangsuyuk: 150,          // 영화루: 이전 값의 열 배(초안)
    tteokshop: 40, mandu: 45, gangjeong: 35,               // 시장 준비 중 가게(초안)
    bread: 40, croissant: 45, ramen: 40, gimbap: 30, samgak: 20, tea: 0,  // 빵수레·정상 쉼터·한옥 차(초안)
    cookie: 15, candy: 10, choco: 15,                                    // 서촌 천원숍 간식 코너(임시값)
    sikhye: 20, bathegg: 15, bananamilk: 25,                             // 서촌탕 매점(임시값)
    triangle: 25, hotbar: 20, steambun: 25,                              // 서촌 편의점(임시값)
    redbean: 30, saltbread: 35,                                          // 효녀빵집(임시값. 정해지면 여기만 바꾼다)
    samgyetang: 150,                                                     // 삼계촌(임시값)
    tteokbokki: 120,                                                     // 보글이네 즉석떡볶이(임시값)
    hanbokRent: 30, hanbokBuy: 200                                       // 오늘도 한복: 빌리기·사기(임시값)
  },
  grants: { welcome: 300, daily: 50, zeroMin: 50 },        // 첫 방문, 다음 방문일부터 하루 한 번, 0냥 미션 최소 보상(초기 시험값)
  rewards: { scrub: 100, mole: 100 },                      // 0냥 미션 성공 보상(조정 항목. 월간 도장 보상과 따로 관리)
  /* 월간 도장판: 한국 시간 한 달에 다섯 칸. payoutOpen은 다섯 미션이 모두 검증된 뒤에만 켠다 */
  monthly: {
    reward: 500, payoutOpen: true,   // 다섯 미션이 모두 플레이·검증된 뒤에 켰다(2026-12-06)
    missions: [
      { id: 'lunch',   name: '통인시장 도시락 한 끼',       how: '반찬 세 가지 도시락을 사서 공동 식탁에서 한입', ready: true },
      { id: 'latte',   name: '카라멜커피 휘핑라떼',         how: '휘핑라떼를 주문해 마시기. 이달 첫 주문에 에코백', ready: true },   // 2026-12-10 카라멜커피 다시 엶 → 실측 지도에서도 켠다
      { id: 'gallery', name: '통의동 전시 한 바퀴',         how: '전시관에서 티켓을 받고 작품을 본 뒤 출구로', ready: true, realMapOff: true,
        realMapSwap: { id: 'palacewalk', name: '경복궁 고궁 산책 다섯 곳', how: '경복궁 안 안내판 다섯 곳(영제교 · 근정문 · 품계석 · 근정전 · 경회루)을 이달에 모두 읽기' } },   // 실측 지도: 대림미술관은 실제 장소라 문을 잠갔다 → 같은 칸을 고궁 산책으로
      { id: 'hike',    name: '인왕산 정상에서 라면 한 끼',   how: '등산크루와 올라 정상 쉼터에서 먹고 내려오기', ready: true },
      { id: 'dogrun',  name: '광화문 강아지런과 생크림 빵', how: '우유통을 차고 한 바퀴 돌아 생크림 빵 먹기', ready: true }
    ]
  },
  /* 외국인용 장소 카드(한국어·영어). 주소·출구는 2026-12-08 공개 자료와 OpenStreetMap 대조(C:/hgtest/out/경복궁역_실측조사.md).
     walk: 실제 걷는 길 안내 상태. 'checking'이면 확정 안내로 보여 주지 않는다(지도 앱 길찾기를 권한다).
     game: 게임 속 이동이 실제 길과 다른 점. exp: 게임 안 체험(없으면 null) */
  cards: {
    station: { ko: '경복궁역', en: 'Gyeongbokgung Station', line: '3호선 327 · Line 3', addr: '서울 종로구 사직로 지하 130 (적선동)', addrEn: '130 Sajik-ro (underground), Jongno-gu, Seoul',
      exits: [ ['2번 Exit 2', '자하문로 서쪽 인도 · 세종마을 음식문화거리, 통인시장 쪽'], ['3번 Exit 3', '자하문로 동쪽 · 다이소, 대림미술관(통의동) 쪽'], ['5번 Exit 5', '국립고궁박물관 앞 · 경복궁'] ],
      exitNote: '출구 위치는 지도 자료 기준이에요. 역 안 표지 문구는 아직 직접 확인하지 못했어요',
      walk: 'checking', game: '게임에서는 거리를 줄였고, 출구 자리와 횡단보도는 실제 지도와 맞추는 중이에요',
      exp: '안내소 · 해치 길잡이에게 지도와 오늘의 관람 안내 묻기', map: '경복궁역 3호선' },
    food: { ko: '세종마을 음식문화거리', en: 'Sejong Village Food Street', line: '옛 금천교시장 · 2011년 이름', addr: '서울 종로구 자하문로1길 일대 (체부동)', addrEn: 'Jahamun-ro 1-gil, Chebu-dong, Jongno-gu, Seoul',
      exits: [ ['경복궁역 2번 Exit 2', '자하문로를 따라 북쪽으로 몇 걸음, 첫 왼쪽 골목(자하문로1길)'] ],
      walk: 'checking', game: '지금 게임에서는 역 모퉁이에서 바로 서쪽으로 들어가요. 실제 순서(2번 출구 북쪽 첫 골목)로 맞추는 중이에요',
      exp: null, map: '세종마을 음식문화거리' },
    market: { ko: '통인시장', en: 'Tongin Market', line: '골목 시장 · 엽전 도시락', addr: '서울 종로구 자하문로15길 18', addrEn: '18 Jahamun-ro 15-gil, Jongno-gu, Seoul',
      exits: [ ['경복궁역 2번 Exit 2', '자하문로를 따라 북쪽으로 약 550m, 왼쪽 자하문로15길로. 걸어서 8분쯤'] ],
      walk: 'checking', game: '게임에서는 거리를 줄였어요. 골목 순서는 실제 지도와 맞추는 중이에요',
      exp: '엽전 도시락: 반찬 세 가지를 골라 공동 식탁에서 먹기(게임 속 엽전, 실제 값 아님)', map: '통인시장' }
  },
  /* 가게 카드: 가게 이름 · 위치 · 체험 여부 · 쿠폰. 지도 검색 결과와 가게 상태 목록에서 보인다.
     own: 운영자 자체 사업(제휴·광고와 구분). link는 주소·링크를 확인한 뒤에만 넣는다(null이면 '연결 전') */
  shopCards: {
    market:   { exp: '엽전 도시락 · 공동 식탁', coupons: ['test-market'] },
    tosok:    { exp: null }, daeo: { exp: null }, yeonghwa: { exp: null }, hyoja: { exp: null }, daiso: { exp: null },
    gallery:  { exp: null }, joyongsa: { exp: null },
    saju:     { own: true, intro: '운영자가 직접 하는 사주 풀이 가게예요(자체 사업). 게임 속 가게 자리는 주소를 확인한 뒤 열어요', link: null }
  },
  /* 쿠폰: 제공처 · 혜택 · 기간 · 조건 · 사용 방법.
     test: true는 미리보기 주소에서만 '테스트용'으로 보인다(운영 주소에서는 숨김).
     실제 쿠폰은 test: false, confirmed: true(제휴 확인) 둘 다일 때만 보인다 */
  coupons: [
    { id: 'test-market', shop: 'market', test: true, by: '한국이랑 (테스트)', benefit: '엽전 도시락 반찬 한 칸 더 (게임 속)', from: '2026-12-08', to: '2026-12-31',
      cond: '미리보기에서 흐름을 확인하는 쿠폰이에요. 실제 통인시장 가게에서는 쓸 수 없어요', how: '지도에서 통인시장 → 가게 카드 → 혜택 보기까지만 확인해요' }
  ],
  /* 오늘의 미션(town23.js · 2026-12-10 대표: "들어오면 오늘의 미션 3개를 무작위로, 다 하면 100냥"):
     한국 시간 날짜마다 아래 pool에서 세 개를 뽑는다(사람마다 다르게 · 같은 날에는 그대로). 서로 다른 동네(area) 셋을 고르게 해 지도 구석구석을 걷게 한다.
     셋을 모두 끝내면 reward냥 한 번(엽전 장부 id 'daily-날짜-all'). 미션 하나하나에는 냥이 없다.
     kind: 기존 체험이 끝날 때 나는 신호(town23.js check). guide: 미션 창 '길 안내'가 데려가는 장소 id. need: 'realMap'이면 실측 지도에서만.
     새 체험(반지 만들기 · 낮잠 · 즉석 사진 · 석조전 전시 · 문구 코너 노트)은 missionplay.js */
  daily: { reward: 100, pick: 3, pool: [
    { id: 'skate',    area: 'plaza',  kind: 'skate',    name: '광화문광장 스케이트 타기',          how: '스케이트장 데스크에서 스케이트를 신고 얼음 위를 10초 넘게 달려요',        guide: 'plaza', at: 'rentdesk' },
    { id: 'dogrun',   area: 'plaza',  kind: 'stamp', stamp: 'dogrun', name: '러닝크루와 강아지 코스 · 생크림 바게트', how: '러닝크루 리더와 우유통을 들고 강아지 코스를 돈 뒤 생크림 바게트를 찍어 먹어요', guide: 'runcrew' },
    { id: 'snack',    area: 'plaza',  kind: 'bagBite',  name: '포장마차 간식 한입',                 how: '광장 포장마차에서 붕어빵이나 군고구마를 사서 앉아 한입 먹어요',            guide: 'yamcart' },
    { id: 'hike',     area: 'inwang', kind: 'stamp', stamp: 'hike', name: '인왕산 크루랑 정상 다녀오기', how: '등산크루 리더를 따라 정상 쉼터까지 갔다가 모임 장소로 돌아와요',     guide: 'hikecrew' },
    { id: 'valley',   area: 'inwang', kind: 'arrive', place: 'valley', name: '수성동계곡 입구 찾아가기', how: '지도에서 수성동계곡을 골라 길 따라가기로 걸어가요',              guide: 'valley' },
    { id: 'chicken',  area: 'market', kind: 'bagBite', shop: 'chicken', name: '통인시장 중앙전주반찬 닭강정 사 먹기', how: '중앙전주반찬 닭강정 진열대에서 포장해 앉아서 한입 먹어요', guide: 'market' },
    { id: 'lunch',    area: 'market', kind: 'lunchBite', name: '통인시장 엽전 도시락 한입',         how: '반찬 세 가지를 담아 계산하고 공동 식탁에서 한입 먹어요',                   guide: 'market' },
    { id: 'pouch-market', area: 'market', kind: 'pouch', pouch: 'market', name: '통인시장 복주머니 찾기', how: '통인시장 도시락 선반 귀퉁이에 숨은 복주머니를 열어 봐요',          guide: 'market' },
    { id: 'camel',    area: 'seochon', kind: 'camelDone', name: '카멜커피에서 한 잔',              how: '효자로 카멜커피에서 주문하고 다 마셔요',                                  guide: 'camelcoffee' },
    { id: 'real-sign', area: 'seochon', kind: 'realShop', need: 'realMap', name: '오래된 가게 들어가 보기', how: '토속촌 삼계탕 · 대오서점 · 영화루 · 효자베이커리 중 한 곳의 문을 눌러 들어가요', guide: 'tosok' },
    { id: 'palace',   area: 'palace', kind: 'palaceTicket', name: '경복궁 관람권 받고 들어가기',   how: '광화문 안 매표소에서 관람권을 받아요(게임에서는 무료)',                    guide: 'palace' },
    { id: 'palacewalk', area: 'palace', kind: 'spot', name: '경복궁 안내판 하나 읽기',             how: '경복궁 안 영제교 · 근정문 · 근정전 · 경회루 안내판 중 하나를 눌러요',        guide: 'palace' },
    { id: 'pilsa',    area: 'east',   kind: 'pilsa',    name: '조계사에서 필사하고 목탁 두드리기',   how: '법당 마루에 앉아 책을 누르고 오늘의 한 문장을 끝까지 따라 쓰면 목탁이 울려요', guide: 'joyongsa' },
    { id: 'ring',     area: 'east',   kind: 'ringMade', name: '서울공예박물관에서 반지 만들기',    how: '공예박물관 안 공방 탁자에서 재료와 무늬를 고르고 망치로 두드려 반지를 만들어요', guide: 'craft' },
    { id: 'nap',      area: 'east',   kind: 'napDone',  name: '송현공원에서 낮잠 자고 오기',         how: '감고당길 옆 열린송현녹지광장 벤치에 앉아 낮잠을 자요(12초)',               guide: 'bukchon', at: 'seat:msn-nap' },
    { id: 'photo',    area: 'south',  kind: 'photoDone', name: '덕수궁 돌담길 즉석 사진관에서 네 컷',  how: '돌담길 들머리 즉석 사진관에서 네 컷을 찍어요',                              guide: 'doldam', at: 'msn:photo' },
    { id: 'exhibit',  area: 'south',  kind: 'exhibitDone', name: '덕수궁 석조전 전시 보고 오기',     how: '덕수궁 석조전 앞 전시 안내를 눌러 대한제국 이야기를 끝까지 봐요',           guide: 'deoksu', at: 'msn:exhibit' },
    { id: 'book',     area: 'kyobo',  kind: 'bookRead', name: '교보문고에서 책 한 권 읽기',          how: '서가 이름표를 눌러 책을 고르고 끝까지 넘겨 읽어요',                        guide: 'kyobo' },
    { id: 'notebook', area: 'kyobo',  kind: 'notebook', name: '교보문고 핫트랙스에서 노트 사기',      how: '교보문고 안 동쪽 핫트랙스 문구 매대에서 노트 한 권을 사요',                guide: 'kyobo' },
    { id: 'bike',     area: 'ride',   kind: 'bikeDone', name: '따릉이 타기',                         how: '따릉이 대여소에서 빌려 타고 다녀와요',                                     guide: 'bikes' }
  ] },
  /* 크루 코스: 리더를 눌러 합류 → 경유지를 순서대로 지나며 구간 도장 → 끝. 건너뛰면 찍히지 않는다. 중간에 떠나도 마지막 도장부터 잇는다.
     지금은 게임이 움직이는 크루(NPC)와 간다. 실제 친구와 같은 크루로 가는 것은 실시간 연결 뒤에 붙인다 */
  courses: {
    hike: {
      name: '인왕산 등산크루', mission: 'hike', pace: 2.5, leader: { x: -7.4, z: 24.6, h: Math.PI / 2, ax: -6.1, az: 24.6, ah: -Math.PI / 2 },   /* 2026-12-10 대표: 광장 한가운데 말고 서쪽 가장자리로 */   /* 다가서는 자리는 리더의 남서쪽: 동쪽은 스케이트 대여 구역이라 그쪽으로 잡으면 구역 문에서 막힌다 */   // 집결지: 광화문광장(입장 첫 화면의 오른쪽 앞). 운동화 매장은 경복궁역 앞 그대로
      start: { x: -156.6, z: -58.6, r: 3, name: '수성동계곡 등산로 입구' },                                   // 코스 기록은 여기 도착한 뒤부터
      cps: [
        { x: -174, z: -58, r: 2.4, name: '계곡 돌다리' }, { x: -188, z: -72, r: 2.4, name: '숲길 쉼터' }, { x: -201, z: -86, r: 2.4, name: '성곽 모퉁이' },
        { x: -219.5, z: -86, r: 3.2, name: '정상', summit: true }, { x: -157, z: -58, r: 2.8, name: '모임 장소', need: 'ate', needHint: '정상 쉼터에서 먹고 내려와야 완료돼요' }
      ],
      crew: [ { top: 0xc8553d, pants: 0x3a3f47, hair: 0x2a2320, pack: 0x2f4b6e, hat: 0xe9dcc0 }, { top: 0x3f7f8f, pants: 0x5a4a42, hair: 0x3a2a22, pack: 0xe2b33c, bun: true }, { top: 0x8a6a45, pants: 0x2d3340, hair: 0x8c8782, pack: 0x4f8f5b } ],
      lines: { join: '등산로 입구는 수성동계곡이에요. 거기까지 같이 걸어요', go: '여기가 등산로 입구예요. 지금부터 기록해요', wait: '천천히 와요', pass: '좋아요, 계속 가요', top: '야호! 정상이에요', end: '수고했어요!' }
    },
    dogrun: {
      name: '광화문 러닝크루', mission: 'dogrun', pace: 3.6, leader: { x: -7.4, z: 33.6, h: Math.PI / 2, ax: -6.1, az: 33.6, ah: -Math.PI / 2 }, idle: 'runner',   /* 2026-12-10: 서쪽 가장자리. 완주하면 여기 작은 탁자에서 생크림 바게트를 나눠 먹는다 */   // 집결지: 광화문광장(입장 첫 화면의 왼쪽 앞, 출발 깃발 바로 옆)
      start: { x: -6.4, z: 31.0, r: 3, name: '광화문광장 출발점' },                                              // 강아지런은 여기 도착한 뒤부터
      cps: [
        { x: 0, z: 3.5, r: 2.8, name: '광화문 앞' }, { x: 30, z: 3.5, r: 2.8, name: '경복궁 앞 율곡로' }, { x: 62, z: 3.5, r: 2.6, name: '뒷발' }, { x: 54, z: -20, r: 2.6, name: '삼청로 · 뒤통수' },
        { x: 62, z: -30, r: 2.6, name: '삼청동 · 등' }, { x: 88, z: -42, r: 2.6, name: '북촌 · 귀' }, { x: 108, z: -34, r: 2.6, name: '북촌 · 이마' }, { x: 108, z: -22, r: 2.6, name: '코' },
        { x: 98, z: 3.5, r: 2.6, name: '인사동 쪽 · 앞발' }, { x: 80, z: -8, r: 2.6, name: '감고당길 · 배' }, { x: 70, z: -3.5, r: 2.4, name: '뒷다리 안쪽' }, { x: -6.2, z: 31.4, r: 3, name: '광화문광장 복귀' }
      ],
      crew: [ { top: 0xe58a2a, pants: 0x23262b, hair: 0x2a2320, shoe: 0xf5a3c0 }, { top: 0x8fd0f0, pants: 0x3a3f47, hair: 0x3a2a22, bun: true, shoe: 0xe2b33c }, { top: 0xf4f1ea, pants: 0x2f4b6e, hair: 0x5a4a42, shoe: 0x8fd0f0 } ],
      lines: { join: '출발점은 광화문광장 깃발이에요. 바로 옆이니 같이 가요', go: '여기가 출발점이에요. 지금부터 달려요!', wait: '여기서 기다릴게요', pass: '좋아요, 이 속도로!', top: '', end: '한 바퀴 완주!' }
    }
  },
  /* 링크 자동 피겨 공연. tricks를 켜면 활주 뒤에 트리플 악셀 → 착지 → 스핀 → 인사가 붙는다 */
  /* 스케이트 대여 구역: 광장 쪽 문 → 데스크 → 링크 입구(북쪽 가장자리) → 링크. 빌리기 전에는 링크에, 반납 전에는 광장에 못 나간다 */
  rinkZone: { laneZ: 41.0, gate: { x: 4.3, z: 41.0 }, home: { x: 6.5, z: 40.45 }, entrance: { x: 5.7, z: 39.35 } },   // 2026-12-10: 걸어오는 남쪽에 문. 문(왼쪽) → 오른쪽 데스크 → 가운데 링크 입구
  rinkShow: { maxSec: 20, tricks: true, speed: 3.0, jumpHeight: .78, jumpSec: .95, landSec: .9, spinSec: 1.9, bowSec: 1.7, glideTurn: .8 },
  /* 링크 옆 작은 블럭월드 체험대(스케이트 시즌에만) */
  /* 켜고 끄는 기능. blocks: 광장 블럭놀이(작은 체험대·본행사·지도 버튼). 실측 지도 미리보기에서는 끈다 */
  features: { blocks: false },
  blockBooth: { x: 5.4, z: 16.2, pieces: 6 },
  /* 시즌이 끝난 뒤 본행사 ‘우리 동네 해치’: I 아이보리, H 황토, S 하늘. 한 글자가 블록 한 칸 */
  blockEvent: { name: '우리 동네 해치', cell: .62, x: 5.7, z: 33, colors: [ { id: 'I', name: '아이보리', hex: 0xf4ecd8 }, { id: 'H', name: '황토', hex: 0xc79a4b }, { id: 'S', name: '하늘색', hex: 0x8fd0f0 } ],
    rows: ['.H..H.', 'HHHHHH', 'HISSIH', 'HHIIHH', 'SHHHHS', '.HIIH.', '.S..S.'], tray: { x: 5.7, z: 36.45 }, photo: { x: 2.3, z: 31.2 } },
  /* 길에 숨긴 복주머니: 첫 발견에만 1냥. 찾지 않아도 어디든 갈 수 있다 */
  pouchReward: 1,
  pouches: [
    { id: 'plaza', name: '다홍색', hex: 0xc8402f, x: -9.95, z: 29.25, y: 0, ax: -8.9, az: 29.4, ah: -1.6, where: '광장 가장자리 벤치 옆' },
    { id: 'sejong', name: '자주색', hex: 0x7a2f5a, x: -71.42, z: -1.72, y: .0, ax: -71.9, az: -.55, ah: 2.4, where: '세종마을 간판 뒤' },
    { id: 'market', name: '노란색', hex: 0xe2b33c, x: 0, z: 0, y: .64, ax: 0, az: 0, ah: Math.PI, where: '통인시장 도시락 선반 귀퉁이' },   // 자리는 파일 끝에서 도시락 선반에 맞춘다
    { id: 'maru', name: '짙은 초록색', hex: 0x2f5d50, x: -133.22, z: -69.4, y: 0, ax: -132.3, az: -69.4, ah: -1.57, where: '서촌 마루 담장 아래' }
  ],
  /* 운동화 매장 세 곳(경복궁역 앞 크루 집결지 옆, 사직로 남쪽 면에 나란히). 이름은 게임 속 가게 이름이고 실제 상표 매장이 아니다. 신발 모양도 직접 그린 것
     규칙: 진열된 신발을 누르면 바로 신어 본다(무료, 횟수 제한 없음) → 첫 한 켤레만 무료로 받는다(계정에 한 번) → 받은 신발은 저장된다.
     moon·three·trail은 광장 진열대 시절에 받은 신발과 같은 번호다(이름만 새 이름으로 보인다) */
  shoeStores: [
    { id: 'salo', name: '살로만',   models: [ { id: 'trail',  name: '살로만 트레일화 풀색',   upper: 0x5f7d5a, sole: 0xe58a2a, mark: 0x23262b, kind: 'trail' }, { id: 'trail2', name: '살로만 트레일화 남색',   upper: 0x2f4b6e, sole: 0xe2b33c, mark: 0xf7f3ea, kind: 'trail' } ] },
    { id: 'adis', name: '아디다슈', models: [ { id: 'three',  name: '아디다슈 러닝화 검정',   upper: 0x23262b, sole: 0xf7f3ea, mark: 0xf7f3ea, kind: 'three' }, { id: 'three2', name: '아디다슈 러닝화 하늘색', upper: 0x8fd0f0, sole: 0xf7f3ea, mark: 0x2f4b6e, kind: 'three' } ] },
    { id: 'nine', name: '나인기',   models: [ { id: 'moon',   name: '나인기 러닝화 흰색',     upper: 0xf7f3ea, sole: 0x2f4b6e, mark: 0xe2b33c, kind: 'moon' },  { id: 'moon2',  name: '나인기 러닝화 다홍',     upper: 0xd9482f, sole: 0xf7f3ea, mark: 0xf7f3ea, kind: 'moon' } ] }
  ],
  /* 크루 동행 중 카메라(멀미 줄이기): 보는 방향 고정(yaw: Math.PI = 북쪽), 거리 d, 높이 h, 시선을 앞으로 두는 거리 ahead */
  crewCam: { yaw: Math.PI, d: 8.6, h: 10.5, ahead: 1.6 },
  /* 무료 미션(엽전이 모자랄 때만 안내): 광화문광장 가장자리의 빛나는 복주머니 세 개 찾기. 보상은 한국 시간 하루에 한 번 */
  freeMission: { reward: 50, pouches: [
    { id: 'w', x: -8.3, z: 33.5, where: '광장 서쪽 가장자리' }, { id: 's', x: -8.3, z: 21.5, where: '광장 서쪽 가장자리 더 위쪽' }, { id: 'n', x: 8.0, z: 9.6, where: '광장 북동쪽 모퉁이' } ] },   /* 화면이 북쪽을 보므로 시작점(광장 입구)보다 모두 북쪽에 둔다 */
  /* 밤에 걸어갈 곳에 놓는 빛: [x, z, 반지름]. 광화문광장 → 사직로 → 경복궁역 갈림길 → 자하문로 → 통인시장 입구·통로, 음식문화거리, 궁 안 꺾는 곳·출구 */
  nightPath: [
    [0, 36, 2.3], [0, 26, 2.3], [0, 16, 2.3], [0, 7, 2.6], [-9.5, 3.8, 2.6], [-19, 3.5, 2.2], [-29, 3.5, 2.2], [-39, 3.5, 2.2], [-49, 3.5, 2.2], [-57.5, 3.5, 2.2],
    [-65.7, 1.6, 3.6], [-65.7, -5, 2.0], [-65.7, -11, 2.0], [-65.7, -17, 2.0], [-65.7, -23, 2.0], [-65.7, -29, 2.0], [-65.7, -35, 2.0], [-65.9, -40.5, 2.0], [-66.5, -45, 3.4],
    [-77, 3.5, 2.2], [-87, 3.5, 2.2], [-97, 3.5, 2.2], [-107, 3.5, 2.2],
    [0, -66.2, 1.6], [-15.4, -66.2, 1.5], [-42.5, -69.9, 1.5] ],
  /* 따릉따릉: 광장 가장자리를 지나는 초록 공공자전거(풍경 + 대여: 10냥에 두 바퀴). 게임 속 이름이고 실제 공공자전거가 아니다.
     길은 광장 서쪽·남쪽 가장자리만 쓴다: 광화문 정면, 궁 입구, 서촌 쪽(사직로) 길목은 비운다 */
  /* 대여: 값, 바퀴 수, 속도, 한 바퀴 길(광장 서쪽 길 → 북쪽 → 가운데 길 → 남쪽), 타고 내리는 자리(거치대 남쪽 앞) */
  /* 따릉이로 이동(하단 이동 → 따릉이 타기): 걷다가 힘들면 지금 자리에서 동네를 골라 20냥에 20초씩 타고 간다. 20초 안에 못 닿으면 그 자리에서 멈추고
     20냥 더 내고 계속 타거나 내려서 걷는다. speed 7이면 20초에 약 140(광화문 → 통인시장 한 번, 광화문 → 수성동계곡 두 번) */
  bikeTravel: { price: 20, sec: 20, speed: 7, dests: ['plaza', 'palace', 'station', 'food', 'market', 'daeo', 'valley', 'anguk', 'bukchon'] },
  /* 겨울 노천탕(2026-12-10 대표, 광장 남쪽 서편). 자체 그림: 찜질방 옷을 입고 수건 양머리를 한 사람들이 놀고 헤엄친다. 구경만. 크기는 늘린 뒤(실제 축척) 미터 */
  plazaBath: { x: -5.4, z: 42.56, w: 5.2, d: 7.8, sec: 20 },   // 12-12 대표: 30% 더 크게(서쪽 끝 x -8은 그대로 두고 동쪽·남북으로 넓힘)   // sec: 들어가 쉬는 시간(12-11 대표 20초)
  /* 2026-12-10 대표: 따릉이 거치대를 이순신 동상 가까이(광장 서쪽 가장자리). 빌려 타는 두 바퀴는 이순신 동상을 한 바퀴 도는 길(서쪽 노천탕·구세군 냄비를 비켜 감) */
  bikes: { name: '따릉이', rack: { x: -8.0, z: 55.0 },
    rental: { price: 10, laps: 2, speed: 3.4, home: { x: -7.6, z: 56.4 }, loop: [ { x: -6.2, z: 56.4 }, { x: -3.4, z: 54.0 }, { x: -3.4, z: 47.4 }, { x: 3.4, z: 47.4 }, { x: 3.4, z: 62.0 }, { x: -3.4, z: 62.0 }, { x: -3.4, z: 56.4 }, { x: -6.2, z: 56.4 } ] },
    /* 지나가는 따릉이(2026-12-10 대표: 광장에서 혼자 빙빙 돌지 말고, 사람 없는 큰 대로변을 한두 명씩 달려 지나가게).
       way: town9.js RIDE_WAYS(실제 축척 좌표) — 한쪽 끝에서 다른 쪽 끝까지 한 번 달리고 사라졌다가 gap초 뒤 다시 출발. park: 끝에서 거치대에 세우고 걸어간다 */
    riders: [
    { top: 0xe58a2a, pants: 0x3a3f47, hair: 0x2a2320, speed: 3.6, delay: 0,  gap: 16, way: 'sjd' },
    { top: 0x6b7a8f, pants: 0x2d3340, hair: 0x4a3a30, bun: true, speed: 3.4, delay: 9, gap: 20, way: 'sajik' },
    { top: 0xb98a9a, pants: 0x4a4f57, hair: 0x3a2a22, speed: 3.0, delay: 22, gap: 30, park: true, way: 'park' },
    { top: 0x526454, pants: 0x2d3340, hair: 0x8c6a4a, speed: 3.3, delay: 14, gap: 18, way: 'sjdN' },              // 대한문 앞 보도(2026-12-10 대표: 이 길에도 따릉이)
    { top: 0xf2d36b, pants: 0x3a3f47, hair: 0x2a2320, bun: true, speed: 3.0, delay: 5, gap: 24, way: 'ddg' } ] },   // 덕수궁 돌담길
  /* 궁 안 발자국 길안내: 볼거리 순서. 발자국은 내 앞에서 ahead 미터까지만, step 간격으로 보인다.
     서쪽 행각은 근정전 앞까지 곧게 간 뒤(via) 서쪽으로 꺾는다: 꺾이는 발자국이 세로 화면에 보이게 */
  palaceTrail: { start: { x: 0, z: -26 }, ahead: 10.5, step: .85, stops: [
    { x: 0, z: -40.4, name: '영제교 건너' }, { x: 0, z: -59, name: '근정전 마당' }, { x: -22, z: -66.2, name: '서쪽 행각', via: [{ x: 0, z: -66.2 }] }, { x: -40.5, z: -67.6, name: '경회루 연못가' } ] },
  /* 이정표: 누르면 하단에 갈 곳이 뜨고, 고르면 실제 보행로를 따라 입구까지 걸어간다. face는 글자가 보이는 쪽(S 남쪽, E 동쪽) */
  signposts: [
    { id: 'plaza',   x: -6.4,  z: 38.6, face: 'S', to: ['palace', 'station', 'market', 'anguk'], arrow: ['↑', '←', '←', '→'] },
    { id: 'station', x: -62.6, z: 1.2,  face: 'E', to: ['food', 'market', 'gallery', 'plaza'],   arrow: ['↑', '→', '→', '↓'] },   // 서쪽을 보고 읽는다: 정면 음식문화거리, 오른쪽(북) 자하문로 → 통인시장
    { id: 'palace',  x: -2.4,  z: -28.6, face: 'S', to: ['ghru', 'gjj'],                  arrow: ['↑', '↑'] },
    /* 궁 안 고정 이정표(발자국 대신): 근정전 마당과 경회루 연못가에서 다음 볼거리와 광화문 출구를 가리킨다 */
    { id: 'pgjj',    x: 2.7,   z: -52.4, face: 'S', to: ['ghru', 'pexit'],               arrow: ['←', '↓'] },
    { id: 'pghru',   x: -29,   z: -68,   face: 'S', to: ['hyw', 'gjj', 'pexit'],         arrow: ['↗', '→', '→'] },
    { id: 'pghrn',   x: -17.9, z: -122.5, face: 'S', to: ['hyw', 'ghru', 'pexit'],        arrow: ['↑', '↓', '↓'] },
    { id: 'phyw',    x: -9.5,  z: -158.9, face: 'S', to: ['ghru', 'pexit'],               arrow: ['←', '↓'] },
    /* 율곡로 동쪽 끝: 안국역 앞. 6번 출구 쪽 우정국로로 내려가면 조계사, 2번 출구 쪽 북촌로로 올라가면 북촌 */
    { id: 'anguk',   x: 83.6,  z: 7.4,   face: 'W', to: ['joyongsa', 'bukchon', 'palace'],  arrow: ['↓', '↑', '←'] },
    /* 실측 지도(realMap.east): 안국동사거리 남서쪽 모퉁이와 두 길의 끝. 화살표는 표지를 읽는 사람 기준(↓는 온 길로 돌아가기) */
    { id: 'songhyeon', realMap: true, x: 76.25, z: -12.6, face: 'S', to: ['plaza', 'anguk', 'joyongsa'], arrow: ['↓', '↓', '↓'] },
    { id: 'jogye',     realMap: true, x: 76.25, z: 18.4,  face: 'N', to: ['plaza', 'anguk', 'bukchon'],   arrow: ['↓', '↓', '↓'] }
  ],
  /* 지금 미리보기가 어느 판인지 지갑 맨 아래에 적는다 */
  build: '2026-12-10 고정 통합 미리보기(preview/integrated): 실제 가게 두 곳 + 구세군 자선냄비 · 천원숍 · 편의점 · 서촌탕 매점 + 강아지런 실측 길 + 교보문고 빈백 · 신간 + 원장 일러스트 · 전체 점검 수정 + 배경음악 Seochon Snow Walk(반복)',
  /* 간판만 있는 가게(준비 중). 이용 가능으로 바꾸려면 입장부터 퇴장까지 직접 확인한 뒤에만 */
  soonShops: [],
  /* 한국이랑 야간 산책(경복궁 안, 게임 속 연출. 실제 행사 일정이 아니다): 흥례문·영제교 → 근정전 마당 → 서쪽 행각 → 경회루 연못가 → 출구 */
  nightWalk: {
    safe: [ { x: 0, z: -26, name: '관람 입구' }, { x: 0, z: -40.5, name: '영제교 건너' }, { x: 0, z: -58, name: '근정전 마당' }, { x: -24, z: -66.2, name: '서쪽 행각' }, { x: -40.5, z: -66, name: '경회루 연못가' } ],
    rail: { x: -40.5, z: -70.72 }, exit: { x: -42.5, z: -70.75 },   // 난간 바로 왼쪽. 화면이 북쪽을 보므로 연못가에 서면 함께 보인다
    guides: [
      { x: -3.6, z: -40.4, h: 0.5, line: '근정문을 지나면 근정전 마당이에요. 품계석 옆 낮은 등을 따라가요' },
      { x: -13.6, z: -63.2, h: 1.2, line: '이 문으로 서쪽 행각을 지나면 경회루 연못이에요' },
      { x: -33.4, z: -69.3, h: 1.0, line: '난간에서 물에 비친 경회루를 보세요. 나갈 땐 난간 왼쪽 출구예요' }
    ],
    visitors: [
      { top: 0x6b7a8f, pants: 0x3a3f47, hair: 0x2a2320, speed: .8, route: [[-6, -58, 0], [6, -58, 3], [6, -70, 2], [-6, -70, 3]] },
      { top: 0xb98a9a, pants: 0x4a4f57, hair: 0x3a2a22, bun: true, speed: .7, route: [[-34, -63, 0], [-47, -63, 4], [-47, -68.5, 3], [-34, -68.5, 2]] },
      { top: 0x5f7d5a, pants: 0x2d3340, hair: 0x4a3a30, photo: true, at: [2.6, -69.2, Math.PI] },
      { top: 0xd9c08a, pants: 0x5a4a42, hair: 0x2a2320, bun: true, gaze: true, at: [-48.3, -70, Math.PI] }
    ]
  },
  /* 강아지런: 달린 길(목줄 + 윤곽). 지도에 이 순서로 그린다 */
  dogPath: [[0, 14], [0, 3.5], [62, 3.5], [62, -20], [54, -20], [54, -30], [88, -30], [88, -42], [96, -42], [96, -34], [108, -34], [108, -22], [98, -22], [98, 3.5], [90, 3.5], [90, -8], [70, -8], [70, 3.5], [62, 3.5]],
  /* 광장 빵 수레(가상의 가게). 2026-12-10 대표 요청으로 숨김(hidden): 강아지런 뒤에는 크루가 바게트를 잘라 나눠 준다(town5). 옛 저장의 빵은 그대로 먹을 수 있다 */
  breadCart: { hidden: true, x: -5.5, z: 29.9, name: '광화문 빵수레', items: [ { id: 'bread', name: '식빵' }, { id: 'croissant', name: '크루아상' } ], bites: 3 },
  /* 정상 쉼터 편의점(게임 속 가게. 실제 인왕산 정상에는 매점이 없다는 것을 화면에 적는다) */
  peakShop: {
    x: -224.6, z: -91.3, name: '정상 쉼터 편의점', note: '게임 속 가게예요. 실제 인왕산 정상에는 매점이 없어요',
    combos: [ { id: 'gimbap', name: '육개장 컵라면 + 김밥', items: ['ramen', 'gimbap'], side: '김밥' }, { id: 'samgak', name: '육개장 컵라면 + 삼각김밥', items: ['ramen', 'samgak'], side: '삼각김밥' } ],
    water: { x: -221.6, z: -91.6 }, waitSec: 3, noodleBites: 4, sideBites: 2
  },

  /* ===== 장소 공통 이용 규칙: 장소를 열기 전에 들어와서 나갈 때까지를 여기 먼저 적는다 =====
     in 들어오는 곳 · need 입장 조건 · pay 엽전이 빠지는 때 · get 받거나 하는 것 · quit 중간에 나가면 · out 나오는 곳과 들고 나오는 것 · resume 새로고침하면
     open: true는 이 규칙대로 만들어 검증까지 끝난 곳, false는 아직 열지 않은 곳(간판만 있거나 없음) */
  placeRules: {
    rink:     { open: true,  in: '스케이트장 입구 하나(오른쪽 데스크에서 먼저 대여)', need: '링크는 스케이트를 빌린 뒤에만', pay: '없음(무료 대여)', get: '자동 피겨 공연', quit: '나가기를 누르면 동작을 마치고 입구 앞으로', out: '데스크에서 반납. 신은 채 링크 앞을 떠나면 자동 반납', resume: '빌린 채면 데스크 앞' },
    chinese:  { open: true,  in: '골목의 문', need: '주문은 자리에 앉은 뒤', pay: '차림표에서 고르는 순간 한 번', get: '서빙 → 비비기 → 먹기', quit: '주문 전 퇴장은 차감 없음. 주문 뒤 나가면 주문이 남아 돌아와 이어감', out: '들어온 골목 문 앞', resume: '먹던 중이면 가게 안, 남은 양 그대로' },
    market:   { open: true,  in: '자하문로 쪽 입구', need: '없음', pay: '도시락은 반찬 셋을 담고 계산을 누를 때, 닭강정은 포장을 누를 때 한 번', get: '도시락판 / 포장 봉투', quit: '계산 전에는 돌려놓기·비우기·닫기로 차감 없이 취소', out: '어디로든. 봉투는 들고 나감', resume: '계산이 끝났으면 받은 것으로 복구, 남은 수량 그대로' },
    caramel:  { open: true,  in: '음식문화거리 남쪽 문', need: '주문은 자리에 앉은 뒤', pay: '차림표에서 고르는 순간 한 번', get: '휘핑라떼. 이달 첫 주문에 에코백', quit: '주문 전 퇴장은 차감 없음', out: '들어온 문 앞. 에코백은 가지고 나감', resume: '마시던 중이면 가게 안' },
    gallery:  { open: true,  in: '자하문로4길 골목의 문', need: '없음(도장은 티켓을 받은 뒤 관람해야)', pay: '없음', get: '티켓, 작품 설명', quit: '언제든', out: '들어온 문 앞', resume: '광화문 앞(도장·티켓 기록은 유지)' },
    palace:   { open: true,  in: '광화문 관람 입구로 걸어 들어가기(밤이면 야간 산책, 낮이면 낮 관람으로 자동)', need: '없음', pay: '없음', get: '안내판 다섯 곳, 난간 야경(사진은 원할 때만, 0냥)', quit: '언제든', out: '연못가 출구 또는 입구 옆 나가는 곳 → 광화문 앞', resume: '마지막으로 지난 안전 지점(없으면 관람 입구 안쪽)' },
    joyongsa: { open: true,  in: '경복궁역 출입구 옆 골목 끝 일주문', need: '따라 쓰기는 마루에 앉은 뒤', pay: '없음', get: '오늘의 한 문장 따라 쓰기, 목탁 한 번(엽전 보상·시간 제한·순위 없음)', quit: '언제든. 쓰던 글은 그날 동안 남는다', out: '일주문 앞 골목', resume: '광화문 앞(쓰던 글과 다 쓴 기록은 유지)' },
    maru:     { open: true,  in: '서촌 안쪽 골목 끝 대문', need: '없음', pay: '없음', get: '차 한 잔, 사 온 포장 먹기', quit: '언제든', out: '대문 앞. 남은 포장은 들고 나감', resume: '포장을 들고 있으면 그 자리' },
    shoes:    { open: true,  in: '경복궁역 앞 매장 문(살로만·아디다슈·나인기)', need: '없음', pay: '없음(신어 보기 무료, 첫 한 켤레 무료 지급은 계정에 한 번)', get: '운동화 한 켤레', quit: '언제든. 신어 보던 신발은 나갈 때 벗겨짐', out: '들어온 문 앞', resume: '광화문 앞(받은 신발은 유지)' },
    crew:     { open: true,  in: '광화문광장 집결지의 리더 → 출발점(러닝: 광화문광장, 등산: 수성동계곡 등산로 입구)까지 같이 이동 → 도착 뒤 기록 시작', need: '없음', pay: '없음(정상 쉼터·빵 수레는 살 때 한 번)', get: '구간 도장', quit: '그만두기. 찍은 구간 도장은 남음', out: '모임 장소', resume: '가던 자리에서, 크루도 곁에서' },
    samgye:   { open: true , in: '음식문화거리 북쪽 문', need: '주문은 자리에 앉은 뒤', pay: '차림표에서 고르는 순간 한 번', get: '뚝배기 서빙 → 먹기', quit: '주문 전 퇴장은 차감 없음. 주문 뒤에는 돌아와 이어감', out: '들어온 문 앞', resume: '먹던 중이면 가게 안, 남은 양 그대로' },
    bogeul:   { open: true , in: '음식문화거리 북쪽 문', need: '주문은 자리에 앉은 뒤', pay: '차림표에서 고르는 순간 한 번', get: '즉석떡볶이 끓여 먹기', quit: '주문 전 퇴장은 차감 없음. 주문 뒤에는 돌아와 이어감', out: '들어온 문 앞', resume: '먹던 중이면 가게 안, 끓인 정도와 남은 양 그대로' },
    thousand: { open: true,  in: '사직로 남쪽 면 문', need: '없음', pay: '바구니에 담고 계산을 누를 때 한 번', get: '간식 코너의 먹거리(생활잡화 진열은 준비 중)', quit: '계산 전에는 비우기로 취소. 계산하지 않고 나가면 진열대로 돌아감', out: '들어온 문 앞. 봉투는 들고 나감', resume: '계산이 끝났으면 봉투로 복구(광화문 앞에서 시작)' },
    mart:     { open: true,  in: '음식문화거리 북쪽 문', need: '없음', pay: '바구니에 담고 계산을 누를 때 한 번', get: '종이봉투(포장) 또는 앞 벤치에서 먹기', quit: '계산 전에는 비우기로 취소. 계산하지 않고 나가면 진열대로 돌아감', out: '들어온 문 앞. 봉투는 들고 나감', resume: '계산이 끝났으면 봉투로 복구(광화문 앞에서 시작)' },
    bakery:   { open: true,  in: '음식문화거리 북쪽 문', need: '없음', pay: '트레이에 담고 계산을 누를 때 한 번', get: '종이봉투(포장) 또는 앞 벤치에서 먹기', quit: '계산 전에는 비우기로 취소. 계산하지 않고 나가면 빵은 진열대로 돌아감', out: '들어온 문 앞. 봉투는 들고 나감', resume: '계산이 끝났으면 봉투로 복구(광화문 앞에서 시작)' },
    wear:     { open: true,  in: '가게 문(무신상·올리브광·한복집)', need: '없음', pay: '거울 앞 시험은 무료. 구매·대여를 누를 때 한 번', get: '옷·화장·한복', quit: '시험만 하고 나가면 이전 모습으로', out: '들어온 문 앞. 산 것은 착용·저장, 빌린 한복은 반납 데스크에 돌려줌', resume: '산 것은 유지, 빌린 것은 반납 자리로 복구' },
    bath:     { open: true,  in: '음식문화거리 서쪽 끝 문', need: '없음', pay: '바구니에 담고 계산을 누를 때 한 번', get: '탈의실 매점의 먹거리(탕·찜질방 체험은 준비 중)', quit: '계산 전에는 비우기로 취소. 계산하지 않고 나가면 진열대로 돌아감', out: '들어온 문 앞. 봉투는 들고 나감', resume: '계산이 끝났으면 봉투로 복구(광화문 앞에서 시작)' },
    arcade:   { open: false, in: '가게 문', need: '없음', pay: '기계를 시작할 때 한 번', get: '한 판', quit: '중도 종료는 그 판 종료', out: '들어온 문 앞', resume: '가게 문 앞(진행 중인 판은 끝난 것으로)' }
  },

  /* 예전 이름·예전 기록의 장소 이름을 지금 장소로 잇는다 */
  placeAlias: { ontang: 'bath', 'seochon-ontang': 'bath', '서촌 온탕': 'bath', '서촌온탕': 'bath' },

  partners: {
    nine: { collab: false, signName: '나인기' }, adis: { collab: false, signName: '아디다슈' }, salo: { collab: false, signName: '살로만' },   // 운동화 매장(게임 속 이름)
    gallery: { collab: false, signName: '통의동 전시관', realName: '대림미술관', show: '서촌의 네 가지 빛' },   // 협업 전 공개용 이름
    chinese: {
      collab: false,                 // 정식 협업 전
      signName: '서촌 영화루',        // 협업 전 게임 속 간판. 협업 후 실제 상호로 교체(길가 간판·실내 현판·지도 문구가 모두 이 값을 읽는다)
      menu: [
        { id: 'jjajang', name: '짜장면', price: 10, dish: 'jjajang', bites: 4, mixTurns: 4 },   // 대표 체험: 비벼 먹기
        { id: 'jjamppong', name: '짬뽕', price: 12, dish: 'jjamppong', bites: 4 },
        { id: 'tangsuyuk', name: '미니 탕수육', price: 15, dish: 'tangsuyuk', bites: 4 }
      ]
    },
    caramel: {
      collab: false, signName: '카라멜커피',
      menu: [ { id: 'latte', name: '휘핑라떼', price: 50, dish: 'latte', bites: 4, drink: true } ],
      gift: { id: 'ecobag', name: '에코백' }          // 이달 첫 휘핑라떼 주문에 한 개. 달마다 사은품만 바꿔 다시 쓴다
    },
    bogeul: { collab: false, signName: '보글이네',                                  // 가상의 즉석떡볶이집. 값은 임시(prices에서 바꾼다)
      menu: [ { id: 'tteokbokki', name: '즉석떡볶이', price: 120, dish: 'tteokbokki', bites: 4, mixTurns: 3,
        mix: { verb: '끓이는 중', tip: '냄비 위에서 손가락을 둥글게 저어요', hint: '냄비를 누르고 손가락을 둥글게 저어 끓여요', done: '보글보글 다 끓었어요. 냄비를 누르면 한입 먹어요', aria: '끓이기' } } ] },
    samgye: { collab: false, signName: '삼계촌',                                    // 가상의 삼계탕집. 값은 임시(prices에서 바꾼다)
      menu: [ { id: 'samgyetang', name: '삼계탕', price: 150, dish: 'samgyetang', bites: 4 } ] },
    hanbok: { collab: false, signName: '오늘도 한복' },                             // 가상의 한복 대여점. 규칙은 placeRules.wear, 한복은 hanbokShop
    thousand: { collab: false, signName: '서촌 천원숍' },                         // 가상의 잡화점(실제 브랜드와 무관). 1단계는 간식 코너
    mart: { collab: false, signName: '서촌 편의점' },                             // 가상의 동네 편의점(실제 브랜드와 무관). 먹거리는 martGoods
    bakery: { collab: false, signName: '효녀빵집' },                                // 가상의 동네 빵집. 빵은 bakeryBreads, 값은 prices(임시값)
    /* 2026-12-09 실제 가게 두 곳: 이름 · 주소만 실제(공식 누리집 확인). 협업 · 제휴 아님. 게임 속 가상 가게(카라멜커피 · 살로만)와 따로 둔다 */
    camelcoffee: { collab: false, real: true, signName: '카멜커피 서촌점' },
    salomontr:   { collab: false, real: true, signName: '살로몬 트레일런 서울' },
    bath: { collab: false, signName: '서촌탕', oldNames: ['서촌 온탕', '온탕'] },   // 80년대 동네 목욕탕. 이전 기획 이름 ‘서촌 온탕’
    maru: { collab: false, signName: '서촌 마루' },                               // 가상의 한옥 한 채
    joyongsa: { collab: false, signName: '조용사' }                               // 가상의 작은 절(실제 사찰이 아니다)
  },

  /* 유리창 너머 작업 장면: 가게 앞으로 조금 내민 유리 진열창 안에서 주인이 일한다(일하기 → 잠깐 쉬기 → 고개 들어 인사).
     shop은 shops의 가게를 찾는 열쇠(협업 가게는 partner, 아니면 name). act: brew 커피 내리기, wok 웍 볶기, knead 빵 반죽 */
  windowWork: [
    { shop: 'caramel', act: 'brew',  plate: '핸드드립 커피', top: 0xf4f1ea, apron: 0x6b4a2e, hair: 0x3a2a22, bun: true },
    { shop: 'chinese', act: 'wok',   plate: '불맛 웍',       top: 0xf4f1ea, apron: 0xf4f1ea, hair: 0x2a2320, hat: 0xf7f3ea },
    { shop: 'bakery', act: 'knead', plate: '아침 반죽 중',   top: 0xf2e3c2, apron: 0x8a5a33, hair: 0x5a4a42, hat: 0xfff6e6, bun: true } ],
  /* 문을 열 수 있는 가게의 실내. 다음 가게(카라멜커피, 효녀빵집)도 여기에 한 덩어리씩 추가한다.
     좌표는 실내 원점 기준(x 오른쪽 +, z 안쪽 -). 문은 남쪽(z=0) 가장자리에 있다.
     주문·차감·착석·먹기는 통인 도시락과 같은 함수를 쓴다(game.js의 charge, startSit, 먹기 동작). */
  interiors: {
    /* 운동화 매장: 사직로 남쪽 면의 문 → 작은 매장 → 뒷벽 진열대 두 켤레 */
    salo: { partner: 'salo', kind: 'store', palette: 'store', origin: { x: -68.7, z: 540 }, street: { x: -69.756, z: 8.45, ax: -69.756, az: 7.6, lean: .2, ah: 0, exitH: Math.PI }, size: { w: 5.2, d: 4.6 }, doorX: -1.5, walk: [ { x1: -2.3, x2: 2.3, z1: -3.35, z2: -0.35 } ], seats: [], shelf: [ { x: -1.0, z: -4.2 }, { x: 1.0, z: -4.2 } ], clerk: { x: 0, z: -3.72, h: 0 } },
    adis: { partner: 'adis', kind: 'store', palette: 'store', origin: { x: -64.3, z: 600 }, street: { x: -65.356, z: 8.45, ax: -65.356, az: 7.6, lean: .2, ah: 0, exitH: Math.PI }, size: { w: 5.2, d: 4.6 }, doorX: -1.5, walk: [ { x1: -2.3, x2: 2.3, z1: -3.35, z2: -0.35 } ], seats: [], shelf: [ { x: -1.0, z: -4.2 }, { x: 1.0, z: -4.2 } ], clerk: { x: 0, z: -3.72, h: 0 } },
    nine: { partner: 'nine', kind: 'store', palette: 'store', origin: { x: -59.9, z: 660 }, street: { x: -60.956, z: 8.45, ax: -60.956, az: 7.6, lean: .2, ah: 0, exitH: Math.PI }, size: { w: 5.2, d: 4.6 }, doorX: -1.5, walk: [ { x1: -2.3, x2: 2.3, z1: -3.35, z2: -0.35 } ], seats: [], shelf: [ { x: -1.0, z: -4.2 }, { x: 1.0, z: -4.2 } ], clerk: { x: 0, z: -3.72, h: 0 } },
    chinese: {
      partner: 'chinese',                              // 간판 이름과 메뉴를 가져올 곳
      origin: { x: -93, z: 300 },                      // 실내를 놓아 둔 자리(바깥 길과 떨어진 곳)
      street: { x: -100.68, z: -1.45, ax: -100.68, az: -0.85, lean: -.36 },   // 길 쪽 문과 문 앞에 서는 자리(나올 때 여기로 돌아온다)
      size: { w: 6, d: 6 },
      doorX: -1.6,
      walk: [ { x1: -2.2, x2: 0.6, z1: -1.2, z2: -0.35 }, { x1: -0.45, x2: 0.6, z1: -5.1, z2: -0.35 } ],
      seats: [
        { id: 'c1', x: -1.0,  z: -2.5, h: -Math.PI / 2, ax: -0.4,  table: { x: -1.8,  z: -2.5 } },
        { id: 'c2', x: -1.0,  z: -4.4, h: -Math.PI / 2, ax: -0.4,  table: { x: -1.8,  z: -4.4 } },
        { id: 'c3', x: 0.95,  z: -2.2, h: Math.PI / 2,  ax: 0.55,  table: { x: 1.75,  z: -2.2 } }
      ],
      board: { x: -0.4, z: -5.95, ax: -0.2, az: -5.0 },            // 벽 메뉴판과 그 앞
      staff: {                                                      // 사장님
        home: { x: 1.75, z: -4.6, h: Math.PI / 2 },                // 대기 자리(물컵 정리)
        kitchen: { x: 1.75, z: -5.35 }, aisle: { x: 0.15, z: -4.95 },
        cookSec: 1.6, speed: 1.5, serveLine: '나왔습니다'
      }
    },
    gallery: {
      partner: 'gallery', kind: 'gallery',
      origin: { x: -56, z: 360 },
      street: { x: -56, z: -24.75, ax: -56, az: -23.4, lean: 0 },       // 자하문로4길 북쪽 면의 문. 나오면 이 골목 자리로 돌아온다
      size: { w: 7, d: 5.2 }, doorX: -1.9,
      walk: [ { x1: -3.1, x2: 3.1, z1: -1.5, z2: -0.35 }, { x1: -3.1, x2: 3.1, z1: -4.3, z2: -3.0 }, { x1: -3.1, x2: -1.4, z1: -4.3, z2: -0.35 }, { x1: 1.4, x2: 3.1, z1: -4.3, z2: -0.35 } ],
      seats: [ { id: 'g1', kind: 'view', label: '관람 벤치', x: -0.45, z: -2.25, h: Math.PI, ax: -0.45 , az: -1.45 }, { id: 'g2', kind: 'view', label: '관람 벤치', x: 0.45, z: -2.25, h: Math.PI, ax: 0.45, az: -1.45 } ]
    },
    /* 카라멜커피: 영화루와 같은 방 크기·자리 배치를 쓰고 가구와 메뉴만 다르다(주문·서빙·먹기 재사용) */
    caramel: {
      partner: 'caramel', palette: 'cafe', noSide: true,
      origin: { x: -93, z: 420 },
      street: { x: -93.18, z: 8.45, ax: -93.18, az: 7.6, lean: .36, ah: 0, exitH: Math.PI },   // 음식문화거리 남쪽 면의 문
      size: { w: 6, d: 6 }, doorX: -1.6,
      walk: [ { x1: -2.2, x2: 0.6, z1: -1.2, z2: -0.35 }, { x1: -0.45, x2: 0.6, z1: -5.1, z2: -0.35 } ],
      seats: [
        { id: 'k1', x: -1.0,  z: -2.5, h: -Math.PI / 2, ax: -0.4,  table: { x: -1.8,  z: -2.5 } },
        { id: 'k2', x: -1.0,  z: -4.4, h: -Math.PI / 2, ax: -0.4,  table: { x: -1.8,  z: -4.4 } },
        { id: 'k3', x: 0.95,  z: -2.2, h: Math.PI / 2,  ax: 0.55,  table: { x: 1.75,  z: -2.2 } }
      ],
      board: { x: -0.4, z: -5.95, ax: -0.2, az: -5.0 },
      staff: { home: { x: 1.75, z: -4.6, h: Math.PI / 2 }, kitchen: { x: 1.75, z: -5.35 }, aisle: { x: 0.15, z: -4.95 }, cookSec: 1.4, speed: 1.5, serveLine: '나왔습니다', top: 0x3f5a4a, apron: 0xc98a3a }
    },
    /* 실제 가게 두 곳의 게임 속 실내(shops33.js가 꾸미고 town37.js가 체험을 맡는다). 길 쪽 문은 효자로 · 자하문로10길(실측 지도 판) */
    camelcoffee: {
      partner: 'camelcoffee', palette: 'camel', noSide: true, selfServe: true,
      origin: { x: -69, z: 1020 },
      street: { x: -64.55, z: -110.4, ax: -63.1, az: -110.4, ah: -Math.PI / 2, exitH: Math.PI / 2 },   // 효자로 서쪽 면의 문(영추문 맞은편)
      size: { w: 7.2, d: 7 }, doorX: -2.4,
      walk: [ { x1: -2.1, x2: 2.85, z1: -4.85, z2: -0.35 }, { x1: -2.85, x2: -1.95, z1: -0.95, z2: -0.35 } ],   // 둘째: 문 안쪽 디딤(창가 바 앞)
      seats: [
        { id: 'w1', kind: 'cafe', label: '창가 자리', x: -2.45, z: -2.5, h: -Math.PI / 2, ax: -1.8 },
        { id: 'w2', kind: 'cafe', label: '창가 자리', x: -2.45, z: -4.2, h: -Math.PI / 2, ax: -1.8 }
      ],
      counter: { x: 1.9, z: -5.75, ax: 1.9, az: -4.6 }, barista: { x: 1.9, z: -6.45, h: 0 }
    },
    salomontr: {
      partner: 'salomontr', palette: 'trail', noSide: true, selfServe: true,
      origin: { x: -75, z: 1080 },
      street: { x: -75.3, z: -124.45, ax: -75.3, az: -125.5, ah: 0, exitH: Math.PI },   // 자하문로10길 남쪽 면의 문
      size: { w: 7.6, d: 9 }, doorX: -2.6,
      walk: [ { x1: -3.25, x2: 3.25, z1: -7.75, z2: -0.35 } ],
      seats: [],
      shelf: [ { x: -2.55, z: -8.45 }, { x: -0.85, z: -8.45 }, { x: 0.85, z: -8.45 }, { x: 2.55, z: -8.45 } ], clerk: { x: -3.0, z: -6.2, h: Math.PI / 2 },
      trail: [ { x: 2.3, z: -1.4, ground: 'wood' }, { x: 2.3, z: -3.2, ground: 'wood' }, { x: 2.55, z: -4.9, ground: 'soil' }, { x: 2.2, z: -6.6, ground: 'stone' }, { x: 0.3, z: -6.9, ground: 'stone' } ]
    },
    /* 오늘도 한복: 거울·옷걸이·계산대(반납 데스크). 앉는 자리와 차림표가 없다(selfServe). 입어 보기·빌리기·사기는 town18.js */
    hanbok: {
      partner: 'hanbok', palette: 'hanji', noSide: true, selfServe: true, rule: 'wear',
      origin: { x: -51, z: 960 },
      street: { x: -52.68, z: -1.45, ax: -52.68, az: -0.85, lean: -.3 },   // 사직로 북쪽 면의 문(4번 출구 서쪽)
      size: { w: 6, d: 6 }, doorX: -1.6,
      walk: [ { x1: -2.2, x2: 0.6, z1: -1.2, z2: -0.35 }, { x1: -0.45, x2: 0.6, z1: -5.1, z2: -0.35 } ],
      seats: [],
      mirror: { x: -1.5, z: -3.2, ax: -0.4, az: -3.2 }, counter: { x: 1.3, z: -4.6, ax: 0.5, az: -4.6 }, clerk: { x: 1.78, z: -4.6, h: -Math.PI / 2 },
      board: { x: -0.4, z: -5.95, ax: -0.2, az: -5.0 }
    },
    /* 보글이네: 같은 방 크기·자리 배치의 분식집. 식탁의 냄비를 저어 끓인 뒤 먹는 즉석떡볶이 */
    bogeul: {
      partner: 'bogeul', palette: 'snack', noSide: true,
      origin: { x: -75, z: 900 },
      street: { x: -76.98, z: -1.45, ax: -76.98, az: -0.85, lean: -.3 },   // 음식문화거리 북쪽 면의 문
      size: { w: 6, d: 6 }, doorX: -1.6,
      walk: [ { x1: -2.2, x2: 0.6, z1: -1.2, z2: -0.35 }, { x1: -0.45, x2: 0.6, z1: -5.1, z2: -0.35 } ],
      seats: [
        { id: 'g1', x: -1.0,  z: -2.5, h: -Math.PI / 2, ax: -0.4,  table: { x: -1.8,  z: -2.5 } },
        { id: 'g2', x: -1.0,  z: -4.4, h: -Math.PI / 2, ax: -0.4,  table: { x: -1.8,  z: -4.4 } },
        { id: 'g3', x: 0.95,  z: -2.2, h: Math.PI / 2,  ax: 0.55,  table: { x: 1.75,  z: -2.2 } }
      ],
      board: { x: -0.4, z: -5.95, ax: -0.2, az: -5.0 },
      staff: { home: { x: 1.75, z: -4.6, h: Math.PI / 2 }, kitchen: { x: 1.75, z: -5.35 }, aisle: { x: 0.15, z: -4.95 }, cookSec: 1.2, speed: 1.6, serveLine: '불 올려 드릴게요', top: 0xd9482f, apron: 0xfff3d6 }
    },
    /* 삼계촌: 같은 방 크기·자리 배치에 한옥풍 가구. 뚝배기 삼계탕 한 가지 */
    samgye: {
      partner: 'samgye', palette: 'hanji', noSide: true,
      origin: { x: -83, z: 840 },
      street: { x: -85.12, z: -1.45, ax: -85.12, az: -0.85, lean: -.3 },   // 음식문화거리 북쪽 면의 문
      size: { w: 6, d: 6 }, doorX: -1.6,
      walk: [ { x1: -2.2, x2: 0.6, z1: -1.2, z2: -0.35 }, { x1: -0.45, x2: 0.6, z1: -5.1, z2: -0.35 } ],
      seats: [
        { id: 's1', x: -1.0,  z: -2.5, h: -Math.PI / 2, ax: -0.4,  table: { x: -1.8,  z: -2.5 } },
        { id: 's2', x: -1.0,  z: -4.4, h: -Math.PI / 2, ax: -0.4,  table: { x: -1.8,  z: -4.4 } },
        { id: 's3', x: 0.95,  z: -2.2, h: Math.PI / 2,  ax: 0.55,  table: { x: 1.75,  z: -2.2 } }
      ],
      board: { x: -0.4, z: -5.95, ax: -0.2, az: -5.0 },
      staff: { home: { x: 1.75, z: -4.6, h: Math.PI / 2 }, kitchen: { x: 1.75, z: -5.35 }, aisle: { x: 0.15, z: -4.95 }, cookSec: 2.0, speed: 1.4, serveLine: '뜨거우니 조심하세요', top: 0xf4f1ea, apron: 0x3f5a4a }
    },
    /* 효녀빵집: 영화루·카라멜커피와 같은 방 크기·자리 배치. 가구와 메뉴만 다르다(주문·서빙·먹기 재사용) */
    bakery: {
      partner: 'bakery', palette: 'bakery', noSide: true, selfServe: true,   // selfServe: 앉아서 주문하는 가게가 아니다(차림표·서빙·그릇 없음). 진열대와 계산은 town17.js
      origin: { x: -91, z: 780 },
      street: { x: -92.88, z: -1.45, ax: -92.88, az: -0.85, lean: -.3 },   // 음식문화거리 북쪽 면의 문(유리창 작업 장면의 왼쪽)
      size: { w: 6, d: 6 }, doorX: -1.6,
      walk: [ { x1: -2.2, x2: 0.6, z1: -1.2, z2: -0.35 }, { x1: -0.45, x2: 0.6, z1: -5.1, z2: -0.35 } ],
      seats: [],
      shelf: [ { id: 'redbean', x: -1.1, z: -2.6 }, { id: 'saltbread', x: -1.1, z: -3.9 } ],   // 진열대의 빵 바구니(다가서는 자리는 통로 x -0.4)
      counter: { x: 1.3, z: -4.6, ax: 0.5, az: -4.6 }, clerk: { x: 1.78, z: -4.6, h: -Math.PI / 2 },
      board: { x: -0.4, z: -5.95, ax: -0.2, az: -5.0 },
      bench: { x: -87.6, z: -0.72 }                                         // 가게 앞 벤치(길가). 자리는 seats의 bb1
    },
    /* 서촌 편의점: 효녀빵집과 같은 방 틀. 진열대 세 칸과 계산대. 실제 편의점 브랜드와 무관한 가상 가게 */
    mart: {
      partner: 'mart', palette: 'mart', noSide: true, selfServe: true,
      origin: { x: -91, z: 840 },
      street: { x: -59.58, z: -1.45, ax: -59.58, az: -0.85, lean: -.3 },
      size: { w: 6, d: 6 }, doorX: -1.6,
      walk: [ { x1: -2.2, x2: 0.6, z1: -1.2, z2: -0.35 }, { x1: -0.45, x2: 0.6, z1: -5.1, z2: -0.35 } ],
      seats: [],
      shelf: [ { id: 'triangle', x: -1.1, z: -2.3 }, { id: 'hotbar', x: -1.1, z: -3.5 }, { id: 'steambun', x: -1.1, z: -4.7 } ],
      counter: { x: 1.3, z: -4.6, ax: 0.5, az: -4.6 }, clerk: { x: 1.78, z: -4.6, h: -Math.PI / 2 },
      board: { x: -0.4, z: -5.95, ax: -0.2, az: -5.0 },
      bench: { x: -56.3, z: -0.72 }
    },
    /* 서촌탕: 80년대 동네 목욕탕 탈의실 매점. 1단계는 매점과 탕 겉모습만(탕·찜질방 체험은 준비 중) */
    bath: {
      partner: 'bath', palette: 'bath', noSide: true, selfServe: true,
      origin: { x: -91, z: 900 },
      street: { x: -110.68, z: -1.45, ax: -110.68, az: -0.85, lean: -.3 },
      size: { w: 6, d: 6 }, doorX: -1.6,
      walk: [ { x1: -2.2, x2: 0.6, z1: -1.2, z2: -0.35 }, { x1: -0.45, x2: 0.6, z1: -5.1, z2: -0.35 } ],
      seats: [],
      shelf: [ { id: 'sikhye', x: -1.1, z: -2.3 }, { id: 'bathegg', x: -1.1, z: -3.5 }, { id: 'bananamilk', x: -1.1, z: -4.7 } ],
      counter: { x: 1.3, z: -4.6, ax: 0.5, az: -4.6 }, clerk: { x: 1.78, z: -4.6, h: -Math.PI / 2 },
      board: { x: -0.4, z: -5.95, ax: -0.2, az: -5.0 },
      bench: { x: -106.9, z: -0.72 }
    },
    /* 서촌 천원숍: 길 남쪽 면의 작은 잡화점. 1단계는 간식 코너(과자·사탕·초코바). 실제 잡화 체인과 무관한 가상 가게 */
    thousand: {
      partner: 'thousand', palette: 'thousand', noSide: true, selfServe: true,
      origin: { x: -91, z: 960 },
      street: { x: -55.56, z: 8.45, ax: -55.56, az: 7.6, lean: .2, ah: 0, exitH: Math.PI },
      size: { w: 6, d: 6 }, doorX: -1.6,
      walk: [ { x1: -2.2, x2: 0.6, z1: -1.2, z2: -0.35 }, { x1: -0.45, x2: 0.6, z1: -5.1, z2: -0.35 } ],
      seats: [],
      shelf: [ { id: 'cookie', x: -1.1, z: -2.3 }, { id: 'candy', x: -1.1, z: -3.5 }, { id: 'choco', x: -1.1, z: -4.7 } ],
      counter: { x: 1.3, z: -4.6, ax: 0.5, az: -4.6 }, clerk: { x: 1.78, z: -4.6, h: -Math.PI / 2 },
      board: { x: -0.4, z: -5.95, ax: -0.2, az: -5.0 },
      bench: { x: -52.7, z: 8.05 }
    },
    /* 서촌 마루: 대문 → 마당 → 마루. 하늘이 보이는 마당이라 밤낮이 그대로 든다 */
    maru: {
      partner: 'maru', kind: 'hanok', openAir: true,
      origin: { x: -131.5, z: 480 },
      street: { x: -131.5, z: -72.5, ax: -131.5, az: -71.2, lean: 0 },   // 서촌 안쪽 골목 끝의 대문
      size: { w: 9, d: 8 }, doorX: 0,
      walk: [ { x1: -3.7, x2: 3.7, z1: -4.25, z2: -0.35 } ],
      seats: [ { id: 'm1', kind: 'maru', label: '마루', x: -0.95, z: -4.72, h: 0, ax: -0.95, az: -4.1 }, { id: 'm2', kind: 'maru', label: '마루', x: 0.95, z: -4.72, h: 0, ax: 0.95, az: -4.1 } ],
      soban: { x: 0, z: -5.05 }, lamp: { x: 2.9, z: -2.4 }
    },
    /* 조용사: 일주문 → 연등 마당 → 마루. 서촌 마루와 같은 틀(열린 마당, 마루 자리)을 쓴다 */
    joyongsa: {
      partner: 'joyongsa', kind: 'hanok', openAir: true,
      origin: { x: -49.8, z: 720 },
      street: { x: -49.8, z: 17.45, ax: -49.8, az: 16.0, lean: 0, ah: 0, exitH: Math.PI },   // 골목 남쪽 끝의 일주문
      size: { w: 9, d: 8 }, doorX: 0,
      walk: [ { x1: -3.7, x2: 3.7, z1: -4.25, z2: -0.35 } ],
      seats: [ { id: 'j1', kind: 'maru', label: '마루', x: -0.95, z: -4.72, h: 0, ax: -0.95, az: -4.1 }, { id: 'j2', kind: 'maru', label: '마루', x: 0.95, z: -4.72, h: 0, ax: 0.95, az: -4.1 } ],
      desk: { x: 0, z: -5.05 }, lamp: { x: 2.9, z: -2.4 }, pagoda: { x: -2.9, z: -2.3 }
    }
  },
  /* 조용사의 한 문장(하루 한 문장, 한국 시간 기준). src가 있으면 옛 글의 원문(orig)·읽기(read)를 보여 주고, 따라 쓰는 글(line)은 한국이랑이 쓴 풀이다.
     src가 없으면 한국이랑이 직접 쓴 "조용사의 한 문장"이다. 출전을 확인한 글만 src를 붙인다(확인: 한국민족문화대백과 '자경문' 항목의 열 가지 경책) */
  temple: {
    lines: [
      { id: 'own1', line: '숨 한 번 고르고 천천히 걸어요' },
      { id: 'jg3', src: '야운 스님 《자경문》 · 《초발심자경문》에 실린 글', orig: '口無多言 身不輕動', read: '구무다언 신불경동', line: '말은 줄이고 몸가짐은 차분하게' },
      { id: 'own2', line: '급한 마음은 문 앞에 두고 와요' },
      { id: 'own3', line: '조용히 앉으면 바람 소리가 들려요' },
      { id: 'jg9', src: '야운 스님 《자경문》 · 《초발심자경문》에 실린 글', orig: '勿說他人過失', read: '물설타인과실', line: '남의 허물은 말하지 않아요' },
      { id: 'own4', line: '따뜻한 밥 한 끼에 고마워해요' },
      { id: 'own5', line: '느리게 써도 끝까지 가면 돼요' },
      { id: 'jg10', src: '야운 스님 《자경문》 · 《초발심자경문》에 실린 글', orig: '居衆中心常平等', read: '거중중심상평등', line: '여럿이 있어도 마음은 고르게' },
      { id: 'own6', line: '오늘 본 것 하나를 오래 기억해요' },
      { id: 'own7', line: '지나온 골목에도 등이 켜져 있어요' }
    ]
  },

  /* ================= 실측 지도 미리보기(2026-12-07 조사, 조사표 seochon/RESEARCH.md) =================
     on: 켜면 아래대로 바꾼다(끄면 예전 게임 속 가게로 돌아간다).
     hide: 실제 대응처를 확인하지 못한 가상 가게(간판·문·지도 검색·창가 장면을 숨기고 빈 가게 건물만 남긴다).
     exteriorOnly: 실제 장소라 겉모습·간판만 두고 실내 체험 문은 잠근다(실제 제휴·운영 체험으로 오해하지 않게).
     marketHide: 시장 안 자리를 확인하지 못한 시장 가게.
     jogyesa.gate: 조계사 일주문 자리(우정국로 서쪽, 동쪽을 본다). 예전 ‘조용사’ 골목 모형을 통째로 돌려 옮긴다 */
  realMap: {
    on: true,
    hide: ['소주마을', '서촌다락집'],   /* 2026-12-10 대표 지시로 빵집·중국집·카페·한복·분식·삼계탕·운동화·서촌 마루를 다시 연다(가게마다 들어가기→사기→나오기 확인 뒤) */
    exteriorOnly: [],   // 대림미술관 · 조계사 실내 체험(전시 · 필사 · 목탁)을 연다(2026-12-10 대표 요청: 기존 체험은 빼지 않는다)
    marketHide: ['mandu', 'gangjeong'],
    rename: { gallery: '대림미술관', joyongsa: '조계사', chinese: '한국이랑 반점' },   // chinese: 게임 속 중국집. 실제 영화루(자하문로7길, 겉모습만)와 헷갈리지 않게 실측 지도에서는 지어낸 이름으로
    jogyesa: { gate: { x: 71.9, z: 20 }, old: { x: -49.8, z: 17.45 }, lane: .7 },   // 일주문은 우정국로 서쪽 보도에 바로 붙어 있다(OSM: 일주문과 대로 사이에 골목 없음). 2026-12-08 골목 깊이 2.2 → 0.7
    /* 율곡로 동쪽(2026-12-08 OpenStreetMap 대조). 실제 동서 위치를 게임 율곡로에 옮겼다: 동십자각(실제 x 27) → 게임 48.6, 안국역 사거리(실제 96.8) → 게임 98, 사이는 같은 비율(0.708).
       남북은 곧게 편 게임 율곡로를 기준으로 같은 비율로 줄였다. 이번 범위는 두 길뿐: 안국동사거리에서 북쪽 감고당길(열린송현녹지광장 옆)과 남쪽 우정국로(조계사 일주문 앞).
       강아지런의 가상 골목(삼청로 → 삼청동 → 북촌 한 바퀴)은 실제 길과 달라서 이 미리보기에서는 뺐다 */
    /* 2026-12-10 강아지런을 실측 지도의 실제 길로(가상 골목 대신). 달린 길은 오른쪽을 보는 강아지 얼굴(가회동 한옥길이 귀, 계동길이 코, 율곡로가 목줄). 광화문 → 율곡로 → 동십자각 → 삼청로(경복궁 동쪽 담) → 북촌로5가길 → 정독도서관 앞 →
       북촌로5길 → 가회동 한옥길(귀) → 북촌로 → 계동길(코) → 북촌로 → 안국역 → 율곡로 → 광화문. 모두 data.walk의 실측 길 위(scr, bc5a, bc5b, hok, bkr, gyd, yul) */
    dogrun: {
      cps: [
        { x: 0, z: 3.5, r: 2.8, name: '광화문 앞' }, { x: 52.2, z: 3.5, r: 2.8, name: '동십자각 · 목' }, { x: 52.2, z: -60, r: 2.6, name: '삼청로 · 뒤통수' },
        { x: 74.7, z: -108, r: 2.8, name: '정독도서관 앞 · 정수리' }, { x: 106, z: -130, r: 2.6, name: '가회동 한옥길 · 귀' }, { x: 116, z: -64, r: 2.6, name: '계동길 · 코' },
        { x: 98, z: 3.5, r: 2.8, name: '안국역 · 턱' }, { x: -3.0, z: 28.2, r: 3, name: '광화문광장 복귀' }   // 복귀점은 출발 깃발 서쪽: 예전 자리(-1.6, 28.4)는 깃발 옆 막힌 칸이라 크루와 같이 가도 닿지 않았다
      ],
      path: [[0, 14], [0, 3.5], [52.2, 3.5], [52.2, -60], [52.2, -108], [74.7, -108], [98, -108], [106, -108], [106, -132], [106, -108], [98, -108], [98, -64], [118, -64], [98, -64], [98, 3.5], [52.2, 3.5]],
      cpAt: [1, 2, 3, 5, 8, 12, 14, 15],
      eyes: [[86, -82, 3], [118, -64, 2.4]],   // 실제 길로는 강아지 얼굴(오른쪽을 보고 귀가 선 모양)이 된다: 눈, 코
      real: '방송에 소개된 광화문 강아지 모양 러닝 코스를 참고했어요. 실측 지도에서는 광화문 → 율곡로 → 삼청로 → 정독도서관 → 가회동 → 계동길 → 북촌로 → 안국역 → 광화문으로 실제 길을 따라 달려요(거리는 줄였어요).'
    },
    east: {
      yulEnd: 101.4,                     // 율곡로는 안국역 사거리(북촌로) 바로 동쪽까지
      cross: 74.6,                       // 안국동사거리(OSM 37.5759, 126.9829): 남쪽 우정국로, 북쪽 감고당길(율곡로3길)
      walk: [
        { id: 'gmg', name: '감고당길 · 열린송현녹지광장 옆', x1: 72.8, x2: 76.6, z1: -15.2, z2: -0.8, f: 0 },   // 실제로는 북북서로 조금 기운다. 왼편(서쪽)이 공원, 오른편이 서울공예박물관
        { id: 'ujg', name: '우정국로 · 조계사 쪽', x1: 72.6, x2: 76.6, z1: 7.5, z2: 23.6, f: 2 }                 // 조계사 일주문(우정국로 55)은 길 서쪽에서 동쪽을 본다
      ],
      park: { x1: 55.2, x2: 72.3, z1: -16.6, z2: -1.5 },     // 열린송현녹지광장(OSM way 424080008): 율곡로 북쪽, 동십자각·삼청로 동쪽부터 감고당길 서쪽까지
      museum: { x1: 77.2, x2: 83.6, z1: -16.4, z2: -3.4 },   // 서울공예박물관(OSM way 237615585): 감고당길 동쪽
      stubs: [ { name: '삼청로', x1: 50.2, x2: 54.2, z2: -1.6, z1: -13, note: '이번 미리보기 범위 밖' },          // 동십자각 옆에서 북쪽(경복궁 동쪽 담)
               { name: '북촌로', x1: 95.6, x2: 100.4, z2: -1.6, z1: -21, note: '이번 미리보기 범위 밖 · 북촌은 감고당길로' } ],   // 안국역 사거리에서 북북서
      exits: [ { no: 1, x: 84.7, z: -2.6, side: -1, sub: '서울공예박물관' }, { no: 2, x: 93.0, z: -2.6, side: -1, sub: '북촌로 · 헌법재판소' },
               { no: 6, x: 83.4, z: 9.6, side: 1, sub: '조계사 · 송현공원' } ],   // OSM 출구: 1·6번은 안국동사거리 동쪽(율곡로 북·남), 2번은 북촌로 서쪽
      hanok: [[90.2, -8.8, 7.6, 10.4], [103.8, -13, 6, 12], [106, -6, 8, 8], [80.4, -22, 6.4, 7], [100, -29.5, 8, 4], [79, -37, 10, 6], [70, -38, 30, 6], [116, -28, 6, 20]],
      bldgs: [[40, 14.5, 16, 10, 12, 0xd6d2c8], [64.8, 12.1, 9.6, 5, 9, 0xd9d0bf], [79.6, 13.2, 4.8, 5.6, 12, 0xc9cfd3], [80.4, 22, 6.4, 8, 8, 0xd6d2c8], [88.8, 13.6, 6.4, 6.4, 10, 0xd6d2c8], [97, 14.5, 9, 10, 14, 0xc9cfd3], [64.5, -22.6, 13, 6.4, 6, 0xd9d0bf]],
      trees: [[92, -47, 1], [112.5, -40, 1.1], [45, -2.6, .9], [85.2, -24, .8]],
      night: [[20, 3.5, 2.2], [36, 3.5, 2.2], [52, 3.5, 2.2], [64, 3.5, 2.2], [74.6, 3.5, 2.6], [86, 3.5, 2.2], [96, 3.5, 2.2], [74.7, -5.5, 1.8], [74.7, -11.5, 1.8], [74.6, 13, 1.8], [74.6, 19.4, 1.8]]
    },
    /* 실제 가게 겉모습(town21.js가 짓는다). face: 간판이 보이는 쪽. since: 확인한 업력 */
    shops: [
      { id: 'tosok',    name: '토속촌 삼계탕', since: '1983', x: -80.4, z: -14.1, face: 'E', w: 3.6, style: 'hanok', wall: 0xefe6d2, trim: 0x5f3f2b, sign: [0x3b2a20, 0xf1d9a0] },
      { id: 'daeo',     name: '대오서점',     since: '1951', x: -112.45, z: -33.6, face: 'W', w: 3.0, style: 'hanok', wall: 0xe9dcc0, trim: 0x6b4a33, sign: [0x2a3b31, 0xf1e6cf] },
      { id: 'yeonghwa', name: '영화루',       since: '1970년대', x: -119.25, z: -38.5, face: 'E', w: 3.6, style: 'flat', wall: 0xe9dcc6, trim: 0x9c2b22, sign: [0xa3261d, 0xf6d98a] },
      { id: 'hyoja',    name: '효자베이커리', since: '1980년대', x: -112.45, z: -54.5, face: 'W', w: 3.6, style: 'flat', wall: 0xf2e3c2, trim: 0x8a5a33, sign: [0x8a5a33, 0xfff3d6] },
      { id: 'daiso',    name: '다이소 경복궁역점', x: -57.6, z: -7.75, face: 'S', w: 5.2, style: 'flat', wall: 0xf4f1ea, trim: 0xd9302c, sign: [0xd9302c, 0xffffff] },
      /* 2026-12-10 올리브영 경복궁역점(자하문로 9, OSM node 13955983251): 자하문로 서쪽. 게임은 2번 출구 남쪽 보도 옆(실제는 2번 출구 북쪽 약 50m). 간판은 글자만(로고 없음) */
      { id: 'oliveyoung', name: '올리브영 경복궁역점', x: -70.55, z: -5.4, face: 'E', w: 4.4, style: 'flat', wall: 0xf4f1ea, trim: 0xd8cbb7, sign: [0x5d7a2a, 0xffffff] }
    ],
    /* 따릉이 대여소(서울시 공공자전거 실시간 대여소 목록에서 확인한 이름·번호). 게임 속 자리는 가까운 길가로 당겼다 */
    bikeStations: [
      { no: 303, name: '광화문역 1번출구 앞', x: -8.0, z: 47.4, game: true },
      { no: 301, name: '경복궁역 7번출구 앞', x: -79, z: 7.4, h: 0 },
      { no: 4721, name: '통인시장 정자', x: -118.3, z: -47.5, h: Math.PI / 2 },
      { no: 3407, name: '안국동사거리(신)', x: 89.2, z: 7.4, h: 0 }
    ],
    /* 2026-12-08 밤: 막혀 있던 길 끝을 실제 지도(OpenStreetMap)처럼 잇는다(town27.js가 짓는다).
       궁 안이 1칸 약 4.5m라서 새 길도 그 비율에 맞췄다: 청와대로(효자동삼거리 → 팔판동삼거리) 실제 약 513m → 114칸,
       효자로(자하문로4길 → 효자동삼거리) 약 680m → 약 150칸, 감고당길(안국동사거리 → 정독도서관) 약 450m → 약 110칸.
       경회루 연못 서쪽이 자하문로 가까이까지 와 있어서, 효자로는 궁 서남쪽 모퉁이(창성동 골목)에서 한 번 꺾인다(실제는 곧은 길) */
    links: {
      jahaN: -60,          // 자하문로 북쪽 끝: 창성동 골목까지
      gmgN: -110,          // 감고당길 북쪽 끝: 정독도서관 앞까지
      shift: { dx: -48.1, dz: -77.75, x: -150.5, z1: -100, z2: -40 },   // 2026-12-10 실측 서촌: 옥인길 끝(수성동계곡 입구)으로. 예전 값 dx -24   // 수성동계곡·인왕산 묶음을 서쪽으로(옥인길이 실제 비율만큼 길어진다: 약 430m → 64칸)
      walk: [
        { id: 'cs',   name: '창성동 골목 · 효자로 길목', x1: -70.4, x2: -47.9, z1: -60, z2: -56, f: -1 },
        { id: 'hyS',  name: '효자로 · 경복궁 서쪽 담', x1: -51.6, x2: -47.9, z1: -60, z2: -.8, f: 0 },
        { id: 'hyN',  name: '효자로 · 경복궁 서쪽 담', x1: -63.6, x2: -59.7, z1: -199, z2: -56, f: 0 },
        { id: 'zh10', name: '자하문로10길', x1: -80.4, x2: -63.4, z1: -126.7, z2: -124.3, f: -1 },   // 2026-12-09 OSM way 221435152: 효자로에서 서쪽으로. 살로몬 트레일런 서울(통의동 4)이 골목 남쪽(게임은 앞 17칸만)
        { id: 'cwr',  name: '청와대로', x1: -63.6, x2: 54.2, z1: -200, z2: -195.6, f: -1 },
        { id: 'fnt',  name: '청와대 앞 분수대 광장', x1: -80, x2: -63.4, z1: -207, z2: -195.8, f: 0 },
        { id: 'cwf',  name: '청와대 정문 앞', x1: -20, x2: 0, z1: -207, z2: -199.8, f: 0 },
        { id: 'scr',  name: '삼청로 · 경복궁 동쪽 담', x1: 50.2, x2: 54.2, z1: -200, z2: -.8, f: 0 },
        { id: 'bc5a', name: '북촌로5가길 · 정독도서관 가는 길', x1: 50.2, x2: 76.6, z1: -110, z2: -106, f: -1 },
        { id: 'bc5b', name: '북촌로5길 · 정독도서관 앞', x1: 72.8, x2: 110, z1: -110, z2: -106, f: -1 },
        { id: 'bkr',  name: '북촌로', x1: 95.6, x2: 100.4, z1: -110, z2: -.8, f: 0 },
        { id: 'gyd',  name: '계동길 · 북촌문화센터', x1: 100.2, x2: 124, z1: -66, z2: -62, f: -1 },
        { id: 'hok',  name: '북촌 한옥길(가회동)', x1: 104, x2: 108, z1: -134, z2: -106, f: 0 },
        { id: 'ybs',  name: '윤보선길 · 헌법재판소 옆', x1: 86.8, x2: 90.0, z1: -107, z2: -0.8, f: 0 },   // 2026-12-09 OSM way 181438164: 안국역 1번 출구 옆 율곡로 → 북쪽 북촌로5길(실제는 북북서로 약 17° 기울고 끝에서 동쪽으로 꺾인다)
        { id: 'cbd',  name: '체부동 골목', x1: -105.2, x2: -102.8, z1: -40.2, z2: -.8, f: 0 },
        { id: 'og1',  name: '옥인1길 · 박노수미술관', x1: -160, x2: -129.8, z1: -75.6, z2: -71.6, f: 1 },
        { id: 'og1n', name: '옥인1길', x1: -160, x2: -156, z1: -75.6, z2: -60.8, f: 2 }
      ],
      /* 실제 장소(겉모습만, 안에는 못 들어간다). face: 정면이 보는 쪽 */
      sites: [
        { id: 'boan',    name: '보안여관', note: '옛 여관 건물 · 지금은 전시 공간', x: -67.0, z: -120, w: 5.4, d: 6, h: 4.2, face: 'E', style: 'old' },   // 2026-12-09 OSM: 영추문 맞은편은 카멜커피 서촌점, 보안여관은 그 북쪽 약 36m
        { id: 'sarang',  name: '청와대 사랑채', x: -71.8, z: -176, w: 11, d: 12, h: 5.5, face: 'E', style: 'hall' },
        { id: 'leesang', name: '이상의 집', note: '시인 이상이 어린 시절을 보낸 집터', x: -99.8, z: -16.5, w: 4.6, d: 5, h: 2.6, face: 'W', style: 'hanok' },
        { id: 'hong',    name: '체부동 홍종문 가옥', x: -99.8, z: -29, w: 5, d: 6, h: 2.6, face: 'W', style: 'hanok' },
        { id: 'parkns',  name: '박노수미술관', note: '옥인1길 34 · 1930년대 문화주택', x: -146, z: -80.6, w: 7, d: 7, h: 5.2, face: 'S', style: 'villa' },
        { id: 'sangchon', name: '상촌재', note: '서촌 한옥 문화공간', x: -131.5, z: -78.4, w: 9.6, d: 5.4, h: 2.6, face: 'S', style: 'hanok', keep: true },
        { id: 'mmca',    name: '국립현대미술관 서울관', x: 63, z: -66, w: 14, d: 18, h: 5.6, face: 'W', style: 'modern' },
        { id: 'jeongdok', name: '정독도서관', x: 75, z: -121, w: 22, d: 10, h: 7, face: 'S', style: 'library' },
        { id: 'bcc',     name: '북촌문화센터', note: '계동길 37 · 한옥', x: 113, z: -71.6, w: 9, d: 6.4, h: 2.4, face: 'S', style: 'hanok' },
        /* 윤보선길 양옆(town32.js가 겉모습을 짓는다). 서쪽 덕성여고, 동쪽 헌법재판소(뒤편) · 윤보선가 */
        { id: 'ccourt',   name: '헌법재판소', note: '정문은 동쪽 북촌로 15 · 이쪽은 뒤편', x: 92.8, z: -61, w: 34, d: 4.8, h: 6.4, face: 'W', keep: true },
        { id: 'deoksung', name: '덕성여자고등학교', x: 81.8, z: -62, w: 36, d: 9.2, h: 6, face: 'E', keep: true },
        { id: 'yunbo',    name: '안국동 윤보선가', note: '사적 · 지금도 사람이 사는 집(공개 여부 확인 중)', x: 92.8, z: -96.6, w: 15, d: 4.8, h: 2.9, face: 'W', keep: true }
      ],
      /* 경복궁 바깥 담과 문(실제 순서: 서쪽 영추문, 북쪽 신무문, 동쪽 건춘문). 관람 입구는 광화문 쪽 하나(게임) */
      wall: { west: -59.2, north: -190.6, east: 48.6, sw: { x: -47.6, z: -60.4 } },
      gates: [ { id: 'yeongchu', name: '영추문', x: -57.3, z: -112, face: 'W' }, { id: 'sinmu', name: '신무문', x: -10, z: -190.6, face: 'N' }, { id: 'geonchun', name: '건춘문', x: 47.7, z: -96, face: 'E' } ],   // 축대 바깥면이 걷는 길에 걸치지 않게 담 안쪽으로 조금
      bluehouse: { gate: { x: -10, z: -207.6 }, main: { x: -10, z: -246 } },
      /* 흥례문 앞마당(광화문과 흥례문 사이): 게임 지도에서는 두 문이 붙어 있어 따로 떨어진 마당으로 짓는다(실내처럼 문으로 오간다, town28.js).
         실제 순서: 광화문 → 앞마당(동쪽 매표소 · 서쪽 국립고궁박물관 가는 계단) → 흥례문 → 영제교. 마당 크기는 실제 약 180m × 100m를 1칸 4.5m로 줄여 48 × 21칸 */
      forecourt: { x: 0, z: 1200 },
      /* 덕수궁(광화문광장 남쪽 끝에서 세종대로 약 750m ≈ 170칸). 한 바퀴: 세종대로 → 대한문 → 돌담길(서) → 정동길(북) → 새문안로(동) → 광장.
         궁 안은 대한문 → 금천교 → 중화문 · 중화전, 서쪽 석조전, 북쪽 함녕전. 실제 크기와 거리는 줄였다(겉모습만) */
      /* 교보문고 광화문: 광장 동쪽 차도 건너 교보생명빌딩(세종로 사거리 북동쪽 모퉁이) 지하. 안은 떨어진 자리(in)에 짓고 문으로 오간다 */
      kyobo: { door: { x: 25.3, z: 59.4 }, in: { x: 0, z: 1500 } },
      deoksu: { gate: { x: -17, z: 238 }, wall: { x1: -98, x2: -17, z1: 188, z2: 255.5 } },
      fountain: { x: -72, z: -201.4 }
    }
  },

  /* 통인시장 덩어리를 자하문로 서쪽(실제 방향)으로 옮긴 거리. 시장 안 좌표(반찬·식탁·좌판)는 예전 값 그대로 두고 파일 끝에서 한 번에 옮긴다 */
  market: { dx: -12.6, dz: -125.8 },   // 2026-12-10 실측 서촌(seochon-remap.js): 자하문로15길 18, 시장 골목 동쪽 입구가 자하문로에 닿는다. 예전 축소판 값 { dx: 28, dz: -48.5 }

  /* 통인시장 가게: 실제 상호(참고용, 화면에 쓰지 않음)와 게임 속 가상 간판을 구분한다. 협업하면 signName만 바꾼다. 값은 게임 초안.
     locationVerified: 실제 시장 안 자리를 확인했는지. 확인한 곳만 실제 자리에 맞췄다. */
  marketShops: [
    { id: 'chicken',   realName: '중앙전주반찬',           signName: '중앙전주반찬',       item: '닭강정',          price: 8, pieces: 5, x: -122.5, side: 'S', open: true,  takeout: true, color: '#9c4a1f', locationVerified: false },
    { id: 'tteokshop', realName: '원조정할머니기름떡볶이', signName: '원조정할머니기름떡볶이', item: '고추장·간장 떡볶이', price: 6, stall: 'tteok',             open: false, locationVerified: true, note: '동쪽 정문으로 들어가 초입 왼쪽' },
    { id: 'mandu',     realName: '설야',                   signName: '눈밤만두',           item: '김치·부추만두',     price: 7, x: -125,   side: 'N', open: false, locationVerified: false },
    { id: 'gangjeong', realName: '도깨비한과강정',         signName: '장난도깨비 강정',     item: '오란다·씨앗강정',   price: 5, x: -126.6, side: 'S', open: false, locationVerified: false }
  ],
  maxBags: 3,
  /* 군고구마·군밤 포장마차(광화문광장 입장 지점 바로 오른쪽 옆, 조금 남쪽). 가상의 가게다. 값·개수는 여기서 바꾼다.
     스케이트장 서쪽 길(x 2.15, z 41.7까지)을 막지 않게 그보다 남쪽에 둔다.
     look: 봉투를 열었을 때 보이는 먹거리의 색과 크기, unit: 세는 말 */
  yamCart: { x: 7.0, z: 43.0,   /* 12-10 대표: 광장 가운데에서 동쪽 인도 끝으로 */ name: '군고구마 · 붕어빵', line: '고구마 방금 나왔어요. 붕어빵도 따뜻해요.' },   // 2026-12-10 대표: 붕어빵 포장마차와 한 매대·한 상인으로 합침
  /* 붕어빵 포장마차(군고구마 포장마차 바로 왼쪽, 가상의 가게). 값·개수는 cartFoods의 cart: 'fish' 줄에서 바꾼다 */
  fishCart: null,   // 2026-12-10 군고구마 매대로 합침(town19.js는 이 값이 없으면 아무것도 만들지 않는다)
  /* 오늘도 한복: 거울 앞에서 입어 보기는 무료. 빌리기·사기를 누를 때 한 번만 차감. 값은 prices의 임시값 */
  hanbokShop: { items: ['saekdong', 'dopo', 'dahong', 'nam'], rent: 30, buy: 200 },
  /* 한복집에서 바꾸는 머리(가발)·신발·장신구. 거울 앞에서 써 보기는 무료, 마음에 들면 한 번 사서(냥) 계속 쓴다. price 0은 처음부터 가진 것 */
  wardrobe: {
    hair: { label: '머리', items: [ { id: 'short', name: '짧은 머리', price: 0 }, { id: 'curly', name: '곱슬 가발', price: 40 }, { id: 'bob', name: '단발 가발', price: 40 }, { id: 'braid', name: '댕기 머리', price: 50 } ] },
    shoe: { label: '신발', items: [ { id: 'white', name: '흰 고무신', price: 0, col: 0xf7f3ea }, { id: 'black', name: '검정 고무신', price: 30, col: 0x2a2a2e }, { id: 'red', name: '다홍 꽃신', price: 50, col: 0xc8456b }, { id: 'blue', name: '쪽빛 꽃신', price: 50, col: 0x34507a } ] },
    acc:  { label: '장신구', items: [ { id: 'none', name: '장신구 없음', price: 0 }, { id: 'norigae', name: '노리개', price: 40 }, { id: 'jumeoni', name: '복주머니', price: 30 }, { id: 'nambawi', name: '남바위', price: 50 } ] }
  },
  /* 효녀빵집 진열대의 빵: 트레이에 담아 한 번에 계산하면 빵마다 종이봉투 하나(통인시장 닭강정과 같은 봉투 규칙). 값은 prices의 임시값 */
  /* 서촌 편의점 진열대: 바구니에 담아 한 번에 계산하면 먹거리마다 종이봉투 하나 */
  /* 서촌탕 매점 진열대 */
  /* 서촌 천원숍 간식 코너 */
  thousandGoods: [
    { id: 'cookie', item: '과자',   price: 15, pieces: 4, unit: '개', color: '#c98a3a', look: { col: [0xd9a04e, 0xc98a3a], s: [.05, .02, .05] } },
    { id: 'candy',  item: '사탕',   price: 10, pieces: 3, unit: '알', color: '#d9483a', look: { col: [0xe2503f, 0xf2c14e], s: [.035, .035, .035] } },
    { id: 'choco',  item: '초코바', price: 15, pieces: 2, unit: '입', color: '#5a3a2a', look: { col: [0x5a3a2a, 0x8a5a43], s: [.07, .025, .035] } } ],
  bathGoods: [
    { id: 'sikhye',     item: '식혜',         price: 20, pieces: 3, unit: '모금', color: '#c9a877', look: { col: [0xe9dcc0, 0xd9c79a], s: [.05, .05, .05] } },
    { id: 'bathegg',    item: '맥반석 계란',  price: 15, pieces: 2, unit: '입', color: '#8a5a33', look: { col: [0xc9a56a, 0xb48a4e], s: [.045, .055, .045] } },
    { id: 'bananamilk', item: '바나나우유',   price: 25, pieces: 3, unit: '모금', color: '#e2b33c', look: { col: [0xf6e08a, 0xf2d26a], s: [.05, .06, .05] } } ],
  martGoods: [
    { id: 'triangle', item: '삼각김밥', price: 25, pieces: 2, unit: '입', color: '#26331f', look: { col: [0xf4f1ea, 0x26331f], s: [.06, .04, .05] } },
    { id: 'hotbar',   item: '핫바',     price: 20, pieces: 3, unit: '입', color: '#a8642a', look: { col: [0xd9833a, 0xc2702f], s: [.07, .03, .035] } },
    { id: 'steambun', item: '호빵',     price: 25, pieces: 2, unit: '입', color: '#8a5a33', look: { col: [0xf6e7c1, 0xe9d3a0], s: [.06, .045, .06] } } ],
  bakeryBreads: [
    { id: 'redbean',   item: '단팥빵', price: 30, pieces: 2, unit: '쪽', color: '#8a5a33', look: { col: [0xb5762f, 0x6b3a2a], s: [.05, .036, .05] } },
    { id: 'saltbread', item: '소금빵', price: 35, pieces: 2, unit: '쪽', color: '#8a5a33', look: { col: [0xd9a04e, 0xe2b062], s: [.06, .034, .04] } } ],
  cartFoods: [
    { id: 'yam',      item: '군고구마', price: 30, pieces: 2, unit: '쪽', color: '#7a3b4a', steam: true, look: { col: [0xf2c14e, 0xf5cf6a], s: [.05, .04, .075] } },
    { id: 'chestnut', item: '군밤',     price: 25, pieces: 5, unit: '알', color: '#6b3f24', look: { col: [0x7a4a26, 0x8a5a33], s: [.032, .03, .032] } },
    { id: 'bungeo',   cart: 'fish', item: '붕어빵', price: 20, pieces: 3, unit: '마리', color: '#a8642a', look: { col: [0xd99a4a, 0xc9863a], s: [.075, .026, .04] } } ],

  /* 통의동 전시관의 자체 제작 전시 */
  artworks: [
    { id: 'a1', x: -2.4, title: '광화문 아침빛',     text: '해가 막 올라올 때 문루 기와 끝에 걸리는 옅은 주황빛이에요. 광장이 아직 조용한 시간입니다.' },
    { id: 'a2', x: -0.8, title: '시장 천막의 붉은빛', text: '통인시장 줄무늬 천막을 통과한 낮 햇빛이에요. 반찬 위로 붉은 그늘이 내려앉습니다.' },
    { id: 'a3', x: 0.8,  title: '비 온 골목',        text: '비가 그친 서촌 골목 바닥에 간판 불빛이 길게 번진 모습이에요.' },
    { id: 'a4', x: 2.4,  title: '서촌탕 창의 저녁빛',   text: '동네 목욕탕 타일 벽과 김 서린 창으로 들어오는 저녁 해예요.' }
  ],

  /* 가이드 검색: 게임 속 장소(game)와 실제 장소 안내(real)를 구분해서 보여 준다. at은 입구 앞 자리 */
  places: [
    { id: 'gallery', major: true, name: '대림미술관', keys: ['대림미술관', '미술관', '통의동', '자하문로4길', '전시'], desc: '자하문로4길 21(통의동). 문으로 들어가면 게임 속 전시실을 둘러볼 수 있어요(실제 전시와 달라요). 실제 전시 일정은 미술관 공식 안내를 확인하세요', at: { x: -56, z: -23.4, h: Math.PI },
      real: { name: '대림미술관', text: '실제 대림미술관은 서울 종로구 자하문로4길 21(통의동). 경복궁역 3번 출구에서 자하문로를 따라 북쪽으로 가다 자하문로4길로 오른쪽(동쪽)으로 들어가요.' } },
    { id: 'market', major: true, name: '통인시장', keys: ['통인시장', '시장', '도시락', '반찬', '닭강정', '떡볶이', '포장', 'Tongin Market', 'market'], desc: '반찬 세 가지 도시락 10냥, 닭강정 포장 8냥', at: { x: -74.5, z: -45, h: -Math.PI / 2 },
      real: { name: '통인시장', text: '실제 통인시장은 서울 종로구 자하문로15길 18. 경복궁역 2번 출구에서 자하문로를 따라 북쪽으로 약 550m(걸어서 8분쯤), 길 왼편이에요.' } },
    { id: 'table', name: '공동 식탁', keys: ['식탁', '공동 식탁', '앉'], desc: '사 온 음식을 펼쳐 놓고 먹는 자리', at: { x: -99, z: -45, h: -Math.PI / 2 } },
    { id: 'chinese', partner: 'chinese', keys: ['중국집', '짜장면', '짬뽕', '탕수육', '반점'], desc: '짜장면 10냥. 면은 직접 비벼요', at: { x: -100.68, z: -0.85, h: Math.PI } },
    { id: 'palace', major: true, name: '경복궁 관람 입구', keys: ['경복궁', '궁', '고궁', '관람', '야간', '근정전', '경회루', '산책', 'Gyeongbokgung Palace', 'palace'], desc: '관람 입구로 걸어 들어가면 밤에는 야간 산책, 낮에는 낮 관람으로 이어져요. 야간 산책은 게임 속 연출이에요(실제 행사 일정이 아니에요)', at: { x: 0, z: -3.2, h: Math.PI },
      real: { name: '경복궁', text: '실제 경복궁은 서울 종로구 사직로 161. 표 확인은 흥례문에서 해요. 실제 야간 관람은 기간이 정해져 있으니 공식 안내를 확인하세요.' } },
    { id: 'caramel', partner: 'caramel', keys: ['카라멜커피', '카페', '커피', '라떼', '휘핑라떼', '에코백'], desc: '', at: { x: -93.18, z: 7.6, h: 0 } },
    { id: 'maru', partner: 'maru', keys: ['서촌 마루', '마루', '한옥', '한옥체험', '차', '소반'], desc: '대문을 열고 들어가 마루에 앉아 차 한 잔. 시장 포장을 가져와 먹어도 돼요', at: { x: -131.5, z: -71.2, h: Math.PI } },
    { id: 'hanbok', partner: 'hanbok', keys: ['오늘도 한복', '한복', '한복 대여', '도포', '갓', '치마저고리'], desc: '', at: { x: -52.68, z: -0.85, h: Math.PI } },
    { id: 'bogeul', partner: 'bogeul', keys: ['보글이네', '즉석떡볶이', '떡볶이', '분식', '라면사리'], desc: '', at: { x: -76.98, z: -0.85, h: Math.PI } },
    { id: 'samgye', partner: 'samgye', keys: ['삼계촌', '삼계탕', '닭', '보양식', '뚝배기'], desc: '', at: { x: -85.12, z: -0.85, h: Math.PI } },
    { id: 'thousand', partner: 'thousand', keys: ['서촌 천원숍', '천원숍', '잡화', '과자', '사탕', '초코바', '간식'], desc: '', at: { x: -55.56, z: 7.6, h: 0 } },
    { id: 'mart', partner: 'mart', keys: ['서촌 편의점', '편의점', '삼각김밥', '핫바', '호빵', '컵라면', '간식'], desc: '', at: { x: -59.58, z: -0.85, h: Math.PI } },
    { id: 'bakery', partner: 'bakery', keys: ['효녀빵집', '빵집', '빵', '단팥빵', '소금빵', '베이커리'], desc: '', at: { x: -92.88, z: -0.85, h: Math.PI } },
    { id: 'joyongsa', partner: 'joyongsa', keys: ['조계사', '절', '사찰', '일주문', '우정국로'], desc: '우정국로 55. 안국역 6번 출구 쪽에서 우정국로를 따라 남쪽, 길 서쪽의 일주문. 게임에서는 일주문과 겉모습만 있어요', at: { x: -49.8, z: 16.0, h: 0 }, real: { name: '조계사', text: '실제 조계사는 서울 종로구 우정국로 55. 일주문이 우정국로(동쪽)를 보고 서 있어요. 안국역 6번 출구에서 걸어서 5분쯤.' } },
    { id: 'bath', partner: 'bath', keys: ['서촌탕', '서촌 온탕', '온탕', '목욕탕', '찜질방', '때밀기', '식혜'], desc: '', at: { x: -110.68, z: -0.85, h: Math.PI } },
    { id: 'valley', name: '수성동계곡 입구', keys: ['수성동계곡', '계곡', '등산로', '정상', '컵라면'], desc: '인왕산 등산 코스 기록이 시작되는 곳. 등산크루는 광화문광장에서 만나요', at: { x: -155, z: -58, h: -Math.PI / 2 },
      real: { name: '수성동계곡 · 인왕산', text: '실제로는 통인시장 서쪽에서 옥인길을 따라 올라가면 수성동계곡이고, 거기서 인왕산 자락길과 정상 길로 이어져요. 게임 속 거리는 줄였고, 정상의 쉼터 편의점은 게임에만 있어요.' } },
    { id: 'runcrew', nomap: true, name: '광화문 러닝크루', keys: ['러닝', '러닝크루', '강아지런', '달리기', '크루', '집결', '우유통', '생크림', '바게트', '빵'], desc: '광화문광장 서쪽 가장자리에서 모여요. 리더를 누르면 바로 옆 출발 깃발까지 같이 가고, 강아지런은 거기서 시작해요. 완주하면 크루와 생크림 바게트를 나눠 먹어요', at: { x: -5.6, z: 33.6, h: -Math.PI / 2 },
      real: { name: '광화문 강아지런', text: '방송에 소개된 광화문 강아지 모양 러닝 코스를 참고했어요. 게임에서는 광화문 → 삼청로 → 삼청동 → 북촌 → 인사동 쪽 → 광화문으로 방향만 살리고 거리는 크게 줄였어요.' } },
    { id: 'nine', nomap: true, partner: 'nine', keys: ['나인기', '초승달', '초승달운동화', '운동화', '러닝화', '신발', '매장'], desc: '러닝화 매장. 진열된 신발을 누르면 바로 신어 봐요. 첫 한 켤레는 무료', at: { x: -60.956, z: 7.6, h: 0 } },
    { id: 'adis', nomap: true, partner: 'adis', keys: ['아디다슈', '삼선', '삼선운동화', '운동화', '러닝화', '신발', '매장'], desc: '러닝화 매장. 진열된 신발을 누르면 바로 신어 봐요. 첫 한 켤레는 무료', at: { x: -65.356, z: 7.6, h: 0 } },
    { id: 'salo', nomap: true, partner: 'salo', keys: ['살로만', '트레일화', '등산화', '운동화', '신발', '매장'], desc: '트레일화 매장. 진열된 신발을 누르면 바로 신어 봐요. 첫 한 켤레는 무료', at: { x: -69.756, z: 7.6, h: 0 } },
    { id: 'yamcart', nomap: true, name: '군고구마 · 붕어빵 포장마차', keys: ['군고구마', '고구마', '군밤', '밤', '붕어빵', '붕어', '팥붕', '슈붕', '포장마차'], desc: '광화문광장 동쪽 가장자리. 군고구마·군밤·붕어빵을 종이봉투에 담아 주면 벤치에 앉아 먹어요', at: { x: 7.0, z: 44.7, h: Math.PI } },
    { id: 'bikes', nomap: true, name: '따릉이 대여소', keys: ['따릉이', '따릉', '자전거', '대여소', '공공자전거'], desc: '광화문광장 남서쪽 끝. 10냥에 광장을 자동으로 두 바퀴 돌고 같은 자리로 돌아와요(게임 속 이용 방법이에요). 실제 가까운 대여소는 광화문역 1번출구 앞(303)', at: { x: -7.6, z: 49.3, h: Math.PI } },
    { id: 'hikecrew', nomap: true, name: '인왕산 등산크루', keys: ['등산', '등산크루', '인왕산', '크루', '집결'], desc: '광화문광장에서 모여요. 리더를 누르면 수성동계곡 등산로 입구까지 같이 걸어가고, 기록은 거기서 시작해요', at: { x: -5.6, z: 24.6, h: -Math.PI / 2 } },
    { id: 'ghru', nomap: true, inside: 'palace', name: '경회루 연못가', keys: ['경회루', '연못', '난간', '야경'], desc: '경복궁 안 연못가 난간. 관람 입구로 들어간 뒤 걸어가요', at: { x: -40.5, z: -67.6, h: Math.PI } },
    { id: 'pexit', nomap: true, inside: 'palace', name: '광화문 출구', keys: ['출구', '나가는 곳', '광화문 출구'], desc: '경복궁 관람 입구 옆 나가는 곳. 나가면 광화문 앞이에요', at: { x: 2.5, z: -25.3, h: Math.PI / 2 } },
    { id: 'gjj', nomap: true, inside: 'palace', name: '근정전 마당', keys: ['근정전', '품계석'], desc: '경복궁 안 근정전 앞마당', at: { x: 0, z: -60, h: Math.PI } },
    { id: 'plaza', name: '광화문광장', keys: ['광화문', '광장', '스케이트', '트리', '전광판'], desc: '겨울 스케이트장과 동네 전광판', at: { x: 0, z: 40, h: Math.PI } },
    { id: 'station', major: true, name: '경복궁역', keys: ['경복궁역', '역', '안내소', '해치', '출구', '2번 출구', '3번 출구', 'Gyeongbokgung Station', 'station', 'subway'], desc: '사직로와 자하문로가 만나는 모퉁이. 2번 출구(자하문로 서쪽)로 나와 북쪽으로 가면 통인시장, 3번 출구 쪽이 통의동', at: { x: -55.4, z: 3.4, h: -Math.PI / 2 } },   /* 도착하면 크루·안내소가 앞쪽에 보이는 자리 */
    { id: 'food', major: true, name: '세종마을 음식문화거리', keys: ['음식문화거리', '세종마을', '먹자골목', '금천교시장', '자하문로1길', 'Sejong Village Food Street', 'food street'], desc: '경복궁역 2번 출구 쪽 골목 식당가. 게임 속 골목 가게는 실제 가게가 아니에요', at: { x: -72.5, z: 3.5, h: -Math.PI / 2 } },
    { id: 'saju', own: true, state: 'soon', nomap: true, name: '종로할배 사주', keys: ['종로할배', '사주', '사주풀이', '운세', 'saju', 'fortune'], desc: '자체 운영 가게. 주소를 확인하기 전이라 지도 자리와 길 안내는 아직 없어요' },
    /* 실측 지도 미리보기에서 더한 실제 장소(겉모습·간판만. 조사표는 seochon/RESEARCH.md) */
    { id: 'hyw', nomap: true, inside: 'palace', name: '향원정 연못가', keys: ['향원정', '취향교', '건청궁', '연못'], desc: '경복궁 북쪽 연못 가운데 육각 정자. 경회루 동쪽 물가길을 따라 북쪽으로. 정자와 취향교는 특별관람 때만 들어가요', at: { x: -2, z: -157.8, h: Math.PI } },
    { id: 'anguk', major: true, name: '안국역', keys: ['안국역', '안국', '율곡로', '3호선'], desc: '율곡로 동쪽 끝. 6번 출구 쪽 우정국로로 내려가면 조계사, 2번 출구 쪽 북촌로로 올라가면 북촌', at: { x: 90, z: 3.5, h: Math.PI / 2 },
      real: { name: '안국역', text: '실제 안국역(3호선)은 율곡로 지하 62. 조계사는 6번 출구, 북촌한옥마을은 2번 출구 쪽이에요. 경복궁 동십자각에서 율곡로를 따라 동쪽으로 약 540m.' } },
    { id: 'bukchon', name: '북촌로 입구', keys: ['북촌', '북촌로', '북촌한옥마을', '한옥마을'], desc: '안국역 2번 출구 쪽에서 북쪽으로 오르는 길', at: { x: 98, z: -6, h: Math.PI } },
    { id: 'daiso', name: '다이소 경복궁역점', keys: ['다이소', '생활용품', '핫팩', '수면양말', '보온병'], desc: '자하문로2길 4. 경복궁역 3번 출구 바로 옆(사직로 북쪽). 게임에서는 간판과 가게 앞 겨울 상품 진열대(게임 속 그림)가 있어요', at: { x: -57.6, z: -5.6, h: Math.PI } },
    { id: 'oliveyoung', name: '올리브영 경복궁역점', keys: ['올리브영', '화장품', '드럭스토어', 'Olive Young'], desc: '자하문로 9. 경복궁역 2번 출구 북쪽 자하문로 서쪽. 게임에서는 간판과 가게 앞 인기 상품 진열대(게임 속 그림)가 있어요', at: { x: -69.0, z: -5.4, h: -Math.PI / 2 } },
    { id: 'camelcoffee', partner: 'camelcoffee', keys: ['카멜커피', '카멜', '서촌 카페', '커피', '헤리티지라떼', '카멜말차', '카멜초코', '바나나 브레드', 'Camel Coffee'],
      desc: '효자로 31(1·2층). 경복궁 영추문 맞은편. 게임에서는 1층 안에서 음료 주문 체험(게임 엽전)만 해요', at: { x: -63.1, z: -110.4, h: -Math.PI / 2 } },
    { id: 'salomontr', partner: 'salomontr', keys: ['살로몬', '트레일런', '트레일 러닝', '등산화', '운동화', 'Salomon'],
      desc: '통의동 4. 효자로에서 자하문로10길로 들어가 왼쪽(남쪽). 게임에서는 신발 모형 신어 보기와 짧은 게임 트레일만 있어요', at: { x: -75.3, z: -125.5, h: 0 } },
    { id: 'tosok', name: '토속촌 삼계탕', keys: ['토속촌', '삼계탕', '자하문로5길'], desc: '자하문로5길 5. 1983년 문을 열었어요. 자하문로에서 서쪽 골목으로. 게임에서는 겉모습과 간판만 있어요', at: { x: -77.6, z: -14.1, h: -Math.PI / 2 } },
    { id: 'daeo', name: '대오서점', keys: ['대오서점', '서점', '헌책방', '책방'], desc: '자하문로7길 55. 1951년 문을 연 서울에서 가장 오래된 서점(지금은 카페·문화공간). 게임에서는 겉모습과 간판만 있어요', at: { x: -114.2, z: -33.6, h: Math.PI / 2 } },
    { id: 'yeonghwa', name: '영화루', keys: ['영화루', '중국집', '짜장면', '간짜장'], desc: '자하문로7길 65. 1970년대부터 이어 온 중국집. 게임에서는 겉모습과 간판만 있어요', at: { x: -117.6, z: -38.5, h: -Math.PI / 2 } },
    { id: 'hyoja', name: '효자베이커리', keys: ['효자베이커리', '빵집', '빵', '베이커리'], desc: '필운대로 54. 통인시장 서쪽 입구 옆. 1980년대부터 이어 온 동네 빵집. 게임에서는 겉모습과 간판만 있어요', at: { x: -114.2, z: -54.5, h: Math.PI / 2 } }
  ],
  kiosk: { x: -71.25, z: -4.6, ax: -70.0, az: -4.2, lean: -.34 },   // 2번 출구 쪽(자하문로 서쪽 모퉁이)

  /* 밤(게임 속 연출): 한국 시간 저녁 6시~아침 6시. 실제 야간개장 일정과 무관하다 */
  night: { from: 18, to: 6 },

  /* 광화문광장 계절 설정. 지금은 겨울만 열려 있다. 나머지는 같은 자리에 붙일 수 있게 이름만 잡아 둠 */
  seasons: {
    now: 'winter',
    rink: { from: '2026-11-20', to: '2027-02-28' },   // 스케이트 시즌(한국 시간). 이 기간이 지나면 링크 자리가 블럭월드 본행사로 바뀐다
    list: {
      winter: { name: '겨울 스케이트장', ready: true },
      spring: { name: '봄 벚꽃 산책', ready: false }, summer: { name: '여름 야외 수영장', ready: false }, autumn: { name: '가을 빈백 독서', ready: false }
    }
  },
  rink: { x1: 2.8, x2: 8.6, z1: 25.2, z2: 39.35, stand: { x: 7.1, z: 41.6 }, skates: [ { id: 'sky', name: '하늘색', color: 0x8fd0f0, x: 6.5 }, { id: 'pink', name: '핑크색', color: 0xf5a3c0, x: 7.7 } ] },
  tree: { x: 7.7, z: 19.3, r: 1.25, from: '2026-12-06', to: '2026-12-25' },   // 한국 시간 기준 이 기간에만 켠다

  /* 광장 사람들(연출용. 실제 접속자 수에 넣지 않는다). route: [x, z, 멈추는 초] */
  crowd: [
    { id: 'office',  label: '퇴근길 직장인',   top: 0x4a5568, pants: 0x2d3340, hair: 0x2a2320, speed: 1.5, delay: 0,   route: [[-8.2, 50.6, 0], [-2.0, 49.4, 0], [-2.0, 37.6, 0], [-8.2, 37.2, 0], [-8.2, 12, 0], [-7.8, 9, 1.5], [-7.6, 37.2, 0], [-2.0, 37.6, 0], [-2.0, 49.4, 0], [-7.6, 50.6, 3]] },   // 12-11·12: 노천탕(x -8~-2.8, z 38.7~46.5)과 탈의실(x -8.4~-6.5, z 47.8~49.2)을 뚫지 않게 비켜 감
    { id: 'mom',     label: '사진 찍는 엄마',   bun: true, top: 0xd98fa8, pants: 0x3f5a8c, hair: 0x3a2a22, act: 'photo', at: [-4.6, 15.5, Math.PI], delay: .8 },
    { id: 'kid',     label: '한복 입은 아이',   bun: true, hanbok: true, top: 0xf1d35a, pants: 0xc8553d, hair: 0x2a2320, act: 'pose',  at: [-5.0, 12.4, 0], scale: .78, delay: 2.1 },
    { id: 'dad',     label: '한복 입은 아빠',   hanbok: true, top: 0x3f6a5a, pants: 0xe9dcc0, hair: 0x2a2320, act: 'pose',  at: [-4.1, 12.2, 0], delay: 3.3 },
    /* 한복을 빌려 입은 여행자들(연출용 인물). 걷는 길·따릉따릉 길·크루 자리를 피해서 세운다 */
    { id: 'hb1',     label: '한복 입은 여행자', hanbok: true, detail: true, bun: true, top: 0xf6dfe6, pants: 0xc8456b, skirt: 0xc8456b, tie: 0x8a2f4b, hair: 0x2a2320, act: 'selfie', grp: 'hb', at: [-3.2, 25.6, 0], delay: 1.6 },
    { id: 'hb2',     label: '한복 입은 여행자', hanbok: true, detail: true, bun: true, top: 0xf4edd2, pants: 0x2f4b7c, skirt: 0x2f4b7c, tie: 0xc8456b, hair: 0x4a3426, act: 'pose', grp: 'hb', at: [-2.52, 25.68, -.12], delay: 2.4 },
    { id: 'hb3',     label: '갓 쓴 여행자',     hanbok: true, detail: true, gat: true, top: 0x5b6fa8, pants: 0xe9dcc0, tie: 0x2f3f66, hair: 0x2a2320, speed: 1.0, delay: 3.0, route: [[0.9, 23.5, 2.5], [0.8, 14.8, 3], [2.0, 9.4, 4.5], [2.0, 20, 0]] },
    { id: 'staff',   label: '스케이트 대여 직원', hat: 0x2f7d6b, top: 0x2f7d6b, pants: 0x2d3340, hair: 0x5a4a42, act: 'staff', at: [7.1, 42.05, Math.PI], delay: 1.2 },
    { id: 'skater',  label: '초보 손님',       top: 0xe58a2a, pants: 0x4a5568, hair: 0x3a2a22, act: 'skate', speed: 1.1, delay: .4, route: [[4, 28, 0], [7.6, 30, .6], [7.2, 36.5, 0], [4.2, 37.5, 1.2], [3.8, 33, 0]] },
    { id: 'errand',  label: '시장 심부름꾼',   top: 0x8a5d3b, pants: 0x3a3f47, hair: 0x2a2320, speed: 1.9, delay: 2.6, bag: true, route: [[-8.2, 7.2, 0], [-2.2, 7.2, 2], [-2.2, 20, 0], [-8.2, 20, 4]] },
    { id: 'dogwalk', label: '강아지 산책객',   top: 0x9aa7c7, pants: 0x5a5f66, hair: 0x6b4d36, speed: 1.2, delay: 1.5, dog: true, route: [[-2.0, 46, 0], [-2.0, 37.6, 0], [-3.2, 30, 2.5], [-7.5, 22, 0], [-7.5, 37.2, 0], [-2.0, 37.6, 1]] },   // 12-11·12: 노천탕을 뚫지 않게 탕 북쪽·동쪽으로 돌아감
    { id: 'sitter',  label: '벤치에 앉은 사람', top: 0xc9b458, pants: 0x4a4f57, hair: 0x8c8782, act: 'sit', at: [-9.75, 37.5, Math.PI / 2], delay: 0 },
    { id: 'nguide',  label: '야간 관람 안내원', top: 0x2f4b6e, pants: 0x2d3340, hair: 0x2a2320, act: 'guide', at: [2.6, 4.2, Math.PI * .85], night: true, delay: .5 }
  ],

  /* 대한민국역사박물관 ㄱ자 대형 전광판(2026-12-12 대표): 실제처럼 서쪽(광장 쪽) 벽에서 남서 모서리를 둥글게 돌아 남쪽 벽까지 한 장으로 감싼다.
     img: 지금 넣은 그림(대표 그림). video: 대표가 만든 영상 파일 경로를 여기 한 줄만 적으면(예: 'ads/facade.mp4') 소리 없이 반복 재생, 못 읽으면 그림으로 돌아간다.
     그림·영상은 가로:세로 약 2:1(서쪽 면 → 모서리 → 남쪽 면 순서로 왼쪽에서 오른쪽). 건물은 world.js bldg('plaza', 32, 30, 14, 13, 30) */
  facade: { img: 'ads/nightpalace.webp', video: '', y1: 12.2, y2: 21.8, north: 54.6, east: 32.2, r: 1.6, out: .28 },

  /* 광장 옆 빌딩 전광판(한 면, 무음). requires: 그 지역이 열려야 나오는 광고 */
  billboard: {
    bx: -13.6, bz: 16, bw: 6, bd: 8.4, bh: 12.5,          // 전광판을 단 빌딩(광장 서쪽)
    x: -10.45, z: 20.65,   /* 건물 모서리(-10.6, 20.2)가 판 면과 겹쳐 세로선으로 비쳤다 → 판을 바깥으로 0.42 띄움 */  y: 8.4, w: 5.4, h: 3.04, yaw: Math.PI / 4, everySec: 5, fadeSec: .8,   // 16:9 · 정지 이미지 5초씩, 0.8초 동안 겹쳐 바뀐다(영상 없음)   // 남동쪽(광장 쪽)을 보는 한 면
    /* ads 항목이 이 순서로 돈다. 보이는 광고를 누르면(선택 창 없이) 그 광고의 목적지로 간다. 손가락을 댄 순간의 광고를 기억해서, 바뀌는 순간에 눌러도 처음 누른 광고로 간다.
       go.thing: 그 물건 앞에 서서 물건을 본다 / go.door: 그 문 앞 / link: 새 탭 / pending: 확인이 끝나지 않아 가지 않고 안내만 한다(임의의 링크·위치를 만들지 않는다) */
    /* 2026-12-10 대표: 대표가 직접 만든 그림 5장(글자 포함)을 이 순서로 돌린다. 그림은 그대로 쓰고(16:9라 잘리지 않음), 링크·이동은 아직 넣지 않는다.
       누르면 짧은 안내만 뜬다(pending). 링크를 붙일 때 go/link/card를 더한다 */
    ads: [
      { id: 'bookstore', t1: '책과 꿈이 있는 서점', t2: '책은 사람을 만든다', bg: '#3d5a8c', fg: '#F8F2E7', pending: '책과 꿈이 있는 서점 · 안내는 준비 중이에요',
        art: { layout: 'poster', img: 'ads/board-bookstore.webp', bg: '#3d5a8c', anchor: [.12, .3] } },
      { id: 'saju', t1: '종로할배의 달빛 사주방', t2: '사주팔자는 종로할배', bg: '#2b2350', fg: '#DBA85F', pending: '종로할배의 달빛 사주방 · 안내는 준비 중이에요',
        art: { layout: 'poster', img: 'ads/board-saju.webp', bg: '#2b2350', anchor: [.75, .3] } },
      { id: 'travel', t1: '여행은 여행이랑', t2: '설레는 여행', bg: '#3f7fc4', fg: '#F8F2E7', pending: '여행은 여행이랑 · 안내는 준비 중이에요',
        art: { layout: 'poster', img: 'ads/board-travel.webp', bg: '#3f7fc4', anchor: [.75, .3] } },
      { id: 'shill', t1: '에스힐척척한의원', t2: '서울역 3번 출구', bg: '#F8F2E7', fg: '#22324F', pending: '에스힐척척한의원 · 안내는 준비 중이에요',
        art: { layout: 'poster', img: 'ads/board-shill.webp', bg: '#F8F2E7', anchor: [.55, .3] } },
      { id: 'nightpalace', t1: '경복궁 야간개장', t2: '달빛 아래 궁궐 산책', bg: '#1b2440', fg: '#DBA85F', pending: '경복궁 야간개장 · 안내는 준비 중이에요',
        art: { layout: 'poster', img: 'ads/board-palace.webp', bg: '#091b41', anchor: [.3, .3] } }
    ],
    /* 이전 순환(닭강정·소머리국밥·의원 안내·야간개장 포스터). 지금은 돌지 않는다. 확인 페이지(ads/still.html)에서만 본다 */
    adsOld: [
      { id: 'banchan', t1: '중앙전주반찬', t2: '통인시장 · 닭강정 좌판', bg: '#353A38', fg: '#F8F2E7', go: { thing: 'takeout:chicken' },
        /* 정지 시안(js/adstill.js): 사진이 오기 전에는 위 글자판. wood: 어두운 나무 판 바탕색, photo: 접시 가운데(x,y 화면 비율)·높이(h 화면 배수)·클로즈업 배율 */
        /* 광화문 대형 옥외 전광판 구도: 왼쪽은 어두운 여백(shade), 음식 뒤 바탕만 따뜻한 빛(glow), 음식은 오른쪽을 크게(가로 약 62%), 접시 오른쪽·아래는 화면 밖 */
        /* 2026-12-10 대표: 밝은 바탕으로(layout 'light'). 예전 어두운 나무 판 값은 layout만 빼면 다시 쓸 수 있게 남겨 둔다 */
        art: { layout: 'light', light: { tag: '통인시장 · 반찬 가게', photo: { x: .69, y: .5, h: .74 }, ring: [.69, .5, .45] }, img: 'ads/chicken.webp', wood: '#2E1C13', shade: .55, glow: [.8, .62, .75, 'rgba(255,186,110,.2)'], fg: '#F8F2E7', accent: '#DBA85F', menu: '닭강정', shop: '중앙전주반찬', mark: '연출 이미지',
               photo: { x: .98, y: .86, h: 1.7 },
               words: { menu: { y: .40, size: 22, maxW: .345 }, shop: { y: .555, size: 12, maxW: .335 } } },
        card: { menu: '닭강정', place: '통인시장 안 반찬 가게', note: '전광판 사진은 연출 이미지예요. 실제 담음새와 다를 수 있어요.', locate: '가게 위치 보기',
                locateNote: '게임 속 통인시장 좌판으로 가요. 실제 가게 자리는 확인 중이에요.' } },
      { id: 'inwang', t1: '인왕식당', t2: '서촌 · 필운대로6길 소머리국밥', bg: '#9D5144', fg: '#F8F2E7',
        pending: '인왕식당은 통인시장 남쪽 골목 쪽이에요. 가게 문 위치를 확인하는 중이라 아직 바로 가지 않아요',
        /* 닭강정과 같은 글자 위계. 검은 뚝배기가 묻히지 않게 바탕은 한 톤 밝은 따뜻한 갈색 나무 + 뚝배기 뒤 바탕만 은은한 빛. 뚝배기 전체가 보이고 받침 오른쪽·아래만 화면 밖 */
        art: { layout: 'light', light: { tag: '서촌 · 필운대로6길', photo: { x: .7, y: .52, h: .76 }, ring: [.7, .5, .45], menu: { size: 13.5 } }, img: 'ads/gukbap.webp', wood: '#5E3E2A', glow: [.74, .52, .6, 'rgba(240,200,150,.28)'], fg: '#F8F2E7', accent: '#F0C77E', menu: '소머리국밥', shop: '서촌인왕식당', mark: '연출 이미지',
               photo: { x: .74, y: .57, h: .96 },
               words: { menu: { y: .37, size: 15.5, maxW: .37 }, shop: { y: .51, size: 10.5, maxW: .33 } } },
        card: { menu: '소머리국밥', place: '서촌 필운대로6길 쪽', note: '전광판 사진은 연출 이미지예요. 실제 담음새와 다를 수 있어요.', locate: '가게 위치 보기',
                locateNote: '가게 문 위치를 확인하는 중이라 아직 게임 속에서 바로 가지 않아요.' } },
      { id: 'shill', t1: '에스힐척척한의원', t2: '서울역 3번 출구에서 172m', bg: '#526454', fg: '#F8F2E7', link: '',
        pending: '에스힐척척의원한의원의 홈페이지·예약 주소를 아직 확인하지 못해서 연결하지 않았어요',
        /* 의원 안내판. 2026-12-10 대표 지시(초상권·사진 저작권): 실사 원장 사진(파일은 대표 허락으로 저장소에서 지움) 대신 자체 일러스트 의사 캐릭터(adstill.js doctor)를 오른쪽에 그린다 */
        art: { layout: 'clinic', illust: 'doctor', bg: '#FFFDF8', bg2: '#F3ECDF', fg: '#22324F', accent: '#9D5144',
               name: '에스힐척척의원한의원', role: '이인환 대표원장 · 의사·한의사', addr: '서울역 3번 출구에서 172m' },
        card: { title: '에스힐척척의원한의원', menu: '서울역 3번 출구에서 172m', place: '의사·한의사 진료', note: '공식 홈페이지와 예약 주소는 확인 중이라 아직 연결하지 않았어요.', locate: '가게 위치 보기' } },
      { id: 'nightpalace', t1: '경복궁 야간개장', t2: '광화문 → 경복궁 관람 입구', note: '게임 속 야간 산책', bg: '#1b2440', fg: '#DBA85F', go: { door: 'palace-in' },
        /* 받은 그림(글자 포함) 그대로. 2:1 그림을 높이에 맞추고 제목이 있는 왼쪽을 붙여 오른쪽 끝(궁궐 지붕 끝)만 잘린다. 정지 이미지 */
        art: { layout: 'poster', img: 'ads/nightpalace.webp', bg: '#091b41', note: '게임 속 야간 산책 · 연출 이미지' } }
    ]
  },
  /* 옷차림. 성별 선택 없이 누구나 첫 옷(startOutfit)으로 시작하고, 한복집에서 고른 것이 저장되면 그것이 먼저다.
     2026-12-10 대표: 처음부터 한복 → 저녁에 다시: "너무 여자 같아 중성적으로" → 치마·묶은 머리·곱슬 뭉치 없이, 옥색 저고리 + 쪽빛 바지 + 짧은 머리.
     색동 저고리는 한복집에서 고르는 옷으로 옮겼다. 머리(가발)·신발·장신구도 한복집에서 바꾼다(wardrobe) */
  startOutfit: 'okbit',
  outfits: {
    okbit:    { name: '옥색 저고리와 쪽빛 바지', short: '옥색 한복', top: 0x8fbcae, pants: 0x34507a, shoe: 0xf7f3ea, hair: 0x3a2a22, collar: 0xf7f3ea, tie: 0x2c3e66, cuff: 0x2c3e66, bun: false },
    saekdong: { name: '색동 저고리와 쪽빛 바지', short: '색동 한복', top: 0xf4c542, pants: 0x34507a, shoe: 0xf7f3ea, hair: 0x3a2a22, collar: 0xf7f3ea, tie: 0xd63a52, cuff: 0xd63a52, bun: false,
                saek: [0xd63a52, 0xf4c542, 0x4fa36a, 0x3f73c4, 0xef8fb3] },
    hwangto: { name: '황토 저고리 한복', top: 0xc79a4b, pants: 0xf1e6cc, shoe: 0xf7f3ea, hair: 0x3a2a22, collar: 0xf7f3ea, tie: 0x9d5144, cuff: 0x9d5144 },   // 2026-12-10 대표: 첫 등장부터 누가 봐도 한복. 뒤에서 봐도 보이게 흰 바지 · 단청색 고름과 대님
    /* 오늘도 한복에서 입어 보고 빌리거나 사는 한복(광장의 한복 여행자와 같은 세 벌) */
    dopo:   { name: '쪽빛 도포와 갓', short: '쪽빛 도포', top: 0x5b6fa8, pants: 0xe9dcc0, collar: 0xf7f3ea, tie: 0x2f3f66, gat: true },
    dahong: { name: '다홍 치마저고리', short: '다홍 치마', top: 0xf6dfe6, pants: 0xc8456b, collar: 0xf7f3ea, tie: 0x8a2f4b, skirt: 0xc8456b },
    nam:    { name: '남색 치마저고리', short: '남색 치마', top: 0xf4edd2, pants: 0x2f4b7c, collar: 0xf7f3ea, tie: 0xc8456b, skirt: 0x2f4b7c },
    basic: { top: 0x3d5a8c, pants: 0xe9dcc0, shoe: 0xf7f3ea, hair: 0x3a2a22 }
  },
  regionsOpen: { seochon: true, daejeon: false },

  /* 통인시장 상인: 좌판마다 다른 행동, 시작 시점도 다르게 */
  vendors: [
    { id: 'v-fill',  stall: 'tteok',   act: 'fill',  delay: 0,   cycle: 7.5 },   // 반찬판 채우기
    { id: 'v-tongs', stall: 'jeon',    act: 'tongs', delay: 2.3, cycle: 5.6 },   // 집게 정리하기
    { id: 'v-greet', stall: 'japchae', act: 'greet', delay: 1.1, cycle: 3.2 },   // 손님이 다가오면 고개 들어 인사
    { id: 'v-chicken', stall: 'chicken', act: 'serve', delay: 1.7, cycle: 6 }      // 닭강정을 뒤적이다가 주문이 오면 집게로 담아 봉투를 건넨다
  ],

  /* 길가 가게(문이 열린 곳은 interior 값이 있다. 나머지는 겉모습과 간판만) */
  shops: [
    { zone: 'st2', x: -51,   w: 7, side: 'N', partner: 'hanbok', interior: 'hanbok', style: 'hanok', wall: 0xefe6d2, trim: 0x7a4f33, sign: [0x2f4b6e, 0xfff3d6], deco: 'hanbok' },
    { zone: 'st2', x: -57.9, w: 5.6, side: 'N', partner: 'mart', interior: 'mart', style: 'flat',  wall: 0xf6efe0, trim: 0xe0892f, sign: [0xe0892f, 0xfffaf0], awn: [0xe0892f, 0xf6efe0] },
    { zone: 'st2', x: -68.7, w: 4.4, side: 'S', partner: 'salo', interior: 'salo', style: 'flat', wall: 0xe6eadf, trim: 0x3f5a4a, sign: [0x2f5d50, 0xfff3d6], awn: [0x2f5d50, 0xe6eadf] },
    { zone: 'st2', x: -64.3, w: 4.4, side: 'S', partner: 'adis', interior: 'adis', style: 'flat', wall: 0xf4f1ea, trim: 0x23262b, sign: [0x23262b, 0xffffff], awn: [0x23262b, 0xf4f1ea] },
    { zone: 'st2', x: -59.9, w: 4.4, side: 'S', partner: 'nine', interior: 'nine', style: 'flat', wall: 0xf7efe2, trim: 0xd9482f, sign: [0xd9482f, 0xffffff], awn: [0xd9482f, 0xf7efe2] },
    { zone: 'st2', x: -54.5, w: 5, side: 'S', partner: 'thousand', interior: 'thousand', style: 'flat', wall: 0xf7f1d9, trim: 0x2f8f8a, sign: [0x2f8f8a, 0xfff3b0], awn: [0xf2c14e, 0x2f8f8a] },
    { zone: 'st3', x: -75.3, w: 7, side: 'N', partner: 'bogeul', interior: 'bogeul', style: 'flat',  wall: 0xc9694a, trim: 0x7b2f22, sign: [0xd9482f, 0xfff3d6], awn: [0xd9482f, 0xfff3d6] },
    { zone: 'st3', x: -83.2, w: 8, side: 'N', partner: 'samgye', interior: 'samgye', style: 'hanok', wall: 0xefe6d2, trim: 0x5f3f2b, sign: [0x3b2a20, 0xf1d9a0] },
    { zone: 'st3', x: -91.2, w: 7, side: 'N', partner: 'bakery', interior: 'bakery', style: 'flat',  wall: 0xf2e3c2, trim: 0x8a5a33, sign: [0x8a5a33, 0xfff3d6], awn: [0x8a5a33, 0xf2e3c2] },
    { zone: 'st3', x: -99,   w: 7, side: 'N', partner: 'chinese', interior: 'chinese', style: 'flat', wall: 0xe9dcc6, trim: 0x9c2b22, sign: [0xa3261d, 0xf6d98a], deco: 'lantern' },
    { zone: 'st3', x: -75, w: 7, side: 'S', name: '소주마을',   style: 'tent',  wall: 0xe08a3c, trim: 0x9c4a1f, sign: [0x1f2a44, 0xffd58a] },
    { zone: 'st3', x: -83,   w: 8, side: 'S', name: '서촌다락집', style: 'loft',  wall: 0xdcd2c0, trim: 0x4a5a63, sign: [0x4a5a63, 0xf4efe2] },
    { zone: 'st3', x: -109,  w: 7, side: 'N', partner: 'bath', interior: 'bath', style: 'flat', wall: 0xd7e6e8, trim: 0x2f6f86, sign: [0x2f6f86, 0xffffff], awn: [0x2f6f86, 0xf4f1ea] },   // 서촌탕(간판만. 실내는 다음 작업)
    { zone: 'st3', x: -91.5, w: 7, side: 'S', partner: 'caramel', interior: 'caramel', style: 'flat',  wall: 0x3f5a4a, trim: 0x2a3b31, sign: [0xc98a3a, 0x2a2018], awn: [0xc98a3a, 0xf2e3c2] }   /* 가게 앞 의자 자리에 유리 진열창(커피 내리는 모습)을 냈다 */
  ],

  /* 전국 지도(경도·위도). 완성된 곳만 열림 */
  mapStars: [
    { id: 'seochon',   name: '서촌이랑', lon: 126.97, lat: 37.58, open: true },
    { id: 'daejeon',   name: '대전이랑', lon: 127.38, lat: 36.35, open: false },
    { id: 'gangneung', name: '강릉이랑', lon: 128.88, lat: 37.75, open: false },
    { id: 'pyeongchang', name: '평창이랑', lon: 128.39, lat: 37.37, open: false },
    { id: 'busan',     name: '부산이랑', lon: 129.08, lat: 35.18, open: false }
  ],
  mapCoast: [ [126.1,37.75],[126.7,37.95],[127.1,38.3],[128.0,38.3],[128.36,38.62],[128.6,38.1],[129.0,37.6],[129.35,37.1],[129.45,36.6],[129.4,36.1],[129.57,36.02],[129.45,35.5],[129.2,35.15],[128.6,34.9],[128.0,34.92],[127.6,34.75],[127.2,34.5],[126.6,34.3],[126.3,34.6],[126.4,35.1],[126.5,35.6],[126.7,35.95],[126.5,36.3],[126.2,36.75],[126.5,36.95],[126.85,37.0],[126.6,37.35] ],

  text: {
    firstHint: '바닥을 누르면 그곳으로 걸어가요',
    needTray: '시장 입구의 빈 도시락판을 먼저 들어요',
    hasTray: '도시락판은 이미 들고 있어요',
    trayTaken: '반찬 접시의 집게를 눌러 세 가지를 담아요',
    full: '세 칸이 다 찼어요',
    dup: '이미 담은 반찬이에요',
    paidAlready: '계산을 마친 도시락이에요',
    paid: '계산 끝. 공동 식탁의 빈 의자에 앉아요',
    needThree: '반찬 세 가지를 담으면 계산할 수 있어요',
    eatHint: '내 도시락을 누르면 먹어요',
    done: '잘 먹었습니다. 빈 판은 일어날 때 반납돼요',
    returned: '도시락판을 돌려놨어요',
    seatFree: '빈손으로 앉아도 돼요. 바닥을 누르면 일어나요',
    gallerySeat: '앉아서 천천히 봐요. 작품을 누르면 설명이 나와요',
    bagGot: '닭강정을 받았어요. 식탁이나 벤치에 앉아 봉투를 열어요',
    bagFull: '봉투는 세 개까지 들 수 있어요',
    bagOpen: '봉투를 열었어요. 한 번 더 누르면 한 점 먹어요',
    bagSit: '포장 봉투를 누르면 열려요',
    skateHint: '대여대에서 스케이트를 신으면 얼음을 탈 수 있어요',
    skateBack: '스케이트를 반납했어요. 원래 신발로 돌아왔어요',
    needSkate: '대여 데스크에서 스케이트를 빌려주세요',
    needReturn: '먼저 데스크에 스케이트를 반납해 주세요',
    shopSeat: '벽의 차림표를 누르면 주문할 수 있어요',
    needSeat: '빈 의자에 먼저 앉아요',
    mealBusy: '먼저 시킨 음식을 드세요',
    ordered: '주문 들어갔어요. 사장님이 가져다줘요',
    waitSeat: '자리에 앉으면 사장님이 가져다줘요',
    mixHint: '그릇을 누르고 손가락을 둥글게 움직여 비벼요',
    mixDone: '다 비볐어요. 그릇을 누르면 한입 먹어요',
    eatBowl: '그릇을 누르면 먹어요',
    mealDone: '잘 먹었습니다. 바닥을 눌러 일어나 문으로 나가요',
    sideWait: '주문한 음식이 나오면 같이 먹어요',
    sideGone: '단무지를 다 먹었어요'
  }
};

/* 통인시장 좌표를 실제 방향 자리로 한 번에 옮긴다 */
(function () {
  const d = HG.data, m = d.market, mv = o => { o.x += m.dx; if (o.z !== undefined) o.z += m.dz; if (o.ax !== undefined) { o.ax += m.dx; o.az += m.dz; } };
  d.walk.filter(r => r.id === 'market' || r.id === 'court').forEach(r => { r.x1 += m.dx; r.x2 += m.dx; r.z1 += m.dz; r.z2 += m.dz; });
  d.banchan.forEach(mv); d.trayStand.x += m.dx; d.seats.filter(s => s.kind === 'table').forEach(mv); mv(d.npcSeat);
  d.marketShops.forEach(o => { if (o.x !== undefined) o.x += m.dx; });
  { const pm = d.pouches.find(p => p.id === 'market'); if (pm) { pm.x = d.trayStand.x + .62; pm.z = .42 + m.dz; pm.ax = d.trayStand.x + .5; pm.az = 1.6 + m.dz; } }
  /* 값은 prices 한곳에서 읽어 메뉴·좌판·안내 문구에 넣는다 */
  const pr = d.prices;
  d.lunch.price = pr.lunch;
  Object.keys(d.partners).forEach(k => (d.partners[k].menu || []).forEach(it => { if (pr[it.id] !== undefined) it.price = pr[it.id]; }));
  d.marketShops.forEach(o => { if (pr[o.id] !== undefined) o.price = pr[o.id]; });
  (d.thousandGoods || []).forEach(o => { if (pr[o.id] !== undefined) o.price = pr[o.id]; });
  (d.bathGoods || []).forEach(o => { if (pr[o.id] !== undefined) o.price = pr[o.id]; });
  (d.martGoods || []).forEach(o => { if (pr[o.id] !== undefined) o.price = pr[o.id]; });
  (d.bakeryBreads || []).forEach(o => { if (pr[o.id] !== undefined) o.price = pr[o.id]; });
  if (d.hanbokShop) { d.hanbokShop.rent = pr.hanbokRent; d.hanbokShop.buy = pr.hanbokBuy; }
  const pl = id => d.places.find(p => p.id === id);
  pl('market').desc = '반찬 세 가지 도시락 ' + pr.lunch + '냥, 닭강정 포장 ' + pr.chicken + '냥';
  pl('chinese').desc = '짜장면 ' + pr.jjajang + '냥. 면은 직접 비벼요';
  pl('caramel').desc = '휘핑라떼 ' + pr.latte + '냥. 이달 첫 주문에 에코백';
  pl('hanbok').desc = '거울 앞에서 입어 보기는 무료. 빌리기 ' + pr.hanbokRent + '냥, 사기 ' + pr.hanbokBuy + '냥';
  pl('bogeul').desc = '즉석떡볶이 ' + pr.tteokbokki + '냥. 식탁의 냄비를 저어 끓여 먹어요';
  pl('samgye').desc = '뚝배기 삼계탕 ' + pr.samgyetang + '냥. 자리에 앉아 차림표를 눌러요';
  pl('bath').desc = '80년대 동네 목욕탕. 탈의실 매점에서 식혜 ' + pr.sikhye + '냥, 맥반석 계란 ' + pr.bathegg + '냥, 바나나우유 ' + pr.bananamilk + '냥. 탕과 찜질방 체험은 준비 중이에요';
  pl('thousand').desc = '과자 ' + pr.cookie + '냥, 사탕 ' + pr.candy + '냥, 초코바 ' + pr.choco + '냥. 간식 코너예요. 생활잡화 진열은 준비 중이에요';
  pl('mart').desc = '삼각김밥 ' + pr.triangle + '냥, 핫바 ' + pr.hotbar + '냥, 호빵 ' + pr.steambun + '냥. 바구니에 담아 계산하면 종이봉투에 담아 줘요. 가게 앞 벤치에서 먹어요';
  pl('bakery').desc = '단팥빵 ' + pr.redbean + '냥, 소금빵 ' + pr.saltbread + '냥. 진열대의 빵을 트레이에 담아 계산하면 종이봉투에 담아 줘요. 가게 앞 벤치에서 먹어요';
})();

/* 실측 지도 미리보기: 실제 이름·위치로 맞추고, 실제 대응처가 없는 가상 가게는 숨긴다(data.realMap) */
(function () {
  const d = HG.data, R = d.realMap; if (!R || !R.on) { d.signposts = d.signposts.filter(s => !s.realMap); return; }
  const hide = new Set(R.hide), only = new Set(R.exteriorOnly), key = o => o.partner || o.name || o.id;
  Object.keys(R.rename).forEach(k => { if (d.partners[k]) d.partners[k].signName = R.rename[k]; });
  /* 길가 가게: 숨길 가게는 간판 없는 빈 건물로 */
  d.shops.forEach(s => { if (hide.has(key(s))) { s.blank = true; delete s.interior; } else if (only.has(key(s))) delete s.interior; });
  d.windowWork = (d.windowWork || []).filter(w => !hide.has(w.shop));
  /* 실내 문: 숨긴 가게와 겉모습만 두는 실제 장소는 잠근다 */
  Object.keys(d.interiors).forEach(id => { const I = d.interiors[id], k = I.partner || id; if (hide.has(k) || only.has(k)) I.closed = true; });
  /* 지도·검색 */
  d.places.forEach(p => { const k = p.partner || p.id; if (hide.has(k)) { p.hidden = true; p.nomap = true; } });
  d.marketShops = d.marketShops.filter(m => R.marketHide.indexOf(m.id) < 0);
  d.monthly.missions.forEach((m, i) => { if (m.realMapSwap) d.monthly.missions[i] = Object.assign({ ready: true }, m.realMapSwap); else if (m.realMapOff) { m.ready = false; m.how += ' · 실측 지도 미리보기에서는 잠시 쉬어요'; } });
  /* 조계사: 예전 골목 모형(남북 골목 끝 일주문)을 시계 방향으로 90도 돌려 우정국로 서쪽에 둔다(일주문이 동쪽을 본다) */
  const J = R.jogyesa, tf = (x, z) => ({ x: J.gate.x + J.old.z - z, z: J.gate.z - J.old.x + x });
  const I = d.interiors.joyongsa; if (I) { const a = tf(I.street.x, I.street.z), b = tf(I.street.ax, I.street.az); I.street.x = a.x; I.street.z = a.z; I.street.ax = b.x; I.street.az = b.z; I.street.ah = -Math.PI / 2; I.street.exitH = Math.PI / 2; I.street.lean = 0; I.moved = { gate: J.gate, old: J.old }; }
  const jw = d.walk.find(r => r.id === 'jalley'); if (jw && J.lane) jw.z1 = J.old.z - J.lane - .2;   // 짧게 줄인 골목: 우정국로 보도에서 일주문 앞까지
  if (I && J.lane) I.moved.lane = J.lane;
  if (jw) { const a = tf(jw.x1, jw.z1), b = tf(jw.x2, jw.z2); jw.x1 = Math.min(a.x, b.x); jw.x2 = Math.max(a.x, b.x); jw.z1 = Math.min(a.z, b.z); jw.z2 = Math.max(a.z, b.z); jw.name = '조계사 일주문 앞'; jw.f = 1; }
  const jp = d.places.find(p => p.id === 'joyongsa'); if (jp && I) { jp.at = { x: I.street.ax, z: I.street.az, h: -Math.PI / 2 }; jp.major = true; jp.desc = '우정국로 55. 안국동사거리에서 우정국로를 따라 남쪽, 길 서쪽(오른편)의 일주문. 일주문으로 들어가면 법당에서 오늘의 한 문장 따라 쓰기와 목탁 체험을 할 수 있어요(게임 속 연출)'; }
  /* 율곡로 동쪽: 실제 지도에 맞춘 두 길로 바꾼다(R.east). 강아지런 가상 골목과 예전 우정국로 자리는 뺀다 */
  const EA = R.east; if (!EA) return;
  for (let i = d.walk.length - 1; i >= 0; i--) if (/^d[A-Z]{2}$/.test(d.walk[i].id) || d.walk[i].id === 'ujg') d.walk.splice(i, 1);
  const yul = d.walk.find(r => r.id === 'yul'); if (yul) yul.x2 = EA.yulEnd;
  EA.walk.forEach(r => d.walk.push(Object.assign({}, r)));
  EA.night.forEach(p => d.nightPath.push(p));
  const sp = id => d.signposts.find(s => s.id === id), ag = sp('anguk');
  if (ag) { ag.x = EA.cross - 4.0; ag.z = 7.85; ag.face = 'W'; ag.arrow = ['→', '←', '↓']; }   // 남서쪽 모퉁이. 동쪽으로 걷는 사람 기준: 오른쪽 조계사, 왼쪽 감고당길, 뒤로 광화문
  const an = d.places.find(p => p.id === 'anguk'); if (an) { an.at = { x: 81.2, z: 6.4, h: Math.PI / 2 }; an.desc = '율곡로 안국동사거리 동쪽. 1번(북)·6번(남) 출구에서 서쪽 안국동사거리로 가면 남쪽이 우정국로(조계사), 북쪽이 감고당길(열린송현녹지광장 옆). 2번 출구는 북촌로 쪽'; }
  const bk = d.places.find(p => p.id === 'bukchon');
  if (bk) Object.assign(bk, { major: true, name: '열린송현녹지광장 옆 감고당길', keys: ['북촌', '북촌 방향', '송현', '송현공원', '열린송현', '녹지광장', '감고당길', '율곡로3길', '공예박물관'],
    desc: '안국동사거리에서 북쪽으로 감고당길(율곡로3길). 왼편(서쪽)이 열린송현녹지광장, 오른편이 서울공예박물관. 감고당길을 따라 북쪽 끝까지 가면 정독도서관 앞이에요', at: { x: 74.7, z: -13.2, h: Math.PI },
    real: { name: '열린송현녹지광장', text: '실제 열린송현녹지광장은 율곡로 북쪽, 경복궁 동십자각과 안국동사거리 사이 옛 송현동 부지예요. 감고당길이 공원 동쪽을 따라 북쪽 정독도서관·북촌으로 이어져요.' } });
  /* 서울공예박물관(율곡로3길 4): 감고당길 동쪽. 이정표 두 곳(안국동사거리 남서쪽, 감고당길)에서 가리킨다 */
  if (!d.places.find(p => p.id === 'craft')) d.places.push({ id: 'craft', major: true, name: '서울공예박물관', keys: ['서울공예박물관', '공예박물관', '공예', '박물관', '안국', '감고당길'],
    desc: '율곡로3길 4. 안국동사거리에서 감고당길로 들어서면 오른편(동쪽). 안국역 1번 출구 바로 위. 실내 관람은 게임 속에서 곧 열어요. 실제 관람 시간은 박물관 공식 안내를 확인하세요', at: { x: 76.3, z: -9.6, h: -Math.PI / 2 } });
  { const s1 = sp('songhyeon'); if (s1 && s1.to.indexOf('craft') < 0) { s1.to.push('craft'); s1.arrow.push('→'); } if (ag && ag.to.indexOf('craft') < 0) { ag.to.push('craft'); ag.arrow.push('↖'); } }
  /* 강아지런: 가상 골목이 빠졌으니 실측 길 위의 경유지와 윤곽으로 바꾼다(R.dogrun) */
  const DR = R.dogrun, dc = d.courses.dogrun;
  if (dc && DR) { dc.cps = DR.cps; d.dogPath = DR.path; d.dogCpAt = DR.cpAt; d.dogEyes = DR.eyes; const rc = d.places.find(p => p.id === 'runcrew'); if (rc && rc.real) rc.real.text = DR.real; }
  else if (dc) dc.off = '실측 지도 미리보기에서는 강아지런 길이 실제 길과 달라 잠시 쉬어요';
  /* 막혀 있던 길 끝 잇기(R.links): 계곡 묶음을 서쪽으로 밀어 옥인길을 늘린 뒤, 새 길을 더한다 */
  const LK = R.links; if (!LK) return;
  const wk = id => d.walk.find(r => r.id === id), S = LK.shift, inBox = (x, z) => x < S.x && z > S.z1 && z < S.z2;
  d.walk.forEach(r => { if (r.palace || r.id === 'ogin' || !(r.x2 <= S.x + .1 && r.z1 >= S.z1 && r.z2 <= S.z2)) return; r.x1 += S.dx; r.x2 += S.dx; r.z1 += S.dz || 0; r.z2 += S.dz || 0; if (r.gy && r.gy.axis === 'x') { r.gy.from += S.dx; r.gy.to += S.dx; } if (r.gy && r.gy.axis === 'z') { r.gy.from += S.dz || 0; r.gy.to += S.dz || 0; } });
  const og = wk('ogin'); if (og) og.x1 += S.dx;
  const seen = new Set(), mv = o => {
    if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o);
    if (Array.isArray(o)) { if (o.length >= 2 && typeof o[0] === 'number' && typeof o[1] === 'number') { if (inBox(o[0], o[1])) { o[0] += S.dx; o[1] += S.dz || 0; } return; } o.forEach(mv); return; }
    if (typeof o.x === 'number' && typeof o.z === 'number' && inBox(o.x, o.z)) { o.x += S.dx; o.z += S.dz || 0; if (typeof o.ax === 'number') o.ax += S.dx; if (typeof o.az === 'number') o.az += S.dz || 0; }
    if (typeof o.x1 === 'number' && typeof o.x2 === 'number' && typeof o.z1 === 'number' && o.x2 <= S.x && o.z1 >= S.z1 && o.z2 <= S.z2) { o.x1 += S.dx; o.x2 += S.dx; o.z1 += S.dz || 0; o.z2 += S.dz || 0; }
    Object.keys(o).forEach(k => { if (k !== 'walk' && k !== 'realMap' && k !== 'interiors') mv(o[k]); });
  };
  mv(d);
  const jh = wk('jaha'); if (jh) jh.z1 = LK.jahaN;
  const gm = wk('gmg'); if (gm) { gm.z1 = LK.gmgN; gm.name = '감고당길 · 정독도서관 가는 길'; }
  LK.walk.forEach(r => d.walk.push(Object.assign({}, r)));
  d.places.push({ id: 'yunboseon', name: '윤보선길', keys: ['윤보선길', '윤보선가', '윤보선', '헌법재판소', '헌재', '백송', '재동 백송', '덕성여고', '덕성여자고등학교'],
    desc: '안국역 1번 출구 옆에서 북쪽으로 오르는 좁은 길. 왼편 덕성여고, 오른편 헌법재판소 뒤편과 윤보선가를 지나 북촌로5길(정독도서관 · 가회동)로 이어져요', at: { x: 88.4, z: -86, h: Math.PI },
    real: { name: '윤보선길', text: '실제 윤보선길은 안국역 1번 출구 옆 율곡로에서 북쪽으로 약 380m. 서울공예박물관 · 덕성여고와 헌법재판소 사이를 지나 윤보선가(사적) 앞에서 북촌로5길과 만나요. 재동 백송(천연기념물)은 헌법재판소 안 뒤편에 있어요. 게임에서는 길을 곧게 폈어요.' } });
  /* 밤길 빛: 새 길 가운데 줄을 따라 12칸마다, 늘린 옥인길에도 */
  LK.walk.forEach(r => { const w = r.x2 - r.x1, h = r.z2 - r.z1, L = Math.max(w, h); if (L < 10) return; for (let t = 6; t < L - 2; t += 12) d.nightPath.push(w > h ? [r.x1 + t, (r.z1 + r.z2) / 2, 2.0] : [(r.x1 + r.x2) / 2, r.z1 + t, 2.0]); });
  [-158, -170].forEach(x => d.nightPath.push([x, -58.2, 2.0]));
  const FC = LK.forecourt, din = d.doors.find(x => x.id === 'palace-in');
  if (FC && din) {
    d.walk.push({ id: 'fc', name: '경복궁 · 흥례문 앞마당', palace: true, fc: true, x1: FC.x - 24, x2: FC.x + 24, z1: FC.z - 10.6, z2: FC.z + 9.6 },
                { id: 'fcw', name: '경복궁 · 국립고궁박물관 가는 길', palace: true, fc: true, x1: FC.x - 40.2, x2: FC.x - 23.8, z1: FC.z - 2.4, z2: FC.z + 2.4 },
                { id: 'mus', name: '국립고궁박물관 앞', palace: true, fc: true, x1: FC.x - 54, x2: FC.x - 40, z1: FC.z - 9, z2: FC.z + 9 });
    FC.inside = Object.assign({}, din.to); din.to = { x: FC.x, z: FC.z + 7.4, h: Math.PI };   // 관람 입구 → 앞마당. 흥례문을 지나야 궁 안(예전 도착 자리)
  }
  const DS = LK.deoksu;
  if (DS) {
    d.walk.push(
      { id: 'sjdN', name: '세종대로 · 광화문 사거리', x1: -12, x2: -7, z1: 64, z2: 76 },
      { id: 'dsgF', name: '세종대로 · 대한문 앞', f: 1, x1: -12, x2: -7, z1: 234, z2: 242 },   // 대한문 앞에서는 문 쪽을 본다(sjd보다 먼저)
      { id: 'sjd', name: '세종대로 · 덕수궁 가는 길', f: 2, x1: -12, x2: -7, z1: 74, z2: 263.5 },
      { id: 'smr', name: '새문안로', f: -1, x1: -106, x2: -10, z1: 76, z2: 81 },
      { id: 'jdg', name: '정동길', f: 0, x1: -106, x2: -100, z1: 76, z2: 263.5 },
      { id: 'ddg', name: '덕수궁 돌담길', f: 1, x1: -106, x2: -10, z1: 257.5, z2: 263.5 },
      { id: 'dsg0', name: '덕수궁 · 대한문', dsg: true, f: 1, x1: -22.5, x2: -11.5, z1: 236.4, z2: 239.6 },
      { id: 'dsg0b', name: '덕수궁 · 대한문 안 마당', dsg: true, f: 1, x1: -34, x2: -22, z1: 226, z2: 246 },
      { id: 'dsg1', name: '덕수궁 · 금천교 지나 서쪽 길', dsg: true, f: 1, x1: -84, x2: -33, z1: 233, z2: 239 },
      { id: 'dsg2a', name: '덕수궁 · 중화문', dsg: true, f: 0, x1: -59.4, x2: -54.6, z1: 221, z2: 234 },
      { id: 'dsg2', name: '덕수궁 · 중화전 앞마당', dsg: true, f: 0, x1: -68, x2: -46, z1: 205, z2: 222 },
      { id: 'dsg3', name: '덕수궁 · 석조전 앞 정원', dsg: true, f: 0, x1: -96, x2: -80, z1: 215.5, z2: 246 },
      { id: 'dsg4', name: '덕수궁 · 함녕전 앞', dsg: true, f: 0, x1: -32, x2: -22, z1: 208, z2: 227 });
    const sp = d.signposts.find(x => x.id === 'plaza'); if (sp) { sp.to.push('deoksu'); sp.arrow.push('↓'); }
    d.blocks.push({ id: 'dsgfountain', x1: -91.6, x2: -84.4, z1: 226.4, z2: 233.6 });
    d.places.push(
      { id: 'deoksu', major: true, name: '덕수궁 대한문', keys: ['덕수궁', '대한문', '중화전', '석조전', '함녕전', '수문장', '서울광장', '시청', 'Deoksugung'], desc: '광화문광장 남쪽 끝에서 세종대로를 따라 남쪽으로. 서울광장 건너편 대한문으로 걸어 들어가요', at: { x: -9.5, z: 238, h: -Math.PI / 2 },
        real: { name: '덕수궁', text: '실제 덕수궁은 서울광장 건너편 세종대로 99. 대한문으로 들어가 금천교 · 중화문 · 중화전, 서쪽에 석조전, 북쪽에 함녕전이 있어요. 게임 속 거리와 크기는 줄였어요. 관람료 · 관람 시간 · 수문장 교대식 시간은 공식 안내를 확인하세요.' } },
      { id: 'doldam', major: true, name: '덕수궁 돌담길', keys: ['돌담길', '덕수궁 돌담길', '정동길', '정동', '시립미술관', '정동제일교회', '새문안로'], desc: '대한문 왼쪽(남쪽)에서 궁 담을 따라 서쪽으로 걷는 길. 끝에서 정동길로 올라가 새문안로를 따라 광장으로 한 바퀴', at: { x: -40, z: 260.5, h: -Math.PI / 2 } });
  }
  const KB = LK.kyobo;
  if (KB) {
    const O = KB.in;
    d.walk.push(
      { id: 'kybX', name: '세종대로 횡단보도 · 교보문고 쪽', x1: 8.6, x2: 23, z1: 62.4, z2: 65.6 },
      { id: 'kybS', name: '교보생명빌딩 앞', f: -1, x1: 22.4, x2: 25, z1: 50, z2: 66 },
      { id: 'kbo', name: '교보문고 광화문', kyobo: true, x1: O.x - 27.4, x2: O.x + 27.4, z1: O.z - 16.4, z2: O.z + 17 });
    /* 큰 독서 책상(가운데, 동서로 길다)과 의자: 북쪽 줄은 남쪽을, 남쪽 줄은 북쪽을 보고 앉는다 */
    d.blocks.push({ id: 'kbtable', x1: O.x - 12.8, x2: O.x + 12.8, z1: O.z - 1.3, z2: O.z + 1.3 });
    [[-18, 8], [18, 8], [-18, -7], [18, -7]].forEach((t, i) => d.blocks.push({ id: 'kbflat' + i, x1: O.x + t[0] - 3, x2: O.x + t[0] + 3, z1: O.z + t[1] - 1.3, z2: O.z + t[1] + 1.3 }));
    for (let i = 0; i < 6; i++) { const x = O.x - 10 + i * 4;
      d.seats.push({ id: 'kbn' + i, kind: 'bench', custom: true, kyobo: true, label: '독서 책상 의자', x, z: O.z - 1.85, h: 0, ax: x, az: O.z - 2.9 },
                   { id: 'kbs' + i, kind: 'bench', custom: true, kyobo: true, label: '독서 책상 의자', x, z: O.z + 1.85, h: Math.PI, ax: x, az: O.z + 2.9 }); }
    /* 빈백 독서 쉼터(남서쪽, 계단 왼쪽): 빈백 셋. 등을 북쪽에 두고 남쪽(계단 쪽)을 보며 비스듬히 눕는다(카메라가 누운 얼굴 쪽에서 보게). 신간 진열대(남동쪽)는 town30.js */
    [-22, -17.5, -13].forEach((dx, i) => { const x = O.x + dx, z = O.z + 14.2;
      d.blocks.push({ id: 'kbbag' + i, x1: x - .55, x2: x + .55, z1: z - .75, z2: z + .2 });
      d.seats.push({ id: 'kbbag' + i, kind: 'bench', custom: true, kyobo: true, beanbag: true, label: '빈백 · 누워서 읽기', x, z: z + .05, h: 0, ax: x, az: z + 1.25 }); });
    d.blocks.push({ id: 'kbnew', x1: O.x + 14.6, x2: O.x + 21.4, z1: O.z + 12.5, z2: O.z + 13.3 });
    d.places.push({ id: 'kyobo', major: true, name: '교보문고 광화문', keys: ['교보문고', '교보', '서점', '책', '책방', '광화문글판', 'Kyobo', 'bookstore'], desc: '광화문광장 남쪽 끝에서 동쪽 횡단보도를 건너 교보생명빌딩 지하. 안에서 책을 골라 읽어요', at: { x: 23.7, z: 59.4, h: Math.PI / 2 },
      real: { name: '교보문고 광화문점', text: '실제 교보문고 광화문점은 세종로 사거리 북동쪽 교보생명빌딩 지하예요. 게임 속 매장 배치는 분위기만 살렸고, 책은 저작권이 끝난 옛 시와 한국이랑이 쓴 글만 읽을 수 있어요.' } });
  }
  EA.stubs = [];   // 범위 밖 표지(삼청로·북촌로)는 이제 진짜 길이다
  /* 새 길과 겹치는 율곡로 북쪽 한옥 자리를 길 바깥으로 */
  /* 2026-12-09 윤보선길(x 86.8~90)을 비켜 길 양옆으로: 서쪽은 공예박물관 · 덕성여고까지, 동쪽은 북촌로 사이 좁은 띠 */
  EA.hanok = [[92.8, -9.5, 4.8, 9], [92.8, -27, 4.8, 12], [103.8, -13, 6, 12], [106, -6, 8, 8], [80.4, -22, 6.4, 7], [81.8, -36, 9.2, 6], [64, -38, 16, 6], [116, -28, 6, 20], [116, -50, 8, 10], [81.8, -93, 9.2, 9], [62, -88, 12, 7], [114, -90, 8, 9], [115, -118, 9, 7], [97, -124, 8, 8], [113.5, -130, 9, 6]];
  EA.trees = EA.trees.filter(t => !(t[0] > 90 && t[0] < 101 && t[1] < -1));
})();
