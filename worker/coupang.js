/* 쿠팡 파트너스 Open API 연결 (한국이랑 · 여행이랑 공용 모듈)
   - 키는 Worker 비밀 환경변수에만 둔다: COUPANG_ACCESS_KEY, COUPANG_SECRET_KEY (저장소 · 웹 소스에 넣지 않는다)
   - 선택 환경변수: COUPANG_SUB_ID(채널 구분, 예 hangukirang), COUPANG_SEARCH_PER_HOUR(기본 8),
     COUPANG_ALLOWED_ORIGINS(다른 사이트에서 부를 때 허용할 주소, 쉼표로 구분)
   - 엔드포인트
       GET  /api/coupang/status                     → { configured }  (키 값은 절대 내보내지 않음)
       GET  /api/coupang/search?keyword=..&limit=6  → 상품 목록(이름 · 가격 · 이미지 주소 · 수익 링크)
       POST /api/coupang/deeplink { urls: [...] }    → 쿠팡 주소를 파트너스 수익 링크로
   - 이용 조건 맞춤
       · 검색 API는 호출 한도가 작다(공개 자료: 1시간 10회 · 초과 시 차단). 이 모듈은 한 시간에 COUPANG_SEARCH_PER_HOUR(기본 8)번만 부르고
         같은 검색어는 1시간 동안 저장해 둔 결과를 쓴다. 한도를 넘으면 마지막 결과(최대 24시간)를 '기준 시각'과 함께 보여 준다.
       · 가격은 바뀌므로 응답에 fetchedAt(가져온 시각)을 붙이고 화면에 '○시 ○분 기준'으로 적는다.
       · 상품 이미지는 쿠팡이 준 주소를 그대로 쓴다(서버에 내려받아 저장하지 않는다).
       · 딥링크는 같은 주소에 대해 30일 저장한다(링크는 바뀌지 않음). */

const HOST = 'https://api-gateway.coupang.com';
const BASE = '/v2/providers/affiliate_open_api/apis/openapi/v1';
const FRESH_MS = 60 * 60 * 1000;          // 가격 · 목록 새로 고침 주기 1시간
const STALE_S = 24 * 60 * 60;             // 한도 초과 때 보여 줄 마지막 결과 보관 24시간
const LINK_S = 30 * 24 * 60 * 60;         // 딥링크 보관 30일
const CACHE_HOST = 'https://coupang-cache.hangukirang.invalid';
export const COUPANG_NOTICE = '이 게시물은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.';

const enc = new TextEncoder();
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');

/* yyMMddTHHmmssZ (UTC) */
export function signedDate(d = new Date()) {
  const p = n => String(n).padStart(2, '0');
  return p(d.getUTCFullYear() % 100) + p(d.getUTCMonth() + 1) + p(d.getUTCDate()) + 'T' +
    p(d.getUTCHours()) + p(d.getUTCMinutes()) + p(d.getUTCSeconds()) + 'Z';
}

