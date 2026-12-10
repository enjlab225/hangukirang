// 사용: U=<주소>?qa=1 [ONLY=정규식] node tools/qa/missions-sweep.js (playwright 필요) · 2026-12-11
// 오늘의 미션 20개 끝까지 해 보기: 미션마다 새 창(384×832), 그 미션 하나만 고정하고 실제 버튼·물건을 눌러 완료 신호까지
const { chromium, open } = require('./qa-lib');
const wait = (ms, n = 300) => `new Promise(r=>setTimeout(()=>{Q.sim(${n});r(Q.state())},${ms}))`;
const live = ms => `(__hg.resume(), new Promise(r=>setTimeout(()=>{__hg.pause();r(Q.state())},${ms})))`;
const eatBag = ["Q.act('bag:0')", "Q.sim(90)", "Q.act('bag:0')", "Q.sim(240)"];
const S = {
  skate: ["Q.act('rentdesk')", "Q.act('rinkgate')", "Q.sim(120)", live(14000)],
  dogrun: ["Q.act('crew:dogrun')", "Q.click('같이 출발')", "Q.sim(60*240)", "Q.act('crewbaguette')", "Q.act('milkcan')", "Q.sim(120),Q.state()", "Q.act('milkcan')", "Q.sim(240),Q.state()"],
  snack: ["Q.act('yamcart')", "Q.click('붕어빵')", "Q.act('seat:b1')", "Q.sim(150)", ...eatBag],
  hike: ["Q.act('crew:hike')", "Q.click('같이 출발')", "Q.sim(60*240)", "Q.act('peakshop')", "Q.click('김밥 70')", "Q.act('peakwater')", "Q.act('seat:peak1')", "Q.sim(240)", "Q.act('peakcup')", "Q.sim(200)", "Q.act('peakcup')", "Q.sim(200)", "Q.act('peakcup')", "Q.sim(200)", "Q.act('peakcup')", "Q.sim(200)", "Q.act('peakside')", "Q.sim(200)", "Q.act('peakside')", "Q.sim(200)", "Q.state()", "Q.act('crew:hike')", "Q.click('같이 가기')", "Q.sim(60*200),Q.state()"],
  valley: ["__hg.town.follow('valley')", "Q.sim(60*200),Q.state()"],
  chicken: ["Q.act('takeout:chicken')", "Q.click('포장')", "Q.act('seat:mb1')", "Q.sim(150)", ...eatBag],
  lunch: ["Q.act('trays')", "Q.act('tongs:tteok')", "Q.act('tongs:egg')", "Q.act('tongs:japchae')", "Q.click('계산')", "Q.act('seat:t1')", "Q.sim(180)", "Q.act('mytray')", "Q.sim(240)"],
  'pouch-market': ["__hg.town.daily.open()", "Q.click('길 안내')", "Q.sim(60*200),Q.state()", "Q.act('pouch:market')", "Q.sim(120)"],
  camel: ["Q.act('shopdoor:camelcoffee')", "Q.act('camel:counter')", "Q.click('계산')", wait(4000), "Q.rep('크림',3)", "Q.click('쟁반')", "Q.act('seat:camelcoffee-w1')", "Q.sim(180)", "Q.rep('한 모금', 8)", "Q.sim(120),Q.state()"],
  'real-sign': ["Q.act('shopdoor:rs-tosok')"],
  palace: ["Q.act('door:palace-in')", "Q.click('낮 관람')", "Q.sim(120)", "Q.act('fc:ticket')"],
  palacewalk: ["Q.act('door:palace-in')", "Q.click('낮 관람')", "Q.sim(120)", "Q.act('fc:ticket')", "Q.act('fc:heungrye')", "Q.sim(120)", "Q.act('spot:yeongje')"],
  pilsa: ["Q.act('shopdoor:joyongsa')", "Q.act('seat:joyongsa-j1')", "Q.sim(180)", "Q.act('book')", "(i=>{i.value=__hg.town.temple.today().line;i.dispatchEvent(new Event('input'));return i.value})(document.querySelector('input.write'))", "Q.sim(60),Q.state()"],
  ring: ["Q.act('shopdoor:rs-craft')", "Q.act('msn:ring')", "Q.click('만들기')", "Q.rep('망치', 12)"],
  nap: ["Q.act('seat:msn-nap')", "Q.sim(120)", live(15000)],
  photo: ["Q.act('msn:photo')", "Q.click('찍기')", wait(5000, 100), wait(5000, 100), wait(5000, 100)],
  exhibit: ["Q.act('msn:exhibit')", "Q.rep('다음 쪽', 6)", "Q.click('다 봤어요')"],
  book: ["Q.act('kb:in')", "Q.act('kb:shelf:poem')", "Q.click('서시')", "Q.rep('다음 쪽', 20)", "Q.click('다 읽었어요')"],
  notebook: ["Q.act('kb:in')", "Q.act('msn:note')", "Q.click('줄 노트')"],
  bike: ["Q.act('bikerack')", "Q.click('두 바퀴')", "Q.sim(9000)"],
};
const ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  const ids = Object.keys(S).filter(id => !ONLY || ONLY.test(id)); const res = {};
  await Promise.all([0, 1, 2, 3].map(async w => { for (let i = w; i < ids.length; i += 4) { const id = ids[i]; const [ctx, p] = await open(b);
    await p.evaluate(id => { __hg.closeSheet(); __hg.town.daily.force([id]); }, id); const log = [];
    for (const s of S[id]) { let r; try { r = await p.evaluate(s); } catch (e) { r = 'THROW ' + e.message.slice(0, 120); } log.push(s.slice(0, 40) + ' → ' + String(JSON.stringify(r)).slice(0, 160)); if (await p.evaluate(id => Q.done(id), id)) break; }
    const done = await p.evaluate(id => Q.done(id), id), st = await p.evaluate(() => Q.state());
    res[id] = (done ? 'DONE ' : 'FAIL ') + id + (done ? '' : '\n   ' + log.join('\n   ') + '\n   STATE ' + JSON.stringify(st)) + (p.errs.length ? '\n   ERR ' + p.errs.join(' ; ') : '');
    console.log(res[id]); await ctx.close(); } }));
  await b.close(); })();
