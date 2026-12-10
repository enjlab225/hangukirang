/* 한국이랑 배경음악: 대표가 고른 Suno 곡(지금은 'Seochon Snow Walk' 한 곡)을 끝없이 반복한다.
   곡을 늘리려면 TRACKS에 이름만 더하면 적힌 순서대로 돌아간다.
   - 페이지가 열리면 바로 틀어 본다. 브라우저가 소리 자동재생을 막으면(휴대폰 첫 방문 대부분)
     화면 어디든 첫 터치·클릭·키 입력 때 바로 시작한다.
   - 하단 '소리 켜기/끄기' 버튼(#b-snd, 저장값 S.soundOff)을 그대로 따른다.
   - 곡이 끝나기 몇 초 전부터 다음 곡(한 곡이면 같은 곡 처음)을 겹쳐 틀어 자연스럽게 넘어간다(볼륨 조절이 막힌 iOS는 바로 이어 붙임).
   - 음원은 공개 저장소에 없다. Worker가 비공개 저장소(KV)에서 /audio/ 아래로 내려준다. */
(function (HG) {
  'use strict';
  const CFG = window.HG_BGM || {};
  const BASE = CFG.base || window.HG_AUDIO_BASE || '/audio/';
  const TRACKS = CFG.tracks || ['seochon-snow-walk.m4a'];
  const VOL = CFG.volume || .32;         // 효과음보다 한 단계 낮게
  const XFADE = CFG.crossfade || 4;      // 곡 사이 겹치는 초
  const FADE_MS = 600;                   // 켜고 끌 때 부드럽게

  HG.winterMusic = function (G, soundButton) {
    const mk = () => {
      const a = document.createElement('audio');
      a.preload = 'none'; a.hidden = true; a.volume = 0;
      a.setAttribute('playsinline', '');
      document.body.appendChild(a);
      return a;
    };
    const decks = [mk(), mk()];
    decks[0].id = 'bgm-a'; decks[1].id = 'bgm-b';
    let cur = 0, index = 0, armed = false, wanted = false, failures = 0, mixing = false, blocked = false;
    let volumeWorks = true;               // iOS Safari는 audio.volume을 바꿀 수 없다
    const src = i => BASE + TRACKS[i % TRACKS.length];
    const A = () => decks[cur], B = () => decks[1 - cur];

    /* 볼륨을 ms 동안 목표값으로 옮긴다 */
    function ramp(a, to, ms, done) {
      clearInterval(a._ramp);
      if (!volumeWorks || ms <= 0) { try { a.volume = to; } catch (e) {} if (done) done(); return; }
      const from = a.volume, t0 = performance.now();
      a._ramp = setInterval(() => {
        const k = Math.min(1, (performance.now() - t0) / ms);
        try { a.volume = from + (to - from) * k; } catch (e) {}
        if (k >= 1) { clearInterval(a._ramp); if (done) done(); }
      }, 50);
    }
    function load(a, i) { a._i = i; a.src = src(i); }
    function tryPlay(a) {
      return Promise.resolve(a.play()).then(() => { failures = 0; return true; }, () => false);
    }
    const eligible = () => armed && !document.hidden && !G.S().soundOff;

    function start() {
      const a = A();
      if (!a.getAttribute('src')) load(a, index);
      if (!a.paused) { ramp(a, VOL, FADE_MS); return; }
      tryPlay(a).then(ok => {
        blocked = !ok && !a.error;          // 자동재생 막힘: 다음 사용자 입력 때 다시 튼다
        if (ok) { if (wanted) ramp(a, VOL, FADE_MS); else a.pause(); }
      });
    }
    function stop() {
      decks.forEach(a => { if (!a.paused) ramp(a, 0, FADE_MS, () => { if (!wanted) a.pause(); }); });
      mixing = false;
    }
    function sync() {
      const next = eligible();
      if (next === wanted) return;
      wanted = next;
      if (wanted) start(); else stop();
    }

    /* 다음 곡으로: 겹치기(mix=true) 또는 바로 넘어가기 */
    function next(mix) {
      if (mixing) return;
      index = (index + 1) % TRACKS.length;
      const out = A(), inn = B();
      load(inn, index);
      if (!wanted) { cur = 1 - cur; return; }
      mixing = true;
      try { inn.volume = mix && volumeWorks ? 0 : VOL; } catch (e) {}
      tryPlay(inn).then(ok => {
        cur = 1 - cur; mixing = false;
        if (!ok) return;
        if (mix && volumeWorks) {
          ramp(inn, VOL, XFADE * 1000);
          ramp(out, 0, XFADE * 1000, () => { out.pause(); out.removeAttribute('src'); out.load(); });
        } else { out.pause(); }
      });
    }

    decks.forEach(a => {
      a.addEventListener('timeupdate', () => {
        if (a !== A() || !wanted || mixing || !isFinite(a.duration)) return;
        if (a.duration - a.currentTime <= XFADE) next(true);
      });
      a.addEventListener('ended', () => { if (a === A()) next(false); });
      a.addEventListener('error', () => {
        if (a !== A() || !a.getAttribute('src')) return;
        failures++;
        if (failures < TRACKS.length) next(false);   // 한 곡이 없으면 건너뛰고, 다 없으면 조용히 멈춘다
      });
    });

    /* iOS처럼 볼륨이 고정인 브라우저를 알아낸다 */
    try { const t = decks[0]; t.volume = .5; volumeWorks = Math.abs(t.volume - .5) < .01; t.volume = 0; } catch (e) { volumeWorks = false; }

    function userInput(event) {
      if (!event.isTrusted) return;
      armed = true;
      if (failures >= TRACKS.length) { failures = 0; load(A(), index); }
      if (blocked && wanted && A().paused) { blocked = false; start(); return; }
      sync();
    }
    /* 소리 버튼은 game.js가 먼저 S.soundOff를 바꾸므로, 그 다음에 맞춘다 */
    soundButton.addEventListener('click', event => { if (event.isTrusted) armed = true; setTimeout(sync, 0); });
    /* capture 단계에서 받아서, 버튼·지도 등이 이벤트를 막아도 첫 터치를 놓치지 않는다 */
    ['pointerdown', 'pointerup', 'touchend', 'mousedown', 'click', 'keydown'].forEach(ev => window.addEventListener(ev, userInput, { passive: true, capture: true }));
    document.addEventListener('visibilitychange', sync);
    G.hooks.update.push(sync);

    /* 페이지를 열자마자 재생 시도 */
    armed = true; sync();

    /* 시험·확인용 창구 */
    HG.bgm = { decks, state: () => ({ armed, wanted, blocked, index, cur, volumeWorks, playing: !A().paused, src: A().currentSrc, t: A().currentTime }), skip: () => next(true), tracks: TRACKS, base: BASE };
  };
})(window.HG = window.HG || {});