/* 쿠팡 CEA HmacSHA256 서명: message = signedDate + method + path + query(물음표 없이) */
export async function authorization(method, path, query, accessKey, secretKey, date = new Date()) {
  const sd = signedDate(date);
  const key = await crypto.subtle.importKey('raw', enc.encode(secretKey), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = hex(await crypto.subtle.sign('HMAC', key, enc.encode(sd + method + path + query)));
  return `CEA algorithm=HmacSHA256, access-key=${accessKey}, signed-date=${sd}, signature=${sig}`;
}

async function callApi(env, method, endpoint, params, body) {
  const path = BASE + endpoint;
  const query = params ? new URLSearchParams(params).toString() : '';
  const auth = await authorization(method, path, query, env.COUPANG_ACCESS_KEY, env.COUPANG_SECRET_KEY);
  const res = await fetch(HOST + path + (query ? '?' + query : ''), {
    method, headers: { Authorization: auth, 'Content-Type': 'application/json;charset=UTF-8' },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  let json = null;
  try { json = await res.json(); } catch (e) { /* 본문 없음 */ }
  if (!res.ok || !json || String(json.rCode) !== '0') {
    const err = new Error('coupang ' + res.status + ' ' + (json && json.rCode));
    err.status = res.status; err.rCode = json && json.rCode;
    throw err;
  }
  return json.data;
}

/* ---- 저장(Cloudflare 캐시. 새 KV · DB를 만들지 않는다) ---- */
const cacheKey = (kind, k) => new Request(CACHE_HOST + '/' + kind + '?k=' + encodeURIComponent(k));
async function cacheGet(kind, k) {
  if (typeof caches === 'undefined') return null;
  const r = await caches.default.match(cacheKey(kind, k));
  return r ? r.json() : null;
}
async function cachePut(kind, k, value, ttl) {
  if (typeof caches === 'undefined') return;
  await caches.default.put(cacheKey(kind, k), new Response(JSON.stringify(value), {
    headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=' + ttl }
  }));
}
/* 이번 시간에 검색 API를 몇 번 불렀는지(같은 데이터센터 기준). 한도를 넘지 않게 여유를 둔다 */
async function takeSearchBudget(env) {
  const max = Math.max(1, Math.min(10, parseInt(env.COUPANG_SEARCH_PER_HOUR || '8', 10) || 8));
  const hour = new Date().toISOString().slice(0, 13);
  const used = (await cacheGet('budget', hour)) || { n: 0 };
  if (used.n >= max) return false;
  await cachePut('budget', hour, { n: used.n + 1 }, 3700);
  return true;
}

/* ---- 응답 정리: 화면에 필요한 것만 ---- */
const isCoupangUrl = u => { try { const x = new URL(u); return x.protocol === 'https:' && /(^|\.)coupang\.com$/.test(x.hostname); } catch (e) { return false; } };
function cleanProduct(p) {
  return {
    id: String(p.productId || ''),
    name: String(p.productName || ''),
    price: Number(p.productPrice) || null,
    image: isCoupangUrl(p.productImage) || /^https:\/\/[^/]*coupangcdn\.com\//.test(p.productImage || '') ? p.productImage : '',
    url: isCoupangUrl(p.productUrl) ? p.productUrl : '',
    rocket: !!p.isRocket,
    freeShipping: !!p.isFreeShipping,
    category: p.categoryName || ''
  };
}

/* 로컬 개발(localhost)에서만 쓰는 견본 응답. 운영 주소에서는 켜지지 않는다 */
function mockSearch(keyword, limit) {
  const products = Array.from({ length: limit }, (_, i) => ({
    id: String(1000 + i), name: `[견본] ${keyword} 상품 ${i + 1}`, price: 9900 + i * 1000,
    image: '', url: 'https://www.coupang.com/', rocket: i % 2 === 0, freeShipping: true, category: '견본'
  }));
  return { ok: true, keyword, products, fetchedAt: new Date().toISOString(), mock: true };
}

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status, headers: { 'content-type': 'application/json;charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex', ...extra }
  });
}
function corsHeaders(request, env) {
  const origin = request.headers.get('origin');
  if (!origin) return {};
  const allow = String(env.COUPANG_ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  if (origin === new URL(request.url).origin || allow.includes(origin)) {
    return { 'access-control-allow-origin': origin, 'access-control-allow-methods': 'GET, POST', 'access-control-allow-headers': 'content-type', vary: 'origin' };
  }
  return {};
}

export async function handleCoupang(request, env) {
  const url = new URL(request.url);
  const route = url.pathname.replace(/^\/api\/coupang\/?/, '');
  const cors = corsHeaders(request, env);
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  const configured = !!(env.COUPANG_ACCESS_KEY && env.COUPANG_SECRET_KEY);
  const local = env.COUPANG_MOCK === '1' && /^(localhost|127\.0\.0\.1)$/.test(url.hostname);

  if (route === 'status') return json({ configured: configured || local, notice: COUPANG_NOTICE }, 200, cors);

  if (route === 'search' && request.method === 'GET') {
    const keyword = (url.searchParams.get('keyword') || '').trim().replace(/\s+/g, ' ').slice(0, 50);
    const limit = Math.max(1, Math.min(10, parseInt(url.searchParams.get('limit') || '6', 10) || 6));
    if (!keyword) return json({ ok: false, error: 'keyword' }, 400, cors);
    if (local) return json({ ...mockSearch(keyword, limit), notice: COUPANG_NOTICE }, 200, cors);
    if (!configured) return json({ ok: false, error: 'not_configured' }, 503, cors);
    const k = keyword + '|' + limit;
    const saved = await cacheGet('search', k);
    const age = saved ? Date.now() - Date.parse(saved.fetchedAt) : Infinity;
    if (saved && age < FRESH_MS) return json({ ...saved, notice: COUPANG_NOTICE }, 200, cors);
    if (!(await takeSearchBudget(env))) {
      if (saved) return json({ ...saved, stale: true, notice: COUPANG_NOTICE }, 200, cors);
      return json({ ok: false, error: 'busy', retryAfterMin: 60 - new Date().getUTCMinutes() }, 429, cors);
    }
    try {
      const params = { keyword, limit: String(limit) };
      if (env.COUPANG_SUB_ID) params.subId = env.COUPANG_SUB_ID;
      const data = await callApi(env, 'GET', '/products/search', params);
      const products = (data && data.productData || []).map(cleanProduct).filter(p => p.id && p.name && p.url);
      const out = { ok: true, keyword, products, fetchedAt: new Date().toISOString() };
      await cachePut('search', k, out, STALE_S);
      return json({ ...out, notice: COUPANG_NOTICE }, 200, cors);
    } catch (e) {
      if (saved) return json({ ...saved, stale: true, notice: COUPANG_NOTICE }, 200, cors);
      return json({ ok: false, error: 'upstream', status: e.status || 0 }, 502, cors);
    }
  }

  if (route === 'deeplink' && request.method === 'POST') {
    if (!configured) return json({ ok: false, error: 'not_configured' }, 503, cors);
    let body = null;
    try { body = await request.json(); } catch (e) { /* 아래에서 거절 */ }
    const urls = Array.isArray(body && body.urls) ? body.urls.filter(isCoupangUrl).slice(0, 20) : [];
    if (!urls.length) return json({ ok: false, error: 'urls' }, 400, cors);
    const out = {}, miss = [];
    for (const u of urls) { const c = await cacheGet('link', u); if (c) out[u] = c.link; else miss.push(u); }
    if (miss.length) {
      try {
        const data = { coupangUrls: miss };
        if (env.COUPANG_SUB_ID) data.subId = env.COUPANG_SUB_ID;
        const list = await callApi(env, 'POST', '/deeplink', null, data);
        for (const x of list || []) {
          if (x && isCoupangUrl(x.originalUrl) && isCoupangUrl(x.shortenUrl)) { out[x.originalUrl] = x.shortenUrl; await cachePut('link', x.originalUrl, { link: x.shortenUrl }, LINK_S); }
        }
      } catch (e) {
        return json({ ok: false, error: 'upstream', status: e.status || 0, links: out }, 502, cors);
      }
    }
    return json({ ok: true, links: out, notice: COUPANG_NOTICE }, 200, cors);
  }

  return json({ ok: false, error: 'not_found' }, 404, cors);
}
