// 12363: distinguish the real HUD seats from the sample strip, and the
// row's flight from the two still 150% portraits. The 125% witness cannot see either.
// 12123 stage boundary and Settings gestures: submitted compositions, not DOM trust or pixels.
import type { Item } from '../../src/ui/compose';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import { words } from '../../src/ui/words';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { PANE } from '../../src/ui/binders/hand-detail';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';
import { itemAddress } from '../../src/ui/item-art';
import type { Rect } from '../../src/ui/window-rule';

const sink = vi.hoisted(() => ({ renders: 0, inspect: null as ((page: Composed) => void) | null, shown: null as Composed | null, rendered: null as Composed | null }));
vi.mock('../../src/core/renderer', () => ({
  createStage: async () => ({
    renderer: { resize() {}, render() { sink.renders++; sink.rendered = sink.shown;
      if (sink.shown) sink.inspect?.(sink.shown); }, destroy() {} },
    context: { lost: () => false, losses: () => 0, onChange() {} },
    gl: { isContextLost: () => false },
  }),
  finish() {},
}));
vi.mock('../../src/app/world', async load => {
  const real = await load<typeof import('../../src/app/world')>();
  return { ...real, WorldBoot: class extends real.WorldBoot {
    constructor() {
      super(() => ({ ready: Promise.resolve(true), enter: async () => true, leave() {}, faults: () => [] }));
    }
  } };
});
vi.mock('../../src/app/scene', async () => {
  const { Container } = await import('pixi.js');
  return { createLevelScene: () => ({ root: new Container(), setReduceMotion() {}, reset() {}, tick() {},
    resize() {}, draw() {}, destroy() {} }) };
});
vi.mock('../../src/ui/paint', async () => {
  const { Container } = await import('pixi.js');
  const { COMMITTED } = await import('../../src/ui/kit-register');
  return {
    committedKit: () => ({ register: COMMITTED, ready: Promise.resolve(), stamp: () => 0, face: () => 'Vollkorn',
      texture: () => undefined, faults: () => [] }),
    ScreenPainter: class {
      root = new Container();
      guest() {}
      ahead() {}
      move() {}
      show(page: Composed | null) { sink.shown = page; }
      destroy() {}
    },
  };
});

const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && a.x + a.width <= b.x + b.width
  && a.y + a.height <= b.y + b.height;

const deal = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];
const pair = [FIRST_CARD, CARD_TOOLS];
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const flat = (r: Rect) => [r.x, r.y, r.width, r.height];
const near = (a: number[], b: number[]) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]!) < 1e-5);

function covers(i: Item, r: Rect) {
  if (!(i.alpha > 0)) return false;
  if (i.kind === 'text') {
    if (!i.icon && !(i.color.alpha > 0 && i.sizePx > 0 && i.text.trim())) return false;
  } else if (!i.piece && !i.art && !i.wash && !i.glow && !(i.fill?.alpha || i.stroke?.alpha)) return false;
  const b = i.rect, c = i.clip ?? b;
  const right = Math.min(r.x + r.width, b.x + b.width, c.x + c.width);
  const bottom = Math.min(r.y + r.height, b.y + b.height, c.y + c.height);
  return right - Math.max(r.x, b.x, c.x) > Number.EPSILON * right
    && bottom - Math.max(r.y, b.y, c.y) > Number.EPSILON * bottom;
}

