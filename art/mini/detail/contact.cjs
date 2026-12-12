'use strict';

// Inspect every expression together. A point is the tip of the front lock,
// followed by the local face scale. The two hatted sets share registration.
const sharp = require('sharp');
const path = require('node:path');
const centers = require('./centers.json');
const home = path.join(__dirname, '..');
const groups = [
  ['', '日常', '#e8f0ff', '#32456c'],
  ['cape-', '斗篷', '#f9efdc', '#614933'],
  ['night-', '睡衣', '#e9e7fb', '#453f73'],
  ['', '三套', '#e5f1f2', '#26485c']
];
const rows = [
  ['poses', '起居'], ['walk', '散步'], ['reactions', '互动'],
  ['edge-side', '探头'], ['edge-bottom', '下沿']
];
const w = 178, h = 146, label = 126, gap = 4;
const canvas = {width: label+9*(w+gap), height:16*(h+gap)+3*10-gap, channels:3, background:'#ffffff'};

async function contact() {
  const layers = [];
  let y = 0;
  for(const [i,[prefix,title,paper,ink]] of groups.entries()) {
    for (const [key,category] of i===3 ? [['edge-hop','起跳']] : rows) {
      const file = path.join(home,prefix+key+'.png');
      const marks = centers[(i===1 ? '' : prefix)+key];
      const image = sharp(file);
      layers.push({left:0,top:y,input:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${label}" height="${h}">
        <rect width="100%" height="100%" fill="${paper}"/>
        <g font-family="Microsoft YaHei UI, Microsoft YaHei, sans-serif" text-anchor="middle" fill="${ink}">
          <text x="63" y="64" font-size="24" font-weight="bold">${title}</text>
          <text x="63" y="96" font-size="20">${category}</text>
        </g></svg>`)});
      for (const [j,[x,tip,scale]] of marks.entries()) {
        const width=Math.round(w*scale),height=Math.round(h*scale);
        const left=Math.max(0,Math.min(1254-width,Math.round(x-width*.54)));
        const top=Math.round(tip-height*.57);
        let tile=image.clone().extract({left,top,width,height});
        if (key==='edge-side') {
          // Only the inward part of each cropped cel is shown in the app.
          const {marks: edges}=require('../edges.cjs');
          const edge=edges[['day','cape','night'][i]].sideX[j]-left;
          if(edge<width)tile=image.clone().extract({left,top,width:edge,height})
            .extend({right:width-edge,background:paper});
        }
        const crop=await tile.flatten({background:paper}).png().toBuffer();
        const input=await sharp(crop).resize(w,h).png().toBuffer();
        layers.push({input,left:label+gap+j*(w+gap),top:y});
      }
      y+=h+gap;
    }
    y+=10;
  }
  await sharp({create:canvas}).composite(layers).webp({lossless:true,effort:4})
    .toFile(path.join(home,'../../docs/mini-faces.webp'));
}
contact().catch(error=>{console.error(error);process.exitCode=1;});
