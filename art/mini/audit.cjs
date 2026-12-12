'use strict';

// Optional pixel-level verification after compiling new wardrobe artwork.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const catalog = require('../../assets/mini/catalog.json');
const root = path.resolve(__dirname, '../../assets/mini');

function extents(pixels, width, height) {
  let minX=width, minY=height, maxX=-1, maxY=-1;
  for (let y=0;y<height;y++) {
    for (let x=0;x<width;x++) {
      if (!pixels[4*(y*width+x)+3]) continue;
      minX=Math.min(x,minX);
      minY=Math.min(y,minY);
      maxX=Math.max(x,maxX);
      maxY=Math.max(y,maxY);
    }
  }
  assert.ok(minX<maxX && minY<maxY);
  return {minX,minY,maxX,maxY};
}

async function audit(id, {frames,clips}) {
  const decode = name => sharp(path.join(root,id,name),{animated:true}).ensureAlpha().raw().toBuffer();
  const {width,height}=clips['dock-bottom-wave'];
  const stride=width*height*4;
  for (const frame of frames) {
    const pixels=await decode(frame+'.webp');
    assert.equal(pixels.length,stride);
    const b=extents(pixels,width,height);
    assert.ok(b.minX>0 && b.maxX<width-1 && b.minY>0 && b.maxY<height-1,id+'/'+frame+' touches canvas');
    assert.ok(Math.abs(b.maxY-(frame==='lift'?497:519))<=4,id+'/'+frame+' baseline');
  }
  let pages=0;
  for (const [name,clip] of Object.entries(clips)) {
    const data=await decode(clip.asset);
    assert.equal(data.length%stride,0);
    const count=data.length/stride;
    const frame = i => data.subarray(i*stride,(i+1)*stride);
    for (const [i,poster] of [[0,clip.firstFrame],[count-1,clip.lastFrame]]) {
      const ref=await decode(poster), actual=frame(i);
      for(let p=0;p<stride;p+=4) {
        // WebP can assign arbitrary RGB to invisible pixels.
        if(ref[p+3]===0 && actual[p+3]===0) continue;
        if(ref.readUInt32LE(p)!==actual.readUInt32LE(p)) {
          throw new Error(id+'/'+poster+' differs at '+p/4);
        }
      }
    }
    for(let i=0;i<count;i++) {
      const b=extents(frame(i),width,height);
      if (/-(wave|blink|rest)$/.test(name)) {
        const r=clip.heldBounds;
        assert.ok(b.minX>=r.x && b.minY>=r.y && b.maxX<r.x+r.width && b.maxY<r.y+r.height, id+'/'+name+' idle or hover clipped');
      }
      pages++;
    }
  }
  const allowed = new Set([...frames.map(n=>n+'.webp'), ...Object.values(clips)
    .flatMap(c=>[c.asset,c.firstFrame,c.lastFrame])]);
  assert.deepEqual(new Set(fs.readdirSync(path.join(root,id))),allowed);
  console.log(id, frames.length,'registered poses,',pages,'decoded edge frames, identical start and end posters');
}
(async()=>{
  for(const [key,value] of Object.entries(catalog)) await audit(key,value);
})().catch(error=>{console.error(error);process.exitCode=1;});