function snapshot({ items, controls }: Composed, safe: Rect, dpr: number) {
  const clear = (i: Composed['items'][number]) => inside(i.rect, safe) && (!i.clip || inside(i.rect, i.clip));
  const pieces = (part: string) => items.flatMap(i => i.kind !== 'text' && i.piece?.part === part && i.alpha > 0 ? [i] : []);
  const slots = pieces('slot.hud');
  const icons = (name: string) => items.flatMap(i => i.kind !== 'text' && i.art?.address === itemAddress(name) && i.alpha > 0
    ? [{ box: flat(i.rect), bright: i.alpha === 1 && !i.art.darken && i.art.fit === 'contain' && clear(i) }] : []);
  const wordsOf = (key: string) => items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0
    && clean(i.text) === clean(words(key)) ? [i] : []);
  const labels = wordsOf('run.card.badge_new');
  const faces = controls.filter(c => !c.unseen && c.id.startsWith('card:')).map(c => {
    const b = c.drawn;
    const rim = labels.filter(i => clear(i) && !i.fade && !i.ends && (i.fit ?? 1) >= 1
      && i.rect.x >= b.x && i.rect.x + i.rect.width <= b.x + b.width
      && i.rect.y < b.y && i.rect.y + i.rect.height > b.y);
    return { name: c.name, box: flat(b), rim: rim.length, interior: labels.filter(i => inside(i.rect, b)).length };
  });
  const targets = controls.filter(c => !c.unseen && (c.id.startsWith('card:') || c.id.startsWith('run.card.tool_')));
  const plates = pieces('plate.lesson').filter(clear);
  const visible = pair.flatMap(key => wordsOf(key).filter(i => clear(i)
    && plates.filter(p => inside(i.rect, p.rect)).length === 1
    && !items.slice(items.indexOf(i) + 1).some(v => covers(v, i.rect))).map(() => key));
  return { slots: slots.map(i => [flat(i.rect), clear(i) && i.alpha === 1]),
    rank: pieces('pips').filter(i => slots[1] && inside(i.rect, slots[1].rect) && clear(i)).map(i => i.piece?.state),
    sword: icons('greatsword'), art: icons('iron_bulwark'), faces, labels: labels.map(i => flat(i.rect)),
    visible, printed: pair.flatMap(key => wordsOf(key).map(() => key)),
    hits: targets.map(t => ({ id: t.id, hit: flat(t.hit), drawn: flat(t.drawn), enabled: t.enabled, min: Math.min(t.hit.width, t.hit.height) / dpr })) };
}


