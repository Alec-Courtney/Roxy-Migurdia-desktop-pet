'use strict';

// Run with Electron from the project root. Uses the real transparent window
// with a disposable profile and does not move the system pointer.
const { app, screen, Menu } = require('electron');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const output = path.resolve(__dirname,'../tmp/mini/run-' + Date.now());
fs.mkdirSync(output,{recursive:true});
app.setPath('userData',output);
const log = (...args) => fs.appendFileSync(path.join(output,'log.txt'),require('node:util').format(...args)+'\n');
console.log=console.error=log;
console.log('QA:',output);
const delay = ms => new Promise(resolve=>setTimeout(resolve,ms));
const errors=[];
const coverage=[];
const timeout = setTimeout(()=>{console.error('QA timeout');app.exit(1)}, process.argv.includes('--targets') ? 1800000 : 360000);
const boundsCalls=[];
const shapes=[];
let menu;
// Capture the production menu without opening it over a test click.
Menu.prototype.popup = function() {};
const buildMenu=Menu.buildFromTemplate;
Menu.buildFromTemplate=function(template) {
  const result=buildMenu.call(Menu,template);
  if(template.some(item=>item.label==='换装')) menu=result;
  return result;
};
app.once('browser-window-created', (_e,win)=>{
  const web = win.webContents;
  const setBounds=win.setBounds.bind(win);
  const setShape=win.setShape.bind(win);
  win.setBounds=(rect,...rest)=>{
    boundsCalls.push({time:Date.now(),rect});

    return setBounds(rect,...rest);
  };
  win.setShape=rects=>{
    shapes.push({time:Date.now(),rects});
    // Query on the same compositor turn, before the native placement IPC
    // resolves. The decoded poster must own the surface on both transitions.
    if ((!rects.length && shapes.at(-2)?.rects.length) ||
        (rects.length && !shapes.at(-2)?.rects.length)) {
      coverage.push(web.executeJavaScript(`({
        state:petState, covered:document.body.classList.contains('is-dock-poster')
        && dockPoster.complete && dockPoster.naturalWidth>0
      })`));
    }
    return setShape(rects);
  };
  web.on('console-message', (details)=>{
    if(details.level==='error') errors.push(details.message);
  });
  web.on('render-process-gone',(_event,details)=>errors.push(details.reason));
  web.on('did-fail-load',(_event,code,message)=>errors.push({code,message}));
  win.once('ready-to-show',()=>{
    run(win).then(()=>{
      assert.deepEqual(errors,[]);
      console.log('PASS');
      app.exit(0);
    }).catch(err=>{console.error(err,errors);app.exit(1)});
  });
});
require('../main.js');

async function run(win) {
  const web=win.webContents;
  const js=source=>web.executeJavaScript(source);
  const shot=async file=>fs.writeFileSync(path.join(output,file+'.png'),(await web.capturePage()).toPNG());
  const state=()=>js('({petState,locked:interactionLocked,outfit,act:pet.dataset.action,pose:sprite.currentSrc.split("/").pop(),css:document.body.className,innerWidth,innerHeight,devicePixelRatio})');
  const waitFor=async (cond,ms=7000)=>{
    const end=Date.now()+ms;
    while(!(await js(cond))) {
      if(Date.now()>=end)throw new Error('Timeout '+cond+' '+JSON.stringify(await state()));
      await delay(35);
    }
  };
  await delay(450);
  console.log('display',screen.getAllDisplays().map(d=>[d.scaleFactor,d.workArea]),'state',await state(),win.getBounds(),errors);
  assert.equal(win.isResizable(),false);
  await waitFor('sprite.complete && sprite.naturalWidth > 0');
  await shot('start');
  await delay(1850);
  for(const name of process.argv.some(a=>['--edges','--interactions','--targets'].includes(a)) ? [] : ['day','cape','night']) {
    await js(`wear('${name}')`);
    assert.equal((await state()).outfit,name);
    await shot(name);
    await js(`void runCommand('left')`);
    await waitFor("currentRoute?.direction === -1");
    const start=win.getBounds();
    console.log(name,'begin',start);
    await delay(420);
    await shot(name+'-walk');
    await waitFor('!pet.dataset.action');
    assert.ok(win.getBounds().x < start.x-50);
    await js("runCommand('right')");
    assert.ok(Math.abs(win.getBounds().x-start.x)<=12);
    console.log(name,'walked',win.getBounds());
  }
  await js("wear('day')");
  if(process.argv.includes('--quick'))return;
  if(process.argv.includes('--targets')) return targets({win,web,js,delay,shot,state,waitFor});
  await detailed({win,web,js,delay,shot,state,waitFor});
}

