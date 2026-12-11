// 상점: 실제로 걸어가 사기, 엽전은 한 번만 빠진다, 모자라면 사지 못한다, 가게 문 드나들기
const { test, expect } = require('./fixtures');

test('포장마차에서 붕어빵을 사면 20냥이 한 번만 빠진다', async ({ page, game }) => {
  await game.open();
  await game.step("Q.act('yamcart')");
  const btns = await game.eval(() => Q.btns());
  expect(btns.some(b => /붕어빵.*20냥/.test(b)), '메뉴 단추: ' + btns.join('|')).toBeTruthy();
  await game.step("Q.click('붕어빵')");
  const s = await game.eval(() => ({ coins: __hg.S.coins, spent: __hg.S.ledger.filter(l => l.amt < 0).map(l => l.amt) }));
  expect(s).toEqual({ coins: 280, spent: [-20] });
  await game.eval(() => __hg.sim(180));   // 화면 숫자는 프레임마다 내려간다: 게임 시간 3초 진행
  await expect(page.locator('#coin-n')).toHaveText('280');
});

test('엽전이 모자라면 사지 못하고 엽전이 음수가 되지 않는다', async ({ game }) => {
  await game.open();
  await game.eval(() => { __hg.S.coins = 5; });
  await game.steps(["Q.act('yamcart')", "Q.click('붕어빵')"]);
  const s = await game.eval(() => ({ coins: __hg.S.coins, spent: __hg.S.ledger.filter(l => l.amt < 0).length, hint: Q.hints.slice(-1)[0] }));
  expect(s.coins).toBe(5);
  expect(s.spent).toBe(0);
  expect(s.hint).toMatch(/모자라요/);
});

test('교보문고에 들어가 노트를 사고 다시 밖으로 나온다', async ({ game }) => {
  await game.open();
  await game.step("Q.act('kb:in')");
  expect(await game.eval(() => __hg.town.kyobo.inKB())).toBeTruthy();
  await game.steps(["Q.act('msn:note')", "Q.click('줄 노트')"]);
  expect(await game.eval(() => __hg.S.coins)).toBe(285);
  await game.step("Q.act('kb:out')");
  await game.eval(() => __hg.sim(60));
  const st = await game.eval(() => ({ inKB: __hg.town.kyobo.inKB(), on: __hg.inWalk(__hg.P.x, __hg.P.z) }));
  expect(st).toEqual({ inKB: false, on: true });
});

test('카멜커피(실제 가게) 문으로 들어갔다 나온다', async ({ game }) => {
  await game.open();
  await game.step("Q.act('shopdoor:camelcoffee')");
  expect(await game.eval(() => !!__hg.indoor)).toBeTruthy();
  await game.step("Q.act('shopexit:camelcoffee')");
  await game.eval(() => __hg.sim(90));
  const st = await game.eval(() => ({ indoor: !!__hg.indoor, on: __hg.inWalk(__hg.P.x, __hg.P.z) }));
  expect(st).toEqual({ indoor: false, on: true });
});
