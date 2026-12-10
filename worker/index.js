/* 한국이랑 Worker: 정적 파일은 그대로 내보내고, /audio/* 만 비공개 KV(AUDIO)에서 내려준다.
   음원은 공개 GitHub 저장소에 넣지 않는다.
   올리기: PUT /audio/<이름> 에 x-upload-key 헤더. 키 원문은 저장소에 없고 SHA-256 해시만 둔다. */
import { handleCoupang } from './coupang.js';

const UPLOAD_KEY_SHA256 = 'd097a8ea9310846cf5a3e1557aab35bae227aa9a12dabb2a92ad6a9f3aa226f3';
const NAME = /^\/audio\/([a-z0-9][a-z0-9._-]{0,60}\.(?:m4a|mp3|ogg|webm))$/;
const TYPES = { m4a: 'audio/mp4', mp3: 'audio/mpeg', ogg: 'audio/ogg', webm: 'audio/webm' };

async function sha256hex(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function audio(request, env, name) {
  const type = TYPES[name.split('.').pop()];
  if (request.method === 'PUT') {
    const key = request.headers.get('x-upload-key') || '';
    if (!key || UPLOAD_KEY_SHA256.startsWith('__') || (await sha256hex(key)) !== UPLOAD_KEY_SHA256) return new Response('forbidden', { status: 403 });
    const body = await request.arrayBuffer();
    if (body.byteLength > 20 * 1024 * 1024) return new Response('too large', { status: 413 });
    await env.AUDIO.put(name, body, { metadata: { type, size: body.byteLength } });
    return new Response('ok ' + body.byteLength + '\n');
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('method', { status: 405 });
  const buf = await env.AUDIO.get(name, { type: 'arrayBuffer', cacheTtl: 3600 });
  if (!buf) return new Response('not found', { status: 404 });
  const size = buf.byteLength;
  const head = { 'content-type': type, 'accept-ranges': 'bytes', 'cache-control': 'public, max-age=86400', 'x-robots-tag': 'noindex' };
  const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') || '');
  if (m && (m[1] || m[2])) {   // 사파리·안드로이드는 부분 요청으로 음원을 받는다
    let start = m[1] ? +m[1] : Math.max(0, size - +m[2]);
    let end = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
    if (start >= size || start > end) return new Response(null, { status: 416, headers: { 'content-range': 'bytes */' + size } });
    return new Response(request.method === 'HEAD' ? null : buf.slice(start, end + 1), {
      status: 206, headers: { ...head, 'content-range': `bytes ${start}-${end}/${size}`, 'content-length': String(end - start + 1) }
    });
  }
  return new Response(request.method === 'HEAD' ? null : buf, { headers: { ...head, 'content-length': String(size) } });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/coupang/')) return handleCoupang(request, env);   // 쿠팡 파트너스(키는 비밀 환경변수)
    const m = NAME.exec(url.pathname);
    if (m && env.AUDIO) return audio(request, env, m[1]);
    if (url.pathname.startsWith('/audio/')) return new Response('not found', { status: 404 });
    return env.ASSETS.fetch(request);
  }
};