async function detailed({win,web,js,delay,shot,state,waitFor}) {
  const sizes = [[112,139],[152,189],[200,248],[280,347]];
  const area = screen.getPrimaryDisplay().workArea;
  const send = (type,x,y) => web.sendInputEvent({
    type,button:'left',clickCount:1,x:Math.round(x),y:Math.round(y),
    modifiers:type==='mouseMove'?['leftButtonDown']:[]
  });
  const down = async (x,y) => {
    send('mouseDown',x,y);
    await waitFor('dragState && pet.hasPointerCapture(dragState.pointerId)',2000);
  };
  const up = (x,y) => send('mouseUp',x,y);
  const click = async (x,y) => { await down(x,y); up(x,y); };
  const free = "petState==='free' && !dragState && !interactionLocked";
  const startSampling = () => js(`{
    window.sample={count:0,flashes:0,posters:0,handoffs:0,waves:0,edges:0};
    window.sampleTimer=setInterval(()=>{
      const s=window.sample;
      s.count++;
      if(document.body.classList.contains('is-dock-poster') && dockPoster.complete && dockPoster.naturalWidth>0) s.posters++;
      if(document.body.classList.contains('is-front-handoff') && frontHandoff.complete && frontHandoff.naturalWidth>0) s.handoffs++;
      if(petState.includes('-')){
        s.edges++;
        if(/wave\\.webp/.test(sprite.currentSrc)) s.waves++;
        if(getComputedStyle(sprite).visibility!=='hidden' && /\\/(front|lift)\\.webp/.test(sprite.currentSrc)) s.flashes++;
      }
    },12);
  }`);
  const sizeSnapshot=async()=>{
    const {width,height}=win.getBounds();
    return [width,height,...win.getContentSize(),...await js(`(()=>{
      const rect=sprite.getBoundingClientRect();
      return [innerWidth,innerHeight,rect.width,rect.height,window.resizes];
    })()`)];
  };
  const checkSize = (begin,end) => {
    assert.equal(end[8],0,'ordinary drag triggered a renderer resize');
    for(let i=0;i<8;i++) assert.ok(Math.abs(begin[i]-end[i])<=2,'viewport drift '+begin+' => '+end);
    assert.equal(win.isResizable(),false);
  };
  const position=async(x,y)=>{
    const b=win.getBounds();
    await js(`(async()=>{
      await window.roxy.startDrag(${b.x},${b.y});
      window.roxy.moveDrag(${x},${y});
      await window.roxy.endDrag(${x},${y},{moved:true,allowDock:false});
    })()`);
    await delay(90);
  };
  win.focus();
  web.focus();
  await js(`window.addEventListener('resize',()=>window.resizes++);window.roxy.showMenu()`);
  await delay(150);
  assert.ok(menu);
  const item=label=>menu.items.find(i=>i.label===label);
  if(!process.argv.includes('--edges')) {
    await interactions({win,web,js,shot,state,waitFor,send,down,click,up,free,area,item,position});
  }
  if(process.argv.includes('--interactions'))return;
  for(const [idx,[width,height]] of sizes.entries()) {
    const costume=['night','day','cape','night'][idx];
    await js("prepareCommand()");
    item('大小').submenu.items[idx].click();
    await delay(350);
    await js("wear('"+costume+"')");
    assert.equal((await state()).outfit,costume);
    const x=area.x+Math.round(area.width*.42), y=area.y+Math.round(area.height*.4);
    await position(x,y);
    await js("window.resizes=0; deferIdle()");
    const base=await sizeSnapshot();
    console.log('size',idx,costume,base);
    assert.ok(Math.abs(width-base[0])<=2 && Math.abs(height-base[1])<=2);
    const motionBegin=boundsCalls.length;
    await down(width/2,height*.62);
    await waitFor('dragState?.ready');
    for(let j=0;j<12;j++){
      // Fractional physical-pointer positions through the captured drag path.
      await js(`for(let i=${j*10};i<${j*10+10};i++){
        pointerMove({pointerId:dragState.pointerId,screenX:dragState.startX+i*1.25+8.75,
          screenY:dragState.startY+((i*7)%20)*1.25+0.625});
      }`);
      await delay(25);
      checkSize(base,await sizeSnapshot());
    }
    up(width/2,height*.62);
    await waitFor(free);
    await delay(80);
    checkSize(base,await sizeSnapshot());
    const moves=boundsCalls.slice(motionBegin);
    assert.ok(moves.length>=100);
    assert.ok(moves.every(({rect:r})=>r.width===width && r.height===height &&
      Number.isInteger(r.x) && Number.isInteger(r.y)));
    console.log('drag',moves.length,await sizeSnapshot());
    for (const edge of ['left','right','bottom']) {
      const bottom=edge==='bottom', left=edge==='left';
      const held="petState==='docked-"+edge+"' && !interactionLocked";
      const pending=free+" && autoRedockEdge==='"+edge+"'";
      await js("prepareCommand()");
      await position(bottom?x:left?area.x:area.x+area.width-width,bottom?area.y+area.height-height:y);
      const coverBegin=coverage.length;
      const dockBegin=boundsCalls.length;
      await startSampling();
      const ok=await js(`(async()=>enterDock('${edge}',await window.roxy.redock('${edge}')))()`);
      assert.equal(ok,true);
      await waitFor(held);
      await delay(80);
      const hold=shapes.at(-1).rects[0], transition=shapes.at(-2).rects[0];
      console.log(edge,transition,'=>',hold);
      assert.ok(hold.y>0 && hold.width<transition.width && hold.height<transition.height);
      if (left) assert.equal(hold.x,0);
      else assert.ok(hold.x>0);
      const px=width*(bottom ? .5 : left ? .225 : .775), py=height*(bottom ? .83 : .60);
      assert.ok(px>hold.x && px<hold.x+hold.width && py>hold.y && py<hold.y+hold.height);
      await shot(idx+'-'+edge+'-idle');
      const shapeCount=shapes.length, moveCount=boundsCalls.length;
      await js("void playDockGesture('"+edge+"','wave')");
      await waitFor("pet.dataset.gesture==='wave'");
      await delay(605);
      await shot(idx+'-'+edge+'-wave');
      await waitFor('!activeDockWaveLease');
      await js("void playDockGesture('"+edge+"','rest')");
      await waitFor("pet.dataset.gesture==='rest'");
      await delay(bottom?1270:750);
      await shot(idx+'-'+edge+'-rest');
      assert.equal(shapes.length,shapeCount);
      assert.equal(boundsCalls.length,moveCount);
      await click(px,py);
      await waitFor(pending);
      const t=Date.now();
      assert.deepEqual(shapes.at(-1).rects,[]);
      await delay(3830);
      assert.equal(await js(pending),true,'re-entered too early');
      await waitFor("petState==='entering-"+edge+"'",2200);
      console.log(edge,'quiet ms',Date.now()-t);
      await waitFor(held);
      assert.deepEqual(shapes.at(-1).rects,[hold]);
      await down(px,py);
      await delay(80);
      // Chromium can reuse the current OS screen point for injected mouse moves.
      // Supply a deterministic travelling pointer on the already captured DOM path.
      await js(`pet.dispatchEvent(new PointerEvent('pointermove',{buttons:1,pointerId:dragState.pointerId,
        screenX:dragState.startX+${Math.round(width*.38*(left?1:-1))},screenY:dragState.startY-${Math.round(height*.32)}}))`);
      await waitFor("dragState?.ready && dragState.fromDockEdge==='"+edge+"' && dragState.moved");
      await delay(160);
      await shot(idx+'-'+edge+'-drag');
      up(width*.47,height*.42);
      await waitFor(free);
      await delay(100);
      assert.equal(await js('autoRedockEdge'),null);
      const sample=await js('clearInterval(sampleTimer);sample');
      console.log(edge,'samples',JSON.stringify(sample));
      const covers=await Promise.all(coverage.slice(coverBegin));
      console.log(edge,'covers',JSON.stringify(covers));
      assert.equal(covers.length,4);
      assert.ok(covers.every(c=>c.covered));
      assert.equal(sample.flashes,0);
      assert.ok(sample.handoffs>0 && sample.posters>0 && sample.waves>0);
      assert.deepEqual(shapes.at(-1).rects,[]);
      assert.ok(boundsCalls.slice(dockBegin).every(({rect:r})=>r.width===width && r.height===height));
      checkSize(base,await sizeSnapshot());
    }
  }
}


