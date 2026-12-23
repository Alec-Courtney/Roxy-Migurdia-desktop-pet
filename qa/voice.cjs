'use strict';

// Exercise real native windows and Electron's audio decoder without changing
// the user's profile, moving their pointer, or playing through their speakers.
const { app, Tray, screen } = require('electron');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const voiceLines = require('../assets/mini/voice/lines.json');
const out = path.resolve(__dirname, '../tmp/mini/voice-' + Date.now());
fs.mkdirSync(out, { recursive: true });
app.setPath('userData', out);
app.commandLine.appendSwitch('mute-audio');
const log = (...values) => fs.appendFileSync(path.join(out, 'log.txt'), values.join(' ') + '\n');
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const errors = [];
let tray, menu;

const on = Tray.prototype.on;
Tray.prototype.on = function (...args) { tray = this; return on.apply(this, args); };
Tray.prototype.popUpContextMenu = function (instance) { menu = instance; };

setTimeout(() => { log('Timeout'); app.exit(1); }, 75000);
app.once('browser-window-created', (_event, win) => {
  const web = win.webContents;
  web.on('console-message', details => {
    if (details.level === 'error' || details.message?.includes('Could not play voice')) errors.push(details.message);
  });
  win.once('ready-to-show', () => run(win).then(() => {
    assert.deepEqual(errors, []);
    log('PASS');
    app.exit(0);
  }).catch(error => { log(error.stack, ...errors); app.exit(1); }));
});
require('../main.js');

