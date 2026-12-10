// 미션·문 점검 공용: 새 창(384×832)을 열고 __hg 위에 Q(누르기·버튼·상태) 도구를 얹는다. Q.act(id) 물건까지 걸어가 누르기, Q.click(정규식) 창·하단 단추 누르기
const { chromium } = require('playwright');
const U = process.env.U || 'http://127.0.0.1:8799/seochon/?qa=1';
const INJ = () => {
  const H = __hg; H.pause(); H.setInstantWarp(true);
  const Q = window.Q = { ev: [], hints: [] };
  H.hooks.on.push((n, a) => Q.ev.push(n + (a && typeof a !== 'object' ? ':' + a : (a && a.id ? ':' + a.id : ''))));
  const hintEl = document.querySelector('#hint');
  if (hintEl) new MutationObserver(() => { const t = hintEl.textContent; if (t && Q.hints[Q.hints.length - 1] !== t) Q.hints.push(t); }).observe(hintEl, { childList: true, characterData: true, subtree: true });
  Q.sim = n => H.sim(n);
  Q.act = (id, max = 60 * 300) => { const t = H.things.find(x => x.id === id); if (!t) return 'NOTHING ' + id; if (t.enabled && !t.enabled()) return 'OFF ' + id; let a = 0; const o = t.act; t.act = function () { a++; t.act = o; return o.apply(this, arguments); }; H.activate(id); for (let i = 0; i < max && !a; i += 10) H.sim(10); H.sim(20); return a ? 'ok' : 'NOREACH ' + id + ' at ' + H.P.x.toFixed(1) + ',' + H.P.z.toFixed(1) + ' mode ' + H.P.mode; };
  Q.btns = () => [...document.querySelectorAll('#sheet button, #ctx button')].filter(b => b.offsetParent).map(b => b.textContent.trim());
  Q.click = re => { const r = new RegExp(re); const b = [...document.querySelectorAll('#sheet button, #ctx button')].filter(b => b.offsetParent && !b.disabled && r.test(b.textContent.trim())); if (!b.length) return 'NOBTN ' + re + ' have: ' + Q.btns().join('|'); b[0].click(); H.sim(10); return 'ok ' + b[0].textContent.trim(); };
  Q.state = () => ({ sheet: H.sheetOpen, mode: H.P.mode, seat: H.P.seat && H.P.seat.id, indoor: H.indoor, x: +H.P.x.toFixed(1), z: +H.P.z.toFixed(1), btns: Q.btns().slice(0, 12), hint: Q.hints.slice(-2), ev: Q.ev.slice(-6) });
  Q.rep = (re, n) => { let k = 0; for (; k < n; k++) { const r = Q.click(re); if (!/^ok/.test(r)) break; H.sim(30); } return k; };
  Q.done = id => (H.town.daily.today().find(m => m.id === id) || {}).done;
};
async function open(b) {
  const ctx = await b.newContext({ viewport: { width: 384, height: 832 }, isMobile: true, hasTouch: true }); const p = await ctx.newPage(); p.errs = [];
  p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/jsdelivr|ERR_/.test(m.text())) p.errs.push(m.text()); });
  await p.goto(U, { waitUntil: 'load', timeout: 90000 }); await p.waitForFunction(() => window.__hg && __hg.things.length, null, { timeout: 90000 });
  await p.evaluate(INJ); return [ctx, p];
}
module.exports = { chromium, open };
