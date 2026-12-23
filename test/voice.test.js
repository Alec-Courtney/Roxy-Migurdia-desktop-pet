'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const createVoicePlayer = require('../renderer/voice');
const voiceLines = require('../assets/mini/voice/lines.json');
const { actions } = require('../renderer/motion');
const { DOCK_EDGES } = require('../dock-geometry');
const outfits = require('../assets/mini/catalog.json');

test('manual actions, outfit changes and edge visits have matching local PCM and subtitles', () => {
  const expected = [
    'speak', 'walk', 'rub', ...Object.keys(actions).filter(key => key !== 'blink'),
    ...Object.keys(outfits).map(id => 'wear-' + id), ...DOCK_EDGES.map(id => 'dock-' + id)
  ];
  assert.deepEqual(Object.keys(voiceLines).sort(), expected.sort());
  const root = path.resolve(__dirname, '../assets/mini/voice');
  const files = ['lines.json'];
  for (const [cue, pool] of Object.entries(voiceLines)) {
    assert.ok(pool.length > 0, cue);
    for (const { id, ja, zh, ms } of pool) {
      assert.ok(id.startsWith(cue + '-'));
      assert.match(id, /^[a-z-]+-\d+$/);
      assert.match(ja, /[ぁ-ヿ]/);
      assert.match(zh, /\p{Script=Han}/u);
      const name = id + '.wav';
      files.push(name);
      const wav = fs.readFileSync(path.join(root, name));
      assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
      assert.equal(wav.toString('ascii', 8, 16), 'WAVEfmt ');
      assert.equal(wav.readUInt32LE(4) + 8, wav.length);
      assert.equal(wav.readUInt16LE(20), 1);
      assert.equal(wav.readUInt16LE(22), 1);
      assert.equal(wav.readUInt32LE(24), 32000);
      assert.equal(wav.readUInt16LE(34), 16);
      assert.equal(wav.toString('ascii', 36, 40), 'data');
      assert.equal(wav.readUInt32LE(40), ms * 64);
      let peak = 0;
      for (let i = 44; i < wav.length; i += 2) peak = Math.max(peak, Math.abs(wav.readInt16LE(i)));
      assert.ok(peak > 1000 && peak < 32000, id);
    }
  }
  assert.deepEqual(fs.readdirSync(root).sort(), files.sort());
});

function player() {
  const captions = [], played = [];
  const audio = {
    paused: true,
    pause() { this.paused = true; },
    play() { this.paused = false; played.push(this.src); return Promise.resolve(); }
  };
  const voice = createVoicePlayer({ voiceLines, voiceVolume: 60, visible: true },
    (text, duration, dockLineId) => captions.push({ text, duration, dockLineId }), audio);
  return { audio, captions, played, voice };
}

test('conversation uses each take once per round and keeps its matching translation', () => {
  const { audio, captions, played, voice } = player();
  const lines = voiceLines.speak;
  for (let i = 0; i < lines.length * 3; i++) {
    audio.pause();
    voice.play('speak');
    assert.notEqual(played[i], played[i - 1]);
    const line = lines.find(l => played[i].endsWith('/' + l.id + '.wav'));
    assert.equal(captions[i].text, line.zh);
    assert.ok(captions[i].duration >= line.ms);
    assert.equal(captions[i].dockLineId, null);
  }
  for (let i = 0; i < played.length; i += lines.length) {
    assert.equal(new Set(played.slice(i, i + lines.length)).size, lines.length);
  }
});

test('edge greetings show exactly one matching caption, without interrupting an explicit action', () => {
  const { audio, captions, played, voice } = player();
  voice.play('braid');
  voice.play('braid');
  voice.play('dock-right');
  assert.equal(played.length, 1);
  assert.equal(captions.length, 1);
  voice.play('water');
  assert.match(played[1], /water-/);
  audio.pause();
  voice.play('dock-right');
  audio.pause();
  voice.play('dock-right');
  assert.equal(played.length, 3);
  assert.equal(captions.length, 3);
  const line = voiceLines['dock-right'].find(l => played[2].endsWith('/' + l.id + '.wav'));
  assert.equal(captions[2].text, line.zh);
  assert.equal(captions[2].dockLineId, line.id);
  assert.ok(captions[2].duration >= line.ms);
});

test('muted edge captions respect the same per-edge cooldown and visibility as speech', () => {
  const { captions, played, voice } = player();
  voice.setVolume(0);
  for (const edge of DOCK_EDGES) {
    const cue = 'dock-' + edge;
    voice.setVisible(false);
    voice.play(cue);
    voice.setVisible(true);
    voice.play(cue);
    voice.play(cue);
    const { text, dockLineId } = captions.at(-1);
    assert.ok(voiceLines[cue].some(line => line.id === dockLineId && line.zh === text));
  }
  assert.equal(captions.length, DOCK_EDGES.length);
  assert.deepEqual(played, []);
});

test('hiding stops speech, showing does not resume it, and mute preserves manual captions', () => {
  const { audio, captions, played, voice } = player();
  voice.play('speak');
  assert.equal(audio.volume, .6);
  voice.setVisible(false);
  assert.ok(audio.paused);
  voice.play('hat');
  voice.setVisible(true);
  assert.equal(played.length, 1);
  assert.equal(captions.length, 1);
  voice.play('rub');
  assert.match(audio.src, /rub-/);
  voice.setVolume(0);
  assert.ok(audio.paused);
  voice.play('speak');
  assert.equal(captions.length, 3);
  assert.equal(played.length, 2);
  voice.setVolume(30);
  voice.play('wave');
  assert.equal(audio.volume, .3);
  assert.equal(played.length, 3);
});
