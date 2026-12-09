/* 광화문광장 전용 비공개 겨울 테스트 음악: 01 → 05 → 01. 첫 사용자 입력 전에는 다운로드하지 않는다. */
(function (HG) {
  'use strict';
  HG.winterMusic = function (G, soundButton) {
    const zone = G.D.walk.find(r => r.id === 'plaza');
    if (!zone) return;
    const audio = document.createElement('audio');
    audio.id = 'winter-music';
    audio.preload = 'none';
    audio.volume = .24;
    audio.hidden = true;
    document.body.appendChild(audio);
    let index = 0, playingRequest = false, armed = false, wanted = false;
    let unavailable = 0;
    const base = window.HG_AUDIO_BASE || './audio/'; /* 음원 위치: 비공개 저장소 주소가 정해지면 이 값만 바꾼다 */
    const current = () => base + 'track-0' + (index + 1) + '.mp3';
    const eligible = () => !document.hidden && !G.indoor() && !G.S().soundOff &&
      G.P.x >= zone.x1 - .2 && G.P.x <= zone.x2 + .2 &&
      G.P.z >= zone.z1 - .2 && G.P.z <= zone.z2 + .2;
    function play() {
      if (!wanted || playingRequest || !audio.paused || unavailable >= 5) return;
      if (!audio.getAttribute('src')) audio.src = current();
      playingRequest = true;
      Promise.resolve(audio.play()).then(
        () => { playingRequest = false; if (!wanted) audio.pause(); else unavailable = 0; },
        () => { playingRequest = false; }
      );
    }
    function sync(gesture) {
      const next = eligible() && armed;
      const changed = next !== wanted;
      wanted = next;
      if (!wanted) { if (changed) audio.pause(); return; }
      if (gesture && unavailable >= 5) { unavailable = 0; audio.src = current(); }
      if (changed || gesture) play();
    }
    function userInput(event) {
      if (!event.isTrusted || event.target.closest?.('#b-snd')) return;
      armed = true;
      sync(true);
    }
    function advance() {
      index = (index + 1) % 5;
      audio.src = current();
      play();
    }
    audio.addEventListener('ended', () => { unavailable = 0; advance(); });
    audio.addEventListener('error', () => {
      unavailable++;
      if (unavailable < 5) advance();
    });
    soundButton.addEventListener('click', event => { if (event.isTrusted) armed = true; sync(true); });
    window.addEventListener('pointerup', userInput, { passive: true });
    window.addEventListener('click', userInput, { passive: true });
    window.addEventListener('keydown', userInput);
    document.addEventListener('visibilitychange', () => sync(false));
    G.hooks.update.push(() => sync(false));
  };
})(window.HG = window.HG || {});
