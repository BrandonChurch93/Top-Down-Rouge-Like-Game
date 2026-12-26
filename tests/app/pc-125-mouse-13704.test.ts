// 037:4,6,12. A first mouse press after keyboard Ride can still award
// the correct item while omitting its traveler and doubling the New tags.
// Use PC13585's rendering boundary, not a fabricated hand or forced pick.
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { words } from '../../src/ui/words';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed, Item } from '../../src/ui/compose';
import { MOUSE_MODE } from '../../src/app/inputs/mouse';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { itemAddress } from '../../src/ui/item-art';
import { pinnedRect, type Rect } from '../../src/ui/window-rule';
import { loadedLayout } from '../../src/ui/layouts';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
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

const pair = [FIRST_CARD, CARD_TOOLS];
const width = 960, height = 540;
const first = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const cx = (r: Rect) => r.x + r.width / 2;
const cy = (r: Rect) => r.y + r.height / 2;
const coords = (r: Rect) => [r.x, r.y, r.width, r.height];
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
const same = (a: Rect, b: Rect) => coords(a).every((v, i) => near(v, coords(b)[i]));


const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const meets = (a: Rect, b: Rect) => a.x < b.x+b.width && b.x < a.x+a.width
  && a.y < b.y+b.height && b.y < a.y+a.height;

for (const pct of [125, 150]) for (const steering of [false, true]) {
  for (const travel of pct === 125 ? [false, true] : [false]) {
    it('PC' + pct + ' first Blight click steering=' + steering + ' travel=' + travel,
      () => ride(pct, steering, travel), RIDES_REAL_LOOP_MS);
  }
}

