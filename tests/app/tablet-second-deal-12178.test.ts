// 12178: Check the second earned entrance at the submission boundary, not the pre-paint page.
// Keep the C12 title/settings fixtures, stage doubles and clock. No seed, credit, device or queue injection.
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
    bulwark: icons('iron_bulwark'), lance: icons(deal[0]!), faces, labels: labels.map(i => flat(i.rect)),
    visible, printed: pair.flatMap(key => wordsOf(key).map(() => key)),
    hits: targets.map(t => ({ id: t.id, enabled: t.enabled, min: Math.min(t.hit.width, t.hit.height) / dpr })) };
}



it.each([{mixed:true,ticks:1},{mixed:true,ticks:4},{mixed:false,ticks:1}])(
 'hands off after paid Bulwark: F13=$mixed, entrance batch=$ticks', async ({mixed,ticks}) => {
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
  const log = (at: string, data: unknown) => console.log('route12178', JSON.stringify({mixed,ticks,at,data}));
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
    for(const y of [590,554,510,460,408,368,350]){emit('pointermove',[305,y]);frame();}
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

    const offered = () => {
      const h = c.state()?.run.overlay;
      return h?.kind === 'hand' ? h : null;
    };
    const seen = () => (c.ui().lessonsSeen ?? []).filter(k=>pair.includes(k));
    const kept = () => saves.account().first_ride.filter(k=>pair.includes(k));
    const shot = () => snapshot(sink.rendered!,c.layout().safe,1);
    const receipt = () => ({paired:c.handSubmittedPair(),seen:seen(),kept:kept()});
    const actions = () => c.replay()!.inputs.filter(a=>a.type==='pick'||a.type==='reroll'||a.type==='steer');
    const firstInk: number[][] = [], secondSteps: number[] = [];
    const duplicates: string[] = [], upgrade: number[] = [];
    const byColumn = (r:Rect) => Math.floor((r.x+r.width/2)/ (canvas.width/3));
    const tiny = (r:Rect) => flat(r).map(n=>Math.round(n*1000)/1000);
    const direct = (page:Composed) => {
      const hand=offered(), moment=c.ui().handMoment, state=c.state();
      if(!hand || !moment || !state || !['entrance','rest'].includes(moment.name)) return;
      const safe=c.layout().safe;
      const labels=page.items.flatMap((it,i)=>{
        if(it.kind!=='text'||it.text!=='New'||it.sizePx<=0||it.color.alpha*it.alpha<=0) return [];
        const b=it.rect;
        const safeBox=inside(b,safe) && (!it.clip||inside(b,it.clip));
        const later=page.items.slice(i+1).filter(x=>covers(x,b));
        const unobstructed=safeBox && !later.length && !it.ends && !it.fade && !it.turn && (it.fit??1)>=1;
        return [{col:byColumn(b),box:tiny(b),size:it.sizePx,a:it.color.alpha*it.alpha,
          color:it.color,fit:it.fit??1,unobstructed,safeBox,
          overlap:later.map(v=>v.kind==='text'?v.text:v.piece?.part??v.art?.address??v.kind)}];
      });
      const columns=hand.cards.map((card,i)=>{
        const icon=page.items.find(v=>v.kind!=='text' && v.art?.address===itemAddress(card.item!) &&
          v.rect.y>200 && byColumn(v.rect)===i && v.alpha>0);
        const clear=labels.filter(l=>l.col===i && l.unobstructed);
        return {item:card.item,isNew:card.isNew,icon:icon?tiny(icon.rect):null,count:clear.length,
          rim:clear.filter(l=>icon&&l.box[1]!<icon.rect.y).length,
          body:clear.filter(l=>icon&&l.box[1]!>=icon.rect.y).length};
      });
      if(hand.handNo===1) {
        if(hand.op===1 && moment.name==='entrance') firstInk.push([moment.step!,labels.length,...columns.map(k=>k.count)]);
        return;
      }
      const p=snapshot(page,safe,1);
      const n=moment.step;
      if(moment.name==='entrance'&&n!==null) secondSteps.push(n);
      const at=moment.name+':'+n;
      log('submission',{at,render:sink.renders,time,T:state.clock.tick,G:state.run.gateTick,
        labels,columns,faces:p.faces,printed:p.printed,visible:p.visible,...receipt(),w2:p.bulwark,rank:p.rank});
      for(const [i,col] of columns.entries()){
        if(!col.isNew && col.count) upgrade.push(n??-1);
        if(col.icon&&col.isNew&&col.count>1) duplicates.push(at+':'+i+':'+col.item+':'+col.count);
      }
    };
    sink.inspect=direct;
    for(let n=0;n<handLimit();n++){
      if(c.asking() || game.world().entering) await game.draw();
      frame();
      if(offered()?.handNo===1&&c.ui().handMoment?.name==='rest'&&c.state()!.run.gateTick>=701) break;
      if(c.state()?.run.pause || c.state()?.run.end) throw new Error('first hand not earned');
    }
    const s=c.state()!, one=offered()!, first=shot(), initial=s.stats.cards;
    log('control',{firstInk,initial,deal:one.cards,G:s.run.gateTick,T:s.clock.tick,
      faces:first.faces,visible:first.visible,...receipt()});
    expect([one.handNo,one.level,one.op,s.clock.tick,one.cards.map(x=>x.item),s.charges.reroll])
      .toEqual([1,2,1,621,deal,1]);
    expect(firstInk.length).toBeGreaterThan(0);
    expect(firstInk.every(v=>v[1]!<=3&&v.slice(2).every(k=>k<=1))).toBe(true);
    expect(first.faces.map(x=>[x.rim,x.interior])).toEqual([[1,0],[1,0],[1,0]]);
    const firstDue=mixed?[FIRST_CARD]:pair;
    expect([first.visible,seen(),kept(),c.handSubmittedPair()]).toEqual([firstDue,[],[],!mixed]);
    const spend=s.run.gateTick;
    const rr=point('run.card.tool_reroll',[386,695.25]);
    start(rr); end(rr);
    frame(ticks===1?1:2);
    log('swap',{G:s.run.gateTick,T:s.clock.tick,step:c.ui().handMoment?.step,actions:actions()});
    for(let i=0;i<120 && (s.run.gateTick<774 || c.ui().handMoment?.name!=='rest');i++) frame();
    const replacement=shot();
    log('replacement',{G:s.run.gateTick,T:s.clock.tick,offers:one.cards,faces:replacement.faces,
      printed:replacement.printed,visible:replacement.visible,...receipt(),actions:actions()});
    expect([one.op,one.cards.map(x=>x.item),s.clock.tick,s.charges.reroll,actions()])
      .toEqual([2,['iron_bulwark','longbow','spiked_flail'],621,0,[{type:'reroll',tick:spend}]]);
    expect(replacement.faces.map(x=>[x.rim,x.interior])).toEqual([[1,0],[1,0],[1,0]]);
    expect(find('card:0').name).toBe('card iron_bulwark');
    const pick=s.run.gateTick, card=point('card:0');
    start(card); end(card);
    const steps=ticksOf(settingNumber('level_up_choice_s'));
    for(let i=0;i<steps;i++) frame();
    frame();
    const hud=shot(), paid=[{type:'reroll',tick:spend},{type:'pick',position:0,tick:pick}];
    log('hud',{G:s.run.gateTick,T:s.clock.tick,actions:actions(),rank:hud.rank,w2:hud.bulwark,...receipt()});
    expect([s.clock.tick,s.stats.cards,s.build.weapons.map(w=>[w.item,w.rank]),s.charges.reroll,
      actions(),hud.bulwark,c.screen().id]).toEqual([622,initial+1,[['greatsword',1],['iron_bulwark',1]],0,
      paid,[{box:[62,108,36,36],bright:true}],'hud']);
    for(let n=0;n<handLimit()&&!s.run.overlay&&!s.run.end&&!s.run.pause;n++) frame();
    const h=offered();
    log('second',{T:s.clock.tick,G:s.run.gateTick,hand:h,actions:actions(),...receipt()});
    expect([s.clock.tick,h?.handNo,h?.level,h?.op,h?.cards.map(x=>[x.item,x.isNew,x.rank])])
      .toEqual([1398,2,3,1,[['censer',true,1],['iron_bulwark',false,2],['longbow',true,1]]]);
    // Reproduce the nonuniform entrance cadence seen on the device, without requesting extra paints.
    const deltas=[3,2,4,2,4,3,4,5,2,4,3,4,1,6,4];
    for(let n=0;n<100 && c.ui().handMoment?.name!=='rest';n++) frame(ticks===1?1:deltas[n]??1);
    for(let i=0;i<3;i++)frame();
    const rest=shot();
    sink.inspect=null;
    await saves.retry();
    log('summary',{T:s.clock.tick,G:s.run.gateTick,phase:c.ui().handMoment?.name,
      secondSteps,duplicates,upgrade,printed:rest.printed,visible:rest.visible,...receipt(),actions:actions(),
      w2:rest.bulwark,rank:rest.rank,faces:rest.faces});
    expect.soft(secondSteps).toEqual(ticks===1?Array.from({length:48},(_,i)=>i):[0,3,5,9,11,15,18,22,27,29,33,36,40,41,47]);
    expect.soft([s.clock.tick,c.ui().handMoment?.name,actions(),s.stats.cards,s.charges.reroll])
      .toEqual([1398,'rest',paid,initial+1,0]);
    expect.soft(rest.bulwark.filter(i=>i.bright&&i.box[1]===108)).toEqual([{box:[62,108,36,36],bright:true}]);
    expect.soft([rest.printed,rest.visible,seen(),kept(),c.handSubmittedPair()])
      .toEqual([mixed?[CARD_TOOLS]:[],mixed?[CARD_TOOLS]:[],firstDue,firstDue,false]);
    expect.soft(rest.faces.map(x=>[x.rim,x.interior])).toEqual([[1,0],[0,0],[1,0]]);
    expect.soft(upgrade,'rank upgrade never says New').toEqual([]);
    expect(duplicates,'only one unobstructed New per exposed new second-hand card').toEqual([]);
  } finally {
    sink.inspect=null;
    game.destroy();
    sink.shown=sink.rendered=null;
    vi.unstubAllGlobals();
  }
});
