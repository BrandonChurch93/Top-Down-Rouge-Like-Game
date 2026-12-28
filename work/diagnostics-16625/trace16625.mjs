// Y16625, Phase 2. Companion to lost-context-check, NOT a gate result.
// node --experimental-vm-modules /outside/trace16625.mjs --test
// --observe only in a monitored, disposable trial clone with an up-to-date dist.
import assert from 'node:assert/strict';
import {readFileSync,statSync,realpathSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {dirname,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {SourceTextModule,createContext,runInContext} from 'node:vm';

const file='tests/doorways/lost-context-check.mjs', read=f=>readFileSync(f,'utf8');
const sha=s=>createHash('sha256').update(s).digest('hex'), original=read(file);
assert.equal(sha(original),'d5e123c212476e6941f6711d1506afa0a1a5470ec850d8491e9736d07d57cd1e');
const pair=['assets/common/common-18.webp','assets/ui/kit/button.round.lit.png'];
const size='264x264';

// Runs only on the paused page. Keep no strong references to textures, bitmaps,
// blobs or workers. A missing label is not evidence that a worker made it.
function observe(files){
  const labels=new WeakMap(),ids=new WeakMap(),inFlight=new WeakMap();
  const held=new Map(),sent=[],bindings=new Map();
  let number=0,unit,errors=0,restores=0;
  function note(fn){try{fn()}catch{errors++}}
  function wrap(p,k,fn){
    const real=p?.[k];if(typeof real!=='function')return;
    p[k]=function(...a){
      const result=real.apply(this,a);
      note(()=>fn(this,a,result));
      return result;
    };
  }
  function label(url,via){
    if(!url)return;
    const u=new URL(url,document.baseURI);
    const f=files.find(x=>{const t=new URL(x,document.baseURI);return t.origin===u.origin&&t.pathname===u.pathname});
    return f&&{file:f,via};
  }
  function tag(p,tag){
    if(tag)p.then(x=>note(()=>labels.set(x,tag)),()=>{});
  }
  wrap(Response.prototype,'blob',(r,_,p)=>{if(r.ok)tag(p,label(r.url,'page'))});
  wrap(window,'createImageBitmap',(_,a,p)=>tag(p,labels.get(a[0])));
  // Pixi 8.23 WorkerManager._next -> loadImageBitmap.worker -> _complete.
  // Match the worker AND its request number. The reply is a transferred bitmap.
  wrap(window.Worker?.prototype,'postMessage',(worker,[q])=>{
    if(q?.id!=='loadImageBitmap'||!Number.isInteger(q.uuid)||!Array.isArray(q.data))return;
    let map=inFlight.get(worker);
    if(!map){
      map=new Map();inFlight.set(worker,map);
      worker.addEventListener('message',e=>note(()=>{
        const r=e.data;if(r?.id!=='loadImageBitmap')return;
        const tag=map.get(r.uuid);map.delete(r.uuid);
        if(tag&&r.error===undefined&&r.data instanceof ImageBitmap)labels.set(r.data,tag);
      }),true);
    }
    map.set(q.uuid,map.has(q.uuid)?null:label(q.data[0],'worker'));
  });
  function id(x){if(!x)return 0;if(!ids.has(x))ids.set(x,++number);return ids.get(x)}
  const proto=window.WebGL2RenderingContext?.prototype;
  const hook=(k,fn)=>wrap(proto,k,(gl,a)=>{if(gl.canvas?.id==='stage')fn(gl,a)});
  document.addEventListener('webglcontextrestored',e=>{
    if(e.target.id==='stage'){restores++;unit=undefined;bindings.clear();held.clear()}
  },true);
  hook('activeTexture',(_,a)=>{unit=a[0]});
  hook('bindTexture',(gl,[t,x])=>{if(t===gl.TEXTURE_2D)bindings.set(unit??gl.TEXTURE0,id(x))});
  hook('deleteTexture',(_,[x])=>{
    const n=id(x);held.delete(n);for(const [u,v] of bindings)if(v===n)bindings.delete(u);
  });
  for(const k of ['texStorage2D','texImage2D','texSubImage2D'])hook(k,(gl,a)=>{
    const sub=k==='texSubImage2D',store=k==='texStorage2D';
    if(a[0]!==gl.TEXTURE_2D||(!store&&a[1]!==0))return;
    const tex=bindings.get(unit??gl.TEXTURE0);
    const x=store?null:a[a.length>=9?8:sub?6:5];
    const w=x?.naturalWidth??x?.width,h=x?.naturalHeight??x?.height;
    const full=w===264&&h===264;
    const j=sub?4:3,span=store||a.length>=9?a[j]===264&&a[j+1]===264:full;
    if(!sub&&tex){held.delete(tex);if(span)held.set(tex,{tex})}
    if(sub&&tex&&held.has(tex))held.set(tex,{tex});
    if(!full)return;
    let src=labels.get(x);
    if(!src&&window.HTMLImageElement&&x instanceof HTMLImageElement)src=label(x.currentSrc,'image');
    const rec={tex,bitmap:id(x),...src,method:k,index:sent.length};
    if(!tex||!held.has(tex)||!span||(sub&&(a[2]!==0||a[3]!==0)))delete rec.file;
    sent.push(rec);
    if(held.has(tex))held.set(tex,rec);
  });
  window.__pair16625=()=>({held:[...held.values()],sent:sent.slice(),errors,restores});
}

// A size match, an unidentified upload, or two writes to one texture is
// insufficient. Print observations, NOT an assertion about GPU contents.
function report(before,gone,again){
  const pre=before.pair,cut=gone.pair,post=again.pair;
  const n=cut.sent.length,uploads=post.sent.slice(n);
  const live=post.held.filter(x=>x.index>=n);
  const seen=(rows,f)=>rows.some(x=>x.file===f);
  const details={pre:pre.held,uploads,live,restores:post.restores-cut.restores};
  if(details.restores!==1||pre.restores!==cut.restores||[pre,cut,post].some(s=>s.errors)||
    before.held[size]!==2||pre.held.length!==2||
    pair.some(f=>!seen(pre.held,f))||uploads.length!==again.anew[size]||
    uploads.some(x=>!x.file)||live.some(x=>!x.file))return {...details,observed:null};
  return {...details,observed:pair.map(f=>({file:f,calls:uploads.filter(x=>x.file===f).length,stillBoundToSource:seen(live,f)}))};
}

const init=';('+observe+')('+JSON.stringify(pair)+');';
function instrument(){
  let s=original;
  function edit(k,v){assert.equal(s.split(k).length,2,k);s=s.replace(k,()=>v)}
  // Node imports stay relative to the real test directory, never the scratch file.
  for(const [,rel] of original.matchAll(/ from '(\.[^']+\.mjs)';/g))
    edit("'"+rel+"'",JSON.stringify(pathToFileURL(resolve(dirname(file),rel)).href));
  edit('context.addInitScript(SENT_SCRIPT);','context.addInitScript(SENT_SCRIPT+'+JSON.stringify('\n'+init)+');');
  edit('sends: { ...window.__sent.sends }','sends: { ...window.__sent.sends }, pair: window.__pair16625()');
  edit('anew: anew(), made:', 'anew: anew(), pair: window.__pair16625(), made:');
  const line='const lacking = Object.entries(cardBefore.held)';
  edit(line,'console.log("Y16625 OBSERVATION ONLY",JSON.stringify(globalThis.report16625(cardBefore,cardGone,again)));\n    '+line);
  const gates=x=>x.split('\n').filter(l=>/\bsay\(|const (?:whole|anew) =|exit\(|patienceMs|\.close\(|\.goto\(/.test(l));
  assert.deepEqual(gates(s),gates(original));
  new SourceTextModule(s);
  return s;
}

async function test(s){
  const tally=read('src/app/doorways/picture-memory.mjs').split('export const TALLY_SCRIPT = `')[1].split('`;')[0];
  const sent=original.split('const SENT_SCRIPT = `')[1].split('`;')[0];
  const check=s.split('const again = await page.evaluate(')[1].split(', { was:')[0];
  const card=s.split('const card = () => page.evaluate(')[1].split(', SHEET_SIZES);')[0];
  const cases=['','C','B','CB','BC','CC','BB','?B','C?','CB!','XC','CB+','CB-','CB0','CB2','CBs'];
  for(const code of cases){
    class ImageBitmap {width=264;height=264}
    class Response {ok=true;constructor(url){this.url=url} blob(){return Promise.resolve({})}}
    class Worker {addEventListener(k,f){this.hear=f} postMessage(){}}
    class GL {
      canvas={id:'stage'}; TEXTURE0=9;TEXTURE_2D=2;
      activeTexture(){} bindTexture(){} deleteTexture(){} texStorage2D(){} texImage2D(){} texSubImage2D(){}
    }
    const ctx=createContext({URL,ImageBitmap,Response,Worker,WebGL2RenderingContext:GL,
      document:{baseURI:'http://localhost/sub/',addEventListener(k,f){this.restore=f}},
      createImageBitmap:async()=>new ImageBitmap(),requestAnimationFrame:setImmediate,
      setTimeout:f=>{f()},clearTimeout(){}});
    ctx.window=ctx;
    runInContext(tally+'\n'+sent+'\n'+init,ctx);
    const gl=new GL(),t=gl.TEXTURE_2D,get=()=>runInContext('('+card+')',ctx)([size]);
    const make=async u=>ctx.createImageBitmap(await new Response(u).blob());
    const worker=new Worker(),reply=(uuid,data)=>worker.hear({data:{id:'loadImageBitmap',uuid,data}});
    const C=new ImageBitmap(),B=await make(pair[1]),other=new ImageBitmap();
    worker.postMessage({id:'loadImageBitmap',uuid:0,data:['./'+pair[0]]});
    worker.postMessage({id:'loadImageBitmap',uuid:1,data:['other.webp']});
    reply(1,other);reply(0,C);
    const put=(b,tex={},way='fresh')=>{
      gl.bindTexture(t,tex);
      if(way==='reuse')gl.texSubImage2D(t,0,0,0,1,1,b);
      else if(way==='explicit'){
        gl.texImage2D(t,0,1,264,264,0,1,1,null);
        gl.texSubImage2D(t,0,0,0,264,264,1,1,b);
      }else if(way==='storage'){gl.texStorage2D(t,1,1,264,264);gl.texSubImage2D(t,0,0,0,1,1,b)}
      else gl.texImage2D(t,0,1,264,264,0,1,1,b);
      return tex;
    };
    gl.deleteTexture(put(other));
    put(code==='XC'?other:C);gl.activeTexture(10);put(B,{},'storage');
    const before=get(),gone=get();
    const restore=()=>ctx.document.restore({target:gl.canvas});
    if(!code.endsWith('0'))restore();
    if(code.endsWith('2'))restore();
    const common=await make('http://localhost/sub/'+pair[0]+'?ver=1');
    const texture={};
    let last;
    for(const x of code)if('CB?'.includes(x)){
      const way=x!=='B'?'fresh':code.endsWith('!')?'reuse':code.endsWith('s')?'storage':'explicit';
      last=put(x==='C'?common:x==='B'?B:other,code.endsWith('!')?texture:{},way);
    }
    if(code.endsWith('+'))gl.deleteTexture(put(B));
    if(code.endsWith('-'))gl.deleteTexture(last);
    const again=await runInContext('('+check+')',ctx)({was:{held:before.held,sends:gone.sends},patienceMs:1});
    const r=report(before,gone,again),o=r.observed;
    assert.equal(again.whole,again.anew[size]>=2);
    if(/[?X02]/.test(code))assert.equal(o,null);
    else {
      assert.deepEqual(o.map(x=>x.calls),[Number(code.includes('C'))+Number(code==='CC'),Number(code.includes('B'))+Number(code==='BB'||code==='CB+')]);
      assert.deepEqual(o.map(x=>x.stillBoundToSource),[code.includes('C')&&!code.endsWith('!'),code.includes('B')&&!code.endsWith('-')]);
      assert.equal(r.pre[0].via,'worker');assert.equal(r.pre[1].via,'page');
      for(const x of r.uploads)if(x.file===pair[1])assert.equal(x.bitmap,r.pre[1].bitmap);
      else if(x.file===pair[0]){assert.equal(x.via,'page');assert.notEqual(x.bitmap,r.pre[0].bitmap)}
    }
    console.log(code||'neither','size check:',again.whole,'distinct live names:',o?.map(x=>Number(x.stillBoundToSource)).join('')??'UNKNOWN');
  }
  console.log(cases.length,'synthetic controls OK. No browser. Instrumented SHA256',sha(s));
}

if(process.argv[2]==='--test')await test(instrument());
else if(process.argv[2]==='--observe'){
  assert.equal(process.env.DUSK_GUARDED_TRACE,'16625');
  assert.notEqual(realpathSync('.'),'/home/user/workspace/dusk-knight');
  const git=(...a)=>execFileSync('git',['--no-lazy-fetch',...a],{encoding:'utf8'}).trim();
  assert(['1ac669f1e848b70f1469d8f3e23cd1042a5eeeaf','12cbc62c24220a65e4e23ed8fb9a3e5625dde7fd'].includes(git('rev-parse','HEAD')));
  assert.equal(git('status','--porcelain'),'');
  assert(statSync('dist/index.html').isFile());assert(!process.argv.includes('stills'));
  const rows=read('pipeline/PICTURE-MEMORY.tsv').split('\n').map(x=>x.split('\t')).filter(x=>x[2]==='264'&&x[3]==='264');
  assert.deepEqual(rows.map(x=>x[1]).sort(),pair);
  globalThis.report16625=report;
  console.log('Y16625 DIAGNOSTIC ONLY; run the unmodified check separately.');
  await import('data:text/javascript;base64,'+Buffer.from(instrument()).toString('base64'));
}
