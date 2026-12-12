'use strict';

// Asset compiler only. The desktop executable reads baked frames on demand.
// Atlas cells are registered to a common foot line, never interpolated.
const sharp = require('sharp');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { marks, sideNames, sillNames, jumpNames, hopAnchor, timelines } = require('./edges.cjs');
const out = path.resolve(__dirname, '../../assets/mini');
const width = 432, height = 536, baseline = 520;
const size = {width, height, channels: 4};
const clear = () => Buffer.alloc(width * height * 4);

const cells = {
  poses: ['front','blink','look','wave','hat','stretch','sit','doze','wand'],
  walk: ['ready','stride','land','pass','knee','step','plant','liftFoot','reach'],
  reactions: ['hello','laugh','shy','touch','braid','lift','sitWave','raise','cast']
};

// Coordinates on each source sheet, not global offsets. The hip axis stays
// stable when the staff or moving plait changes the silhouette's centre.
const wardrobes = {
  day: {
    prefix: '',
    poses: [219,611,1003,218,610,1003,219,611,1008],
    walk: [219,608,1015,218,605,1010,218,606,1012],
    reactions: [219,609,1003,217,619,1006,215,598,1013]
  },
  cape: {
    prefix: 'cape-',
    poses: [219,611,1003,218,610,1003,219,611,1008],
    walk: [219,608,1015,218,605,1010,218,606,1012],
    reactions: [219,609,1003,217,619,1006,215,598,1013],
    scales: {reactions:[.98,.98,.98,1,1,1,1,1,1]}
  },
  night: {
    prefix: 'night-',
    poses: [222,613,999,222,613,1000,222,613,1005],
    walk: [221,611,1003,220,607,1004,220,608,1005],
    reactions: [222,612,1000,222,621,1008,218,601,1008],
    scales: {reactions:[.975,.975,.975,.975,.975,.975,.975,.975,.975]}
  }
};

function bounds(data, w, h, left=0, top=0, right=w, bottom=h, threshold=0) {
  let x0=w, x1=-1, y0=h, y1=-1;
  for(let y=top;y<bottom;y++) {
    for(let x=left;x<right;x++) {
      if(data[(y*w+x)*4+3]<=threshold) continue;
      x0=Math.min(x0,x); x1=Math.max(x1,x);
      y0=Math.min(y0,y); y1=Math.max(y1,y);
    }
  }
  assert.ok(x1>=x0 && y1>=y0, 'empty cell');
  return {x:x0, y:y0, width:x1-x0+1, height:y1-y0+1};
}

function divider(data,w,h,column,n,lo,hi) {
  const mid=(column?w:h)*n/3;
  let best=Infinity, at=0;
  for(let i=Math.floor(mid-75);i<mid+75;i++) {
    let occupied=0;
    for(let k=lo;k<hi;k++) {
      const offset=column?k*w+i:i*w+k;
      if(data[4*offset+3]>32) occupied++;
    }
    const score=occupied*1000+Math.abs(i-mid);
    if(score<best) {best=score;at=i;}
  }
  assert.ok(best<1000, 'atlas cells overlap');
  return at;
}

function blit(input, dx, dy, right=width, bottom=height) {
  const output=clear();
  const count=Math.min(width,right-dx)-Math.max(0,-dx);
  for(let row=Math.max(0,-dy); row<Math.min(height,bottom-dy); row++) {
    const offset=(row*width+Math.max(0,-dx))*4;
    input.copy(output, offset+4*(dy*width+dx), offset, offset+count*4);
  }
  return output;
}

