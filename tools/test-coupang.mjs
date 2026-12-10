// 쿠팡 모듈 시험: node tools/test-coupang.mjs  (실제 쿠팡에 접속하지 않는다. 가짜 키 · 가짜 응답)
import { createHmac } from 'node:crypto';
import assert from 'node:assert/strict';
import { authorization, signedDate, handleCoupang, COUPANG_NOTICE } from '../worker/coupang.js';

// 1) 서명: 예전 파이썬 스크립트와 같은 식(hmac sha256 of signedDate+method+path+query)
const d = new Date(Date.UTC(2026, 11, 10, 3, 4, 5));
assert.equal(signedDate(d), '261210T030405Z');
const path = '/v2/providers/affiliate_open_api/apis/openapi/v1/products/search', q = 'keyword=%ED%95%AB%ED%8C%A9&limit=6';
const want = createHmac('sha256', 'SECRET').update('261210T030405Z' + 'GET' + path + q).digest('hex');
assert.equal(await authorization('GET', path, q, 'ACCESS', 'SECRET', d),
  `CEA algorithm=HmacSHA256, access-key=ACCESS, signed-date=261210T030405Z, signature=${want}`);

// 2) 엔드포인트: caches · fetch 흉내
const store = new Map();
globalThis.caches = { default: {
  match: async r => { const v = store.get(r.url); return v ? new Response(v) : undefined; },
  put: async (r, res) => { store.set(r.url, await res.text()); } } };
let calls = 0;
globalThis.fetch = async (url, init) => {
  calls++;
  assert.match(init.headers.Authorization, /^CEA algorithm=HmacSHA256, access-key=AK,/);
  if (String(url).includes('/products/search')) return new Response(JSON.stringify({ rCode: '0', data: { productData: [
    { productId: 1, productName: '핫팩 10개', productPrice: 9900, productImage: 'https://thumbnail6.coupangcdn.com/a.jpg', productUrl: 'https://link.coupang.com/re/AFFSDP?x=1', isRocket: true },
    { productId: 2, productName: '나쁜 주소', productPrice: 1, productImage: 'http://evil/x.jpg', productUrl: 'https://evil.example/' } ] } }));
  return new Response(JSON.stringify({ rCode: '0', data: [{ originalUrl: 'https://www.coupang.com/vp/products/1', shortenUrl: 'https://link.coupang.com/a/abc' }] }));
};
const env = { COUPANG_ACCESS_KEY: 'AK', COUPANG_SECRET_KEY: 'SK', COUPANG_SEARCH_PER_HOUR: '2' };
const get = u => handleCoupang(new Request('https://x.test' + u), env).then(async r => [r.status, await r.json()]);

let [st, j] = await get('/api/coupang/status');
assert.equal(st, 200); assert.equal(j.configured, true); assert.ok(!JSON.stringify(j).includes('SK') && !JSON.stringify(j).includes('"AK"'));
[st, j] = await get('/api/coupang/search?keyword=핫팩');
assert.equal(st, 200); assert.equal(j.products.length, 1, '쿠팡 밖 주소는 버린다'); assert.equal(j.products[0].price, 9900); assert.equal(j.notice, COUPANG_NOTICE);
[st, j] = await get('/api/coupang/search?keyword=핫팩');
assert.equal(calls, 1, '같은 검색어는 저장된 결과'); 
await get('/api/coupang/search?keyword=우산');
[st, j] = await get('/api/coupang/search?keyword=장갑');
assert.equal(st, 429, '시간당 한도를 넘으면 쉬기'); assert.equal(calls, 2);
const dl = await handleCoupang(new Request('https://x.test/api/coupang/deeplink', { method: 'POST', body: JSON.stringify({ urls: ['https://www.coupang.com/vp/products/1', 'https://evil.example/'] }) }), env);
j = await dl.json(); assert.equal(j.links['https://www.coupang.com/vp/products/1'], 'https://link.coupang.com/a/abc'); assert.equal(Object.keys(j.links).length, 1);
[st, j] = await handleCoupang(new Request('https://x.test/api/coupang/search?keyword=a'), {}).then(async r => [r.status, await r.json()]);
assert.equal(st, 503); assert.equal(j.error, 'not_configured');
console.log('쿠팡 모듈 시험 통과');
