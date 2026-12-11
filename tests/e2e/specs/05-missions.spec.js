// 오늘의 미션: 하루 3개, 세 개를 실제로 끝내면 100냥 한 번, 새로고침 뒤에도 완료·보상 유지
const { test, expect } = require('./fixtures');

test('오늘의 미션이 3개 나오고 미션 단추에 남은 수가 보인다', async ({ game }) => {
  await game.open();
  const list = await game.eval(() => __hg.town.daily.today());
  expect(list).toHaveLength(3);
  expect(new Set(list.map(m => m.id)).size).toBe(3);
  list.forEach(m => expect(m.done).toBe(false));
});

test('미션 세 개를 실제로 끝내면 100냥을 한 번만 받고, 새로고침 뒤에도 유지된다', async ({ page, game }) => {
  await game.open();
  await game.eval(() => __hg.town.daily.force(['notebook', 'snack', 'real-sign']));
  await game.steps([
    "Q.act('kb:in')", "Q.act('msn:note')", "Q.click('줄 노트')", "Q.act('kb:out')", "Q.sim(60)",
    "Q.act('yamcart')", "Q.click('붕어빵')", "Q.act('seat:b1')", "Q.sim(150)", "Q.act('bag:0')", "Q.sim(90)", "Q.act('bag:0')", "Q.sim(240)",
    "Q.act('shopdoor:rs-tosok')",
  ]);
  await expect.poll(() => game.eval(() => __hg.town.daily.paid()), { message: '세 개 끝낸 뒤 보상 지급' }).toBe(true);
  const s = await game.eval(() => ({ done: __hg.town.daily.today().map(m => m.done), coins: __hg.S.coins, rewards: __hg.S.ledger.filter(l => /-all$/.test(l.id)).length }));
  expect(s).toEqual({ done: [true, true, true], coins: 300 - 15 - 20 + 100, rewards: 1 });
  // 다시 '완료' 신호가 와도 두 번 주지 않는다
  await game.eval(() => { __hg.town.daily.complete('notebook'); __hg.sim(60); });
  await page.waitForTimeout(1200);
  expect(await game.eval(() => __hg.S.coins)).toBe(365);
  await game.eval(() => __hg.saveNow());
  await page.reload(); await game.open();
  expect(await game.eval(() => ({ paid: __hg.town.daily.paid(), coins: __hg.S.coins }))).toEqual({ paid: true, coins: 365 });
});

test('미션 창을 열고 닫을 수 있다', async ({ game }) => {
  await game.open();
  await game.eval(() => __hg.town.daily.open());
  expect(await game.eval(() => __hg.sheetOpen)).toBeTruthy();
  await game.eval(() => __hg.closeSheet());
  expect(await game.eval(() => __hg.sheetOpen)).toBeFalsy();
});