async function sheet(file) {
  const {data,info:{width:w,height:h,channels}} = await sharp(path.join(__dirname,file))
    .raw().toBuffer({resolveWithObject:true});
  assert.equal(channels,4);
  const rows=[0,divider(data,w,h,false,1,0,w),divider(data,w,h,false,2,0,w),h];
  const tiles=[];
  for(let row=0;row<3;row++) {
    const top=rows[row],bottom=rows[row+1];
    const cols=[0,divider(data,w,h,true,1,top,bottom),divider(data,w,h,true,2,top,bottom),w];
    for(let col=0;col<3;col++) {
      const b=bounds(data,w,h,cols[col],top,cols[col+1],bottom,32);
      const left=Math.max(cols[col],b.x-3), y=Math.max(top,b.y-3);
      const sw=Math.min(cols[col+1], b.x+b.width+3)-left;
      const sh=Math.min(bottom, b.y+b.height+3)-y;
      tiles.push({
        b,
        async draw(anchorX,anchorY,toX,toY,scale,edgeCrop=false) {
          const {data:cell,info}=await sharp(data,{raw:{width:w,height:h,channels:4}})
            .extract({left,top:y,width:sw,height:sh})
            .resize(Math.round(sw*scale)).raw().toBuffer({resolveWithObject:true});
          const x0=toX-Math.round((anchorX-left)*scale);
          const y0=toY-Math.round((anchorY-y)*scale);
          assert.ok(x0>=0 && y0>=0 && x0<width && y0<height, file+' invalid registration');
          if (!edgeCrop) assert.ok(x0+info.width<=width && y0+info.height<=height,
            file+' out of frame at '+row+','+col);
          const frame=clear();
          const count=Math.min(width-x0,info.width);
          for(let v=0;v<Math.min(height-y0,info.height);v++) {
            const p=4*v*info.width;
            cell.copy(frame,4*((y0+v)*width+x0),p,p+4*count);
          }
          // Suppress near-invisible matte noise in the transparent gutters.
          // Otherwise the native input union can grow past the silhouette.
          if (edgeCrop) {
            for(let a=3;a<frame.length;a+=4) if(frame[a]<=8) frame[a]=0;
          }
          return frame;
        }
      });
    }
  }
  return tiles;
}

async function importAtlas(config, group, frames) {
  const tiles=await sheet(config.prefix+group+'.png');
  for (const [i,name] of cells[group].entries()) {
    const tile=tiles[i];
    const scale=config.scales?.[group]?.[i] || 1;
    const bob=name==='lift'?-22:0;
    frames[name]=await tile.draw(config[group][i],tile.b.y+tile.b.height,
      width/2,baseline+bob,scale);
  }
}

function mirror(input) {
  const output=clear();
  const from=new Uint32Array(input.buffer,input.byteOffset,width*height);
  const to=new Uint32Array(output.buffer,output.byteOffset,width*height);
  for(let y=0;y<height;y++) {
    const start=y*width;
    for(let x=0;x<width;x++) to[start+x]=from[start+width-1-x];
  }
  return output;
}

async function edgeFrames(key, jumps) {
  const config=wardrobes[key];
  const m=marks[key];
  const side=await sheet(config.prefix+'edge-side.png');
  const sill=await sheet(config.prefix+'edge-bottom.png');
  const jump={}, right={}, left={}, bottom={};
  for(const [i,name] of sideNames.entries()) {
    const eyeY = name==='peek'?342:name==='shy'?336:322;
    right[name]=await side[i].draw(m.sideX[i],m.sideY[i],width,eyeY,m.sideScale,true);
    left[name]=mirror(right[name]);
  }
  for(const [i,name] of sillNames.entries()) {
    bottom[name]=await sill[i].draw(m.sillX[i],m.sillY[i],width/2,height,m.sillScale,true);
  }
  for(const [i,name] of jumpNames.entries()) {
    const tile=jumps[i];
    jump[name]=await tile.draw(hopAnchor[i],tile.b.y+tile.b.height,width/2,baseline,1);
  }
  return {jump, left, right, bottom};
}

function union(frames) {
  const boxes=frames.map(frame=>bounds(frame,width,height));
  const x=Math.min(...boxes.map(b=>b.x)),y=Math.min(...boxes.map(b=>b.y));
  const right=Math.max(...boxes.map(b=>b.x+b.width));
  const bottom=Math.max(...boxes.map(b=>b.y+b.height));
  return {x,y,width:right-x,height:bottom-y};
}

function still(frame) {
  return sharp(frame,{raw:size}).webp({lossless:true,effort:3}).toBuffer();
}

