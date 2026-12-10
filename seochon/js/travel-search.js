/* 화면 위 가운데 '여행이랑' 검색창.
 * 왼쪽 i 단추와 오른쪽 엽전 단추 사이에 둔다. 검색어를 넣고 돋보기(또는 엔터)를 누르면 여행이랑 사이트가 새 창으로 열린다.
 * 모양은 한국이랑 자체 유리판 모양이다(다른 회사 검색창의 로고·색·모양을 따라 하지 않는다).
 *
 * ── 설정은 여기 한 곳만 바꾸면 된다 ──
 *   url    : 여행이랑 주소(https만). 비워 두면 '준비 중' 안내만 뜨고 아무 곳으로도 나가지 않는다.
 *   param  : 검색어를 붙일 이름. 예) url 'https://example.kr/search', param 'q' → https://example.kr/search?q=경복궁
 *            검색어가 비어 있으면 url 그대로 연다.
 *   extra  : 주소에 함께 붙일 고정 값(예: 유입 표시 { from: 'hangukirang' }). 수익화 방식이 정해지면 여기에 넣는다.
 *   notice : 광고·제휴 수수료가 붙는 연결이 되면 검색창 아래에 보일 고지 문구. 비워 두면 표시하지 않는다.
 */
window.YEOHAENG = window.YEOHAENG || {
  name: '여행이랑',
  url: '',
  param: 'q',
  extra: {},
  notice: ''
};

(function () {
  const C = window.YEOHAENG;
  const css = document.createElement('style');
  css.textContent = [
    '#ysearch{position:fixed;top:calc(8px + env(safe-area-inset-top,0px));left:calc(60px + env(safe-area-inset-left,0px));right:calc(60px + env(safe-area-inset-right,0px));',
    '  max-width:420px;margin:0 auto;height:36px;display:flex;align-items:center;z-index:5;border-radius:999px;',
    '  background:rgba(24,20,16,.30);border:1px solid rgba(255,246,224,.34);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);box-shadow:0 2px 8px rgba(0,0,0,.18)}',
    '#ysearch:focus-within{background:rgba(24,20,16,.58);border-color:rgba(255,246,224,.72)}',
    '#ysearch input{flex:1;min-width:0;height:100%;padding:0 4px 0 14px;border:0;background:transparent;color:var(--ivory,#fff6e0);font:inherit;font-size:16px;outline:none;-webkit-appearance:none;appearance:none}',
    '#ysearch input::placeholder{color:var(--ivory,#fff6e0);opacity:.72;font-size:13.5px}',
    '#ysearch input::-webkit-search-cancel-button{display:none}',
    '#ysearch button{flex:none;width:44px;height:44px;margin-right:-4px;display:grid;place-items:center;border:0;background:none;padding:0;cursor:pointer}',
    '#ysearch button svg{width:18px;height:18px;stroke:var(--ivory,#fff6e0);fill:none;stroke-width:1.8;stroke-linecap:round;filter:drop-shadow(0 1px 1px rgba(0,0,0,.4))}',
    '#ysearch-msg{position:fixed;top:calc(50px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:5;width:max-content;max-width:min(86vw,360px);',
    '  padding:8px 14px;border-radius:14px;background:rgba(46,40,33,.82);border:1px solid rgba(255,246,224,.4);color:var(--ivory,#fff6e0);',
    '  font-size:13px;line-height:1.45;text-align:center;word-break:keep-all;pointer-events:none;opacity:0;transition:opacity .2s}',
    '#ysearch-msg.show{opacity:1}',
    '#ysearch-ad{position:fixed;top:calc(46px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:4;font-size:10.5px;color:var(--ivory,#fff6e0);opacity:.78;',
    '  text-shadow:0 1px 2px rgba(0,0,0,.5);pointer-events:none;white-space:nowrap}'
  ].join('\n');
  document.head.appendChild(css);

  const form = document.createElement('form');
  form.id = 'ysearch'; form.setAttribute('role', 'search'); form.autocomplete = 'off';
  form.innerHTML =
    '<input id="ysearch-q" type="search" enterkeyhint="search" maxlength="60" placeholder="' + C.name + '에서 찾아보기" aria-label="' + C.name + ' 검색어">' +
    '<button type="submit" aria-label="' + C.name + '에서 검색"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.6"/><path d="M12.8 12.8l4.4 4.4"/></svg></button>';
  const msg = document.createElement('div'); msg.id = 'ysearch-msg'; msg.setAttribute('role', 'status'); msg.setAttribute('aria-live', 'polite');
  document.body.appendChild(form); document.body.appendChild(msg);
  if (C.notice && C.url) { const ad = document.createElement('div'); ad.id = 'ysearch-ad'; ad.textContent = C.notice; document.body.appendChild(ad); }

  const q = form.querySelector('input');
  // 검색창에 글자를 치는 동안 W·A·S·D·화살표가 캐릭터를 움직이지 않게 게임 쪽으로 키를 넘기지 않는다
  ['keydown', 'keyup'].forEach(ev => q.addEventListener(ev, e => { e.stopPropagation(); if (ev === 'keydown' && e.key === 'Escape') q.blur(); }));

  let hideT = 0;
  function say(text) { msg.textContent = text; msg.classList.add('show'); clearTimeout(hideT); hideT = setTimeout(() => msg.classList.remove('show'), 3200); }

  function target(words) {
    let u; try { u = new URL(C.url); } catch (e) { return ''; }
    if (u.protocol !== 'https:') return '';
    if (words) u.searchParams.set(C.param || 'q', words);
    Object.keys(C.extra || {}).forEach(k => u.searchParams.set(k, C.extra[k]));
    return u.href;
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const words = q.value.trim().slice(0, 60);
    const href = C.url ? target(words) : '';
    q.blur();
    if (!href) { say(C.name + '은 준비 중이에요. 곧 여기서 바로 찾아볼 수 있어요.'); return; }
    window.open(href, '_blank', 'noopener');   // 사용자가 직접 누른 때만 연다
  });

  window.__ysearch = { config: C, target };   // 시험용
})();
