// 통인시장 입구 → 반찬 판매대 → 공동 식탁 실제 걷기 회귀(낮/밤). 지도 '통인시장 입구로' 버튼으로 시작해 경로 탐색으로 걷는다(P.x/P.z를 직접 쓰는 순간이동은 시작 위치 한 번뿐).
// 사용: NODE_PATH=<playwright-core 상위> CHROME=/usr/bin/chromium node tools/qa/market-walk.js  (서버: python3 -m http.server 8799)
const { chromium } = require(process.env.PW || 'playwright-core');
const base = process.env.U || 'http://127.0.0.1:8799/seochon/?qa=1';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium', args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
  let bad = 0;
  for (const night of [0, 1]) {
    const ctx = await b.newContext({ viewport: { width: 384, height: 832 }, isMobile: true, hasTouch: true }); const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/jsdelivr|ERR_|Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await p.goto(base + (night ? '&night=1' : ''), { waitUntil: 'load', timeout: 120000 });
    await p.waitForFunction(() => window.__hg && __hg.things.length, null, { timeout: 120000 });
    // 시작은 순간이동이 아니라 실제 지도 버튼: 지도 → 전국 지도 → '통인시장 입구로'
    await p.locator('#b-map').click(); await p.waitForTimeout(400); await p.getByRole('button', { name: '전국 지도' }).click(); await p.waitForTimeout(400);
    await p.getByRole('button', { name: '통인시장 입구로' }).first().click(); await p.waitForTimeout(1200);
    await p.screenshot({ path: `/tmp/walk-${night}-start.png` });
    const r = await p.evaluate(() => {
      const H = __hg; H.pause(); if (!H.inWalk(H.P.x, H.P.z)) return [['start', 'OFFROAD ' + H.P.x + ',' + H.P.z]]; const out = []; const log = (k, v) => out.push([k, v]);
      const D = HG.data || null;
      log('start', { x: +H.P.x.toFixed(1), z: +H.P.z.toFixed(1), inWalk: true });
      // 실제 걷기: 목표까지 dt=1/30로 sim 하며 위치 궤적·끼임(1초 동안 0.05 미만 이동) 측정
      const walk = (id, max = 60 * 120) => {
        const t = H.things.find(x => x.id === id); if (!t) return { id, r: 'NOTHING' }; if (t.enabled && !t.enabled()) return { id, r: 'OFF' };
        let a = 0, dist = 0, px = H.P.x, pz = H.P.z, stuck = 0, ws = 0, mx = 0; const o = t.act; t.act = function () { a++; t.act = o; return o.apply(this, arguments); };
        H.activate(id);
        for (let i = 0; i < max && !a; i++) { H.sim(1, 1 / 60); const d = Math.hypot(H.P.x - px, H.P.z - pz); dist += d; px = H.P.x; pz = H.P.z; if (d < .0005 && H.P.path && H.P.path.length) { ws++; mx = Math.max(mx, ws); } else ws = 0; if (d > 1.0) stuck = -1e9; }
        H.sim(20); t.act = o;
        return { id, r: a ? 'ok' : 'NOREACH', dist: +dist.toFixed(1), maxStallFrames: mx, teleportJump: stuck < 0, at: [+H.P.x.toFixed(1), +H.P.z.toFixed(1)], mode: H.P.mode };
      };
      const clickRe = re => { const bt = [...document.querySelectorAll('#sheet button, #ctx button')].filter(b => b.offsetParent && !b.disabled && new RegExp(re).test(b.textContent.trim())); if (!bt.length) return 'NOBTN ' + re + ' have:' + [...document.querySelectorAll('#sheet button, #ctx button')].filter(b => b.offsetParent).map(b => b.textContent.trim()).join('|'); bt[0].click(); H.sim(10); return 'ok'; };
      log('night', typeof HG !== 'undefined' && HG.townApi && HG.townApi.night ? 'api' : 'n/a');
      log('trays', walk('trays')); log('tteok', walk('tongs:tteok')); log('egg', walk('tongs:egg')); log('japchae', walk('tongs:japchae'));
      log('pay', clickRe('계산')); log('seat', walk('seat:t1')); log('seatState', { mode: H.P.mode, seat: H.P.seat && H.P.seat.id }); H.sim(180);
      log('mytray', walk('mytray')); H.sim(240); log('meal', JSON.stringify(H.meal || null).slice(0, 120));
      const before = [H.P.x, H.P.z]; H.keys && 0; log('exitWalk', walk('trays')); // 일어나서 다시 걸을 수 있는지(퇴장)
      log('standMode', H.P.mode);
      return out;
    });
    console.log('=== ' + (night ? '밤' : '낮') + ' ==='); r.forEach(x => console.log(x[0], JSON.stringify(x[1]))); console.log('errs', JSON.stringify(errs));
    if (errs.length || r.some(x => x[1] && (x[1].r === 'NOREACH' || x[1].r === 'NOTHING' || x[1].teleportJump || (typeof x[1] === 'string' && /^(NOBTN|OFFROAD)/.test(x[1]))))) bad++;
    await ctx.close();
  }
  await b.close(); console.log(bad ? 'FAIL' : 'PASS'); process.exit(bad ? 1 : 0);
})();
