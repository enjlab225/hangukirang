// 전수 점검(FULL=1 일 때만, 모바일 화면): 오늘의 미션 20개 끝까지 · 모든 문 드나들기
// tools/qa/missions-sweep.js · doors-sweep.js 를 통과/실패 판정이 있는 시험으로 옮긴 것(단계는 그대로)
const { test, expect } = require('./fixtures');
test.skip(process.env.FULL !== '1', '전수 점검은 FULL=1 일 때만(매일 밤 CI·출시 전)');
test.skip(({ isMobile }) => !isMobile, '전수 점검은 모바일 화면 한 번만');

const wait = (ms, n = 300) => `new Promise(r=>setTimeout(()=>{Q.sim(${n});r(Q.state())},${ms}))`;
const live = ms => `(__hg.resume(), new Promise(r=>setTimeout(()=>{__hg.pause();r(Q.state())},${ms})))`;
const eatBag = ["Q.act('bag:0')", "Q.sim(90)", "Q.act('bag:0')", "Q.sim(240)"];
const MISSIONS = {
  skate: ["Q.act('rentdesk')", "Q.act('rinkgate')", "Q.sim(120)", live(14000)],
  dogrun: ["Q.act('crew:dogrun')", "Q.click('같이 출발')", "Q.sim(60*240)", "Q.act('crewbaguette')", "Q.act('milkcan')", "Q.sim(120)", "Q.act('milkcan')", "Q.sim(240)"],
  snack: ["Q.act('yamcart')", "Q.click('붕어빵')", "Q.act('seat:b1')", "Q.sim(150)", ...eatBag],
  hike: ["Q.act('crew:hike')", "Q.click('같이 출발')", "Q.sim(60*240)", "Q.act('peakshop')", "Q.click('김밥 70')", "Q.act('peakwater')", "Q.act('seat:peak1')", "Q.sim(240)", "Q.act('peakcup')", "Q.sim(200)", "Q.act('peakcup')", "Q.sim(200)", "Q.act('peakcup')", "Q.sim(200)", "Q.act('peakcup')", "Q.sim(200)", "Q.act('peakside')", "Q.sim(200)", "Q.act('peakside')", "Q.sim(200)", "Q.act('crew:hike')", "Q.click('같이 가기')", "Q.sim(60*200)"],
  valley: ["__hg.town.follow('valley')", "Q.sim(60*200)"],
  chicken: ["Q.act('takeout:chicken')", "Q.click('포장')", "Q.act('seat:mb1')", "Q.sim(150)", ...eatBag],
  lunch: ["Q.act('trays')", "Q.act('tongs:tteok')", "Q.act('tongs:egg')", "Q.act('tongs:japchae')", "Q.click('계산')", "Q.act('seat:t1')", "Q.sim(180)", "Q.act('mytray')", "Q.sim(240)"],
  'pouch-market': ["__hg.town.daily.open()", "Q.click('길 안내')", "Q.sim(60*200)", "Q.act('pouch:market')", "Q.sim(120)"],
  camel: ["Q.act('shopdoor:camelcoffee')", "Q.act('camel:counter')", "Q.click('계산')", wait(4000), "Q.rep('크림',3)", "Q.click('쟁반')", "Q.act('seat:camelcoffee-w1')", "Q.sim(180)", "Q.rep('한 모금', 8)", "Q.sim(120)"],
  'real-sign': ["Q.act('shopdoor:rs-tosok')"],
  palace: ["Q.act('door:palace-in')", "Q.sim(120)", "Q.act('fc:ticket')"],
  palacewalk: ["Q.act('door:palace-in')", "Q.sim(120)", "Q.act('fc:ticket')", "Q.act('fc:heungrye')", "Q.sim(120)", "Q.act('spot:yeongje')"],
  pilsa: ["Q.act('shopdoor:joyongsa')", "Q.act('seat:joyongsa-j1')", "Q.sim(180)", "Q.act('book')", "(i=>{i.value=__hg.town.temple.today().line;i.dispatchEvent(new Event('input'));return i.value})(document.querySelector('input.write'))", "Q.sim(60)"],
  ring: ["Q.act('shopdoor:rs-craft')", "Q.act('msn:ring')", "Q.click('만들기')", "Q.rep('망치', 12)"],
  nap: ["Q.act('seat:msn-nap')", "Q.sim(120)", live(15000)],
  photo: ["Q.act('msn:photo')", "Q.click('찍기')", wait(5000, 100), wait(5000, 100), wait(5000, 100)],
  exhibit: ["Q.act('msn:exhibit')", "Q.rep('다음 쪽', 6)", "Q.click('다 봤어요')"],
  book: ["Q.act('kb:in')", "Q.act('kb:shelf:poem')", "Q.click('서시')", "Q.rep('다음 쪽', 20)", "Q.click('다 읽었어요')"],
  notebook: ["Q.act('kb:in')", "Q.act('msn:note')", "Q.click('줄 노트')"],
  bike: ["Q.act('bikerack')", "Q.click('두 바퀴')", "Q.sim(9000)"],
};

