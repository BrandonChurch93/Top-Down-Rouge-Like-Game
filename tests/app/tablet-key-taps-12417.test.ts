// Y12417: a down and up can both precede the next submitted frame.
// Unlike the held-down 12363 route, follow the actual tooltip and sheet through
// release, the newly submitted rest and the next independent tap.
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


const routes = [100,125,150].flatMap(pct =>
  ['instant','due','paid rest','tool read','card read','cancel','cancel idle','lost','overlap','foreign','navigate','touch only']
    .map(route => ({pct,route})));
routes.push({pct:125,route:'off center'},{pct:150,route:'touch due'},
  {pct:150,route:'touch cancel'},{pct:150,route:'touch slip'},{pct:150,route:'touch turn'},
  {pct:150,route:'touch read'},{pct:150,route:'touch held'});
it.each(routes)('tablet quick taps $pct%: $route', async ({pct,route}) => {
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
  const log = (at: string, data: unknown) => console.log('taps12417', JSON.stringify({pct,route,at,data}));
  type Point = [number, number];
  let pointerId = 1, elapsed = .25;
  const emit = (type: 'pointerdown'|'pointermove'|'pointercancel'|'pointerup'|'pointerleave', [clientX, clientY]: Point) => {
    const held = type === 'pointerdown' || type === 'pointermove';
    const ev = Object.assign(new Event(type, { cancelable: type !== 'pointerleave' }), {
      clientX, clientY, pointerId, pointerType: 'touch', isPrimary: true,
      button: type === 'pointermove' || type === 'pointerleave' ? -1 : 0, buttons: held ? 1 : 0,
    });
    Object.defineProperty(ev, 'timeStamp', {value: time + (type === 'pointerdown' ? .25 : elapsed + (type === 'pointerleave' ? .45 : .25))});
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
    const offCenter=route==='off center', keyGate=offCenter?301:300;
    for(let i=0;i<handLimit() && (!c.state() || gate()<keyGate);i++) {
      if(c.asking()||game.world().entering) await game.draw();
      frame();
    }
    expect([c.screen().id,gate(),tick(),c.store.textSizePct(),c.options().reduceMotion,c.flashing()])
      .toEqual(['hud',keyGate,keyGate,pct,false,'on']);
    const touchDue=route==='touch due', touchOnly=route.startsWith('touch ');
    if(!touchOnly) for(const type of ['keydown','keyup']) {
      let reads=0;
      const e=Object.assign(new Event(type,{cancelable:true}),{
        key:'a',keyCode:65,which:65,repeat:false,shiftKey:false,altKey:false,metaKey:false,ctrlKey:false,
      });
      Object.defineProperties(e,{code:{get(){ reads++;return 'KeyA'; }},
        timeStamp:{value:time+(type==='keydown'?.25:.75)}});
      win.dispatchEvent(e);
      log(type,{reads,prevented:e.defaultPrevented,G:gate(),T:tick(),screen:c.screen().id,device:c.ui().lesson?.device});
      expect(reads).toBeGreaterThan(0);
      expect([c.screen().id,gate(),tick(),e.defaultPrevented]).toEqual(['hud',keyGate,keyGate,type==='keydown']);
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
    const observed:number[]=[];
    const opening=route==='tool read'||touchOnly ? 671 : 672;
    const due=route==='due'||offCenter;
    const interrupted=['cancel','lost','overlap','foreign','navigate'].includes(route);
    let originalTargets:unknown;
    let inspectInk = !touchOnly;
    sink.inspect = page => {
      const h=state.run.overlay,m=c.ui().handMoment;
      if(h?.kind!=='hand'||!m) return;
      const p=snapshot(page,c.layout().safe,1), n=m.step??-1;
      const at=phase+'/'+m.name+':'+n+'@'+gate();
      const offered=h.op===1|| (m.name==='swap' && m.parts.swap!<0.5)?deal:paid;
      const eligible=m.name==='entrance'?offered.slice(0,[24,29,34].filter(k=>n>=k).length)
        :m.name==='choice'&&n>=fall?paid.slice(0,1):offered;

      const detail=c.ui().handDetail;
      const sheet=detail && 'card' in detail;
      // A sheet replaces the word it covers. At 150 it also covers the next
      // row's badge. Do not count the ink behind the sheet as another face.
      const labels=page.items.flatMap((i,j)=>i.kind==='text' && clean(i.text)===clean(words('run.card.badge_new'))
        && i.alpha*i.color.alpha>0 && i.sizePx>0 && !page.items.slice(j+1).some(x=>covers(x,i.rect)) ? [i] : []);
      const tips=page.items.filter(i=>i.kind!=='text' && i.piece?.part==='tooltip' && i.alpha>0);
      const extra=page.items.flatMap(i=>i.kind!=='text'&&i.art?.address===itemAddress('iron_bulwark')
        ?[{box:flat(i.rect),alpha:i.alpha}]:[]);
      log('submitted',{at,op:h.op,detail,focus:c.ui().handFocus,device:c.ui().lesson?.device,
        labels:labels.map(i=>flat(i.rect)),tips:tips.map(i=>flat(i.rect)),slots:p.slots,art:p.art,
        visible:p.visible,actions:actions(),extra});
      if(touchOnly){
        check(same(p.slots,homes) && !p.rank.length && same(p.sword,[{box:[14,108,36,36],bright:true}]),'touch rack',at);
        if(m.name==='rest'||m.name==='choice'||m.name==='entrance'||m.name==='swap'||m.name==='settle'){
          if(sheet)check(labels.length===3 && p.faces.length===4,'uncovered touch sheet words',at);
          else check(labels.length===eligible.length+Number(bay&&!!eligible.length) && p.labels.length===labels.length
            && p.faces.every(f=>f.rim===1 && !f.interior),'touch New',at);
          if(m.name==='rest')check(same(p.visible,bay?[FIRST_CARD]:pair),'touch lessons',at);
        }
        if(m.name==='choice'){
          observed.push(n);
          check(extra.length===portraits.length+Number(n>=fly),'one touch cue',at);
          if(n>=fly){
            const t=(n-fly)/(land-fly),u=t*t*(3-2*t);
            const cue=p.art[portraits.length];
            // Fitted hands can arc around captions. Only the split hand
            // uses the direct selector-to-slot path.
            check(!!cue?.bright && (bay || n===fly || n===land
              ? near(cue.box,goal.map((v,i)=>source[i]!*(1-u)+v*u))
              : cue.box[1]! < source[1]! && cue.box[1]! > goal[1]!), 'touch row to seat',at);
          }
        }
        return;
      }
      if(!inspectInk)return;
      check(tick()===621 && h.handNo===1 && h.level===2,'earned hand and frozen clock',at);
      check(h.cards.every(v=>v.isNew&&!v.held&&v.rank===1),'new offers',at);
      const names = eligible.map(k=>'card '+k);
      if (bay && eligible.length) names.push(PANE);
      check(same(p.faces.map(f=>f.name),names),'exposed cards',at);
      if(sheet){
        const expected = p.faces.filter((_,i)=>!bay||i!==1);
        check(labels.length===expected.length && expected.every((face,i)=>{
          const [x,y,w,height]=face.box as [number,number,number,number];
          const word=labels[i===0?labels.length-1:i-1]?.rect;
          return !!word && (i===0 ? inside(word,{x,y,width:w,height}) :
            word.x>=x && word.x+word.width<=x+w && word.y<y && word.y+word.height>y);
        }),'one visible New per uncovered face including read',at);
      } else {
        check(labels.length===names.length && p.labels.length===names.length
          && p.faces.every(f=>f.rim===1 && f.interior===0),'one rim New, no body',at);
      }
      check(tips.length===Number(!!detail && 'tool' in detail),'matching caption',at);
      check(same(p.slots,homes)&&!p.rank.length&&same(p.sword,[{box:[14,108,36,36],bright:true}]),'unchanged rack',at);
      check(!seen().length&&!kept().length&&!c.handSubmittedPair(),'no early credit',at);
      check(!p.visible.includes(CARD_TOOLS),'no tools lesson',at);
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
    for(let i=0;i<handLimit() && gate()<opening;i++){
      if(c.asking()||game.world().entering) await game.draw();
      if(state.run.pause || state.run.end) throw new Error('Ride interrupted');
      submit();
    }
    const h=state.run.overlay;
    if(h?.kind!=='hand') throw new Error('No earned hand');
    const original=structuredClone(build()), charges={...state.charges}, count=state.stats.cards;
    const offer=()=>h.cards.map(k=>k.item);
    expect([gate(),tick(),h.handNo,h.op,h.level,offer(),c.ui().handMoment?.name,charges.reroll,actions()])
      .toEqual([opening,621,1,1,2,deal,'rest',1,[]]);
    const wanted:Point=touchOnly&&pct===125?[76.5,679.688]:[386,pct===100?655:offCenter?703:695];
    const rr=point('run.card.tool_reroll',wanted);
    expect(rr).toEqual(wanted);
    if(touchOnly){
      const dueLessons=bay?[FIRST_CARD]:pair;
      expect([c.ui().lesson?.device,c.handSubmittedPair(),take().visible,seen(),kept()]).toEqual(['touch',!bay,dueLessons,[],[]]);
      const renders=sink.renders;
      elapsed=touchDue?25.3:.25;
      start(rr);end(rr);
      expect([gate(),sink.renders,actions()]).toEqual([opening,renders,[]]);
      if(touchDue){
        frame(.9);
        expect([gate(),h.op,state.charges.reroll]).toEqual([opening,1,1]);
      }
      for(let i=0;i<=length;i++){
        frame();
        expect([h.op,offer(),actions(),state.charges.reroll,build()]).toEqual([2,paid,[{type:'reroll',tick:opening}],0,original]);
      }
      if(touchDue)frame(1.2);
      const p=point('card:0',bay?[265,347]:undefined);
      expect(gate()).toBe(touchDue?695:693);
      source=take().art[0]!.box;
      if(bay)expect([p,source]).toEqual([[265,347],portraits[0]]);
      const prior=[{type:'reroll',tick:opening}];
      if(route==='touch read'){
        start(p);
        for(let i=0;i<ticksOf(settingNumber('level_up_long_press_s'))+2;i++)frame();
        expect(c.ui().handDetail).toEqual({card:0});
        end(p);
        frame();
        expect([c.ui().handDetail,c.ui().handMoment?.name,actions(),build(),seen(),kept()])
          .toEqual([null,'rest',prior,original,[],[]]);
      }
      if(route==='touch turn'){
        start(p);frame();
        const turns=c.turnsLaid();
        sink.inspect=null;
        Object.assign(win,{innerWidth:768,innerHeight:1024});
        Object.assign(canvas,{width:768,height:1024,clientWidth:768,clientHeight:1024});
        win.dispatchEvent(new Event('resize'));
        for(let i=0;i<120&&c.turnsLaid()===turns;i++){frame();await game.draw();}
        await game.draw();
        end(p);frame();
        expect([c.turnsLaid(),!!state.run.pause,actions(),build(),seen(),kept()])
          .toEqual([turns+1,true,prior,original,[],[]]);
        expect(Object.fromEntries(failures)).toEqual({});
        return;
      }
      const pick=gate()+Number(route==='touch held'),paint=sink.renders;
      if(route==='touch cancel'||route==='touch slip'){
        start(p);
        if(route==='touch cancel')emit('pointercancel',p);
        else end([900,160]);
        frame(.9);
        expect([gate(),actions(),build(),take().art]).toEqual([pick,prior,original,portraits.map(box=>({box,bright:true}))]);
        // A closed selector opens only; it cannot inherit the Iron tap.
        const other=point('card:1');
        start(other);end(other);
        for(let i=0;i<steps;i++){
          frame();
          expect([c.ui().handMoment?.name,c.ui().handOpen,actions(),build(),take().art,seen(),kept()])
            .toEqual(['rest',1,prior,original,[{box:source,bright:true}],[],[]]);
        }
        expect(Object.fromEntries(failures)).toEqual({});
        return;
      }
      elapsed=touchDue?13.3:.25;
      start(p);
      if(route==='touch held')frame();
      end(p);
      expect([gate(),sink.renders]).toEqual([pick,paint+Number(route==='touch held')]);
      if(route==='touch held') {
        frame(.9);
        expect([gate(),c.ui().handMoment?.name]).toEqual([pick,'rest']);
      }
      if(touchDue){
        frame(.8);
        expect([gate(),c.ui().handMoment?.name]).toEqual([pick,'rest']);
      }
      const poses=Array.from({length:steps},(_,i)=>touchDue?i+[0,1,0][i%3]!:i);
      for(const [i,n] of poses.entries()){
        frame(touchDue?[1,1.2,.8][i%3]!:1);
        expect([c.ui().handMoment?.step,gate(),build(),seen(),kept()]).toEqual([n,pick,original,[],[]]);
      }
      frame(); await saves.retry();
      const hud=take();
      expect([c.screen().id,gate(),tick(),actions(),state.stats.cards,state.build.weapons[1]?.item,seen(),kept()])
        .toEqual(['hud',pick+1,622,[{type:'reroll',tick:opening},{type:'pick',position:0,tick:pick}],1,'iron_bulwark',dueLessons,dueLessons]);
      expect([hud.art,hud.rank,hud.slots]).toEqual([[{box:goal,bright:true}],['diamond filled',...Array(4).fill('diamond empty')],homes]);
      log('touch grant',{G:gate(),T:tick(),pick,observed,failures:Object.fromEntries(failures)});
      expect(observed).toEqual(poses);
      expect(Object.fromEntries(failures),'touch-only submitted ink').toEqual({});
      return;
    }
    expect(c.ui().handFocus).toEqual({card:0});
    if(route==='cancel idle'){
      // The first picture after cancellation can still be at the landing
      // gate. No up, retry or other user input between these submissions.
      const center=point('run.card.tool_reroll'), before=sink.renders;
      phase=route;
      elapsed=25.6;
      start(center);
      emit('pointercancel',center);
      expect([sink.renders,gate()]).toEqual([before,opening]);
      for(let i=0;i<5;i++){
        frame(i?1:.9);
        expect([gate(),tick(),actions(),build(),state.charges,h.op,offer(),seen(),kept(),
          c.ui().handDetail??null,c.ui().handMoment?.name,take().art])
          .toEqual([opening+i,621,[],original,charges,1,deal,[],[],null,'rest',[]]);
      }
      expect(Object.fromEntries(failures)).toEqual({});
      return;
    }
    if(interrupted){
      // Only a clean cancellation leaves a passive offer to resubmit.
      // Ambiguous interruptions must not inherit any press or earn credit.
      inspectInk=route==='cancel';
      phase=route;
      start(rr);
      if(route==='lost'){
        win.dispatchEvent(new Event('blur'));
        end(rr);
      } else {
        if(route==='foreign'){
          pointerId++;
          emit('pointercancel',rr);
          pointerId--;
        }
        if(route==='navigate'){
          for(const type of ['keydown','keyup']){
            const event=Object.assign(new Event(type,{cancelable:true}),{key:'ArrowRight',code:'ArrowRight',
              keyCode:39,which:39,repeat:false,shiftKey:false,altKey:false,metaKey:false,ctrlKey:false});
            win.dispatchEvent(event);
            if(type==='keydown')expect(event.defaultPrevented).toBe(true);
          }
        }
        if(route==='overlap'){
          const other=Object.assign(new Event('pointerdown'),{pointerId:pointerId+1,pointerType:'touch',isPrimary:false,
            clientX:0,clientY:0,button:0,buttons:1});
          win.dispatchEvent(other);
          win.dispatchEvent(Object.assign(new Event('pointercancel'),{pointerId:pointerId+1,pointerType:'touch',
            isPrimary:false,clientX:0,clientY:0,button:0,buttons:0}));
        }
        emit('pointercancel',rr);
        if(route==='overlap')end(rr);
      }
      for(let i=0;i<4;i++){
        frame();
        expect([actions(),build(),state.charges,h.op,offer(),seen(),kept(),c.ui().handDetail??null,take().art])
          .toEqual([[],original,charges,1,deal,[],[],null,[]]);
      }
      if(route!=='cancel'){
        expect(Object.fromEntries(failures)).toEqual({});
        return;
      }
      expect([gate(),c.ui().handFocus,c.ui().handMoment?.name]).toEqual([676,null,'rest']);
    }
    const read = (p: Point, detail: object) => {
      const stable=()=>[actions(),build(),state.charges,offer(),tick(),h.op,seen(),kept()];
      const frozen=structuredClone(stable()), threshold=ticksOf(settingNumber('level_up_long_press_s'));
      const initial=gate();
      phase='hold';
      start(p);
      for(let i=1;i<=threshold+5;i++){
        frame();
        expect([stable(),gate(),c.ui().handDetail??null]).toEqual([frozen,initial+i,i<threshold?null:detail]);
      }
      phase='lift';
      end(p);
      for(let i=0;i<5;i++){
        frame();
        expect([stable(),c.ui().handDetail??null,c.ui().handMoment?.name]).toEqual([frozen,null,'rest']);
      }
    };
    if(route==='tool read')read(rr,{tool:'tool reroll'});
    const charge=gate(), rendered=sink.renders;
    phase='reroll';
    start(point('run.card.tool_reroll',rr));
    const isolatePaid=route==='card read'||route==='paid rest';
    if(isolatePaid)frame(); // Isolate the paid contact from the zero-frame Reroll.
    const debit=gate();
    end(rr);
    expect([charge,debit,sink.renders,actions(),state.charges,build(),h.op]).toEqual([
      route==='tool read'?705:route==='cancel'?676:672,charge+Number(isolatePaid),rendered+Number(isolatePaid),[],charges,original,1]);
    if(due){
      frame(.9);
      expect([gate(),h.op,actions(),state.charges]).toEqual([debit,1,[],charges]);
    }
    const prior=[{type:'reroll',tick:debit}], balance={...charges,reroll:0};
    for(let n=-1;n<length;){
      n++; submit();
      const m=c.ui().handMoment;
      const expected=n<swaps?'swap':n<length?'settle':'rest';
      expect([m?.name,m?.step,h.op,offer(),actions(),state.charges,build(),tick()]).toEqual([
        expected,n===length?null:n<swaps?n:n-swaps,2,paid,prior,balance,original,621]);
      if(n<4) expect(gate()).toBe(debit+1);
    }
    expect(gate()).toBe(debit+22);
    phase='paid';
    const center:Point=offCenter?[82,385]:bay?[265,347]:[182,pct===125?487:456];
    if(route==='tool read')for(let n=0;n<22;n++)frame();
    if(route==='card read')read(point('card:0',center),{card:0});
    const card=point('card:0',center);
    expect(card).toEqual(center);
    expect(find('card:0').name).toBe('card iron_bulwark');
    const rest=take();
    expect(rest.art).toEqual(portraits.map(box=>({box,bright:true})));
    source=rest.art[0]!.box;
    check(rest.art[0]!.bright && inside({x:source[0]!,y:source[1]!,width:source[2]!,height:source[3]!},find('card:0').drawn),
      'source in card','paid');
    phase='pick';
    const pick=gate(), renders=sink.renders;
    start(card);end(card);
    expect([gate(),sink.renders,actions(),build(),state.charges]).toEqual([pick,renders,prior,original,balance]);
    if(route==='paid rest'){
      frame(.9);
      expect([gate(),c.ui().handMoment?.name,actions(),build()]).toEqual([pick,'rest',prior,original]);
    }
    // Vary only the external clock. Repeated pictures and skipped intermediate
    // steps must use the current parts, not a count of paint calls.
    const pictures=due ? Array.from({length:8},(_,i)=>[3*i+1,3*i+1,3*i+2]).flat()
      : Array.from({length:steps},(_,i)=>i);
    for(const [j,n] of pictures.entries()){
      frame(due?[1.2,.8,1][j%3]!:1);
      expect([c.ui().handMoment?.name,c.ui().handMoment?.step,gate(),tick(),actions(),build(),state.charges])
        .toEqual(['choice',n,pick,621,prior,original,balance]);
    }
    sink.inspect=null;
    frame(due?1.2:1);
    const hud=take();
    await saves.retry();
    log('grant',{G:gate(),T:tick(),pick,source,goal,actions:actions(),seen:seen(),kept:kept(),
      observed,failures:Object.fromEntries(failures)});
    expect([c.screen().id,gate(),tick(),c.ui().handMoment,state.run.overlay,state.stats.cards,actions(),
      state.charges,state.build.weapons.length,state.build.relics.length]).toEqual([
      'hud',pick+(due?2:1),due?623:622,null,null,count+1,[...prior,{type:'pick',position:0,tick:pick}],balance,2,0]);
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