const routes = [100,125,150].flatMap(pct => ['tap','read card','read tool','touch only'].map(route => ({pct,route})));
it.each(routes)('tablet seats $pct%: $route', async ({pct,route}) => {
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 1024, height: 768, style: {}, clientWidth: 1024,
    clientHeight: 768, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: win.innerWidth, height: win.innerHeight }) });
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => ({}));
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  await game.ready;
  const c = game.core;

  const frame = (ticks = 1) => {
    const n = sink.renders;
    next(time += ticks * 16.667);
    if (c.halted() || sink.renders === n) throw new Error('Lost the live submit');
  };
  const find = (id: string, enabled = true) => {
    const matches = sink.rendered!.controls.filter(t => !t.unseen && t.id === id && t.name !== PANE);
    if (matches.length !== 1 || matches[0]!.enabled !== enabled) throw new Error('Missing live target ' + id + ' on ' + JSON.stringify([c.screen(), sink.rendered?.controls.map(t=>[t.id,t.enabled,t.unseen,t.hit])]));
    return matches[0]!;
  };
  const log = (at: string, data: unknown) => console.log('seats12363', JSON.stringify({pct,route,at,data}));
  type Point = [number, number];
  let pointerId = 1;
  const emit = (type: 'pointerdown'|'pointermove'|'pointerup'|'pointerleave', [clientX, clientY]: Point) => {
    const held = type === 'pointerdown' || type === 'pointermove';
    const ev = Object.assign(new Event(type, { cancelable: type !== 'pointerleave' }), {
      clientX, clientY, pointerId, pointerType: 'touch', isPrimary: true,
      button: type === 'pointermove' || type === 'pointerleave' ? -1 : 0, buttons: held ? 1 : 0,
    });
    Object.defineProperty(ev, 'timeStamp', {value: time + (type === 'pointerleave' ? .7 : .5)});
    (type === 'pointerdown' ? canvas : type === 'pointerleave' ? doc.documentElement : win).dispatchEvent(ev);
    if (c.halted()) throw new Error('halted on ' + type);
  };
  const start = (p: Point) => { pointerId++; emit('pointerdown',p); };
  const end = (p: Point) => { emit('pointerup',p); emit('pointerleave',p); };
  const point = (id: string, wanted?: Point): Point => {
    const {hit:b} = find(id);
    const center: Point = [b.x+b.width/2,b.y+b.height/2];
    const p = wanted && wanted[0]>=b.x && wanted[0]<b.x+b.width && wanted[1]>=b.y && wanted[1]<b.y+b.height ? wanted : center;
    log('target',{id,b,center,wanted,p});
    return p;
  };
  const settleMenu = async () => {
    await game.draw();
    for(let i=0;i<3;i++) frame();
  };
  const tap = async (id: string, wanted?: Point) => {
    const p = point(id,wanted);
    start(p);
    frame();
    end(p);
    await settleMenu();
  };
  try {
    await game.draw();
    frame();
    expect([c.screen().id,c.state(),c.store.textSizePct(),c.layout().family,c.window().touch,c.window().deviceScale,
      c.layout().widthPx,c.layout().heightPx])
      .toEqual(['title',null,100,'ipad',true,1,1024,768]);
    for(let i=0;i<3;i++) frame();
    await tap('settings');
    await tap('menu.settings.group_display');
    const from:Point=[305,602], to:Point=[305,350];
    log('swipe',{from,to,lists:sink.rendered!.scrolls.map(s=>[s.name,s.rect,s.over])});
    start(from);
    frame();
    for(let i=1;i<=6;i++){emit('pointermove',[305,602-i*42]);frame();}
    end(to);
    await settleMenu();
    expect(c.store.textSizePct()).toBe(100);
    for(let i=100;i<pct;i+=25) await tap('setting:text_size_pct:more',[918,554]);
    expect(c.store.textSizePct()).toBe(pct);
    await tap('back',[78,147]);
    expect([c.screen().id,c.store.textSizePct()]).toEqual(['title',pct]);
    const ride = point('menu.title.ride',[252,326]);
    start(ride);
    frame();
    end(ride);
    const gate = () => c.state()!.run.gateTick;
    const tick = () => c.state()!.clock.tick;
    const seen = () => (c.ui().lessonsSeen ?? []).filter(k=>pair.includes(k));
    const kept = () => saves.account().first_ride.filter(k=>pair.includes(k));
    const actions = () => c.replay()!.inputs.filter(i=>i.type==='pick'||i.type==='reroll');
    const take = () => snapshot(sink.rendered!, c.layout().safe, 1);
    const same = (a:unknown,b:unknown) => JSON.stringify(a)===JSON.stringify(b);
    const failures = new Map<string,string[]>();
    function check(ok:boolean, kind:string, where:string) {
      if(!ok) failures.set(kind,[...(failures.get(kind)??[]),where]);
    }
    for(let i=0;i<handLimit() && (!c.state() || gate()<300);i++) {
      if(c.asking()||game.world().entering) await game.draw();
      frame();
    }
    expect([c.screen().id,gate(),tick(),c.store.textSizePct(),c.options().reduceMotion,c.flashing()])
      .toEqual(['hud',300,300,pct,false,'on']);
    // Never attach a keyboard in the touch-only controls. Read the real first
    // submission and its lesson ownership; a paid action is not a lesson receipt.
    if(route==='touch only'){
      for(let i=0;i<handLimit() && c.ui().handMoment?.name!=='rest';i++){
        if(c.asking()||game.world().entering) await game.draw();
        frame();
      }
      const state=c.state()!, hand=state.run.overlay;
      if(hand?.kind!=='hand') throw new Error('No touch hand');
      while(gate()<hand.inputFrom && time<30000) frame();
      const before=structuredClone([state.charges,state.build.weapons,state.build.relics,state.stats.cards,tick()]);
      const rest=take();
      const due=c.handSubmittedPair()?pair:[FIRST_CARD];
      log('touch rest',{rest,due,gate:gate(),tick:tick()});
      expect([hand.handNo,hand.op,c.ui().lesson?.device,actions(),seen(),kept(),rest.visible])
        .toEqual([1,1,'touch',[],[],[],due]);
      const at=point('card:0');
      start(at);frame();
      const picked=gate();
      end(at);
      for(let step=0;step<24;step++){
        frame();
        expect(c.ui().handMoment).toMatchObject({name:'choice',step,chosen:0,by:'pick'});
        expect([gate(),actions(),seen(),kept()]).toEqual([picked,[],[],[]]);
        expect([state.charges,state.build.weapons,state.build.relics,state.stats.cards,tick()]).toEqual(before);
        log('touch choice',{step,page:take()});
      }
      frame(); await saves.retry();
      expect([c.screen().id,actions(),state.stats.cards,state.charges,seen(),kept()])
        .toEqual(['hud',[{type:'pick',position:0,tick:picked}],1,before[0],due,due]);
      log('touch hud',{page:take(),seen:seen(),kept:kept()});
      return;
    }
    for(const type of ['keydown','keyup']) {
      let reads=0;
      const e=Object.assign(new Event(type,{cancelable:true}),{
        key:'a',keyCode:65,which:65,repeat:false,shiftKey:false,altKey:false,metaKey:false,ctrlKey:false,
      });
      Object.defineProperties(e,{code:{get(){ reads++;return 'KeyA'; }},
        timeStamp:{value:time+(type==='keydown'?.25:.75)}});
      win.dispatchEvent(e);
      log(type,{reads,prevented:e.defaultPrevented,G:gate(),T:tick(),screen:c.screen().id,device:c.ui().lesson?.device});
      expect(reads).toBeGreaterThan(0);
      expect([c.screen().id,gate(),tick(),e.defaultPrevented]).toEqual(['hud',300,300,type==='keydown']);
    }
    const state=c.state()!;
    const build=()=>[state.stats.cards,state.build.weapons,state.build.relics];
    const paid=['iron_bulwark','longbow','spiked_flail'];
    const homes=[104,154].flatMap(y=>Array.from({length:6},(_,j)=>[[10+48*j,y,44,44],true]));
    const goal=[62,108,36,36];
    const fly=ticksOf(settingNumber('level_up_choice_fly_from_s'));
    const land=ticksOf(settingNumber('level_up_choice_fly_from_s')+settingNumber('level_up_choice_fly_s'));
    const fall=ticksOf(settingNumber('level_up_choice_fall_s'));
    const steps=ticksOf(settingNumber('level_up_choice_s'));
    const swaps=ticksOf(settingNumber('level_up_chain_swap_s'));
    const length=swaps+ticksOf(settingNumber('level_up_chain_input_opens_s'));
    expect([fly,land,steps,swaps,length]).toEqual([8,23,24,15,33]);
    let phase='ride', source:number[]=[];
    const bay = pct === 150;
    const portraits = bay ? [[38,305,88,84],[533,340,88,84]] : [[38,pct===125?342.5:347.5,88,84]];
    expect([take().slots,take().sword]).toEqual([homes,[{box:[14,108,36,36],bright:true}]]);
    const observed:number[]=[], shown=new Set<string>(), rising:number[]=[];
    let originalTargets:unknown;
    sink.inspect = page => {
      const h=state.run.overlay,m=c.ui().handMoment;
      if(h?.kind!=='hand'||!m) return;
      const p=snapshot(page,c.layout().safe,1), n=m.step??-1;
      const at=phase+'/'+m.name+':'+n+'@'+gate();
      const offered=h.op===1|| (m.name==='swap' && m.parts.swap!<0.5)?deal:paid;
      const eligible=m.name==='entrance'?offered.slice(0,[24,29,34].filter(k=>n>=k).length)
        :m.name==='choice'&&n>=fall?paid.slice(0,1):offered;
      if(m.name==='entrance') rising.push(n);
      const raw=page.items.flatMap((i,index)=>i.kind==='text' && clean(i.text)===clean(words('run.card.badge_new'))
        && i.alpha*i.color.alpha>0 && i.sizePx>0 ? [{box:flat(i.rect),alpha:i.alpha*i.color.alpha,
          clear:inside(i.rect,c.layout().safe)&&(!i.clip||inside(i.rect,i.clip))&&!i.fade&&!i.ends
            &&(i.fit??1)>=1&&!page.items.slice(index+1).some(x=>covers(x,i.rect))}]:[]);
      const extra=page.items.flatMap(i=>i.kind!=='text'&&i.art?.address===itemAddress('iron_bulwark')
        ?[{box:flat(i.rect),alpha:i.alpha,darken:i.art.darken,fit:i.art.fit,clip:i.clip}]:[]);
      const trace={at,time,render:sink.renders,G:gate(),T:tick(),op:h.op,step:m.step,phase:m.name,
        device:c.ui().lesson?.device,eligible,offers:h.cards.map(v=>[v.item,v.isNew,v.held]),raw,extra,
        printed:p.printed,visible:p.visible,paired:c.handSubmittedPair(),seen:seen(),kept:kept(),
        rr:state.charges.reroll,actions:actions(),weapons:state.build.weapons.map(w=>[w.item,w.rank]),
        cards:state.stats.cards,faces:p.faces,hits:p.hits,slots:p.slots,rank:p.rank,art:p.art};
      log('submitted',trace);
      check(tick()===621 && h.handNo===1 && h.level===2,'earned hand and frozen clock',at);
      check(h.cards.every(v=>v.isNew&&!v.held&&v.rank===1),'new offers',at);
      const names = eligible.map(k=>'card '+k);
      if (bay && eligible.length) names.push(PANE);
      check(same(p.faces.map(f=>f.name),names),'exposed cards',at);
      check(p.labels.length===names.length && p.faces.every(f=>f.rim===1 && f.interior===0),'one rim New, no body',at);
      check(same(p.slots,homes)&&!p.rank.length&&same(p.sword,[{box:[14,108,36,36],bright:true}]),'unchanged rack',at);
      check(!seen().length&&!kept().length&&!c.handSubmittedPair(),'no early credit',at);
      for(const k of p.visible) shown.add(k);
      if(m.name==='rest') {
        const geometry=p.hits.map(t=>[t.id,t.hit,t.drawn]);
        originalTargets??=geometry;
        check(same(originalTargets,geometry)&&p.hits.length===(bay?8:7)&&p.hits.every(t=>t.min>=44),'stable rest controls',at);
        check(same(p.printed,[FIRST_CARD])&&same(p.visible,[FIRST_CARD]),'first lesson only at rest',at);
      }
      if(m.name!=='choice') return;
      observed.push(n);
      check(m.by==='pick' && m.chosen===0 && m.steps===steps,'Bulwark chosen',at);
      check(extra.length===portraits.length+Number(n>=fly),'only portraits plus one cue',at);
      check(portraits.every((b,i)=>same(extra[i]?.box,b) && Math.abs((extra[i]?.alpha??0)-Math.min(1,(24-n)/12))<1e-8),
        'fixed faces fade in place',at);
      if(n<fly) return;
      const t=(n-fly)/(land-fly),u=t*t*(3-2*t);
      const target=goal.map((v,i)=>source[i]!*(1-u)+v*u);
      const cue=p.art[portraits.length];
      check(!!cue?.bright && near(cue.box,target),n===land?'seated at W2':'single bright row flight',at);
    };
    const submit=()=>frame();
    for(let i=0;i<handLimit() && gate()<671;i++){
      if(c.asking()||game.world().entering) await game.draw();
      if(state.run.pause || state.run.end) throw new Error('Ride interrupted');
      submit();
    }
    const h=state.run.overlay;
    if(h?.kind!=='hand') throw new Error('No earned hand');
    const original=structuredClone(build()), charges={...state.charges}, count=state.stats.cards;
    const offer=()=>h.cards.map(k=>k.item);
    expect([gate(),tick(),h.handNo,h.op,h.level,offer(),c.ui().handMoment?.name,charges.reroll,actions()])
      .toEqual([671,621,1,1,2,deal,'rest',1,[]]);
    expect(rising.length).toBeGreaterThan(0);
    const rr=point('run.card.tool_reroll');
    const read = (p: Point, detail: object) => {
      sink.inspect=null;
      const frozen=structuredClone([actions(),build(),state.charges,offer(),tick(),h.op,seen(),kept()]);
      const unchanged=()=>expect([actions(),build(),state.charges,offer(),tick(),h.op,seen(),kept()]).toEqual(frozen);
      start(p);
      for(let i=0;i<ticksOf(settingNumber('level_up_long_press_s'))+3;i++){ frame(); unchanged(); }
      expect(c.ui().handDetail).toEqual(detail);
      end(p);
      for(let i=0;i<4;i++){ frame(); unchanged(); }
      expect([c.ui().handDetail??null,c.ui().handMoment?.name]).toEqual([null,'rest']);
    };
    if(route==='read tool'){
      read(rr,{tool:'tool reroll'});
      expect(Object.fromEntries(failures)).toEqual({});
      return;
    }
    phase='held';start(rr);
    while(gate()<686 && !state.run.pause && time<30000) submit();
    expect([gate(),tick(),actions(),state.charges,build(),h.op]).toEqual([686,621,[],charges,original,1]);
    phase='release';end(rr);
    const prior=[{type:'reroll',tick:686}], balance={...charges,reroll:0};
    for(let n=-1;n<length;){
      n++; submit();
      const m=c.ui().handMoment;
      const expected=n<swaps?'swap':n<length?'settle':'rest';
      expect([m?.name,m?.step,h.op,offer(),actions(),state.charges,build(),tick()]).toEqual([
        expected,n===length?null:n<swaps?n:n-swaps,2,paid,prior,balance,original,621]);
      if(n<4) expect(gate()).toBe(687);
    }
    phase='paid';submit();
    const card=point('card:0');
    expect(find('card:0').name).toBe('card iron_bulwark');
    const rest=take();
    expect(rest.art).toEqual(portraits.map(box=>({box,bright:true})));
    if(route==='read card'){
      read(card,{card:0});
      expect(Object.fromEntries(failures)).toEqual({});
      return;
    }
    source=rest.art[0]!.box;
    check(rest.art[0]!.bright && inside({x:source[0]!,y:source[1]!,width:source[2]!,height:source[3]!},find('card:0').drawn),
      'source in card','paid');
    phase='pick-down';start(card);submit();
    const pick=gate();
    expect(pick).toBe(710);
    expect([actions(),build(),state.charges]).toEqual([prior,original,balance]);
    phase='pick-up';end(card);
    const pictures=Array.from({length:steps},(_,i)=>i);
    for(const n of pictures){
      submit();
      expect([c.ui().handMoment?.name,c.ui().handMoment?.step,gate(),tick(),actions(),build(),state.charges])
        .toEqual(['choice',n,pick,621,prior,original,balance]);
    }
    sink.inspect=null;
    submit();
    const hud=take();
    await saves.retry();
    log('grant',{G:gate(),T:tick(),pick,source,goal,actions:actions(),balance:state.charges,build:build(),
      screen:c.screen(),rank:hud.rank,art:hud.art,slots:hud.slots,seen:seen(),kept:kept(),shown:[...shown],
      paired:c.handSubmittedPair(),rising,observed,failures:Object.fromEntries(failures)});
    expect([c.screen().id,gate(),tick(),c.ui().handMoment,state.run.overlay,state.stats.cards,actions(),
      state.charges,state.build.weapons.length,state.build.relics.length]).toEqual([
      'hud',pick+1,622,null,null,count+1,[...prior,{type:'pick',position:0,tick:pick}],balance,2,0]);
    expect(state.build.weapons[1]).toMatchObject({item:'iron_bulwark',rank:1});
    expect([hud.art,hud.rank,hud.slots]).toEqual([[{box:goal,bright:true}],['diamond filled',...Array(4).fill('diamond empty')],homes]);
    expect([seen(),kept(),c.handSubmittedPair()]).toEqual([[FIRST_CARD],[FIRST_CARD],false]);
    expect(observed).toEqual(pictures);
    expect(Object.fromEntries(failures),'submitted mixed tablet ink and flights').toEqual({});
  } finally {
    sink.inspect=null;
    game.destroy();
    sink.shown=sink.rendered=null;
    vi.unstubAllGlobals();
  }
});