async function interactions({win,web,js,shot,state,waitFor,down,click,up,free,area,item,position}) {
  const center=area.x+Math.round(area.width/2), top=area.y+Math.round(area.height*.47);
  const settings=()=>JSON.parse(fs.readFileSync(path.join(output,'mini-settings.json')));
  const idle=free+" && !pet.dataset.action && !pendingTapTimer";
  await position(center,top);
  await js("prepareCommand()");
  const width=152, height=189;
  const tap = async (x,y,action,filename) => {
    await click(width*x,height*y);
    await waitFor(`pet.dataset.action==='${action}'`,1300);
    await delay(525);
    await shot(filename);
    await waitFor(idle);
  };
  item('换装').submenu.items[2].click();
  await waitFor("outfit==='night' && !interactionLocked");
  assert.equal(settings().outfit,'night');
  await js("pet.classList.remove('faces-right')");
  await tap(.45,.56,'hat','rub');
  await tap(.5,.68,'coquettish','smile');
  await tap(.69,.73,'braid','plait');
  await tap(.51,.91,'wave','wave');
  console.log('tap zones passed');
  await down(65,88);
  await waitFor('dragState?.lifted');
  await delay(160);
  await shot('lift');
  up(71,95);
  await waitFor(idle);
  assert.equal(await js("document.body.classList.contains('is-lifted')"),false);
  for(const atLeft of [false,true]) {
    await position(atLeft?area.x:center,top);
    const begin=win.getBounds();
    await click(70,100);
    await waitFor('!!pendingTapTimer');
    await click(70,100);
    await waitFor("pet.dataset.action==='water' && document.body.classList.contains('mode-water')");
    assert.equal(await js("pet.classList.contains('faces-right')"),atLeft);
    await waitFor("sprite.currentSrc.endsWith('/raise.webp')");
    await delay(380);
    await shot(atLeft?'right-charge':'left-charge');
    await delay(340);
    await shot(atLeft?'right-fire':'left-fire');
    await waitFor(idle);
    await delay(100);
    const end=win.getBounds();
    assert.ok(Object.keys(begin).every(k=>Math.abs(begin[k]-end[k])<=2));
  }
  console.log('lift and water passed');
  await position(center,top);
  item('换装').submenu.items[1].click();
  await waitFor("outfit==='cape' && !interactionLocked");
  item('施展豪雷积雨云').click();
  await waitFor("pet.dataset.action==='storm'");
  await delay(1460);
  await shot('storm');
  await waitFor(idle);
  item('自动散步').click();
  await waitFor('!wander');
  assert.equal(settings().wander,false);
  assert.equal(await js('window.roxy.startWalk(1,true)'),null);
  item('向左走').click();
  await waitFor('currentRoute?.direction===-1');
  await delay(420);
  await down(75,97);
  await waitFor("!currentRoute && !pet.dataset.action && dragState?.ready");
  const stop=win.getBounds();
  await delay(100);
  up(75,97);
  await waitFor("pet.dataset.action==='hat'");
  assert.ok(Math.abs(stop.x-win.getBounds().x)<=2);
  await waitFor(idle);
  item('自动散步').click();
  await waitFor('wander');
  await js("idleDue=0;idleDeck=['walk'];idleTick()");
  await waitFor("!!currentRoute");
  await waitFor(idle);
  console.log('storm, automatic/manual walks, interruption passed');

  await position(center,top);
  const drag = async (x,y) => {
    await down(70,110);
    await waitFor('dragState?.ready');
    await js(`(async()=>{
      const e={screenX:dragState.startX+${x},screenY:dragState.startY+${y},pointerId:dragState.pointerId};
      pointerMove(e);
      await pointerUp({...e,type:'pointerup'});
    })()`);
    up(70,110);
    await waitFor(free);
  };
  await drag(area.width,0);
  await waitFor("autoRedockEdge==='right'");
  await waitFor("petState==='docked-right'",6500);
  await click(122,110);
  await waitFor(free+" && autoRedockEdge==='right'");
  await drag(-175,0);
  assert.equal(await js('autoRedockEdge'),null);
  await delay(4250);
  assert.equal(await js(free),true);
  assert.equal(await js('autoRedockEdge'),null);
  console.log('edge drag, click return and movement cancellation passed');
  await position(center,top);
  await drag(-area.width,0);
  await waitFor("autoRedockEdge==='left'");
  await waitFor("petState==='docked-left'",7400);
  await click(34,111);
  await waitFor(free+" && autoRedockEdge==='left'");
  await drag(188,0);
  assert.equal(await js('autoRedockEdge'),null);
  console.log('left drag, click and cancellation passed');

  for (const [i,edge] of ['left','right','bottom'].entries()) {
    item('贴边').submenu.items[i].click();
    await waitFor("petState==='docked-"+edge+"' && !interactionLocked",8000);
    const b=win.getBounds();
    if(edge==='left')assert.ok(Math.abs(b.x-area.x)<=2);
    if(edge==='right')assert.ok(Math.abs(b.x+b.width-area.x-area.width)<=2);
    if(edge==='bottom')assert.ok(Math.abs(b.y+b.height-area.y-area.height)<=2);
    assert.equal(await js('autoRedockEdge'),null);
    const hoverPoint = {x:edge==='left'?35:edge==='right'?118:75, y:edge==='bottom'?155:111};
    web.sendInputEvent({type:'mouseLeave',...hoverPoint});
    await delay(100);
    await js("void playDockGesture('"+edge+"','rest')");
    await waitFor("pet.dataset.gesture==='rest'");
    await delay(edge==='bottom'?1300:450);
    const start=Date.now();
    web.sendInputEvent({type:'mouseMove',...hoverPoint});
    await waitFor("pet.dataset.gesture==='wave'",1300);
    const elapsed=Date.now()-start;
    assert.ok(elapsed>=150 && elapsed<1300);
    await delay(670);
    await shot('hover-'+edge);
    await waitFor('!activeDockWaveLease');
    web.sendInputEvent({type:'mouseMove',x:hoverPoint.x+2,y:hoverPoint.y+2});
    await delay(300);
    assert.equal(await js('activeDockWaveLease'),0);
    web.sendInputEvent({type:'mouseLeave',...hoverPoint});
    console.log(edge,'dwell',elapsed,'ms, interrupted rest without repeating');
  }
  console.log('direct menu and edge switches passed');
  item('换装').submenu.items[2].click();
  await waitFor("outfit==='night' && !interactionLocked && !autoRedockEdge && petState==='free'");
  assert.equal(settings().outfit,'night');
  item('禁用边缘交互').click();
  await waitFor('!autoRedockEdge');
  assert.equal(settings().edgeInteractionDisabled,true);
  for (const edge of ['left','right','bottom']) {
    assert.equal(await js("window.roxy.redock('"+edge+"')"),null);
  }
  item('禁用边缘交互').click();
  console.log('docked outfit and edge settings passed');
}


