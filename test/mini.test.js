'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { actions, gait, reaction, routine } = require('../renderer/motion');
const { makeRoute, walkBounds } = require('../walk');
const { DOCK_EDGES, computeDockLayout } = require('../dock-geometry');
const catalog = require('../assets/mini/catalog.json');
const root = path.resolve(__dirname, '../assets/mini');
const sizes = [[112, 139], [152, 189], [200, 248], [280, 347]];
const workArea = { x: -1536, y: -96, width: 1536, height: 864 };

// Read RIFF chunks, including odd-length padding, so the test needs no codec.
function webp(bytes) {
  assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
  assert.equal(bytes.readUInt32LE(4) + 8, bytes.length);
  let width, height, loops;
  const delays = [];
  for (let pos = 12; pos < bytes.length;) {
    const tag = bytes.toString('ascii', pos, pos + 4);
    const size = bytes.readUInt32LE(pos + 4);
    const start = pos + 8;
    assert.ok(start + size <= bytes.length);
    if (tag === 'VP8X') {
      width = 1 + bytes.readUIntLE(start + 4, 3);
      height = 1 + bytes.readUIntLE(start + 7, 3);
    }
    if (tag === 'VP8L') {
      assert.equal(bytes[start], 47);
      const data = bytes.readUInt32LE(start + 1);
      width = 1 + (data & 0x3fff);
      height = 1 + ((data >>> 14) & 0x3fff);
      assert.ok(data & 0x10000000, 'expected transparency');
    }
    if (tag === 'ANIM') loops = bytes.readUInt16LE(start + 4);
    if (tag === 'ANMF') delays.push(bytes.readUIntLE(start + 12, 3));
    pos = start + size + (size % 2);
  }
  return { width, height, loops, delays };
}

test('all three outfits provide exactly the drawings used by gestures, gait and drag', () => {
  assert.deepEqual(Object.keys(catalog), ['day', 'cape', 'night']);
  const names = ['front','lift','ready', ...gait];
  for (const steps of Object.values(actions)) {
    for (const [name, ms] of steps) {
      assert.ok(ms >= 80 && ms <= 4000);
      names.push(name);
    }
  }
  for (const [id, {frames}] of Object.entries(catalog)) {
    assert.equal(frames.length, 27);
    assert.deepEqual(new Set(frames), new Set(names));
    for (const frame of frames) {
      const bytes = fs.readFileSync(path.join(root, id, frame + '.webp'));
      const { width, height, delays } = webp(bytes);
      assert.deepEqual([width, height, delays.length], [432, 536, 0], id+' '+frame);
    }
  }
  for (let i=0; i<gait.length; i+=4) {
    assert.ok(['knee', 'liftFoot'].includes(gait[i]));
    assert.ok(['stride', 'step', 'reach'].includes(gait[i+1]));
    assert.ok(['plant', 'land'].includes(gait[i+2]));
    assert.equal(gait[i+3], 'pass');
  }
});