async function ride(pct: number, steering: boolean, travel: boolean) {
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: height, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: fine)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width, height, style: {}, clientWidth: width,
    clientHeight: height, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width, height }) });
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

  const frame = () => {
    const n = sink.renders;
    next(time += 16.667);
    if (c.halted() || sink.renders === n) throw new Error('Lost the live submit');
  };
  const key = (code: string, type = 'keydown', repeat = false) =>
    win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat, shiftKey: false }));
  const pointer = (kind: 'move' | 'down' | 'up', x: number, y: number, held = false) => {
    const e = Object.assign(new Event('pointer' + kind, { cancelable: true }), {
      pointerType: 'mouse', pointerId: 1, isPrimary: true, clientX: x, clientY: y,
      movementX: 0, movementY: 0, button: kind === 'move' ? -1 : 0, buttons: kind === 'down' || held ? 1 : 0,
    });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.1 });
    (kind === 'down' ? canvas : win).dispatchEvent(e);
    expect(c.halted()).toBe(false);
    return e.defaultPrevented;
  };
  try {
    game.setTextSize(pct);
    await saves.retry();
    await game.draw();
    frame();
    expect(c.store.setting(MOUSE_MODE)).toBe('face');
    // Title only. No card uses a key to aim, press or release.
    key('Enter');
    key('Enter', 'keyup');

    const span = ticksOf(settingNumber('level_up_input_opens_s'));
    const choice = ticksOf(settingNumber('level_up_choice_s'));
    expect([span, choice]).toEqual([48, 24]);
    const layout = c.layout();
    expect(layout).toMatchObject({ family: 'computer', widthPx: width, heightPx: height, scale: 0.5 });
    const seen = () => (c.ui().lessonsSeen ?? []).filter(k => pair.includes(k));
    const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick');
    const reach = async (no: number) => {
      for (let n = 0; n < handLimit(); n++) {
        if (c.asking() || game.world().entering) await game.draw();
        frame();
        const state = c.state(), hand = state?.run.overlay;
        if (!state || hand?.kind !== 'hand') continue;
        expect([hand.handNo, hand.op, hand.cards.map(k => k.item), state.stats.cards,
          c.window().touch, c.window().deviceScale, c.store.textSizePct(), c.options().reduceMotion,
          c.ui().lesson?.device]).toEqual([no, 1, first, no - 1, false, 1, pct, false, 'keys']);
        expect(hand.cards.every(k => k.isNew && k.rank === 1 && !k.held)).toBe(true);
        return state;
      }
      throw Error('Missing earned hand ' + no);
    };
    const state = await reach(1), tick = state.clock.tick;
    const id = first[1], art = itemAddress(id);

    const mode = { pct, steering, travel };
    const flyFrom = settingNumber('level_up_choice_fly_from_s');
    const fly = ticksOf(flyFrom), land = ticksOf(flyFrom + settingNumber('level_up_choice_fly_s'));
    expect([fly, land]).toEqual([8, 23]);
    for (let i = 0; i < span; ++i) {
      expect(c.ui().handMoment).toMatchObject({ name: 'entrance', step: i, steps: span });
      frame();
    }
    const owner = () => sink.rendered!.controls.find(k => !k.unseen && k.name === 'card ' + id);
    const hits = (x: number, y: number) => sink.rendered!.controls.filter(({hit:r,unseen,enabled}) =>
      !unseen && enabled && x >= r.x && y >= r.y && x < r.x+r.width && y < r.y+r.height).map(k => k.id);
    const visible = (k: Item) => k.alpha > 0 && inside(k.rect,layout.safe) && (!k.clip || inside(k.rect,k.clip))
      && !k.fade && !k.ends && !k.turn;
    const pictures = () => sink.rendered!.items.flatMap((k, order) =>
      k.kind !== 'text' && k.art?.address === art && visible(k)
        ? [{ order, rect: { ...k.rect }, alpha: k.alpha, fit: k.art.fit, dark: k.art.darken }] : []);

    const rack = loadedLayout('hud','hud_wave','computer',pct)!.elements
      .filter(e => /^(weapon|relic) slot [1-6]$/.test(e.name));
    expect(rack).toHaveLength(12);
    const homes = rack.map(k => {
      const [x,y,width,height] = k.box!;
      return pinnedRect(layout,{x,y,width,height},'top_left');
    });
    expect(rack[1].name).toBe('weapon slot 2');
    const slot = homes[1];
    const slotInk = () => sink.rendered!.items.filter(k => k.kind !== 'text' && visible(k)
      && k.piece?.part === 'pips' && k.piece.state === 'diamond filled' && inside(k.rect,slot)).length;
    const moment = () => {
      const m = c.ui().handMoment;
      return { sim:state.clock.tick, gate:state.run.gateTick, cards:state.stats.cards, deal:m?.before?.map(k=>k.item),
        gear:state.build.weapons.map(w => [w.item,w.rank]), picks:picks().map(p => ({...p})),
        name:m?.name, step:m?.step, chosen:m?.chosen, by:m?.by, phase:m?.parts.flight, light:m?.parts.cards[1]?.light };
    };

    const picture = () => {
      const {items,controls} = sink.rendered!;
      const cards = controls.filter(k => !k.unseen && k.id.startsWith('card:'));
      const ink = items.flatMap(k => k.kind !== 'text' && k.alpha > 0 ? [k] : []);
      const lines = items.flatMap(k => k.kind === 'text' && k.alpha*k.color.alpha > 0 && k.sizePx > 0 ? [k] : []);
      const fresh = lines.filter(k => clean(k.text) === clean(words('run.card.badge_new')));
      const slots = ink.filter(k => k.piece?.part === 'slot.hud' || k.piece?.part === 'slot.hud.final');
      const images = pictures(), cue = images[1];
      const labels = ink.filter(k => ['key.square','pill.dark.plain','ribbon.card'].includes(k.piece?.part ?? '')
        && owner() && cx(k.rect) >= owner()!.drawn.x && cx(k.rect) < owner()!.drawn.x + owner()!.drawn.width
        && meets(k.rect,owner()!.drawn));
      const crossed = labels.filter(k => cue && meets(k.rect,cue.rect));
      const over = ink.filter(k => cue && items.indexOf(k) > cue.order && meets(k.rect,cue.rect)
        && !labels.includes(k) && (k.art || k.piece || k.fill?.alpha));
      return { render:sink.renders, target:owner()?.id, hit:owner()?.hit, drawn:owner()?.drawn, images,
        focused:game.focus(), focus:c.ui().handFocus, pips:slotInk(), seen:seen().slice(),
        slots:slots.map(k => k.rect), clear:slots.every(k => visible(k) && k.alpha === 1),
        news:fresh.length, perCard:cards.map(k => [k.name,fresh.filter(t => cx(t.rect) >= k.drawn.x
          && cx(t.rect) < k.drawn.x + k.drawn.width).length]),
        tips:pair.filter(k => lines.some(t => clean(t.text) === clean(words(k))
          && ink.some(i => i.piece?.part === 'plate.lesson' && inside(t.rect,i.rect)))),
        depth:crossed.every(k => items.indexOf(k)>cue!.order) && !over.length,
        crossed:crossed.map(k=>k.piece!.part) };
    };
    const until = (g:number) => {
      for (let i=0; i<1600 && state.run.gateTick<g; i++) frame();
      expect(state.run.gateTick).toBe(g);
    };
    expect(tick).toBe(555);
    until(1248);
    expect(c.ui().handMoment?.name).toBe('rest');
    const rest = picture();
    if (steering) key('KeyA');
    until(1264);
    const x = pct===125 ? 374 : cx(owner()!.drawn), y = pct===125 ? 230 : cy(owner()!.drawn);
    const endX = travel ? 592 : x, endY = travel ? 402 : y;
    pointer('move',x,y);
    until(1275);
    const hover = picture();
    expect(hits(x,y)).toEqual(['card:1']);
    const down = pointer('down',x,y);
    frame();
    const pressed = picture();
    const moves = [];
    if (travel) for (const [i,g] of [1294,1296,1301].entries()) {
      until(g);
      const px = x+(endX-x)*(i+1)/3, py = y+(endY-y)*(i+1)/3;
      expect(hits(px,py)).toEqual(['card:1']);
      pointer('move',px,py,true);
      frame();
      moves.push({g,px,py,...picture()});
    }
    until(1314);
    const held = { ...picture(), hits:hits(endX,endY), ...moment() };
    const gate = held.gate;
    const up = pointer('up',endX,endY);
    console.log('13704 input',JSON.stringify({mode,x,y,endX,endY,rest,hover,down,pressed,moves,held,up}));
    const trace = [];
    for (let step=0; step<choice; ++step) {
      frame();
      trace.push({ ...moment(), ...picture() });
    }
    frame();
    const hud = {screen:c.screen().id,...moment(),slot,...picture()};
    for(const row of trace) console.log('13704 choice',JSON.stringify({mode,...row}));
    console.log('13704 hud',JSON.stringify({mode,hud,inputs:c.replay()!.inputs.slice(-5)}));
    expect([down,held.hits,held.name,held.sim,held.cards,held.picks]).toEqual([true,['card:1'],'rest',tick,0,[]]);
    expect(held.images).toHaveLength(1);
    const origin = held.images[0].rect;
    expect(inside(origin,held.drawn!)).toBe(true);
    expect([hud.screen,state.run.overlay,c.ui().handMoment,hud.sim,hud.cards,hud.picks,hud.gear,state.build.relics]).toEqual(
      ['hud',null,null,tick+1,1,[{type:'pick',position:1,tick:gate}],[['greatsword',1],[id,1]],[]]);
    expect(hud.images).toHaveLength(1);
    const end = hud.images[0].rect;
    expect([coords(end),inside(end,slot),hud.pips,hud.images[0].alpha]).toEqual([[52,66,30,30],true,1,1]);
    expect(hud.slots).toEqual(homes);
    const faults:string[]=[];
    const due = pct === 125 ? pair : [FIRST_CARD];
    const samples = [rest,hover,pressed,...moves,held];
    for(const row of samples) {
      expect(row.target).toBe('card:1');
      if (row.images.length!==1 || !same(row.images[0].rect,origin)) faults.push('rest source '+row.render);
      expect(row.slots).toEqual(homes);
      if (!row.clear || row.seen.length) faults.push('rack/credit '+row.render);
    }
    expect([...new Set([...samples,...trace].flatMap(k=>k.tips))].sort()).toEqual([...due].sort());
    expect(saves.account().first_ride.filter(k=>pair.includes(k)).sort()).toEqual([...due].sort());
    expect(hud.seen.sort()).toEqual([...due].sort());
    for (const [step,row] of trace.entries()) {
      expect([row.name,row.by,row.chosen,row.step,row.sim,row.gate,row.cards,row.picks,row.gear])
        .toEqual(['choice','pick',1,step,tick,gate,0,[],[['greatsword',1]]]);
      const active = step<9 ? first : [id];
      if(row.news!==active.length || JSON.stringify(row.perCard)!==JSON.stringify(active.map(k=>['card '+k,1])))
        faults.push('C'+step+' New '+row.news);
      expect(row.deal).toEqual(first);
      expect(row.slots).toEqual(homes);
      if (!row.clear || !row.depth || row.seen.length) faults.push('C'+step+' rack/occlusion/lesson');
      expect(row.phase).toBe(step >= fly && step < land ? (step-fly)/(land-fly) : null);
      const [source,cue] = row.images;
      if (row.pips || !source || !same(source.rect,origin) || !near(source.alpha,row.light!))
        faults.push('C'+step+' source/pips');
      if (row.images.length !== (step<fly ? 1 : 2)) faults.push('C'+step+' visible count '+row.images.length);
      if (step<fly || !cue) continue;
      const u=(step-fly)/(land-fly), f=u*u*(3-2*u);
      if (cue.order<=source.order || cue.alpha!==1 || cue.dark || cue.fit!=='contain'
        || !coords(cue.rect).every((n,i)=>near(n,coords(origin)[i]+f*(coords(end)[i]-coords(origin)[i]))))
        faults.push('C'+step+' flyer geometry or visibility');
    }

    if (steering) { until(1384); key('KeyA','keyup'); }
    expect(c.replay()!.inputs.filter(i=>i.type==='face')).toEqual([]);
    console.log('13704 verdict',JSON.stringify({mode,faults}));
    expect(faults).toEqual([]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}
