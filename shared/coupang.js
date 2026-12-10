/* 한국이랑 공용: 쿠팡 파트너스 상품 추천 상자. 서촌이랑 혜택 모음(seochon/benefits.html)이 쓰고, 여행이랑도 같은 파일을 쓸 수 있다.
   쓰는 법:
     <div id="cp"></div>
     <script src="/shared/coupang.js"></script>
     <script>HGCoupang.mount(document.getElementById('cp'), { keywords: ['핫팩', '보조배터리'] });</script>
   옵션: endpoint(기본 '/api/coupang', 다른 사이트에서는 'https://<한국이랑 주소>/api/coupang'), limit(기본 6), search(검색창 보이기, 기본 true)
   - 키는 서버(Worker 비밀 환경변수)에만 있다. 이 파일에는 키가 없다.
   - 공정위 표시: 상자 맨 위와 각 링크 옆에 '광고 · 수수료' 표시를 붙인다.
   - 이미지는 쿠팡이 준 주소를 그대로 불러온다(저장하지 않음). 가격 옆에 가져온 시각을 적는다. */
(function () {
  'use strict';
  const NOTICE = '이 게시물은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.';
  const CSS = `
.hgcp{font:inherit;color:inherit}
.hgcp-notice{margin:0 0 10px;padding:9px 12px;border-radius:12px;background:#fff7e8;border:1px solid #e3c68f;font-size:13.5px;font-weight:600}
.hgcp-bar{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}
.hgcp-chip{min-height:36px;padding:0 12px;border-radius:999px;border:1px solid rgba(53,58,56,.25);background:#fff;font:inherit;font-size:14px;cursor:pointer;color:inherit}
.hgcp-chip[aria-pressed="true"]{background:#526454;color:#fff;border-color:#526454}
.hgcp-form{display:flex;gap:6px;margin:0 0 10px}
.hgcp-form input{flex:1;min-width:0;min-height:40px;padding:0 12px;border-radius:10px;border:1px solid rgba(53,58,56,.3);font:inherit;font-size:15px}
.hgcp-form button{min-height:40px;padding:0 14px;border-radius:10px;border:0;background:#353A38;color:#fff;font:inherit;font-size:14px;cursor:pointer}
.hgcp-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
@media (min-width:560px){.hgcp-list{grid-template-columns:repeat(auto-fill,minmax(160px,1fr))}}
.hgcp-item{display:flex;flex-direction:column;background:#fff;border:1px solid rgba(53,58,56,.18);border-radius:12px;overflow:hidden}
.hgcp-img{aspect-ratio:1/1;background:#f1ece2;display:flex;align-items:center;justify-content:center;font-size:12px;opacity:.9}
.hgcp-img img{width:100%;height:100%;object-fit:contain;background:#fff}
.hgcp-body{padding:8px 10px 10px;display:flex;flex-direction:column;gap:4px;flex:1}
.hgcp-name{font-size:13.5px;line-height:1.35;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.hgcp-price{font-weight:800;color:#9D5144;font-size:15px}
.hgcp-badges{display:flex;flex-wrap:wrap;gap:4px;font-size:11.5px}
.hgcp-badges span{padding:0 6px;border-radius:999px;border:1px solid rgba(53,58,56,.2)}
.hgcp-go{margin-top:auto;display:flex;align-items:center;justify-content:center;min-height:38px;border-radius:999px;background:#9D5144;color:#fff;text-decoration:none;font-size:13.5px;font-weight:700}
.hgcp-ad{font-size:11.5px;opacity:.8;text-align:center}
.hgcp-msg{padding:12px 14px;border-radius:12px;border:1px dashed rgba(53,58,56,.3);font-size:14px}
.hgcp-asof{font-size:12.5px;opacity:.75;margin:8px 2px 0}`;
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const won = n => (typeof n === 'number' && isFinite(n)) ? n.toLocaleString('ko-KR') + '원' : '';
  const hhmm = iso => { try { return new Date(iso).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };

  function mount(root, opt) {
    opt = opt || {};
    const endpoint = (opt.endpoint || '/api/coupang').replace(/\/$/, '');
    const limit = opt.limit || 6;
    const keywords = opt.keywords || [];
    if (!document.getElementById('hgcp-css')) { const s = mk('style'); s.id = 'hgcp-css'; s.textContent = CSS; document.head.appendChild(s); }
    root.textContent = '';
    root.classList.add('hgcp');
    root.appendChild(mk('p', 'hgcp-notice', '광고 · ' + NOTICE));
    const bar = mk('div', 'hgcp-bar'), list = mk('div', 'hgcp-list'), asof = mk('p', 'hgcp-asof');
    const chips = keywords.map(k => { const b = mk('button', 'hgcp-chip', k); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.onclick = () => load(k); bar.appendChild(b); return b; });
    root.appendChild(bar);
    let input = null;
    if (opt.search !== false) {
      const f = mk('form', 'hgcp-form'); input = mk('input'); input.type = 'search'; input.maxLength = 50; input.placeholder = '쿠팡에서 찾을 물건'; input.setAttribute('aria-label', '쿠팡 상품 검색어');
      const b = mk('button', '', '찾기'); b.type = 'submit'; f.appendChild(input); f.appendChild(b);
      f.onsubmit = e => { e.preventDefault(); const k = input.value.trim(); if (k) load(k); };
      root.appendChild(f);
    }
    root.appendChild(list); root.appendChild(asof);
    const msg = t => { list.textContent = ''; asof.textContent = ''; list.appendChild(mk('p', 'hgcp-msg', t)); };

    async function load(keyword) {
      chips.forEach(c => c.setAttribute('aria-pressed', String(c.textContent === keyword)));
      msg('‘' + keyword + '’ 상품을 불러오는 중…');
      let r, d;
      try { r = await fetch(endpoint + '/search?keyword=' + encodeURIComponent(keyword) + '&limit=' + limit); d = await r.json(); }
      catch (e) { msg('상품을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.'); return; }
      if (!d || !d.ok) {
        msg(d && d.error === 'busy' ? '쿠팡 검색 이용 한도 때문에 잠시 쉬어요. 약 ' + (d.retryAfterMin || 60) + '분 뒤에 다시 찾아 주세요. (이미 찾아본 물건은 바로 보여요)'
          : d && d.error === 'not_configured' ? '쿠팡 상품 추천을 준비하고 있어요.' : '상품을 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.');
        return;
      }
      list.textContent = '';
      if (!d.products.length) { msg('‘' + keyword + '’ 검색 결과가 없어요.'); return; }
      d.products.forEach(p => {
        const it = mk('div', 'hgcp-item'), im = mk('div', 'hgcp-img');
        if (p.image) { const img = mk('img'); img.src = p.image; img.alt = p.name; img.loading = 'lazy'; img.decoding = 'async'; im.appendChild(img); }
        else im.textContent = '이미지 없음';
        const body = mk('div', 'hgcp-body');
        body.appendChild(mk('span', 'hgcp-name', p.name));
        body.appendChild(mk('span', 'hgcp-price', won(p.price)));
        const bd = mk('div', 'hgcp-badges'); if (p.rocket) bd.appendChild(mk('span', '', '로켓배송')); if (p.freeShipping) bd.appendChild(mk('span', '', '무료배송')); if (bd.childNodes.length) body.appendChild(bd);
        const a = mk('a', 'hgcp-go', '쿠팡에서 보기'); a.href = p.url; a.target = '_blank'; a.rel = 'sponsored nofollow noopener noreferrer';
        body.appendChild(a); body.appendChild(mk('span', 'hgcp-ad', '광고 · 쿠팡 수수료 제공'));
        it.appendChild(im); it.appendChild(body); list.appendChild(it);
      });
      asof.textContent = '가격 · 배송 정보는 ' + hhmm(d.fetchedAt) + ' 기준이에요. 쿠팡에서 바뀔 수 있으니 구매 전 쿠팡 화면에서 확인해 주세요.' + (d.stale ? ' (검색 한도 때문에 지난 결과를 보여 줘요)' : '') + (d.mock ? ' [로컬 견본]' : '');
    }

    fetch(endpoint + '/status').then(r => r.json()).then(s => {
      if (!s || !s.configured) { msg('쿠팡 상품 추천을 준비하고 있어요.'); bar.hidden = true; if (input) input.form.hidden = true; return; }
      if (keywords[0]) load(keywords[0]); else msg('찾을 물건을 적어 주세요.');
    }).catch(() => msg('쿠팡 상품 추천을 잠시 쓸 수 없어요.'));
  }
  window.HGCoupang = { mount, NOTICE };
})();
