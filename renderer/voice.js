'use strict';

// One local audio element, loaded on demand. Never make a pose wait for audio.
(() => {
  function createVoicePlayer({ voiceLines, voiceVolume, visible }, caption, audio = new Audio()) {
    const remaining = new Map();
    const lastLine = new Map();
    const hoverDue = new Map();
    let lastCue = null;

    function nextLine(cue) {
      let pool = remaining.get(cue);
      if (!pool?.length) {
        pool = [...voiceLines[cue]];
        remaining.set(cue, pool);
      }
      let i = Math.floor(Math.random() * pool.length);
      if (pool.length > 1 && pool[i] === lastLine.get(cue)) i = (i + 1) % pool.length;
      const [line] = pool.splice(i, 1);
      lastLine.set(cue, line);
      return line;
    }

    function setVolume(percent) {
      audio.volume = percent / 100;
      if (!percent) audio.pause();
    }

    function setVisible(value) {
      visible = value;
      if (!visible) audio.pause();
    }

    function play(cue) {
      if (!visible || !Object.hasOwn(voiceLines, cue)) return;
      const hover = cue.startsWith('dock-');
      const busy = !audio.paused && !audio.ended;
      if (hover) {
        // Crossing a screen edge must not interrupt an explicit command.
        const now = performance.now();
        if (busy || now < (hoverDue.get(cue) || 0)) return;
        hoverDue.set(cue, now + 15000);
      }
      if (busy && cue === lastCue) return;
      const line = nextLine(cue);
      caption(line.zh, Math.max(1600, line.ms + 350), hover ? line.id : null);
      if (!audio.volume) return;
      lastCue = cue;
      audio.pause();
      audio.src = '../assets/mini/voice/' + line.id + '.wav';
      audio.play().catch(error => {
        if (error.name !== 'AbortError') console.warn('Could not play voice:', line.id, error);
      });
    }

    setVolume(voiceVolume);
    return { play, setVolume, setVisible };
  }

  if (typeof module !== 'undefined') module.exports = createVoicePlayer;
  else window.createVoicePlayer = createVoicePlayer;
})();
