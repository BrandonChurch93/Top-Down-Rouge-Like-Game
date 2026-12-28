// Painter study, not gameplay. Run from the root. Use the packer's real cut, in RAM only.
import {resolve} from 'node:path';
import {writeFileSync} from 'node:fs';
import {openTs} from '../../../tools/load-ts.mjs';
import {readPart,buildPart,sharpest} from '../../../pipeline/art/pack.mjs';
import {encodePng} from '../../../pipeline/art/lib/png.mjs';

const ts=await openTs();
try {
  await ts.load('src/world/index.ts');
  const {foxBody,FOX_PART}=await ts.load('src/world/bodies/big/fox.ts');
  const {bigPainter}=await ts.load('src/world/bodies/big/painter.ts');
  const {STRONGER_PICTURE}=await ts.load('src/world/bodies/big/big.ts');
  const {runnerKit}=await ts.load('src/sim/boss/runner.ts');
  const {buildData}=await ts.load('src/sim/contract/data.ts');
  const {ticksOf}=await ts.load('src/sim/contract/ticks.ts');
  const {cart}=runnerKit(buildData(),1);
  const {part,faults}=readPart(resolve('assets-src',FOX_PART));
  if (faults.length) throw Error(faults.join('; '));
  const cut=buildPart(part,sharpest().pxPerL);
  const by=new Map(cut.frames.map(f=>[f.key,f]));
  console.log({scale:cut.pxPerL,frames:by.size,warnings:cut.warnings,danger:cut.danger});
  const body=foxBody(), draw=bigPainter(body,n=>by.get(n)??null);
  const pixels=cut.pxPerL, width=960, height=960;
  const data=Buffer.alloc(width*height*4);
  for(let i=0;i<data.length;i+=4)data.set([70,65,52,255],i);
  const tell=ticksOf(cart.tellS), recovery=ticksOf(cart.recoveryS);
  const panels=[['run',0],['run',0],['run',14],['tell',0,'R4',tell],['tell',Math.floor(tell/2),'R4',tell],['tell',tell-1,'R4',tell],
    ['strike',0,'R4',ticksOf(cart.strikeS)],['recovery',0,'R4',recovery],['recovery',Math.floor(recovery/2),'R4',recovery],
    ['recovery',recovery-1,'R4',recovery],['tell',body.clips.attacks[1].tell.ticks-1,'R2',body.clips.attacks[1].tell.ticks],['opening',0]];
  panels.forEach(([state,now,card,until=30],index)=>{
    const drawn=[];
    draw({kind:'enemy',form:'boss',look:body.id,flags:0,facing:1,angle:Math.PI,speed:1,
      x:0,y:0,id:0,state,stateSince:0,until,size:body.radiusL,
      picture:index===0?1:STRONGER_PICTURE,card},
    {now,picture(name,x,y,w,h,rot,_rgb,alpha,ax,ay){
      drawn.push(name.split('/')[1]);
      const img=by.get(name).img;
      for(let j=0;j<240;j++)for(let i=0;i<320;i++){
        const dx=(i+0.5-182)/pixels-x,dy=(j+0.5-213)/pixels-y;
        const u=Math.floor((ax+(dx*Math.cos(rot)+dy*Math.sin(rot))/w)*img.width);
        const v=Math.floor((ay+(dy*Math.cos(rot)-dx*Math.sin(rot))/h)*img.height);
        if(u<0||u>=img.width||v<0||v>=img.height)continue;
        const s=(v*img.width+u)*4,d=((Math.floor(index/3)*240+j)*width+index%3*320+i)*4;
        const a=alpha*img.data[s+3]/255;
        for(let c=0;c<3;c++)data[d+c]=Math.round(data[d+c]*(1-a)+img.data[s+c]*a);
      }
    }});
    console.log(index,drawn.join(' '));
  });
  writeFileSync(new URL('fox.png',import.meta.url),encodePng({width,height,data}));
} finally {await ts.close();}
