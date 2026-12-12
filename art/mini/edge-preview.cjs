'use strict';

// Replay the final one-shot WebPs, not the source illustrations. Keep their
// own exposure timings and compress only the waiting between interactions.
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const catalog = require('../../assets/mini/catalog.json');
const root = path.join(__dirname, '../..');
const docs = path.join(root,'docs');
const edgeNames = ['left','bottom','right'];
const costumes = ['day','night','cape'];

async function frames(id,edge,action) {
  const meta = catalog[id].clips['dock-'+edge+'-'+action];
  const {width,height} = meta;
  const src = path.join(root,'assets/mini',id,meta.asset);
  const image=sharp(src,{animated:true});
  const info=await image.metadata();
  const data=await image.ensureAlpha().raw().toBuffer();
  const bytes=width*height*4;
  let end=0;
  return info.delay.map((ms,i)=>({
    end:end+=ms,
    data:data.subarray(bytes*i,bytes*(i+1)),
    raw:{width,height,channels:4}
  }));
}

async function contact(id) {
  const cw=144, ch=179, cols=11, rows=6;
  const layers=[];
  let row=0;
  for (const [edge,action] of [['left','enter'],['right','exit'],['bottom','enter'],
    ['left','wave'],['right','rest'],['bottom','rest']]) {
    const strip=await frames(id,edge,action);
    for(let i=0; i<strip.length;i++) {
      const s=strip[i];
      const input=await sharp(s.data,{raw:s.raw}).resize(cw,ch).png().toBuffer();
      layers.push({input,left:i*(cw+2),top:row*(ch+2)});
    }
    row++;
  }
  const target=path.join(root,'tmp/mini');
  fs.mkdirSync(target,{recursive:true});
  await sharp({create:{width:(cw+2)*cols,height:(ch+2)*rows,channels:3,
    background:id==='night'?'#263455':'#eef2fe'}})
    .composite(layers).png().toFile(path.join(target,id+'-dock-contact.png'));
}

async function make() {
  const width=848, height=350, wall=14, floor=296;
  const w=226,h=280;
  const raw={width,height,channels:4};
  const star=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" fill="#fff" d="M0 -11 Q1 -1 11 0 Q1 1 0 11 Q-1 1 -11 0 Q-1 -1 0 -11"/>`;
  const bg=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <defs>
      <linearGradient id="sky" x1="0%" y1="5%" x2="100%" y2="60%">
        <stop stop-color="#e6effe"/><stop offset="60%" stop-color="#e9e7f7"/><stop offset="100%" stop-color="#f9eadb"/>
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" rx="14" fill="#28364d"/>
    <rect x="${wall}" width="${width-wall*2}" height="${floor}" fill="url(#sky)"/>
    <path fill="#fff" opacity=".28" d="M14 232 q105 -55 219 2 t224 0 t201 -12 t176 -15 V296H14Z"/>
    ${star(185,110,1)}${star(206,94,.52)}${star(684,158,.89)}${star(667,145,.44)}
    ${star(291,204,.58)}${star(542,82,.66)}${star(388,40,.39)}
    <g font-family="Microsoft YaHei UI,Microsoft YaHei,sans-serif" font-size="17" letter-spacing="1.5" fill="#f6f8ff" text-anchor="middle">
      <text x="119" y="329">左侧 · 悄悄探头</text>
      <text x="424" y="329">下沿 · 托腮打盹</text>
      <text x="729" y="329">右侧 · 眨眼招手</text>
    </g>
    <path d="M228 323h87m218 0h87" stroke="#596981"/>
    </svg>`);
  const board=await sharp(bg).flatten({background:'#28364d'}).ensureAlpha().raw().toBuffer();
  const left=[wall,(width-w)/2,width-w-wall], top=[0,floor-h,0];
  async function scene(parts){
    return sharp(board,{raw}).composite(parts.map(({input},i)=>({input,left:left[i],top:top[i]}))).raw().toBuffer();
  }
  const pages=[], delays=[];
  for (const action of ['enter','wave','rest','exit']) {
    const tracks=await Promise.all(edgeNames.map(async(edge,i)=>{
      const parts=await frames(costumes[i],edge,action);
      for(const part of parts) {
        part.input=await sharp(part.data,{raw:part.raw}).resize(w,h).png().toBuffer();
      }
      return parts;
    }));
    if(action==='wave') {
      const featured=await scene([tracks[0][3],tracks[1][0],tracks[2][4]]);
      await sharp(featured,{raw}).png().toFile(path.join(docs,'mini-edges.png'));
    }
    const points = [...new Set([0,...tracks.flatMap(t=>t.map(frame=>Math.round(frame.end/20)*20))])].sort((a,b)=>a-b);
    for(let j=0; j<points.length-1; j++){
      const parts=tracks.map(t=>t.find(p=>Math.round(p.end/20)*20>points[j]) || t.at(-1));
      pages.push(await scene(parts));
      delays.push(points[j+1]-points[j]);
    }
    delays[delays.length-1]+=action==='rest'?350:700;
  }
  const file=path.join(docs,'mini-edges.gif');
  await sharp(Buffer.concat(pages),{raw:{...raw,height:height*pages.length,pageHeight:height}})
    .gif({loop:0,delay:delays,colours:256,effort:6,dither:.25,interFrameMaxError:1}).toFile(file);
  const info=await sharp(file,{animated:true}).metadata();
  console.log(file, info.width,info.pageHeight,info.pages,info.delay.reduce((a,b)=>a+b),'ms');
}
(async()=>{
  if (process.argv.includes('--contact')) {
    for(const id of costumes) await contact(id);
  } else {
    await make();
  }
})().catch(error=>{console.error(error);process.exitCode=1});