async function run(win) {
  const web = win.webContents;
  const js = code => web.executeJavaScript(code);
  const waitFor = async condition => {
    for (let i = 0; i < 120; i++) {
      if (await js(condition)) return;
      await wait(50);
    }
    throw new Error('Timed out waiting for ' + condition);
  };
  const item = label => menu.items.find(i => i.label === label);
  const open = () => tray.emit('right-click');
  const assertShown = async () => {
    await wait(200);
    assert.equal(win.isVisible(), true);
    assert.equal(win.isMinimized(), false);
    const bitmap = (await web.capturePage()).toBitmap();
    assert.ok(bitmap.some((alpha, i) => i % 4 === 3 && alpha > 64));
    open();
    assert.ok(item('暂时隐藏'));
    assert.ok(!item('显示桌宠'));
  };
  const hide = async () => {
    open();
    item('暂时隐藏').click();
    await wait(150);
    assert.equal(win.isVisible(), false);
    open();
    assert.ok(!item('暂时隐藏'));
    assert.equal(menu.items[0].label, '显示桌宠');
  };
  const checkDockCaption = async edge => {
    const file = await js('plays.at(-1)');
    const line = voiceLines['dock-' + edge].find(l => file === l.id + '.wav');
    assert.ok(line);
    for (let i = 0; i < 30; i++) {
      const child = win.getChildWindows().find(w => w.isVisible());
      if (!child) {
        await wait(30);
        continue;
      }
      assert.equal(child.isFocusable(), false);
      assert.equal(child.isResizable(), false);
      const contents = child.webContents;
      const box = await contents.executeJavaScript(`(() => {
        const el = document.getElementById('bubble');
        const r = el.getBoundingClientRect();
        return { text: el.textContent, rect: r.toJSON(), width: innerWidth, height: innerHeight };
      })()`);
      const image = await contents.capturePage();
      assert.ok(image.toBitmap().some((alpha, i) => i % 4 === 3 && alpha > 64));
      fs.writeFileSync(path.join(out, edge + '-caption.png'), image.toPNG());
      log(edge, file, JSON.stringify(box), JSON.stringify(child.getBounds()));
      const r = box.rect;
      assert.equal(box.text, line.zh);
      assert.ok(r.width > 0 && r.height > 0 && r.left >= 0 && r.top >= 0);
      assert.ok(r.right <= box.width && r.bottom + 7 <= box.height);
      return child;
    }
    throw new Error('Missing dock caption for ' + file);
  };

  await wait(250);
  log('scale', screen.getPrimaryDisplay().scaleFactor);
  await assertShown();
  const count = await js(`(async () => {
    const all = Object.values(window.roxy.initial.voiceLines).flat();
    for (const line of all) {
      const audio = new Audio('../assets/mini/voice/' + line.id + '.wav');
      await new Promise((resolve, reject) => {
        audio.onloadedmetadata = resolve;
        audio.onerror = () => reject(new Error(line.id));
        audio.load();
      });
      if (Math.abs(audio.duration * 1000 - line.ms) > 2) throw new Error(line.id);
    }
    window.plays = [];
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function() {
      window.lastAudio = this;
      const result = play.call(this);
      result.then(() => plays.push(this.src.split('/').pop()), () => {});
      return result;
    };
    return all.length;
  })()`);
  log(count, 'files decoded');
  await js("prepareCommand(); performAction('wave')");
  assert.equal(await js('plays.length'), 0);
  open();
  item('和洛琪希说话').click();
  await waitFor('plays.length===1 && lastAudio.currentTime>0.05');
  assert.ok(await js(`window.roxy.initial.voiceLines.speak.some(line =>
    plays[0] === line.id + '.wav' && line.zh === bubble.textContent)`));
  await hide();
  assert.ok(await js("lastAudio.paused && !bubble.classList.contains('is-visible')"));
  await js("voice.play('wave')");
  await wait(170);
  assert.equal(await js('plays.length'), 1);
  item('显示桌宠').click();
  await assertShown();
  assert.ok(await js('lastAudio.paused'));
  for (const activate of [
    () => tray.emit('click'), () => item('回到右下角').click(),
    () => app.emit('second-instance'), () => tray.emit('double-click')
  ]) {
    await hide();
    activate();
    await assertShown();
  }
  log('menu, tray, corner and second launch restored visible pixels, no stale speech');
  item('换装').submenu.items[2].click();
  await waitFor("plays.at(-1)==='wear-night-01.wav' && !interactionLocked");
  open();
  item('动作').submenu.items[0].click();
  await waitFor("plays.at(-1).startsWith('rub-')");
  open();
  item('语音音量').submenu.items[0].click();
  await waitFor('lastAudio.paused && lastAudio.volume === 0');
  const saved = () => JSON.parse(fs.readFileSync(path.join(out, 'mini-settings.json'), 'utf8'));
  assert.equal(saved().voiceVolume, 0);
  await js("runCommand('speak')");
  assert.equal(await js('plays.length'), 3);
  assert.ok(await js("bubble.classList.contains('is-visible')"));
  open();
  item('语音音量').submenu.items[1].click();
  await waitFor('lastAudio.volume === .3');
  assert.equal(saved().voiceVolume, 30);
  await hide();
  item('施展水弹').click();
  await waitFor("plays.at(-1).startsWith('water-')");
  await waitFor("!interactionLocked && !pet.dataset.action");
  await assertShown();
  log('outfit, sleep, volume, silent captions and spell', JSON.stringify(await js('plays')));
  for (const edge of ['left','right','bottom']) {
    await js("runCommand('dock-" + edge + "')");
    await waitFor("petState==='docked-" + edge + "' && !interactionLocked");
    const bounds = win.getBounds();
    await hide();
    item('显示桌宠').click();
    await assertShown();
    assert.deepEqual(win.getBounds(), bounds);
    assert.equal(await js('petState'), 'docked-' + edge);
    const point = { x: 76, y: 152 };
    if (edge === 'bottom') {
      win.focus();
      web.focus();
      web.sendInputEvent({ type: 'mouseMove', ...point });
    } else {
      await js("void greetOnEdge('" + edge + "')");
    }
    await waitFor("plays.at(-1).startsWith('dock-" + edge + "-')");
    const caption = await checkDockCaption(edge);
    assert.deepEqual(win.getBounds(), bounds);
    if (edge === 'left') {
      await hide();
      assert.ok(caption.isDestroyed());
      item('显示桌宠').click();
      await assertShown();
      assert.equal(win.getChildWindows().length, 0);
      assert.ok(await js('lastAudio.paused'));
    } else {
      if (edge === 'bottom') {
        const before = caption.getBounds();
        web.sendInputEvent({ type: 'mouseDown', ...point, button: 'left', clickCount: 1 });
        await wait(60);
        web.sendInputEvent({ type: 'mouseUp', ...point, button: 'left', clickCount: 1 });
        await waitFor("petState==='leaving-bottom' && lastAudio.currentTime > .35");
        assert.ok(caption.isVisible());
        assert.ok(caption.getBounds().y < before.y);
        log('click exit with same caption', JSON.stringify(caption.getBounds()));
      }
      await waitFor('!activeDockWaveLease && lastAudio.ended');
      await wait(750);
      assert.ok(caption.isDestroyed());
    }
  }
  await waitFor("petState==='docked-bottom' && !interactionLocked");
  await hide();
  item('回到右下角').click();
  await waitFor("petState==='free' && !interactionLocked");
  await assertShown();
  log('restored from dock to corner', JSON.stringify(win.getBounds()));
}
