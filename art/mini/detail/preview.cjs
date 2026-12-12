'use strict';

// Three actual source cells at the same face scale. This is a contact sheet,
// not a separate drawing: keep this preview in sync with the printed atlases.
const path = require('node:path');
const sharp = require('sharp');
const home = path.join(__dirname, '..');
const faces = [
  ['poses', 90, 94, 224, 182, '#e5effe'],
  ['cape-edge-side', 890, 496, 242, 197, '#fff0da'],
  ['night-edge-bottom', 844, 86, 308, 250, '#344364']
];
const w = 352, h = 286, gap = 4;
(async () => {
  const layers = await Promise.all(faces.map(async ([sheet,left,top,width,height,background],i) => ({
    input: await sharp(path.join(home, sheet+'.png'))
      .extract({left,top,width,height}).resize(w,h).flatten({background}).png().toBuffer(),
    left: i*(w+gap), top: 0
  })));
  await sharp({create:{width:3*w+2*gap,height:h,channels:3,background:'#ffffff'}})
    .composite(layers).png().toFile(path.join(home, '../../docs/mini-bangs.png'));
})().catch(error => {console.error(error);process.exitCode=1;});
