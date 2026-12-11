// 올리기 전 필수 회귀 점검(2026-12-11 대표: "하나 고치면 하나가 오류"). 고정 장면을 수정 전(BASE)·후(NEW) 주소에서 같은 순서로 찍어 나란히 비교한다.
// 사용: BASE=<고정 테스트 주소 또는 수정 전 로컬>?qa=1 NEW=<수정 후 로컬>?qa=1 [OUT=폴더] node tools/qa/regress.js  (playwright 필요)
// 결과: OUT/<장면>.png(왼쪽 전 · 오른쪽 후), OUT/report.html, 콘솔에 장면마다 픽셀 차이 %와 오류. 사람들·날씨가 움직여 몇 %는 늘 다르다 → 큰 차이 장면만 눈으로 본다.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const BASE = process.env.BASE || 'https://preview-integrated-ancient-bush-0790.enjlab225.workers.dev/seochon/?qa=1';
const NEW = process.env.NEW || 'http://127.0.0.1:8799/seochon/?qa=1';
const OUT = process.env.OUT || 'regress-out';
const W = 384, H = 832;
/* 장면: 문자열은 페이지 안에서 실행한다. A(id) = 물건까지 걸어가 누르기, S(n) = n프레임 진행 */
const SCENES = [
  ['01-first', ''],
  ['02-walk-plaza', '__hg.tp(0, 40, Math.PI); S(30); __hg.tapGround(0, 26); S(50)'],
  ['03-walk-seochon', "N('shopdoor:rs-oliveyoung', 40)"],
  ['04-walk-bukchon', "N('shopdoor:rs-jeongdok', 40)"],
  ['05-skate', "A('rentdesk'); S(60)"],
  ['06-bath', "const t = __hg.things.find(t => /bath|tang|노천/.test(t.id + t.label) && !t.room); if (t) A(t.id); S(60)"],
  ['07-palace', "__hg.tp(0, 4, Math.PI); S(30); A('door:palace-in'); S(120)"],
  ['08-indoor', "N('shopdoor:rs-daiso'); S(120)"],
  ['09-night-plaza', "__hg.town.setPreview && __hg.town.setPreview(true); __hg.tp(0, 40, Math.PI); S(90)"],
];
async function shoot(b, url, name, code) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/jsdelivr|ERR_|favicon/.test(m.text())) errs.push(m.text()); });
  await p.goto(url, { waitUntil: 'load', timeout: 90000 }); await p.waitForFunction(() => window.__hg && __hg.things.length, null, { timeout: 90000 });
  await p.evaluate(code => { document.querySelectorAll('audio,video').forEach(a => { a.muted = true; a.pause(); }); __hg.pause(); __hg.setInstantWarp(true);
    const S = n => __hg.sim(n); const A = (id, max) => { const t = __hg.things.find(x => x.id === id); if (!t) return; __hg.activate(id); __hg.sim(max || 600); };
    const N = (id, max) => { const t = __hg.things.find(x => x.id === id); if (!t) return; const c = __hg.clampToWalk(t.ax + 5, t.az + 5) || { x: t.ax, z: t.az }; __hg.tp(c.x, c.z, Math.PI); __hg.sim(20); A(id, max); };   // 물건 근처 길 위에서 걸어가기
    if (code) eval(code); for (let i = 0; i < 7; i++) __hg.render(); }, code);   // 7번: 6프레임마다 하는 가림 판정까지 거친 화면
  const file = path.join(OUT, name + (url === NEW ? '-new' : '-base') + '.png'); await p.screenshot({ path: file });
  await ctx.close(); return { file, errs };
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch(); const rows = [];
  const cmp = await (await b.newContext()).newPage();
  for (const [name, code] of SCENES) {
    const a = await shoot(b, BASE, name, code), c = await shoot(b, NEW, name, code);
    const d = await cmp.evaluate(async ([x, y]) => {
      const ld = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = s; });
      const A = await ld(x), B = await ld(y), w = A.width, h = A.height, cv = document.createElement('canvas'); cv.width = w * 2 + 12; cv.height = h; const g = cv.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, h); g.drawImage(A, 0, 0); g.drawImage(B, w + 12, 0);
      const da = g.getImageData(0, 0, w, h).data, db = g.getImageData(w + 12, 0, w, h).data; let n = 0;
      for (let i = 0; i < da.length; i += 4) if (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]) > 60) n++;
      return { pct: +(100 * n / (w * h)).toFixed(1), png: cv.toDataURL('image/png') };
    }, ['data:image/png;base64,' + fs.readFileSync(a.file).toString('base64'), 'data:image/png;base64,' + fs.readFileSync(c.file).toString('base64')]);
    fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(d.png.split(',')[1], 'base64'));
    rows.push({ name, pct: d.pct, errBase: a.errs, errNew: c.errs });
    console.log(name.padEnd(18), ('diff ' + d.pct + '%').padEnd(12), c.errs.length ? 'NEW ERR ' + c.errs.slice(0, 2).join(' / ') : '');
  }
  fs.writeFileSync(path.join(OUT, 'report.html'), '<meta charset=utf-8><h1>회귀 점검 · 왼쪽 수정 전 / 오른쪽 수정 후</h1>' + rows.map(r => `<h2>${r.name} · 차이 ${r.pct}%${r.errNew.length ? ' · 오류 ' + r.errNew.join(' / ') : ''}</h2><img src="${r.name}.png" width=780>`).join(''));
  await b.close();
  if (rows.some(r => r.errNew.length)) process.exitCode = 1;
})();
