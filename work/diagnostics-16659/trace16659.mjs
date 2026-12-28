// Y16659. Separate diagnostic, not a check, reference measurement or writer.
// In repo root: node --experimental-vm-modules /outside/trace16659.mjs --test
// --observe only on a monitored clean disposable build AFTER the unmodified check.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync,realpathSync,statSync,readdirSync,existsSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createContext,runInContext,SourceTextModule} from 'node:vm';
const read=p=>readFileSync(p,'utf8'), sha=x=>createHash('sha256').update(x).digest('hex');
const url=p=>pathToFileURL(resolve(p)).href, d='tests/doorways/', entry=d+'picture-memory-check.mjs';
assert(process.argv.length===3&&['--test','--observe'].includes(process.argv[2]),'Only --test or --observe, no writing');
const observing=process.argv[2]==='--observe';
const git=(...a)=>execFileSync('git',['--no-lazy-fetch','--no-optional-locks',...a],{encoding:'utf8'}).trim();
const pins={
  [entry]:'1d348694bda4a83accfb01a2de8266ed2533ff0ae1166d67b159e1b69bdd86ff',
  [d+'heavy-ride.mjs']:'a2325d63f472381fd03ceb04b50ab17c53476ac6da4e801022c131bd0fad493b',
  [d+'menus-shown.mjs']:'081902da94abce08bb43083f8934f2888072de154230c2d0ea31176059cafa1a',
  [d+'land-held.mjs']:'70f9abae8d771176b2242ec5919d0e74c73a4b159c00f4bbacfd48b98b1d954e',
  [d+'end-road.mjs']:'751707f8765371493344cce5a1d174423fa8794323095f37674b72e78569a58b',
  [d+'over-let-go.mjs']:'5b083533f8eba6b8e2bf04ee3dd25c2b61abcecfa35bcce5daf4a62b9405b0cf',
  'src/app/doorways/picture-memory.mjs':'d54e3960e47daefbae18d244022b789eb26ed296b27f22c22cc2ebf230785cf0'
};
for(const [p,h] of Object.entries(pins))assert.equal(sha(read(p)),h,p);
const pack='public/assets/ui/pack.json',base='40919ba5005996b1f85b0218f126c685e028b74e';
if(observing){
  assert.equal(process.env.DUSK_GUARDED_TRACE,'16659');
  assert.notEqual(realpathSync('.'),'/home/user/workspace/dusk-knight');
  assert.equal(realpathSync('.'),realpathSync(git('rev-parse','--show-toplevel')));
  const head=git('rev-parse','HEAD');
  assert([base,'1ac669f1e848b70f1469d8f3e23cd1042a5eeeaf','12cbc62c24220a65e4e23ed8fb9a3e5625dde7fd'].includes(head));
  assert.equal(git('status','--porcelain'),'');
  assert.equal(sha(read(pack)),head===base?'0a9e87f89db7cf019c60f605ef90abe4641d4039fd4dcac2a87953f45af1d07a':'de6a48bb423546b69e64438489553ca8df5770cd8229a1af55879d8a729a096c');
  assert(statSync('tests/ui/programs-made.d.mts').isFile());
  const newest=p=>{if(!existsSync(p))return 0;const s=statSync(p);return s.isDirectory()?Math.max(0,...readdirSync(p).map(n=>newest(p+'/'+n))):s.mtimeMs};
  const output=statSync('dist/index.html');
  assert(output.isFile()&&['src','public','config','index.html','vite.config.ts','package-lock.json','tools/build.mjs','tools/plan-values.mjs'].every(p=>newest(p)<=output.mtimeMs),'Need existing current build, will not rebuild');
  assert.equal(sha(read('dist/assets/ui/pack.json')),sha(read(pack)));
  console.log('Y16659 DIAGNOSTIC ONLY; not a stock run. No --write. HEAD',head);
}
const {TALLY_SCRIPT,CLOCK_DOOR}=await import(url('src/app/doorways/picture-memory.mjs'));
const {LAID_SCRIPT,LAID_DOOR,FREEING_SCRIPT}=await import(url(d+'menus-shown.mjs'));
const {clockScript}=await import(url(d+'over-let-go.mjs'));
const {heavyRide,besideTheLand,DOORS}=await import(url(d+'heavy-ride.mjs'));
const {heldOfFiles}=await import(url(d+'land-held.mjs'));
const expected={'badge.count':'153x153','badge.count.wide':'399x153','button.round.lit':'264x264'};
for(const k of ['button.round.gold','button.round.iron','icon.tool.banish','icon.tool.hold','icon.tool.reroll','icon.tool.skip'])expected[k]='212x212';
const paths=ext=>Object.fromEntries(Object.keys(expected).map(k=>['assets/ui/kit/'+k+'.'+ext,k]));
const files={...paths('png'),...paths('webp')}, shapes=[...new Set(Object.values(expected))];
const wanted=Object.keys(expected);
const rgba=key=>key.split('x').map(Number).reduce((p,n)=>p*n,4);
const powers=shape=>/^[1-9]\d*x[1-9]\d*$/.test(shape)&&shape.split('x').map(Number).every(n=>n<0x80000000&&(n&(n-1))===0);
assert(!shapes.some(powers));
assert.equal(wanted.reduce((p,k)=>p+rgba(expected[k]),0),1695264);
function once(s,part,next){assert.equal(s.split(part).length,2,part);return s.replace(part,()=>next)}
// Installer runs last around stock wrappers. Weak keys, no extra GL calls. Inspect
// the tally's own live holders, not the historical number of calls in laid[path].
// This traces source associations of observed calls, not underlying driver success.
function install(t,source,shapes,powers){
  const P=window.WebGL2RenderingContext?.prototype;
  if(!P||!t||!source)return;
  let id=0,errors=0,lost=0;
  const meta=new WeakMap(),deleted=new WeakSet(),seen=new WeakSet(),ids=new WeakMap();
  const tracked=new Set(shapes),unpack=new WeakMap(),allocation=new WeakMap();
  const number=o=>{if(!ids.has(o))ids.set(o,++id);return ids.get(o)};
  const watch=gl=>{
    if(seen.has(gl))return;
    seen.add(gl);
    gl.canvas?.addEventListener('webglcontextlost',()=>lost++,true);
    gl.canvas?.addEventListener('webglcontextrestored',()=>lost++,true);
  };
  const update=(gl,key,a)=>{
    watch(gl);
    if(key==='deleteTexture'){
      if(a[0]){deleted.add(a[0]);meta.delete(a[0]);allocation.delete(a[0])}
      return;
    }
    if(key==='pixelStorei'){
      if([gl.UNPACK_SKIP_PIXELS,gl.UNPACK_SKIP_ROWS,gl.UNPACK_ROW_LENGTH].includes(a[0])){
        if(!unpack.has(gl))unpack.set(gl,new Map());
        const map=unpack.get(gl);if(a[1])map.set(a[0],a[1]);else map.delete(a[0]);
      }
      return;
    }
    const storage=key==='texStorage2D',sub=key==='texSubImage2D';
    if(a[0]!==gl.TEXTURE_2D)return;
    const state=t.of(gl),holder=state.bound.get(state.unit+':'+gl.TEXTURE_2D);
    if(!holder||deleted.has(holder)){errors++;return}
    const prev=allocation.get(holder);
    if(!storage&&a[1]!==0){
      if(prev)prev.single=false; // Does not replace the base-level source.
      return;
    }
    // Invalidate before any lookup can throw. A storage allocation has no source.
    meta.delete(holder);
    if(storage||key==='texImage2D'){
      if(prev?.immutable){errors++;return}
      allocation.set(holder,{immutable:storage,single:(!storage||a[1]===1)&&[0x1908,0x8058,0x8c43].includes(a[2])});
    }else if(!sub&&prev)prev.single=false;
    const shape=t.shapes.get(holder);
    if(!tracked.has(shape))return;
    const r={id:number(holder),ctx:number(gl),method:key,path:null,why:'anonymous'};
    meta.set(holder,r);
    if(storage)return;
    if(!sub&&key!=='texImage2D'){r.why='copy/compressed';return}
    const short=a.length===(sub?7:6);
    if(!short&&a.length!==9){r.why='offset/unknown';return}
    const s=a[short?(sub?6:5):8];
    if(!s||typeof s!=='object'||ArrayBuffer.isView(s))return;
    const w=s.videoWidth??s.naturalWidth??s.displayWidth??s.width;
    const h=s.videoHeight??s.naturalHeight??s.displayHeight??s.height;
    if((sub&&(a[2]!==0||a[3]!==0))||shape!==w+'x'+h||unpack.get(gl)?.size||
       (!short&&(w!==a[sub?4:3]||h!==a[sub?5:4]))){r.why='mixed/partial';return}
    const path=source(s);
    if(typeof path==='string'&&path){r.path=path;r.why=null}
    else r.why='unmapped';
  };
  for(const key of ['texImage2D','texSubImage2D','texStorage2D','copyTexImage2D','copyTexSubImage2D','compressedTexImage2D','compressedTexSubImage2D','deleteTexture','pixelStorei']){
    const real=P[key];if(typeof real!=='function')continue;
    P[key]=function(...a){
      let result;
      try{result=real.apply(this,a)}catch(e){errors++;throw e}
      try{update(this,key,a)}catch{errors++}
      return result;
    };
  }
  window.__held16659=()=>{
    try{
      const rows=[],byShape={};
      let counted=0;
      // Count actual tally entries, including their extra levels. Power-of-two
      // dimensions don't distinguish text, file art, cache and render targets.
      for(const [holder,m] of t.sizes){
        let bytes=0;
        for(const n of m.values())bytes+=n;
        counted+=bytes;
        const shape=t.shapes.get(holder);
        if(shape&&powers(shape)){
          const bin=byShape[shape]??=[0,0];bin[0]++;bin[1]+=bytes;
        }
      }
      for(const [holder,shape] of t.shapes){
        if(!tracked.has(shape))continue;
        const m=t.sizes.get(holder),r=meta.get(holder);
        const bytes=m?[...m.values()].reduce((n,v)=>n+v,0):null;
        const def=allocation.get(holder);
        const baseOnly=!!(def?.single&&m?.size===1&&m.has(def.immutable?'storage':'3553:0'));
        rows.push({shape,bytes,baseOnly,...(r||{id:number(holder),path:null,why:'untracked'})});
      }
      return {errors,lost,rows,counted,byShape};
    }catch{return null}
  };
}
const tally=once(TALLY_SCRIPT,'const shapes = new Map();','const shapes = new Map(); tap16659={sizes,shapes,of};');
let laid=once(LAID_SCRIPT,'const from = new WeakMap();','const from = new WeakMap(), edited16659=new WeakSet();');
laid=once(laid,'know(made, path);', 'know(made, path); try { if (edited16659.has(a[0]) || a.length>2 || a[1]?.resizeWidth!==undefined || a[1]?.resizeHeight!==undefined) edited16659.add(made); } catch { edited16659.add(made); }');
laid=once(laid,'if (!P) return;','if (!P) return; identify16659=s=>edited16659.has(s)?undefined:from.get(s)??(typeof HTMLImageElement!=="undefined"&&s instanceof HTMLImageElement?named(s):undefined);');
const glue=lines=>lines.join('\n;\n');
const init=glue(['(()=>{let tap16659,identify16659;',clockScript(CLOCK_DOOR),tally,laid,'('+install+')(tap16659,identify16659,'+JSON.stringify(shapes)+','+powers+')',FREEING_SCRIPT,'})();']);
const stock=glue([clockScript(CLOCK_DOOR),TALLY_SCRIPT,LAID_SCRIPT,FREEING_SCRIPT]);
const ride=once(heavyRide.toString(),'counts.push({ screen: sc.id,','counts.push({ trace16659: window.__held16659?.() ?? null, screen: sc.id,');
function describe(c){
  const t=c.trace16659;
  if(!t||t.errors||t.lost||t.counted!==c.liveBytes)return {status:'UNKNOWN',errors:t?.errors,lost:t?.lost};
  const {rows,byShape}=t;
  if(!Array.isArray(rows)||!byShape||!c.held||!Number.isSafeInteger(t.counted))return {status:'UNKNOWN'};
  const bins=Object.keys(c.held).filter(powers);
  if(bins.length!==Object.keys(byShape).length||bins.some(k=>byShape[k]?.[0]!==c.held[k]||
     !Number.isSafeInteger(byShape[k]?.[1])||byShape[k][1]<0))return {status:'UNKNOWN',why:'power-of-two count'};
  const powerBytes=bins.reduce((n,k)=>n+byShape[k][1],0);
  if(new Set(rows.map(x=>x.id)).size!==rows.length||shapes.some(k=>rows.filter(r=>r.shape===k).length!==(c.held[k]??0)))return {status:'UNKNOWN',why:'holder count'};
  const mapped=[],unresolved=[],other=[];
  for(const r of rows){
    const k=Object.hasOwn(files,r.path)?files[r.path]:null;
    if(!r.path||(k&&expected[k]!==r.shape)||!Number.isSafeInteger(r.bytes))unresolved.push(r);
    else if(k)mapped.push(r);
    else other.push(r);
  }
  const counts=Object.fromEntries(wanted.map(k=>[k,mapped.filter(r=>files[r.path]===k).length]));
  for(const k of wanted)if(unresolved.some(r=>r.shape===expected[k]))counts[k]=null;
  // Magnitudes in the tally, NOT decoded payloads or proof of driver success.
  // A level-zero path does not name the sources of additional mip levels.
  const onlyBase=mapped.every(x=>x.baseOnly&&x.bytes===rgba(x.shape));
  const holderBytes=mapped.reduce((n,x)=>n+x.bytes,0);
  const nineBaseHolders=onlyBase&&wanted.every(k=>counts[k]===1)&&holderBytes===1695264;
  if(powerBytes+holderBytes>t.counted)return {status:'UNKNOWN',why:'bucket overlap or bad totals'};
  return {status:unresolved.length||!onlyBase?'PARTIAL':'OBSERVED',counts,holderBytes,nineBaseHolders,powerBytes,byShape,mapped,unresolved,other};
}
function report(name,ordinary,h,b,land,rows,live,stockCheck){
  const out={name,fault:h.fault??null,ms:h.ms,stockCheck};
  if(!b||!h.counts.length)return {...out,heavy:'UNKNOWN'};
  const list=h.counts.map((c,i)=>{
    const bytes=c.liveBytes,ofLand=heldOfFiles(c,land,rows).bytes,old=c.old?.bytes??0;
    return {i,step:c.step,at:c.at,kind:live.includes(c.screen)?'ride':c.screen,bytes,ofLand,beside:bytes-ofLand,old,livePlusOld:bytes+old,besidePlusOld:bytes-ofLand+old};
  });
  const peak=(field,l=list)=>l.reduce((best,x)=>x[field]>best[field]?x:best);
  const at={};
  for(const k of ['beside','bytes','livePlusOld','besidePlusOld'])at[k]=peak(k).i;
  const match=(x,b)=>x.bytes===b.held&&x.beside===b.beside&&x.ofLand===b.land&&x.at===b.at&&x.step===b.step;
  let ok=match(list[at.beside],b.highest);
  for(const [kind,one] of Object.entries(b.kinds)){
    const x=peak('beside',list.filter(c=>c.kind===kind));at['kind:'+kind]=x.i;
    ok=ok&&match(x,one);
  }
  const lowBy=list[at.besidePlusOld].besidePlusOld-list[at.beside].beside;
  if(!ok||stockCheck?.most!==list[at.bytes].bytes||stockCheck.atMost!==list[at.besidePlusOld].besidePlusOld||
     stockCheck.mostAtMost!==list[at.livePlusOld].livePlusOld||stockCheck.lowBy!==lowBy)
    return {...out,heavy:'UNKNOWN',why:'stock sample mismatch'};
  const summary={...out,at,lowBy,samples:list.length,lacking:b.lacking};
  if(h.fault||h.end!==DOORS.defeat||b.lacking.length||lowBy!==0||
     !['stood','highest','freeing','waits','noFaults','checks'].every(k=>stockCheck[k]===true))
    return {...summary,heavy:'PARTIAL',why:'incomplete or unqualified run; no holder attribution'};
  // The selected maxima may not occur on the same step in two runs. Keep
  // screen, step and ordinal of every count for like-for-like comparisons.
  const views=h.counts.map(describe);
  const series=list.map(({i,step,at,bytes,ofLand,old})=>{
    const {status,nineBaseHolders,holderBytes,powerBytes,byShape}=views[i];
    return {i,step,at,bytes,ofLand,old,status,nineBaseHolders,holderBytes,powerBytes,byShape};
  });
  return {...summary,ordinary:{bytes:ordinary.liveBytes,...describe(ordinary)},series,
    selected:[...new Set(Object.values(at))].map(i=>({...list[i],...views[i]}))};
}
function instrument(){
  const orig=read(entry);
  let s=orig;
  const edit=(a,b)=>{s=once(s,a,b)};
  for(const [,path] of orig.matchAll(/ from '(\.[^']+\.mjs)';/g))edit("'"+path+"'",JSON.stringify(url(resolve(dirname(entry),path))));
  edit('ensureBuilt();','/* read-only build preflight in runner */');
  edit('await context.addInitScript(clockScript(CLOCK_DOOR));','await context.addInitScript('+JSON.stringify(init)+');');
  for(const k of ['TALLY_SCRIPT','LAID_SCRIPT','FREEING_SCRIPT'])edit('await context.addInitScript('+k+');','');
  edit('const run = snap();','const run = snap(); run.trace16659=window.__held16659?.()??null;');
  edit('second.evaluate(heavyRide,','second.evaluate(('+ride+'),');
  const start='const askedOf = new Map();';
  edit(start,start+'\n    const before16659=bad;');
  const marker='if (stood) heavy.push(';
  edit(marker,'globalThis.emit16659(name,m.run,h,b,land,rows,LIVE,{stood,highest,freeing:still.ok,waits:w.releasedWait.met&&w.againWait.met,noFaults:!faults.length&&!faults2.length,checks:bad===before16659,most,atMost,mostAtMost,lowBy});\n          '+marker);
  edit("const WRITE = process.argv.includes('--write');","const WRITE = false;");
  for(const line of orig.split('\n').filter(x=>/\b(?:mkdirSync|writeFileSync)\(/.test(x)))edit(line,line.includes('if (whole)')?'      if (whole) throw Error("Writing disabled");':'');
  assert(!/\b(?:mkdirSync|writeFileSync|ensureBuilt)\(/.test(s));
  const gates=x=>x.split('\n').filter(l=>/\bsay\(|const (?:stood|mostAtMost|atMost|lowBy|highest|whole) =|process.exit\(|\.goto\(|\.close\(/.test(l));
  assert.deepEqual(gates(s),gates(orig));
  new SourceTextModule(s);
  return s;
}
const runner=instrument();
if(observing){
  globalThis.emit16659=(...args)=>{try{console.log('Y16659 TRACE ONLY',JSON.stringify(report(...args)))}catch(e){console.log('Y16659 UNKNOWN',String(e))}};
  await import('data:text/javascript;base64,'+Buffer.from(runner).toString('base64'));
}else await selfTest();
async function selfTest(){
  const clean=x=>JSON.parse(JSON.stringify(x));
  const boot=async diagnostic=>{
    class Response{constructor(url){this.url=url}async blob(){return {}}}
    class Worker{addEventListener(k,f){this.receive=f}postMessage(){}}
    class HTMLImageElement{constructor(src,width,height=width){Object.assign(this,{src,width,height})}}
    class GL{
      canvas={addEventListener(k,f){this[k]=f}};TEXTURE_2D=3553;TEXTURE0=33984;UNPACK_SKIP_ROWS=3315;RG8=0x822b;
      activeTexture(){}bindTexture(){}deleteTexture(){}createTexture(){return {}}
      texStorage2D(){}texImage2D(){}texSubImage2D(){}generateMipmap(){}copyTexSubImage2D(){}compressedTexImage2D(){}pixelStorei(){}
      bindRenderbuffer(){}renderbufferStorage(){}
    }
    const c=createContext({URL,Response,Worker,HTMLImageElement,WebGL2RenderingContext:GL,
      location:{href:'http://localhost:5000/'},fetch:async u=>new Response(u),
      createImageBitmap:async()=>({width:212,height:212}),performance:{now:()=>1234}});
    c.window=c;
    runInContext(diagnostic?init:stock,c);
    const T=3553,gl=new GL(),alt=new GL(),img=(k,w=212,h=w)=>new HTMLImageElement('assets/ui/kit/'+k+'.png',w,h);
    const snap=()=>clean({liveBytes:c.__pictureMemory.liveBytes,held:c.__pictureMemory.held,trace16659:c.__held16659?.()});
    const check=(n,fn)=>{if(diagnostic){const x=describe(snap());fn(x);tests.push(n)}};
    const hold=(g=gl)=>{const t=g.createTexture();g.bindTexture(T,t);return t};
    const I=0x8058,F=0x1908,U=0x1401;
    const put=(g,x)=>g.texImage2D(T,0,I,F,U,x);
    for(const [k,s] of Object.entries(expected)){
      const [w,h]=s.split('x').map(Number);
      hold();put(gl,img(k,w,h));
    }
    const ordinary=snap();
    check('nine roles',x=>{assert.equal(x.holderBytes,1695264);assert(x.nineBaseHolders);assert(Object.values(x.counts).every(n=>n===1))});
    const common=hold();put(gl,new HTMLImageElement('assets/common/common-18.webp',264));
    check('collision outside UI',x=>{assert.equal(x.other.length,1);assert.equal(x.counts['button.round.lit'],1)});
    const immutable=hold(),k='icon.tool.skip',s=img(k),v='icon.tool.hold',L=gl.TEXTURE0;
    gl.texStorage2D(T,2,I,212,212);
    check('anonymous mip storage',x=>assert.equal(x.counts[k],null));
    const worker=new c.Worker(),w={width:212,height:212};
    worker.postMessage({uuid:1,data:[s.src]});worker.postMessage({uuid:2,data:['other.png']});
    worker.receive({data:{uuid:2,data:{}}});worker.receive({data:{uuid:1,data:w}});
    gl.texSubImage2D(T,0,0,0,F,U,w);
    check('worker and duplicate holder',x=>{assert.equal(x.counts[k],2);assert.equal(x.holderBytes,1695264+179776+44944);assert(!x.nineBaseHolders);assert.equal(x.status,'PARTIAL')});
    const blob=await (await c.fetch(img(v).src+'?id=4')).blob();
    const bit=await c.createImageBitmap(blob);
    gl.texSubImage2D(T,0,0,0,212,212,F,U,bit);
    check('fetch and full replace',x=>{assert.equal(x.counts[k],1);assert.equal(x.counts[v],2)});
    gl.texSubImage2D(T,0,1,0,211,212,F,U,s);
    check('partial invalidates',x=>assert.equal(x.counts[k],null));
    gl.texSubImage2D(T,0,0,0,F,U,s);gl.texSubImage2D(T,1,0,0,106,106,F,U,bit);
    check('distinct mip source',x=>{assert.equal(x.counts[k],2);assert(!x.nineBaseHolders);assert.equal(x.status,'PARTIAL')});
    const before=snap();
    gl.deleteTexture(immutable);
    const one=hold();gl.texStorage2D(T,1,I,212,212);gl.texSubImage2D(T,0,0,0,F,U,w);
    check('one level duplicate',x=>{assert.equal(x.status,'OBSERVED');assert(!x.nineBaseHolders);assert.equal(x.counts[k],2)});
    gl.deleteTexture(one);
    const slot=hold();put(gl,s);
    gl.activeTexture(L+1);const second=hold();gl.texImage2D(T,0,I,212,212,0,F,U,bit);
    const third=hold(alt);put(alt,s);gl.activeTexture(L);put(gl,img('button.round.iron'));
    check('contexts and units',x=>{assert.equal(x.counts[k],2);assert.equal(x.counts[v],2);assert.equal(x.counts['button.round.iron'],2)});
    alt.deleteTexture(third);gl.deleteTexture(second);
    gl.texImage2D(T,0,I,212,212,0,F,U,null);
    check('null redefinition',x=>assert.equal(x.status,'PARTIAL'));
    for(const [label,source] of [['unmapped',{}],['cropped',await c.createImageBitmap(blob,0,0,212,212)],['scaled',await c.createImageBitmap(blob,{resizeWidth:212})],['PBO',0],['pixels',new Uint8Array(4)]]){
      gl.texImage2D(T,0,I,212,212,0,F,U,source);check(label,x=>assert.equal(x.counts[k],null));
    }
    for(const method of ['copyTexSubImage2D','compressedTexImage2D']){
      put(gl,s);gl[method](T,0,0,0,0,0,212,212);check(method,x=>assert.equal(x.counts[k],null));
    }
    gl.pixelStorei(3315,1);put(gl,s);check('unpack offset',x=>assert.equal(x.counts[k],null));gl.pixelStorei(3315,0);
    gl.deleteTexture(slot);gl.bindTexture(T,null);
    check('delete',x=>assert.equal(x.counts[k],1));
    gl.bindTexture(T,common);gl.generateMipmap(T);gl.bindRenderbuffer(1,{});gl.renderbufferStorage(1,1,212,212);
    check('mips and non-texture',x=>{assert.equal(x.holderBytes,1695264);assert(x.nineBaseHolders)});
    const first=hold();gl.texStorage2D(T,2,I,256,64);
    const two=hold();gl.texImage2D(T,0,gl.RG8,256,64,0,0x8227,U,null);
    check('power bucket includes mips and RG8',x=>{
      assert.deepEqual(x.byShape,{'256x64':[2,114688]});assert.equal(x.powerBytes,114688);assert(x.nineBaseHolders);
    });
    if(diagnostic){
      const wrong=snap();wrong.trace16659.byShape['256x64'][0]--;
      assert.equal(describe(wrong).status,'UNKNOWN');tests.push('inconsistent power bucket');
      const over=snap();over.trace16659.byShape['256x64'][1]=over.liveBytes;
      assert.equal(describe(over).status,'UNKNOWN');tests.push('bad bucket total');
    }
    gl.deleteTexture(first);
    check('retired power texture',x=>assert.deepEqual(x.byShape,{'256x64':[1,32768]}));
    gl.deleteTexture(two);
    check('retired last power texture',x=>assert.equal(x.powerBytes,0));
    const now=snap();
    if(diagnostic){
      assert.equal(describe(before).counts[k],2);
      const multi=clean(now);multi.trace16659.rows.find(x=>x.path===s.src).baseOnly=false;
      assert(!describe(multi).nineBaseHolders);assert.equal(describe(multi).status,'PARTIAL');
      tests.push('equal bytes but not single base');
      assert.equal(describe({...now,liveBytes:0}).status,'UNKNOWN');
      assert.equal(describe({...now,held:{}}).status,'UNKNOWN');
      assert.equal(describe({}).status,'UNKNOWN');
      tests.push('immutable samples','bad bytes','bad shapes','no telemetry');
    }
    let id,turn=0,draws=0;
    const state={rider:{pos:{x:0,y:0},hp:10},field:{chests:[]}};
    const keys={pause:'pause',[DOORS.settings]:'settings',back:'pause',[DOORS.road[0][1]]:'field',pick:'field'};
    c.game={core:{rideAt(){id='field'}},openScreen(){id='title'},draw:async()=>{draws++},
      screen:()=>({id,moment:'stable'}),controls:()=>[{id:'pick',enabled:true}],state:()=>state,handLimitSteps:()=>200,
      pressControl(k){id=keys[k]??id},advance(){if(id==='field')id=!state.rider.hp?'defeat':['level_up','chest','field'][turn++]??'field'},queueInputs(){}};
    const h=clean(await runInContext('('+(diagnostic?ride:heavyRide.toString())+')',c)({...DOORS,steps:1,level:'demo',live:['field'],from:0,oldMs:10,far:1,stop:1}));
    assert.equal(h.end,'defeat');assert(!h.fault);
    const b=besideTheLand(h.counts,[],[],['field']);
    assert.deepEqual(b.lacking,[]);
    if(diagnostic){
      const pass={stood:true,highest:true,freeing:true,waits:true,noFaults:true,checks:true,
        most:b.highest.held,atMost:b.highest.beside,mostAtMost:b.highest.held,lowBy:0};
      const run=(check=pass,ride=h,top=b)=>report('sim',ordinary,ride,top,[],[],['field'],check);
      const r=run();
      assert.equal(r.at.beside,0);assert.equal(r.selected[0].counts[k],1);
      assert.equal(r.at['kind:pause'],h.counts.findIndex(x=>x.screen==='pause'));
      assert.deepEqual(r.series.map(x=>[x.i,x.step,x.at,x.bytes]),h.counts.map((c,i)=>[i,c.step,c.at,c.liveBytes]));
      assert(r.series.every(x=>x.powerBytes===0&&x.nineBaseHolders));
      tests.push('every matched count with step and ordinal');
      for(const label of ['stood','highest','freeing','waits','noFaults','checks']){
        const bad=run({...pass,[label]:false});assert.equal(bad.heavy,'PARTIAL');assert(!bad.ordinary&&!bad.selected&&!bad.series);
        tests.push('reject '+label+' failure');
      }
      assert.equal(run(pass,{...h,fault:'page'}).heavy,'PARTIAL');
      assert.equal(run(pass,h,{...b,lacking:['pause']}).heavy,'PARTIAL');
      assert.equal(run({...pass,atMost:pass.atMost+1}).heavy,'UNKNOWN');
      tests.push('fault','missing screen','mismatched old bound');
      const rows=[{file:'land.png',bytes:400,size:'10x10'}];
      const q={counts:[{...now,step:9,at:'x',screen:'field',old:{bytes:0}},{...now,step:9,at:'x',screen:'field',old:{bytes:600}}]};
      const a=q.counts[0],z=q.counts[1];a.held={...a.held,'10x10':1};a.liveBytes+=200;
      a.trace16659={...a.trace16659,counted:a.liveBytes};
      const sum=besideTheLand(q.counts,rows,rows,['field']);
      const info={...pass,most:a.liveBytes,atMost:z.liveBytes+600,mostAtMost:z.liveBytes+600,lowBy:600,highest:false};
      const test=report('sim',ordinary,q,sum,rows,rows,['field'],info);
      assert.deepEqual([test.at.bytes,test.at.beside,test.at.livePlusOld,test.at.besidePlusOld,test.lowBy],[0,1,1,1,600]);
      assert.equal(test.heavy,'PARTIAL');assert(!test.selected);
      sum.highest.step++;assert.equal(report('sim',ordinary,q,sum,rows,rows,['field'],info).heavy,'UNKNOWN');
      gl.canvas.webglcontextlost();check('context loss',x=>assert.equal(x.status,'UNKNOWN'));
      tests.push('first equal','same-step different peaks','stock mismatch');
    }
    for(const row of h.counts)delete row.trace16659;
    return clean({h,b,draws,laid:c[LAID_DOOR],tally:c.__pictureMemory});
  };
  const tests=[];
  const a=await boot(false),b=await boot(true);
  assert.deepEqual(a,b);
  tests.push('same draws, counts, old bytes, peaks, tally and laid map');
  console.log(tests.length,'synthetic controls OK:',tests.join('; '),'\nstock vs observed:',a.draws,'draws',a.h.counts.length,'samples. No browser. Instrumented SHA256:',sha(runner));
}
