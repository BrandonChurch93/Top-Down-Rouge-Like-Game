// 12129's same-time callback is not due and draws nothing. A later, due
// picture can still have zero simulation ticks. Inspect that submission,
// not the cached picture or a forced draw. Host boundaries follow 12183.
import { keyIntent } from '../../src/app/inputs/keyboard';
import type { Item } from '../../src/ui/compose';
import { words } from '../../src/ui/words';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { PANE } from '../../src/ui/binders/hand-detail';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';
import type { Rect } from '../../src/ui/window-rule';

const sink = vi.hoisted(() => ({ renders: 0, waits: 0, shown: null as Composed | null, rendered: null as Composed | null }));
vi.mock('../../src/core/renderer', () => ({
  createStage: async () => ({
    renderer: { resize() {}, render() { sink.renders++; sink.rendered = sink.shown; }, destroy() {} },
    context: { lost: () => false, losses: () => 0, onChange() {} },
    gl: { isContextLost: () => false },
  }),
  finish() { sink.waits++; },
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

function snapshot({ items, controls }: Composed, safe: Rect) {
  const clear = (i: Composed['items'][number]) => inside(i.rect, safe) && (!i.clip || inside(i.rect, i.clip));
  const pieces = (part: string) => items.flatMap(i => i.kind !== 'text' && i.piece?.part === part && i.alpha > 0 ? [i] : []);
  const slots = pieces('slot.hud');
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
  const plates = pieces('plate.lesson').filter(clear);
  const visible = pair.flatMap(key => wordsOf(key).filter(i => clear(i)
    && plates.filter(p => inside(i.rect, p.rect)).length === 1
    && !items.slice(items.indexOf(i) + 1).some(v => covers(v, i.rect))).map(() => key));
  const heading = items.flatMap(i => i.kind === 'text' && i.alpha > 0 && i.text === 'LEVEL UP' ? [flat(i.rect)] : []);
  return { slots: slots.map(i => flat(i.rect)), heading, faces, labels: labels.map(i => flat(i.rect)),
    visible, printed: pair.flatMap(key => wordsOf(key).map(() => key)) };
}

it.each(['due lift', 'advancing lift', 'cancel', 'miss'])('mixed Reroll release: %s', async route => {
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
  let next!: FrameRequestCallback, time = 4000;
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

  // frame-clock begins with a zero frame AFTER the first land picture's
  // wait. Place its origin at 5200 ms, then use picture * 1000 / 60
  // (tools/rates.mjs), not cumulative 16.667 ms additions. Only count
  // finish calls inside the clock callback, never those of game.draw().
  let picture: number | null = null;
  const frame = () => {
    const n = sink.renders, waits = sink.waits;
    if (picture === null) time += 1000 / 60;
    else {
      picture++;
      const offset = picture >= 989 || (route === 'advancing lift' && picture >= 986) ? .25 : 0;
      const at = picture * 1000 / 60 + offset;
      if (!(at > time)) throw new Error('Nonmonotone fixture clock');
      time = at;
    }
    next(time);
    if (c.halted() || sink.renders === n) throw new Error('Lost the live submit');
    if (sink.waits !== waits) {
      if (picture !== null) throw new Error('Ride clock restarted');
      picture = 311;
    }
  };
  const find = (id: string, enabled = true) => {
    const matches = sink.rendered!.controls.filter(t => !t.unseen && t.id === id && t.name !== PANE);
    if (matches.length !== 1 || matches[0]!.enabled !== enabled) throw new Error('Missing live target ' + id);
    return matches[0]!;
  };

  const log = (at: string, data: unknown) => console.log('reroll-release', JSON.stringify({route,at,data}));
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
    await tap('setting:card_input_delay_s:more');
    expect(c.store.cardInputDelayS()).toBe(.50);
    await tap('menu.settings.group_display');
    down([305,602]); frame();
    for(let i=1;i<=6;i++){ emit('pointermove',[305,602-i*42]); frame(); }
    up([305,350]);
    await settle();
    await tap('setting:text_size_pct:more');
    await tap('back');
    expect([c.screen().id,c.store.textSizePct(),c.options().cardInputDelayS]).toEqual(['title',pct,.50]);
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
    const gate = () => state.run.gateTick;
    const items = () => h.cards.map(card => card.item);
    const seen = () => [c.ui().lessonsSeen ?? [], saves.account().first_ride].map(a => a.filter(k => pair.includes(k)));
    const actions = () => c.replay()!.inputs.filter(i => i.type === 'pick' || i.type === 'reroll');
    const charges = { ...state.charges }, paid = { ...charges, reroll: 0 };
    const build = () => [state.clock.tick, state.stats.cards, state.build.weapons, state.build.relics];
    const base = structuredClone(build());
    const take = () => snapshot(sink.rendered!, c.layout().safe);
    const replacement = ['iron_bulwark', 'longbow', 'spiked_flail'];
    const success = route === 'due lift' || route === 'advancing lift';
    const errors: unknown[] = [];
    expect([c.store.setting('frame_cap'), h.handNo, h.level, h.op, h.inputFrom, gate(), state.clock.tick, charges.reroll,
      items(), h.cards.map(k => k.isNew)]).toEqual([60,1,2,1,650,651,621,1,deal,[true,true,true]]);
    for (let i = 0; i < 3; i++) frame();
    const rest = take();
    const boxes = [24,354,684].map(x => [x,309.5,316,355]);
    expect(rest.slots).toEqual([104,154].flatMap(y => Array.from({ length: 6 }, (_,i) => [10+48*i,y,44,44])));
    expect(rest.heading).toHaveLength(1);
    const inspect = (at: string, expectedGate: number, swap: number | null) => {
      const p = take(), m = c.ui().handMoment;
      const spent = swap !== null;
      const outgoing = spent && swap < 8;
      const cards = spent && !outgoing ? replacement : deal;
      const marks = p.faces.map(f => [f.rim, f.interior]);
      log(at, { picture, time, renders:sink.renders, gate:gate(), tick:state.clock.tick, phase:m?.name, step:m?.step,
        op:h.op, from:h.inputFrom, deal:items(), actions:actions(), charges:state.charges, seen:seen(),
        heading:p.heading, faces:p.faces, labels:p.labels, printed:p.printed, visible:p.visible });
      expect([gate(), m?.name, m?.step, h.op, h.inputFrom, items(), h.cards.map(k => k.isNew)], at)
        .toEqual([expectedGate, spent ? 'swap' : 'rest', swap, spent ? 2 : 1, spent ? 685 : 650,
          spent ? replacement : deal, [true,true,true]]);
      expect([actions(), state.charges, build(), seen()], at)
        .toEqual([spent ? [{type:'reroll',tick:655}] : [], spent ? paid : charges, base, [[],[]]]);
      expect([p.slots, p.heading, p.faces.map(f=>f.box), p.faces.map(f=>f.name)], at)
        .toEqual([rest.slots, rest.heading, boxes, cards.map(name=>'card '+name)]);
      // Outgoing cards keep their geometry but do not carry this 125%
      // caption. Neither printed words nor a due key are saved credit.
      const lesson = outgoing ? [] : [FIRST_CARD];
      expect.soft([p.printed,p.visible], at+' lesson').toEqual([lesson,lesson]);
      if (p.labels.length !== 3 || marks.some(([badge,body]) => badge !== 1 || body !== 0))
        errors.push({ at, G:gate(), count:p.labels.length, badgeBody:marks });
    };

    inspect('ready',654,null);
    const tool = target('run.card.tool_reroll');
    expect(tool).toEqual([386,695.25]);
    down(tool);
    frame();
    expect(time).toBe(985 * 1000 / 60);
    inspect('held',655,null);
    const submits = sink.renders;
    // No intervening move. The first evidence of a miss is the lift.
    up(route === 'miss' ? center(find('card:1').hit) : tool, route === 'cancel');
    expect(sink.renders).toBe(submits);
    frame();
    expect(sink.renders).toBeGreaterThan(submits);
    const advancing = route === 'advancing lift';
    expect(time).toBe(986 * 1000 / 60 + (advancing ? .25 : 0));
    inspect('release',advancing ? 656 : 655,advancing ? 0 : null);
    // Exact cadence: the due zero-step release is followed by a two-step
    // batch (paid swap step 1). The +.25 ms control paid on step 0 instead.
    frame();
    inspect('following picture',success ? 656 : 657,success ? 1 : null);
    frame();
    inspect('next update',success ? 656 : 658,success ? 2 : null);
    // After the witness, a quarter millisecond of phase avoids rounding
    // past intermediate draws. No release may buy a second deal.
    for (let i = 3; i < 15; i++) {
      frame();
      inspect('follow '+i,success ? 656+Math.max(0,i-3) : 656+i,success ? i : null);
    }
    expect(errors, 'exactly one rim New and no body New per exposed fresh offer').toEqual([]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
