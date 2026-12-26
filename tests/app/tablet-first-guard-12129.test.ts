// Reuse the stock 11995 submission boundary, not a settings override or a seeded ride.
// Separate guard progression from the first picture actually submitted after each release.
import { keyIntent } from '../../src/app/inputs/keyboard';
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
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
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
  const faces = controls.filter(c => !c.unseen && c.id.startsWith('card:') && c.name !== PANE).map(c => {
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
    sword: icons('greatsword'), heart: icons(deal[2]!), bow: icons('longbow'), lance: icons(deal[0]!), faces, labels: labels.map(i => flat(i.rect)),
    visible, printed: pair.flatMap(key => wordsOf(key).map(() => key)),
    hits: targets.map(t => ({ id: t.id, enabled: t.enabled, min: Math.min(t.hit.width, t.hit.height) / dpr })) };
}

const routes: { delay: number; swap: number; choice: number; zero?: boolean; early?: boolean; cancel?: boolean }[] = [
  { delay: .35, swap: 1, choice: 1 },
  { delay: .50, swap: 1, choice: 1 },
  { delay: .35, swap: 6, choice: 1 },
  { delay: .50, swap: 4, choice: 1 },
  { delay: .50, swap: 5, choice: 1 },
  { delay: .50, swap: 6, choice: 1 },
  { delay: .50, swap: 1, choice: 6 },
  { delay: .50, swap: 6, choice: 6, zero: true },
  { delay: .50, swap: 1, choice: 1, zero: true },
  { delay: .50, swap: 1, choice: 1, early: true },
  { delay: .50, swap: 1, choice: 1, cancel: true },
];
it.each(routes.map(r => ({ ...r, route: JSON.stringify(r) })))('paid guard $route', async r => {
  const pct = 125;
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
    if (matches.length !== 1 || matches[0]!.enabled !== enabled) throw new Error('Missing live target ' + id);
    return matches[0]!;
  };

  const log = (at: string, data: unknown) => console.log('guard', JSON.stringify({r,at,data}));
  type Point = [number, number];
  let pointerId = 0;
  const emit = (type: string, [clientX,clientY]: Point) => {
    const held = type === 'pointerdown' || type === 'pointermove';
    const ev = Object.assign(new Event(type, {cancelable: type !== 'pointerleave' && type !== 'pointercancel'}), {
      clientX,clientY,pointerId,pointerType:'touch',isPrimary:true,buttons:held ? 1 : 0,
      button:type === 'pointerdown' || type === 'pointerup' ? 0 : -1,
    });
    Object.defineProperty(ev, 'timeStamp', {value:time + (type === 'pointerleave' ? .7 : .5)});
    (type === 'pointerdown' ? canvas : type === 'pointerleave' ? doc.documentElement : win).dispatchEvent(ev);
  };
  const down = (p: Point) => { pointerId++; emit('pointerdown',p); };
  const up = (p: Point, cancel = false) => { emit(cancel ? 'pointercancel' : 'pointerup',p); emit('pointerleave',p); };
  const center = (b: Rect): Point => [b.x+b.width/2,b.y+b.height/2];
  const target = (id: string) => {
    const p=center(find(id).hit);
    log('target',{id,p});
    return p;
  };
  const settle = async () => { await game.draw(); for(let i=0;i<3;i++) frame(); };
  const tap = async (id: string) => { const p=target(id); down(p); frame(); up(p); await settle(); };
  try {
    await game.draw();
    frame();
    expect([c.screen().id,c.state(),c.store.textSizePct(),c.layout().family,c.window().touch,c.window().deviceScale,
      c.layout().widthPx,c.layout().heightPx,keyIntent('F13','page',false,c.bindings()),c.store.cardInputDelayS()])
      .toEqual(['title',null,100,'ipad',true,1,1024,768,null,.35]);
    for (const type of ['keydown','keyup']) {
      let reads=0;
      const e=Object.assign(new Event(type,{cancelable:true}),{
        key:'F13',keyCode:124,which:124,repeat:false,altKey:false,ctrlKey:false,metaKey:false,shiftKey:false,
      });
      Object.defineProperties(e,{code:{get(){ reads++; return 'F13'; }},timeStamp:{value:time+(type==='keydown'?.25:.75)}});
      win.dispatchEvent(e);
      expect(reads).toBeGreaterThan(0);
      expect(e.defaultPrevented).toBe(false);
    }
    for(let i=0;i<3;i++) frame();
    await tap('settings');
    await tap('menu.settings.group_gameplay');
    if (r.delay === .50) await tap('setting:card_input_delay_s:more');
    expect(c.store.cardInputDelayS()).toBe(r.delay);
    await tap('menu.settings.group_display');
    down([305,602]); frame();
    for(let i=1;i<=6;i++){ emit('pointermove',[305,602-i*42]); frame(); }
    up([305,350]);
    await settle();
    await tap('setting:text_size_pct:more');
    await tap('back');
    expect([c.screen().id,c.store.textSizePct(),c.options().cardInputDelayS]).toEqual(['title',pct,r.delay]);
    const ride=target('menu.title.ride');
    down(ride); frame(); up(ride);
    for(let n=0;n<handLimit();n++){
      if(c.asking() || game.world().entering) await game.draw();
      frame();
      const s=c.state(), h=s?.run.overlay;
      if(h?.kind==='hand' && c.ui().handMoment?.name==='rest' && s!.run.gateTick>=h.inputFrom) break;
      if(s?.run.pause || s?.run.end) throw new Error('ride interrupted');
    }
    const state=c.state()!, h=state?.run.overlay;
    if(h?.kind!=='hand') throw new Error('no earned hand');
    const guard=ticksOf(r.delay), swaps=ticksOf(settingNumber('level_up_chain_swap_s'));
    const length=swaps+ticksOf(settingNumber('level_up_chain_input_opens_s'));
    const held=Math.max(0,length-guard);
    const flight=settingNumber('level_up_choice_fly_from_s');
    const fly=ticksOf(flight), land=ticksOf(flight+settingNumber('level_up_choice_fly_s'));
    const steps=ticksOf(settingNumber('level_up_choice_s')), fall=ticksOf(settingNumber('level_up_choice_fall_s'));
    const gate=()=>state.run.gateTick;
    const items=()=>h.cards.map(card=>card.item);
    const seen=()=>[c.ui().lessonsSeen??[],saves.account().first_ride].map(a=>a.filter(k=>pair.includes(k)));
    const actions=()=>c.replay()!.inputs.filter(i=>i.type==='pick'||i.type==='reroll');
    const charges={...state.charges}, paid={...charges,reroll:0};
    const build=()=>[state.clock.tick,state.stats.cards,state.build.weapons,state.build.relics];
    const base=structuredClone(build()), count=state.stats.cards;
    const take=()=>snapshot(sink.rendered!,c.layout().safe,1);
    const labels:string[]=[], cue:string[]=[];
    const inspect=(at:string, offered:string[])=>{
      const p=take(),m=c.ui().handMoment;
      log(at,{gate:gate(),input:h.inputFrom,phase:m?.name,step:m?.step,op:h.op,charges:state.charges.reroll,
        actions:actions(),seen:seen(),labels:p.labels.length,bow:p.bow,visible:p.visible});
      expect([build(),seen(),p.rank]).toEqual([base,[[],[]],[]]);
      if(p.labels.length!==offered.length || p.faces.length!==offered.length ||
        !p.faces.every((f,i)=>f.name==='card '+offered[i] && f.rim===1 && f.interior===0))
        labels.push(at+':'+p.labels.length);
      return p;
    };
    expect([swaps,length,held,fly,land,steps]).toEqual([15,33,r.delay===.50?3:12,8,23,24]);
    expect([h.handNo,h.op,h.level,items(),charges.reroll,state.clock.tick,h.inputFrom,c.ui().handMoment?.name])
      .toEqual([1,1,2,deal,1,621,620+guard,'rest']);
    for(let i=0;i<3;i++) frame();
    inspect('earned',deal);
    const tool=target('run.card.tool_reroll');
    down(tool);
    for(let i=0;i<r.swap;i++) frame();
    inspect('held',deal);
    expect([actions(),state.charges,h.op]).toEqual([[],charges,1]);
    // A callback at the last rendered timestamp is not a due picture at the stock cap.
    // Witness the release and callback separately; the next due frame still has to submit.
    const releaseAtSameTime=(p:Point, phase:'swap'|'choice')=>{
      const picture=sink.rendered, shown=sink.shown, renders=sink.renders;
      const capture=()=>({
        cap:c.store.setting('frame_cap'), picture:take(), gate:gate(), tick:state.clock.tick,
        op:h.op, input:h.inputFrom, cards:items(), charges:state.charges, build:state.build,
        count:state.stats.cards, replay:c.replay(), seen:seen(),
      });
      const before=structuredClone(capture());
      expect(before.cap).toBe(60);
      expect(picture).not.toBeNull();
      let inspections=0;
      const priorInspect=sink.inspect;
      sink.inspect=page=>{ inspections++; priorInspect?.(page); };
      const unchanged=(at:string)=>{
        expect(c.halted(),at).toBe(false);
        expect([sink.renders,inspections],at).toEqual([renders,0]);
        expect(sink.rendered===picture && sink.shown===shown,at).toBe(true);
        expect(capture(),at).toEqual(before);
        log(at,{phase,time,renders,inspections,gate:gate(),tick:state.clock.tick,op:h.op,
          charges:state.charges,actions:actions(),labels:before.picture.labels.length});
      };
      try {
        up(p);
        unchanged('released '+phase);
        next(time);
        unchanged('same time '+phase);
      } finally {
        sink.inspect=priorInspect;
      }
    };
    let G=gate();
    if(r.cancel){
      const rack=()=>{ const p=take(); return [p.slots,p.sword,p.rank]; };
      const before=rack();
      up(tool,true);
      for(let i=0;i<=length;i++){
        frame();
        expect(same(rack(),before)).toBe(true);
        expect([actions(),state.charges,h.op,items(),build(),seen(),c.ui().handMoment?.name])
          .toEqual([[],charges,1,deal,base,[[],[]],'rest']);
      }
      log('cancel',{G,gate:gate(),actions:actions(),charges:state.charges});
      const fresh=target('run.card.tool_reroll');
      down(fresh);
      frame();
      expect(gate()).toBeGreaterThan(G);
      expect([actions(),state.charges,h.op,items(),build(),seen(),rack()])
        .toEqual([[],charges,1,deal,base,[[],[]],before]);
      G=gate();
      up(fresh);
    } else if(r.zero) releaseAtSameTime(tool,'swap');
    else up(tool);
    const prior=[{type:'reroll',tick:G}], replacement=['iron_bulwark','longbow','spiked_flail'];
    if(r.zero){
      log('zero swap',{G,gate:gate(),phase:c.ui().handMoment?.name,labels:take().labels.length});
      expect([gate(),actions(),state.charges,seen()]).toEqual([G,[],charges,[[],[]]]);
    }
    for(let i=r.swap-1;i<=length;i++){
      frame(i===r.swap-1?r.swap:1);
      const m=c.ui().handMoment!, phase=i<swaps?'swap':i<length?'settle':'rest';
      inspect('swap '+i,i<8?deal:replacement);
      expect([m.name,h.op,items(),actions(),state.charges,gate(),h.inputFrom])
        .toEqual([phase,2,replacement,prior,paid,G+1+Math.max(0,i-held),G+guard]);
      if(i<length) expect(m.step).toBe(i<swaps?i:i-swaps);
      if(r.early && i===length-3){
        const card=sink.rendered!.controls.find(t=>!t.unseen && t.id==='card:1' && t.name!==PANE)!;
        const p=center(card.hit);
        expect(gate()).toBeLessThan(h.inputFrom);
        down(p); up(p);
        log('early',{gate:gate(),input:h.inputFrom,p});
      }
    }
    frame();
    const rest=inspect('ready',replacement);
    expect([actions(),state.charges,c.ui().handMoment?.name]).toEqual([prior,paid,'rest']);
    const source=rest.bow[0]!.box, home=[62,108,36,36];
    const card=target('card:1');
    down(card); frame();
    const pick=gate();
    if(r.zero) releaseAtSameTime(card,'choice');
    else up(card);
    if(r.zero){
      log('zero choice',{pick,gate:gate(),phase:c.ui().handMoment?.name,labels:take().labels.length});
      expect([gate(),actions(),seen()]).toEqual([pick,prior,[[],[]]]);
    }
    for(let n=r.choice-1;n<steps;n++){
      frame(n===r.choice-1?r.choice:1);
      const p=inspect('choice '+n,n<fall?replacement:['longbow']);
      expect(c.ui().handMoment).toMatchObject({name:'choice',step:n,chosen:1,by:'pick'});
      expect([gate(),actions(),state.charges]).toEqual([pick,prior,paid]);
      if(n<fly) continue;
      const t=(n-fly)/(land-fly), u=t*t*(3-2*t);
      const goal=home.map((v,k)=>source[k]!*(1-u)+v*u);
      if(p.bow.length!==2 || !p.bow.some(a=>a.bright && near(a.box,goal))) cue.push(n+':'+p.bow.length);
    }
    frame();
    const hud=take();
    log('summary',{G,guard,held,input:h.inputFrom,pick,gate:gate(),labels,cue,charges:state.charges,actions:actions(),seen:seen(),bow:hud.bow});
    expect([c.screen().id,state.run.overlay,actions(),state.charges,state.stats.cards,state.clock.tick,
      state.build.weapons.map(w=>[w.item,w.rank]),hud.bow,hud.rank])
      .toEqual(['hud',null,[...prior,{type:'pick',position:1,tick:pick}],paid,count+1,622,
        [['greatsword',1],['longbow',1]],[{box:home,bright:true}],['diamond filled',...Array(4).fill('diamond empty')]]);
    expect.soft(labels,'one New per exposed fresh card').toEqual([]);
    expect.soft(cue,'separate bright Longbow to W2').toEqual([]);
  } finally {
    game.destroy();
    sink.shown=sink.rendered=null;
    vi.unstubAllGlobals();
  }
});
