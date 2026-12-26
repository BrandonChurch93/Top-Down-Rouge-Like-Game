// The stock 11913 stage boundary observes submissions, not browser pixels or trusted events.
// Unlike that control, take the settings path without seeding or assigning options.
// The first picture after a release may cover multiple fixed steps; never insert a paint at step 0.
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
    sword: icons('greatsword'), lance: icons(deal[0]!), faces, labels: labels.map(i => flat(i.rect)),
    visible, printed: pair.flatMap(key => wordsOf(key).map(() => key)),
    hits: targets.map(t => ({ id: t.id, enabled: t.enabled, min: Math.min(t.hit.width, t.hit.height) / dpr })) };
}


it.each([1,2,4].flatMap(ticks => [false,true].map(mixed => ({ticks,mixed}))))(
  'title settings to first Lance, F13=$mixed first frame ticks=$ticks', async ({ticks,mixed}) => {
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
    if (matches.length !== 1 || matches[0]!.enabled !== enabled) throw new Error('Missing live target ' + id + ' on ' + JSON.stringify([c.screen(), sink.rendered?.controls.map(t=>[t.id,t.enabled,t.unseen,t.hit])]));
    return matches[0]!;
  };
  const log = (at: string, data: unknown) => console.log('route12123', JSON.stringify({mixed,ticks,at,data}));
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
      c.layout().widthPx,c.layout().heightPx,keyIntent('F13','page',false,c.bindings())])
      .toEqual(['title',null,100,'ipad',true,1,1024,768,null]);
    if(mixed) for(const type of ['keydown','keyup']){
      let reads=0;
      const e = Object.assign(new Event(type,{cancelable:true}),{
        key:'F13', keyCode:124, which:124, repeat:false, altKey:false, ctrlKey:false, metaKey:false, shiftKey:false,
      });
      Object.defineProperties(e,{code:{get(){ reads++; return 'F13'; }}, timeStamp:{value:time+(type==='keydown'?.25:.75)}});
      win.dispatchEvent(e);
      log(type,{reads,prevented:e.defaultPrevented,screen:c.screen().id});
      expect(reads).toBeGreaterThan(0);
      expect(e.defaultPrevented).toBe(false);
    }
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
    await tap('setting:text_size_pct:more',[918,554]);
    expect(c.store.textSizePct()).toBe(pct);
    await tap('back',[78,147]);
    expect([c.screen().id,c.store.textSizePct()]).toEqual(['title',125]);
    const ride = point('menu.title.ride',[252,326]);
    start(ride);
    frame();
    end(ride);
    for(let n=0;n<handLimit();n++){
      if(c.asking() || game.world().entering) await game.draw();
      frame();
      const s=c.state(), h=s?.run.overlay;
      if(h?.kind==='hand' && c.ui().handMoment?.name==='rest' && s!.run.gateTick>=h.inputFrom) break;
      if(s?.run.pause || s?.run.end) throw new Error('ride interrupted');
    }
    const state=c.state()!, h=state?.run.overlay;
    if(h?.kind!=='hand') throw new Error('no earned hand');
    const seen = () => (c.ui().lessonsSeen??[]).filter(k=>pair.includes(k));
    const kept = () => saves.account().first_ride.filter(k=>pair.includes(k));
    const picks = () => c.replay()!.inputs.filter(i=>i.type==='pick'||i.type==='reroll');
    const take = () => snapshot(sink.rendered!,c.layout().safe,1);
    const trace = (at:string) => {
      const page=take(), m=c.ui().handMoment;
      log(at,{G:state.run.gateTick,T:state.clock.tick,phase:m?.name,step:m?.step,device:c.ui().lesson?.device,
        printed:page.printed,visible:page.visible,paired:c.handSubmittedPair(),seen:seen(),kept:kept(),
        labels:page.labels,faces:page.faces,lance:page.lance,rank:page.rank,actions:picks()});
      return page;
    };
    expect([h.handNo,h.level,h.cards.map(x=>x.item),state.clock.tick,c.ui().handMoment?.name,
      c.store.textSizePct(),c.layout().pxPerUnit]).toEqual([1,2,deal,621,'rest',125,1]);
    trace('first rest');
    for(let i=0;i<3;i++) frame();
    const rest=trace('settled rest'), count=state.stats.cards;
    expect(rest.slots).toHaveLength(12);
    expect(rest.lance).toHaveLength(1);
    const source=rest.lance[0]!.box, home=[62,108,36,36];
    const fly=ticksOf(settingNumber('level_up_choice_fly_from_s'));
    const land=ticksOf(settingNumber('level_up_choice_fly_from_s')+settingNumber('level_up_choice_fly_s'));
    const fall=ticksOf(settingNumber('level_up_choice_fall_s'));
    const steps=ticksOf(settingNumber('level_up_choice_s'));
    expect([fly,land,steps]).toEqual([8,23,24]);
    const labels:string[]=[], cue:string[]=[], observed:number[]=[];
    function checkLabels(p:typeof rest, at:string, n:number) {
      const names=(n<fall ? deal : deal.slice(0,1)).map(k=>'card '+k);
      if(p.labels.length!==names.length || p.faces.length!==names.length ||
        !p.faces.every((f,i)=>f.name===names[i] && f.rim===1 && !f.interior)) labels.push(at+':'+p.labels.length);
    }
    checkLabels(rest,'rest',-1);
    const card=point('card:0');
    expect(find('card:0').name).toBe('card knight_lance');
    start(card);
    frame();
    trace('held');
    const gate=state.run.gateTick;
    end(card);
    for(let i=0;i<=steps;i++){
      frame(i===0?ticks:1);
      if(c.screen().id==='hud') break;
      const m=c.ui().handMoment;
      if(m?.name!=='choice'||m.step==null) throw new Error('no choice at '+i);
      const n=m.step, p=trace('choice');
      observed.push(n);
      checkLabels(p,String(n),n);
      if(n<fly) continue;
      const t=(n-fly)/(land-fly),u=t*t*(3-2*t);
      const goal=home.map((v,k)=>source[k]!*(1-u)+v*u);
      if(p.lance.length!==2 || !p.lance.some(a=>a.bright && near(a.box,goal))) cue.push(n+':'+p.lance.length);
    }
    const hud=trace('first HUD');
    log('summary',{observed,labels,cue,grant:state.build.weapons.map(w=>[w.item,w.rank]),
      slots:hud.slots,cardCount:state.stats.cards,gate,lessons:[rest.visible,seen(),kept()]});
    expect.soft(observed).toEqual(Array.from({length:steps-ticks+1},(_,i)=>i+ticks-1));
    expect.soft([c.screen().id,state.run.overlay,picks(),state.build.weapons.map(w=>[w.item,w.rank]),state.stats.cards,
      state.clock.tick,hud.lance,hud.rank]).toEqual(['hud',null,[{type:'pick',position:0,tick:gate}],
      [['greatsword',1],['knight_lance',1]],count+1,622,[{box:home,bright:true}],
      ['diamond filled',...Array(4).fill('diamond empty')]]);
    expect.soft(labels,'one New on each visible card (step:count)').toEqual([]);
    expect.soft(cue,'one separate full-alpha Lance to W2 (step:icon count)').toEqual([]);
  } finally {
    game.destroy();
    sink.shown=sink.rendered=null;
    vi.unstubAllGlobals();
  }
});