test.describe('오늘의 미션 전수', () => {
  test('대표 미션 목록이 이 시험 표와 같다(새 미션이 생기면 시험 단계를 더해야 함)', async ({ game }) => {
    await game.open();
    const pool = await game.eval(() => HG.data.daily.pool.map(m => m.id));
    expect(pool.filter(id => !MISSIONS[id]), '시험 단계가 없는 대표 미션').toEqual([]);
  });
  for (const [id, steps] of Object.entries(MISSIONS)) {
    test(`미션 ${id} 끝까지`, async ({ game }) => {
      await game.open();
      await game.eval(id => __hg.town.daily.force([id]), id);
      for (const s of steps) { await game.step(s); if (await game.eval(id => Q.done(id), id)) break; }
      expect(await game.eval(id => Q.done(id), id), '미션 완료 신호').toBeTruthy();
    });
  }
});

test.describe('문 드나들기 전수', () => {
  test('모든 문: 들어가기 → 나가기 → 문 앞 길 위 → 다시 들어가기', async ({ page, game }) => {
    test.setTimeout(30 * 60_000);
    await game.open();
    const pairs = await game.eval(() => { const out = []; __hg.things.forEach(t => { if (t.culled) return; let m;
      if ((m = /^shopdoor:(.*)$/.exec(t.id)) && t.enabled()) out.push([t.id, 'shopexit:' + m[1]]);
      if (t.id === 'kb:in') out.push(['kb:in', 'kb:out']);
      if (t.id === 'door:palace-in') out.push(['door:palace-in', 'fc:out']); }); return out; });
    test.info().annotations.push({ type: '문 수', description: String(pairs.length) });
    expect(pairs.length).toBeGreaterThan(20);
    const bad = [];
    for (const [inId, outId] of pairs) {
      await page.goto('about:blank'); await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
      await game.open();
      const r = await game.eval(([inId, outId]) => {
        const H = __hg, t = H.things.find(x => x.id === inId);
        let placed = false;
        for (const k of [5, 3.5, 2]) { for (const a of [t.ah + Math.PI, t.ah + Math.PI / 2, t.ah - Math.PI / 2, t.ah + Math.PI * .75, t.ah - Math.PI * .75]) {
          const cx = t.ax + Math.sin(a) * k, cz = t.az + Math.cos(a) * k;
          if (H.inWalk(cx, cz)) { H.tp(cx, cz, t.ah); H.sim(5); placed = true; break; } } if (placed) break; }
        if (!placed) { H.tp(t.ax, t.az, t.ah); H.sim(5); }
        Q.hints.length = 0;
        const run = (id, max) => { let prev = { x: H.P.x, z: H.P.z }, f = 0, stuck = 0; H.activate(id);
          for (; f < max; f++) { H.sim(1); const d = Math.hypot(H.P.x - prev.x, H.P.z - prev.z); if (d > 6) return true; if (d < 1e-4 && H.P.mode !== 'warp') stuck++; else stuck = 0; prev = { x: H.P.x, z: H.P.z }; if (stuck > 120) break; }
          return false; };
        const a = run(inId, 60 * 40); H.sim(30);
        const offA = Q.hints.filter(h => /길 밖/.test(h)).length; Q.hints.length = 0;
        if (!a || !H.things.find(x => x.id === outId)) return { a, out: false };
        const c = run(outId, 60 * 40); H.sim(90);
        const distDoor = Math.hypot(H.P.x - t.x, H.P.z - t.z), backOn = H.inWalk(H.P.x, H.P.z), offC = Q.hints.filter(h => /길 밖/.test(h)).length;
        const again = run(inId, 60 * 20);
        return { a, c, offA, offC, distDoor: +distDoor.toFixed(1), backOn, again };
      }, [inId, outId]);
      const ok = r.a && r.c && !r.offA && !r.offC && r.distDoor <= 4 && r.backOn && r.again;
      if (!ok) bad.push(inId + ' ' + JSON.stringify(r));
    }
    expect(bad, '드나들기에 실패한 문').toEqual([]);
  });
});