async function dockClips(folder, frames, poses) {
  const clips={};
  const {jump}=poses;
  for(const [edge, timeline] of Object.entries(timelines)) {
    const direction=edge==='left'?-1:1;
    const atlas = {
      front:frames.front,
      gather:jump.gather,
      out:edge==='right'?mirror(jump.spring):jump.spring,
      in:edge==='left'?mirror(jump.spring):jump.spring,
      land:edge==='left'?mirror(jump.land):jump.land,
      ...poses[edge]
    };
    const lineRatio=edge==='left'?0:1;
    const heldFile='dock-'+edge+'-held.webp';
    const heldPose=timeline.enter.at(-1)[0];
    const held=atlas[heldPose];
    const render=([pose,_delay,advance=0,dy=0])=>{
      assert.ok(atlas[pose],edge+': missing pose '+pose);
      return advance || dy ? blit(atlas[pose],advance*direction,dy) : atlas[pose];
    };
    // Held geometry covers *all* scheduled and hover reactions. It is never
    // adjusted while she is peeking, falling asleep or waving.
    const heldBounds=union([held,...['wave','blink','rest'].flatMap(phase=>timeline[phase].map(render))]);
    fs.writeFileSync(path.join(folder,heldFile),await still(held));
    for(const [phase,steps] of Object.entries(timeline)) {
      const name='dock-'+edge+'-'+phase;
      const images=steps.map(render);
      const delay=steps.map(s=>s[1]);
      const asset=name+'.webp';
      const firstFrame=phase==='enter'?'front.webp':heldFile;
      const lastFrame=phase==='exit'?'front.webp':heldFile;
      assert.ok(images[0].equals(phase==='enter'?frames.front:held),name+' bad start');
      assert.ok(images.at(-1).equals(phase==='exit'?frames.front:held),name+' bad end');
      const bytes=await sharp(Buffer.concat(images),{raw:{...size,height:height*images.length,pageHeight:height}})
        .webp({lossless:true,loop:1,delay,effort:3}).toBuffer();
      const metadata=await sharp(bytes,{animated:true}).metadata();
      assert.equal(metadata.loop,1);
      assert.deepEqual(metadata.delay,delay);
      fs.writeFileSync(path.join(folder,asset),bytes);
      clips[name]={asset,firstFrame,lastFrame,width,height,heldBounds,
        referenceLine:{ratio:lineRatio},durationMs:delay.reduce((a,b)=>a+b)};
    }
  }
  return clips;
}

async function makeIcon(frame) {
  const sizes=[16,24,32,48,64,128,256];
  const directory=Buffer.alloc(6+16*sizes.length);
  directory.writeUInt16LE(1,2);
  directory.writeUInt16LE(sizes.length,4);
  const chunks=[directory];
  let offset=directory.length;
  for(const [i,side] of sizes.entries()) {
    const png=await sharp(frame,{raw:size}).extract({left:48,top:117,width:336,height:273})
      .resize(side,side,{fit:'contain',background:'#00000000'}).png().toBuffer();
    const p=6+i*16;
    directory[p]=directory[p+1]=side%256;
    directory.writeUInt16LE(1,p+4);directory.writeUInt16LE(32,p+6);
    directory.writeUInt32LE(png.length,p+8);directory.writeUInt32LE(offset,p+12);
    chunks.push(png);offset+=png.length;
  }
  fs.writeFileSync(path.join(out,'roxy.ico'),Buffer.concat(chunks));
}

async function build() {
  const catalog={};
  const hops=await sheet('edge-hop.png');
  for (const [key,config] of Object.entries(wardrobes)) {
    const folder=path.join(out,key);
    fs.mkdirSync(folder,{recursive:true});
    const frames={};
    for(const group of Object.keys(cells)) await importAtlas(config,group,frames);
    for(const [name,frame] of Object.entries(frames)) {
      fs.writeFileSync(path.join(folder,name+'.webp'),await still(frame));
    }
    const poses=await edgeFrames(key,hops.splice(0,3));
    catalog[key]={frames:Object.keys(frames),clips:await dockClips(folder,frames,poses)};
    if(key==='day') await makeIcon(frames.front);
    console.log(key,'compiled',Object.keys(frames).length,'free poses and',Object.keys(catalog[key].clips).length,'edge animations');
  }
  fs.writeFileSync(path.join(out,'catalog.json'),JSON.stringify(catalog,null,2)+'\n');
}
build().catch(error=>{console.error(error);process.exitCode=1;});
