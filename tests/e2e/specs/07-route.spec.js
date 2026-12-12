// #57 동선 재발 방지: 사람(NPC) 때문에 생긴 떨림·끼임. 실패를 먼저 재현한 뒤 고쳤다(tools/qa/route-audit.js에서 발견).
const { test, expect } = require('./fixtures');

// 바닥을 누르고 걸어가는 동안 프레임마다 잰다: 한 프레임 0.6m 넘는 순간이동(떨림), 걷는 구역 밖, 도착 여부
const walk = (a) => {
  const H = __hg, P = H.P; H.tp(a.fx, a.fz, 0); H.sim(20); H.tapGround(a.tx, a.tz);
  const end = P.path.length ? P.path[P.path.length - 1] : { x: a.tx, z: a.tz };
  let px = P.x, pz = P.z, jumps = 0, off = 0, f = 0, settled = -1;
  for (; f < 60 * a.sec; f++) {
    H.sim(1); const s = Math.hypot(P.x - px, P.z - pz); if (s > .6) jumps++; if (!H.inWalk(P.x, P.z)) off++; px = P.x; pz = P.z;
    if (!P.path.length && P.speed === 0) { settled = f; break; }
  }
  return { jumps, off, settled: settled >= 0, sec: +(f / 60).toFixed(1), left: +Math.hypot(P.x - end.x, P.z - end.z).toFixed(2), hint: Q.hints.slice(-1)[0] || '' };
};

test('사람이 줄지어 선 곳(덕수궁 석조전 앞 단체 사진)을 눌러도 캐릭터가 떨리지 않고 앞에서 멈춘다', async ({ game }) => {
  await game.open();
  const r = await game.eval(walk, { fx: -44.2, fz: 245.1, tx: -65.3, tz: 262.1, sec: 40 });
  expect(r.jumps, JSON.stringify(r)).toBe(0);
  expect(r.settled, JSON.stringify(r)).toBe(true);
  expect(r.left, JSON.stringify(r)).toBeLessThan(2);
  expect(r.off).toBe(0);
});

test('1m 좁은 골목(옥인길 쪽)에 서 있는 사람에게 막혀 멈추지 않고 지나간다', async ({ game }) => {
  await game.open();
  // 2026-12-12 충돌: 출발점을 공동 식탁 마당 안(-148.6)에서 서쪽 담 바깥 골목 입구로 옮겼다. 예전에는 길찾기가 마당 서쪽 담을 뚫고 나갔다(이제 담은 막힌다)
  const r = await game.eval(walk, { fx: -153.6, fz: -122.2, tx: -175.9, tz: -123.4, sec: 60 });
  expect(r.left, JSON.stringify(r)).toBeLessThan(1.2);
  expect(r.jumps).toBe(0);
  expect(r.off).toBe(0);
});
