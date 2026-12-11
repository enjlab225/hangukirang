// 저장: 첫 방문 엽전, 새로고침 뒤 유지, 중복 지급 없음, 저장소가 깨지거나 막혀도 게임이 뜬다
const { test, expect } = require('./fixtures');

test('첫 방문 환영 엽전 300냥, 새로고침해도 한 번만 받는다', async ({ page, game }) => {
  await game.open();
  const first = await game.eval(() => ({ coins: __hg.S.coins, welcome: __hg.S.ledger.filter(l => l.id === 'welcome').length }));
  expect(first).toEqual({ coins: 300, welcome: 1 });
  await game.eval(() => __hg.sim(180));   // 화면 숫자는 프레임마다 세어 올라간다: 실제 시간 대신 게임 시간 3초를 진행(느린 CI에서도 같은 결과)
  await expect(page.locator('#coin-n')).toHaveText('300');
  await page.reload(); await game.open();
  const again = await game.eval(() => ({ coins: __hg.S.coins, welcome: __hg.S.ledger.filter(l => l.id === 'welcome').length }));
  expect(again).toEqual({ coins: 300, welcome: 1 });
});

test('산 기록(엽전)이 새로고침 뒤에도 남는다', async ({ page, game }) => {
  await game.open();
  await game.steps(["Q.act('yamcart')", "Q.click('붕어빵')"]);
  expect(await game.eval(() => __hg.S.coins)).toBe(280);
  await game.eval(() => __hg.saveNow());
  await page.reload(); await game.open();
  expect(await game.eval(() => __hg.S.coins)).toBe(280);
  await game.eval(() => __hg.sim(180));
  await expect(page.locator('#coin-n')).toHaveText('280');
});

test('저장값이 깨져 있어도 새로 시작한다', async ({ page, game }) => {
  await game.open({ init: () => { try { localStorage.setItem('hangukirang.v1', '{깨진 저장값'); } catch (e) {} } });
  expect(await game.eval(() => __hg.S.coins)).toBe(300);
  await expect(page.locator('#fail')).toBeHidden();
});

test('브라우저 저장소가 막혀 있어도(사생활 보호 모드) 게임이 뜬다', async ({ page, game }) => {
  await game.open({ init: () => {
    const boom = () => { throw new DOMException('blocked', 'SecurityError'); };
    Object.defineProperty(window, 'localStorage', { configurable: true, get: boom });
  } });
  await expect(page.locator('#fail')).toBeHidden();
  expect(await game.eval(() => __hg.S.coins)).toBe(300);
});
