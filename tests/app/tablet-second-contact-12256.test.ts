// 12256: paid first hand, then a real second contact. Boundary fixtures from 12178;
// input, app clock, save, core, binding and final submitted composition are the game's.
import type { Item } from '../../src/ui/compose';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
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

const sink = vi.hoisted(() => ({ renders: 0, shown: null as Composed | null, rendered: null as Composed | null }));
vi.mock('../../src/core/renderer', () => ({
  createStage: async () => ({
    renderer: { resize() {}, render() { sink.renders++; sink.rendered = sink.shown; }, destroy() {} },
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



const near = (a: number[], b: number[]) => a.length === b.length && a.every((v,i) => Math.abs(v-b[i]!) < 1e-5);
const pip = ['diamond filled', ...Array(4).fill('diamond empty')];
const homes = [[14,108,36,36], [62,108,36,36], [110,108,36,36]];
const names = ['greatsword','iron_bulwark','censer'];
const slots = Array.from({ length: 12 }, (_,i) => [10+48*(i%6), i<6 ? 104 : 154, 44, 44]);

function readPage({items}: Composed, safe: Rect) {
  const clear = (i: Item) => inside(i.rect,safe) && (!i.clip || inside(i.rect,i.clip));
  const art = (id: string) => items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.art?.address === itemAddress(id)
    ? [{ box: flat(i.rect), alpha: i.alpha, bright: i.alpha === 1 && !i.art.darken && i.art.fit === 'contain' && clear(i) }] : []);
  const ink = items.flatMap((i,n) => i.kind === 'text' && i.alpha*i.color.alpha > 0 && i.sizePx > 0 ? [{
    text: clean(i.text), box: i.rect, alpha: i.alpha*i.color.alpha,
    clear: clear(i) && !i.fade && !i.turn && !i.ends && (i.fit ?? 1) >= 1
      && !items.slice(n+1).some(other => covers(other,i.rect)),
  }] : []);
  const pieces = (part: string) => items.flatMap(i =>
    i.kind !== 'text' && i.piece?.part === part && i.alpha > 0 && clear(i) ? [i] : []);
  const rack = pieces('slot.hud').map(s => ({
    box: flat(s.rect), alpha: s.alpha,
    rank: pieces('pips').filter(i => inside(i.rect,s.rect)).map(i => i.piece?.state),
    icons: items.flatMap(i => i.kind !== 'text' && i.art && i.alpha > 0 && inside(i.rect,s.rect) ? [i.art.address] : []),
  }));
  return { ink, rack, art };
}

it.each([1,4])('earned second Censer: touch, held batch %i', async batch => {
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
  const log = (at: string, data: unknown) => console.log('contact12256', JSON.stringify({batch,at,data}));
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
    if (wanted && p !== wanted) throw new Error("Contact outside " + id);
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
    const actions = () => c.replay()!.inputs.filter(a => ['steer','reroll','pick','banish','hold','skip'].includes(a.type));
    const page = () => readPage(sink.rendered!,c.layout().safe);
    for (let n=0; n<handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      if (offered() && c.ui().handMoment?.name === 'rest') break;
      if (c.state()?.run.pause || c.state()?.run.end) throw new Error('first ride interrupted');
    }
    const s = c.state()!, count = s.stats.cards;
    const gate = () => s.run.gateTick;
    const until = (goal: number) => {
      for (let n=0; gate()<goal && n<120; n++) frame();
      expect([gate(),c.ui().handMoment?.name]).toEqual([goal,'rest']);
    };
    const build = () => s.build.weapons.map(w => [w.item,w.rank,w.since]);
    const grant = [['greatsword',1,0],['iron_bulwark',1,621],['censer',1,1398]];
    const first = [{type:'reroll',tick:649},{type:'pick',tick:680,position:0}];
    const final = [...first,{type:'pick',tick:1491,position:0}];
    const fly = settingNumber('level_up_choice_fly_from_s');
    const launch = ticksOf(fly), land = ticksOf(fly + settingNumber('level_up_choice_fly_s'));
    const steps = ticksOf(settingNumber('level_up_choice_s')), fall = ticksOf(settingNumber('level_up_choice_fall_s'));
    expect([launch,land,steps,fall]).toEqual([8,23,24,9]);
    until(647);
    expect([s.clock.tick,offered()?.cards.map(x=>x.item),s.charges.reroll,actions(),c.handSubmittedPair()])
      .toEqual([621,deal,1,[],true]);
    const rr = point('run.card.tool_reroll',[77,680]);
    start(rr); frame(); frame(); end(rr);
    expect([gate(),actions()]).toEqual([649,[]]);
    until(677);
    expect([s.clock.tick,offered()?.cards.map(x=>x.item),s.charges.reroll,actions()])
      .toEqual([621,['iron_bulwark','longbow','spiked_flail'],0,first.slice(0,1)]);
    const iron = point('card:0',[181,458]);
    start(iron); frame(); frame(); frame(); end(iron);
    expect(gate()).toBe(680);
    // Positive control: the first choice has its own separate, lit arriving art.
    for (let n=0;n<steps;n++) {
      frame();
      expect(c.ui().handMoment).toMatchObject({name:'choice',step:n,chosen:0});
      if (n===land) expect(page().art('iron_bulwark').some(i=>i.bright && near(i.box,homes[1]!))).toBe(true);
    }
    frame();
    expect([c.screen().id,gate(),s.clock.tick,build(),s.stats.cards,actions(),seen()])
      .toEqual(['hud',681,622,grant.slice(0,2),count+1,first,pair]);
    for (let n=0;n<handLimit() && !s.run.overlay && !s.run.end && !s.run.pause;n++) frame();
    const h = offered();
    expect([h?.handNo,h?.level,h?.op,gate(),s.clock.tick,h?.cards.map(x=>[x.item,x.isNew,x.rank])])
      .toEqual([2,3,1,1457,1398,[['censer',true,1],['iron_bulwark',false,2],['longbow',true,1]]]);
    until(1478);
    const bad = {
      visibleRim: [] as string[], heldBody: [] as string[], choiceBody: [] as string[],
      multiplicity: [] as string[], upgrade: [] as string[], rack: [] as string[],
      separate: [] as number[], opacity: [] as number[], trajectory: [] as number[], arrival: [] as number[],
    };
    const source = page().art('censer');
    expect(source).toEqual([{box:[38,296,88,84],alpha:1,bright:true}]);
    const check = (at: string, step?: number) => {
      const p = page(), pics = p.art('censer'), labels = p.ink.filter(i=>i.text==='New');
      const three = step === undefined || step < fall;
      const expected = three ? [0,2] : [0];
      const col = (b: Rect) => Math.floor((b.x+b.width/2)*3/1024);
      let body = false;
      // Outer columns fall with their own faces. Follow the card top, not the resting Y.
      const columns = expected.map(i => {
        const face = p.art(i===0?'censer':'longbow').find(a=>a.box[1]!>200 && a.box[2]===88);
        if (!face) return false;
        const top = face.box[1]! - 33;
        if (labels.some(l=>col(l.box)===i && l.box.y>=top)) body = true;
        return labels.filter(l=>col(l.box)===i && l.clear && l.box.y<top && l.box.y+l.box.height>top
          && Math.abs(l.alpha-face.alpha)<1e-6).length===1;
      });
      if (columns.some(ok=>!ok)) bad.visibleRim.push(at);
      if (labels.length!==expected.length || expected.some(i=>labels.filter(l=>col(l.box)===i).length!==1))
        bad.multiplicity.push(at);
      if (body)
        (step===undefined ? bad.heldBody : bad.choiceBody).push(at);
      const rank = p.ink.filter(i=>i.text==='Rank 1 to 2' && col(i.box)===1 && i.clear);
      if (rank.length!==Number(three) || labels.some(l=>col(l.box)===1)) bad.upgrade.push(at);
      const occupied = p.rack.slice(0,2).every((slot,i)=>slot.icons.length===1 && slot.icons[0]===itemAddress(names[i]!)
        && JSON.stringify(slot.rank)===JSON.stringify(pip) && p.art(names[i]!).some(a=>a.bright && near(a.box,homes[i]!)));
      // W3 has no seated child or pips. A moving overlay may overlap W3 before landing.
      const empty = p.rack[2]?.rank.length===0 && p.rack[2].icons.length<=Number(step!==undefined && step>=launch)
        && p.rack[2].icons.every(id=>id===itemAddress('censer'))
        && !pics.some(a=>near(a.box,homes[2]!) && step!==land);
      if (p.rack.length!==12 || !p.rack.every((r,i)=>r.alpha===1 && near(r.box,slots[i]!)) || !occupied || !empty)
        bad.rack.push(at);
      if (step!==undefined && step>=launch) {
        const t=(step-launch)/(land-launch), u=t*t*(3-2*t);
        const goal=homes[2]!.map((v,k)=>source[0]!.box[k]!*(1-u)+v*u);
        const cue=pics.find(i=>near(i.box,goal)) ?? pics.at(-1);
        if (pics.length!==2) bad.separate.push(step);
        if (!cue?.bright) bad.opacity.push(step);
        if (!cue || !near(cue.box,goal)) bad.trajectory.push(step);
        if (step===land && !pics.some(i=>i.bright && near(i.box,homes[2]!))) bad.arrival.push(step);
      }
      log(at,{G:gate(),T:s.clock.tick,labels:labels.map(i=>[flat(i.box),i.clear,i.alpha]),rank:rank.length,
        flight:c.ui().handMoment?.parts.flight,pics,w3:p.rack[2],actions:actions()});
      expect([s.clock.tick,build(),s.stats.cards,s.charges.reroll,actions(),seen()])
        .toEqual([1398,grant.slice(0,2),count+1,0,first,pair]);
    };
    for (let n=0;n<10;n++) {
      if (n) frame();
      check('passive '+n);
    }
    expect([gate(),kept(),c.ui().handMoment?.name,find('card:0').name])
      .toEqual([1487,pair,'rest','card censer']);
    expect.soft(bad,'passive control').toEqual(Object.fromEntries(Object.keys(bad).map(k=>[k,[]])));
    const censer = point('card:0',[182,441]);
    start(censer);
    for (let n=batch;n<=4;n+=batch) {
      frame(batch);
      expect([gate(),c.ui().handMoment?.name]).toEqual([1487+n,'rest']);
      check('held '+n);
    }
    const before = sink.renders;
    end(censer);
    expect([sink.renders,actions(),gate()]).toEqual([before,first,1491]);
    for (let n=0;n<steps;n++) {
      frame();
      expect(c.ui().handMoment).toMatchObject({name:'choice',step:n,chosen:0,by:'pick'});
      expect(gate()).toBe(1491);
      check('choice '+n,n);
    }
    for (let n=0;n<8;n++) {
      frame();
      const hud=page();
      expect([c.screen().id,s.run.overlay,gate(),s.clock.tick,s.stats.cards,build(),s.charges.reroll,actions(),seen(),kept()])
        .toEqual(['hud',null,1492+n,1399+n,count+2,grant,0,final,pair,pair]);
      for (const [i,id] of names.entries())
        expect(hud.art(id)).toEqual([{box:homes[i],bright:true,alpha:1}]);
      expect(hud.rack.slice(0,3).map(r=>r.rank)).toEqual([pip,pip,pip]);
    }
    log('return',{G:gate(),T:s.clock.tick,actions:actions(),build:build(),bad});
    for (const [issue,frames] of Object.entries(bad)) expect.soft(frames,issue).toEqual([]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