for (const [id, {clips}] of Object.entries(catalog)) {
  const read = file => fs.readFileSync(path.join(root, id, file));
  for (const edge of DOCK_EDGES) {
    test(id + '/' + edge + ' one-shot clips join at identical posters and fit all sizes', () => {
      const [enter,wave,exit,blink,rest] = ['enter','wave','exit','blink','rest'].map(phase => clips['dock-'+edge+'-'+phase]);
      const standing = read('front.webp'), held = read(enter.lastFrame);
      assert.equal(Object.keys(clips).length,15);
      assert.equal(enter.referenceLine.ratio,edge==='left'?0:1);
      assert.ok(!held.equals(standing));
      for (const clip of [enter, wave, exit, blink, rest]) {
        const {width, height, loops, delays} = webp(read(clip.asset));
        assert.deepEqual([width, height, loops], [432,536,1]);
        assert.deepEqual([width,height], [clip.width,clip.height]);
        assert.ok(delays.length >= (clip === blink ? 3 : 6) && delays.every(ms => ms>=80));
        assert.equal(delays.reduce((a,b)=>a+b), clip.durationMs);
        assert.deepEqual(clip.referenceLine, enter.referenceLine);
        assert.deepEqual(clip.heldBounds, enter.heldBounds);
      }
      for (const name of [enter.firstFrame, exit.lastFrame]) assert.ok(standing.equals(read(name)), name);
      for (const name of [wave.firstFrame, wave.lastFrame, rest.firstFrame, rest.lastFrame, blink.firstFrame, blink.lastFrame, exit.firstFrame]) assert.ok(held.equals(read(name)), name);
      for (const [width,height] of sizes) {
        const {dockShape,dockedShape,mediaOffsetX,mediaOffsetY,mediaScale} = computeDockLayout({
          edge, workArea, freeBounds:{x:-500,y:200,width,height},
          mediaWidth:enter.width, mediaHeight:enter.height, lineRatio:enter.referenceLine.ratio,
          overlap:8, mediaAlignX:.5, mediaAlignY:1,
          dockedMediaBounds:enter.heldBounds, dockedShapePadding:4
        });
        const h = enter.heldBounds, s = dockedShape;
        assert.ok(s.y > 0);
        if (edge === 'left') {
          assert.equal(s.x, 0);
          assert.ok(s.width < width);
        } else {
          assert.ok(s.x > 0);
        }
        assert.ok(s.x + s.width <= dockShape.width && s.y + s.height <= dockShape.height);
        assert.ok(s.x <= mediaOffsetX + mediaScale * h.x);
        assert.ok(s.y <= mediaOffsetY + mediaScale * h.y);
        assert.ok(s.x + s.width >= mediaOffsetX + mediaScale * (h.x + h.width));
        assert.ok(s.y + s.height >= mediaOffsetY + mediaScale * (h.y + h.height));
      }
    });
  }
}

test('clicks distinguish hat or sleepy eyes, braid, body and feet', () => {
  assert.equal(reaction(.4,.52,'night'), 'hat');
  assert.equal(reaction(.4,.52,'day'), 'coquettish');
  for (const id of Object.keys(catalog)) {
    assert.equal(reaction(.45,.43,id),'hat');
    assert.equal(reaction(.72,.76,id),'braid');
    assert.equal(reaction(.51,.65,id),'coquettish');
    assert.equal(reaction(.47,.89,id),'wave');
  }
});

test('an idle pair of blocks has varied gestures, one staff practice and optional walks', () => {
  for (const wander of [true, false]) {
    const blocks = [0,1].map(i => routine(wander, i, () => .42));
    for (const deck of blocks) {
      for (const action of ['look','braid','wave','hat','stretch']) assert.ok(deck.includes(action));
      assert.equal(deck.filter(a=>a==='walk').length, wander ? 2 : 0);
      if (wander) assert.equal(deck[1], 'walk');
      assert.ok(deck.every(action=>action==='walk' || Object.hasOwn(actions, action)));
    }
    assert.equal(blocks.flat().filter(a=>a==='practice').length, 1);
    assert.ok(blocks[0].includes('sit') && blocks[1].includes('nap'));
  }
});

test('manual walks stop at the edge and automatic walks can turn on a negative-origin display', () => {
  for (const [width,height] of sizes) {
    const args = { x:-width-12, y:900, size:{width,height}, workArea, direction:1, distance:180 };
    const manual = makeRoute(args);
    assert.equal(manual.length,12);
    assert.deepEqual(walkBounds(manual,1.1), {x:-width,y:768-height,width,height});
    assert.equal(makeRoute({...args,x:-width}),null);
    const auto = makeRoute({...args,automatic:true});
    assert.equal(auto.direction,-1);
    for(let i=0; i<=120; i++) {
      const b=walkBounds(auto,i/120);
      assert.deepEqual([b.width,b.height,b.x,b.y], [width,height,args.x-i*1.5,768-height]);
    }
    const left = makeRoute({...args,x:workArea.x, direction:-1,automatic:true,y:-100});
    assert.equal(left.direction,1);
    assert.equal(walkBounds(left,-1).y, -96);
    for (const invalid of [NaN, Infinity, undefined, '1']) {
      assert.equal(walkBounds(auto,invalid),null);
      assert.equal(makeRoute({...args,direction:invalid}),null);
    }
    assert.equal(makeRoute({...args, workArea:{...workArea,width}}),null);
  }
});
