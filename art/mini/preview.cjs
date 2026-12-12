'use strict';

// Presentation only. Replay the same WebP drawings and the same exposure
// times as the desktop app, condensing the pauses between idle gestures.
const sharp = require('sharp');
const fs = require('node:fs');
const path = require('node:path');
const { actions, gait } = require('../../renderer/motion');
const root = path.resolve(__dirname, '../..');
const docs = path.join(root, 'docs');
const ids = ['day','cape','night'];
const panel = 336, width = 3 * panel, height = 314, w = 216, h = 268;
const raw = { width, height, channels: 4 };
const saved = new Map();

function background() {
  const panels = [
    ['#e4eeff','#304568','#ffffff','日常魔法师'],
    ['#f8eedb','#604531','#fffdf7','旅行斗篷'],
    ['#283451','#f6f3ff','#4a5877','荷叶边睡裙']
  ];
  const star = (x,y,r,c)=>`<path fill="${c}" d="M${x} ${y-r}q0 ${r} ${r} ${r}q-${r} 0 -${r} ${r}q0 -${r} -${r} -${r}q${r} 0 ${r} -${r}"/>`;
  const shapes = panels.map(([bg,color,sun,title],i)=>{
    const cx=panel/2;
    return `<g transform="translate(${panel*i},0)">
      <rect width="${panel}" height="${height}" fill="${bg}"/>
      <circle cx="${cx}" cy="140" r="111" fill="${sun}" opacity=".56"/>
      <g opacity="${i===2?.8:.4}">
        ${star(54,77,8,color)}${star(69,62,4,color)}
        ${star(panel-51,188,6,color)}${star(panel-44,178,3,color)}
        <circle fill="${color}" cx="56" cy="202" r="2"/>
        <circle fill="${color}" cx="${panel-62}" cy="79" r="2"/>
      </g>
      <path d="M60 280h40m136 0h40" stroke="${color}" opacity=".28"/>
      <text text-anchor="middle" font-family="Microsoft YaHei UI, Microsoft YaHei, sans-serif" font-size="18" font-weight="bold" letter-spacing="2" fill="${color}" x="${cx}" y="286">${title}</text>
    </g>`;
  }).join('');
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${shapes}</svg>`);
}

async function draw(id, pose, right) {
  const key = [id,pose,right].join('-');
  if(!saved.has(key)) {
    let file=sharp(path.join(root, 'assets/mini',id,pose+'.webp')).resize(w,h).extract({left:0,top:16,width:w,height:h-16});
    if (right) file=file.flop();
    saved.set(key,await file.png().toBuffer());
  }
  return saved.get(key);
}

async function preview() {
  const plate=await sharp(background()).ensureAlpha().raw().toBuffer();
  const shadow=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="118" height="14"><ellipse cx="59" cy="7" rx="49" ry="5" fill="#141b36" opacity=".13"/></svg>');
  async function scene(poses,x=0,right=false) {
    const layers=[];
    for (const [i,id] of ids.entries()) {
      const center = (i+.5)*panel+x;
      layers.push({ input:shadow,left:center-59,top:237 });
      layers.push({ input:await draw(id,poses[i],right),left:center-w/2,top:0 });
    }
    return sharp(plate,{raw}).composite(layers).raw().toBuffer();
  }

  const stand=['front','front','front'];
  await sharp(await scene(['wave','front','hat']),{raw}).png().toFile(path.join(docs,'mini.png'));
  const pages=[], delay=[];
  const show=async (p,ms,x,right)=>{
    pages.push(await scene(typeof p==='string'?[p,p,p]:p,x,right));
    delay.push(Math.round(ms/10)*10);
  };
  const gestures = async (list) => {
    const times = new Set([0]);
    const parts = list.map(id=>{
      let t=0;
      return actions[id].map(([pose,ms])=>{
        const start=t;
        times.add(t+=ms);
        return {pose,start,end:t};
      });
    });
    const marks = [...times].sort((a,b)=>a-b);
    for (let i=0; i<marks.length-1; i++) {
      const ms = marks[i+1]-marks[i];
      if (ms<40) {delay[delay.length-1]+=ms;continue;}
      const p = parts.map(seq=>seq.find(f=>f.start<=marks[i] && f.end>marks[i])?.pose || 'front');
      await show(p,ms);
    }
    await show(stand,550);
  };
  await show(stand,710);
  await gestures(['wave','hat','hat']);
  await show('blink',150);
  let x=0;
  for(const [dir,n] of [[-1,8],[1,16],[-1,8]]) {
    await show('ready',150,x,dir>0);
    for(let i=0;i<n;i++) {
      x+=dir*9;
      await show(gait[i%gait.length],110,x,dir>0);
    }
    await show('ready',150,x,dir>0);
    await show('front',350,x,dir>0);
  }
  await gestures(['hat','wave','coquettish']);
  await gestures(['practice','braid','stretch']);
  await gestures(['sit','sit','nap']);
  const dst=path.join(docs,'mini.gif');
  const data=Buffer.concat(pages);
  await sharp(data,{raw:{...raw,height:height*pages.length,pageHeight:height}})
    .gif({loop:0,delay,colours:256,effort:6,dither:0.3,interFrameMaxError:1}).toFile(dst);
  const info=await sharp(dst,{animated:true}).metadata();
  console.log('Preview', info.width,info.pageHeight,info.pages,info.delay.reduce((a,b)=>a+b), 'ms');
}
preview().catch(err=>{console.error(err);process.exitCode=1});