// Creates a separate ordinary window beneath the topmost pet. In --targets
// mode a user/tester clicks both spots through the native cutout. Nothing is
// sent to other applications and this mode never ships in the portable app.
async function targets({win,js,delay,waitFor}) {
  const { BrowserWindow }=require('electron');
  const area=screen.getPrimaryDisplay().workArea;
  const panel=new BrowserWindow({
    width:364, height:414, frame:false, thickFrame:false, resizable:false,
    minimizable:false, maximizable:false, show:false, alwaysOnTop:false,
    backgroundColor:'#F0F2FA', webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true}
  });
  const ui=src=>panel.webContents.executeJavaScript(src);
  await panel.loadFile(path.join(__dirname,'targets.html'));
  panel.show();
  await js('window.roxy.showMenu()');
  await delay(100);
  for(let i=0; i<4; i++){
    menu.items.find(item=>item.label==='大小').submenu.items[i].click();
    await delay(330);
    const outfit=['night','day','cape','night'][i];
    await js("wear('"+outfit+"')");
    for(const edge of ['left','right','bottom']){
      await js("prepareCommand()");
      // Use each screen edge near its middle, away from a running pet's
      // usual bottom-right position. No input is sent to an external window.
      const start=win.getBounds();
      const px=area.x+Math.round(area.width*.44), py=area.y+Math.round(area.height*.30);
      await js(`(async()=>{
        await window.roxy.startDrag(${start.x},${start.y});
        window.roxy.moveDrag(${px},${py});
        await window.roxy.endDrag(${px},${py},{moved:true,allowDock:false});
      })()`);
      await js(`(async()=>enterDock('${edge}',await window.roxy.redock('${edge}')))()`);
      await waitFor("petState==='docked-"+edge+"' && !interactionLocked");
      const b=win.getBounds(), r=shapes.at(-1).rects[0];
      assert.ok((edge==='left'?b.width-r.width:r.x)>3 && r.y>4);
      const pb={
        width:364,height:414,
        x:Math.max(area.x,Math.min(b.x-37,area.x+area.width-364)),
        y:Math.min(b.y-47,area.y+area.height-414)
      };
      panel.setBounds(pb);
      await delay(130);
      const act=panel.getContentBounds();
      const relative={left:b.x-act.x,top:b.y-act.y,width:b.width,height:b.height,r,edge,i};
      await ui('mark('+JSON.stringify(relative)+')');
      win.moveTop();
      console.log('test',i,edge,JSON.stringify(relative));
      const until=Date.now()+660000;
      while(await ui('hits.length')<2) {
        if(Date.now()>until) throw new Error('test spots not clicked');
        await delay(160);
      }
      const hits=await ui('hits');
      const rx=b.x-act.x,ry=b.y-act.y;
      assert.ok(hits.every(([x,y])=>x>=rx && x<rx+b.width && y>=ry && y<ry+b.height));
      assert.ok(hits.some(([x,y])=>y<ry+r.y && x>=rx+r.x));
      assert.ok(hits.some(([x,y])=>(edge==='left'?x>=rx+r.width:x<rx+r.x) && y>=ry+r.y));
      assert.ok(await js("petState==='docked-"+edge+"' && !dragState"));
      assert.ok(win.isAlwaysOnTop());
      console.log('passed both native clicks',i,edge,hits);
      await ui('complete()');
      await js("leaveDock('"+edge+"')");
      await js('prepareCommand()');
    }
  }
  await delay(1500);
  panel.destroy();
}
