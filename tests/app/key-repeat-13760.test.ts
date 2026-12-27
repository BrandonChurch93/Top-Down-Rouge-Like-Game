// 037 rules 10–12, 065 rules 3–4. Unlike 13704, let the held key repeat
// during the press and during the actual choice. Observe the same renderer
// boundary as 13704; the app owns every input, deal, clock, award and draw.
import { RIDES_REAL_LOOP_MS } from './hand-head';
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

const second = ['thunder_bell', 'iron_bulwark', 'longbow'];
const routes = ['down', 'choice', 'both', 'fresh', 'foreign', 'released', 'shift', 'ctrl', 'cancel'] as const;
type Route = typeof routes[number];

for (const pct of [125, 150]) {
  for (const route of routes) {
    if (pct === 150 && !['down', 'choice', 'both'].includes(route)) continue;
    it('Face ' + pct + ' KeyA: ' + route, () => ride(pct, route), RIDES_REAL_LOOP_MS);
  }
}

async function ride(pct: number, route: Route) {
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
  const key = (code: string, type = 'keydown', repeat = false, shiftKey = false, ctrlKey = false) =>
    win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat, shiftKey, ctrlKey }));
  const pointer = (kind: 'move' | 'down' | 'up' | 'cancel', x: number, y: number, held = false) => {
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
          c.ui().lesson?.device]).toEqual([no, 1, no === 1 ? first : second, no - 1, false, 1, pct, false, 'keys']);
        expect(hand.cards.every(k => k.isNew && k.rank === 1 && !k.held)).toBe(true);
        return state;
      }
      throw Error('Missing earned hand ' + no);
    };
    const flyFrom = settingNumber('level_up_choice_fly_from_s');
    const fly = ticksOf(flyFrom), land = ticksOf(flyFrom + settingNumber('level_up_choice_fly_s'));
    expect([fly, land]).toEqual([8, 23]);
    const faults: string[] = [];
    const earned = ['greatsword'];
    const travel = route === 'both' && pct === 125;
    // Earn the next hand with the same build, releasing A before combat.
    // H2 is not allowed to inherit H1's steering exception.
    const last = pct === 150 && (route === 'both' || route === 'choice') ? 2 : 1;
    for (let no = 1; no <= last; ++no) {
      const state = await reach(no), tick = state.clock.tick, prior = picks();
      const ids = no === 1 ? first : second, pos = no === 1 ? 1 : 0, id = ids[pos], art = itemAddress(id);
      const before = earned.map(k => [k, 1]);
      const gear = () => state.build.weapons.map(w => [w.item, w.rank]);
      const credit = pair.slice(0, no - 1);
      expect([gear(), seen(), prior.length]).toEqual([before, credit, no - 1]);
      for (let i = 0; i < span; ++i) {
        expect(c.ui().handMoment).toMatchObject({ name: 'entrance', step: i, steps: span });
        frame();
      }
      expect(c.ui().handMoment?.name).toBe('rest');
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
      expect(rack[no].name).toBe('weapon slot ' + (no + 1));
      const slot = homes[no];
      const slotInk = () => sink.rendered!.items.filter(k => k.kind !== 'text' && visible(k)
        && k.piece?.part === 'pips' && k.piece.state === 'diamond filled' && inside(k.rect,slot)).length;
      const steering = no === 1 || route === 'both';
      if (steering) key('KeyA');
      frame();
      const x = travel ? 374 : cx(owner()!.drawn), y = travel ? 230 : cy(owner()!.drawn);
      const endX = travel ? 592 : x, endY = travel ? 402 : y;
      const target = ['card:' + pos];
      pointer('move', x, y);
      frame();
      expect(hits(x, y)).toEqual(target);
      expect(pictures()).toHaveLength(1);
      const origin = pictures()[0].rect;
      expect(inside(origin, owner()!.drawn)).toBe(true);
      expect(pointer('down', x, y)).toBe(true);
      frame();
      const repeat = () => expect(key('KeyA', 'keydown', true)).toBe(false);
      if (route === 'down' || route === 'both' || route === 'cancel') repeat();
      if (travel) for (let i = 1; i <= 3; ++i) {
        const px = x + (endX - x) * i / 3, py = y + (endY - y) * i / 3;
        expect(hits(px, py)).toEqual(target);
        pointer('move', px, py, true);
        frame();
      }
      frame();
      expect([hits(endX, endY), c.ui().handMoment?.name, state.stats.cards, picks(), gear(), slotInk()])
        .toEqual([target, 'rest', no - 1, prior, before, 0]);
      expect(pictures().map(k => k.rect)).toEqual([origin]);
      const gate = state.run.gateTick;
      if (route === 'cancel') {
        pointer('cancel', endX, endY);
        repeat();
      }
      pointer('up', endX, endY);
      if (route === 'cancel') {
        for (let step = 0; step <= choice; ++step) frame();
        expect([c.ui().handMoment?.name, state.stats.cards, picks(), gear(), seen(), slotInk()])
          .toEqual(['rest', 0, [], before, [], 0]);
        return;
      }

      const trace = [];
      for (let step = 0; step < choice; ++step) {
        if (step === 10 && steering) {
          if (route === 'choice' || route === 'both') repeat();
          if (route === 'fresh') key('KeyA');
          if (route === 'foreign') {
            key('KeyD', 'keydown', true);
            key('KeyD', 'keyup'); // Restore the sole steer before the next paint.
          }
          if (route === 'released') {
            key('KeyA', 'keyup');
            repeat();
            key('KeyA', 'keyup');
          }
          if (route === 'shift') key('KeyA', 'keydown', true, true);
          if (route === 'ctrl') expect(key('KeyA', 'keydown', true, false, true)).toBe(true);
        }
        frame();
        const m = c.ui().handMoment!;
        expect([m.name, m.step, m.chosen, m.by, m.before?.map(k => k.item), state.clock.tick,
          state.run.gateTick, state.stats.cards, picks(), gear(), seen(), slotInk()])
          .toEqual(['choice', step, pos, 'pick', ids, tick, gate, no - 1, prior, before, credit, 0]);
        expect(m.parts.flight).toBe(step >= fly && step < land ? (step - fly) / (land - fly) : null);
        trace.push({ step, images: pictures(), light: m.parts.cards[pos].light });
      }
      if (steering && last === 2) key('KeyA', 'keyup');
      frame();
      earned.push(id);
      expect([c.screen().id, state.run.overlay, state.clock.tick, state.stats.cards, picks(), gear(), state.build.relics])
        .toEqual(['hud', null, tick + 1, no, [...prior, { type: 'pick', position: pos, tick: gate }],
          earned.map(k => [k, 1]), []]);
      const due = pct === 125 || no === 2 ? pair : [FIRST_CARD];
      expect(seen().slice().sort()).toEqual(due.slice().sort());
      expect(saves.account().first_ride.filter(k => pair.includes(k)).sort()).toEqual(due.slice().sort());
      expect(pictures()).toHaveLength(1);
      const end = pictures()[0].rect;
      expect([coords(end), inside(end, slot), slotInk(), pictures()[0].alpha])
        .toEqual([[no === 1 ? 52 : 91, 66, 30, 30], true, 1, 1]);
      // A fresh (not repeated) KeyA switches back to keys. PC125's
      // independent keyboard projection delivers the same single flyer.
      const preserve = no === 1 ? ['down', 'choice', 'both', 'fresh'].includes(route) : !steering;
      // Stock may animate independently. A canceled projection must not
      // retain this route's extra settled copy on the last choice step.
      if (!preserve) expect(trace[land].images.some(k => same(k.rect, end))).toBe(false);
      for (const { step, images, light } of trace) {
        if (!preserve && (no === 2 || step >= 10)) continue;
        const [source, cue] = images;
        const label = 'H' + no + ' C' + step;
        if (!source || !same(source.rect, origin) || !near(source.alpha, light))
          faults.push(label + ' source');
        if (images.length !== (step < fly ? 1 : 2)) faults.push(label + ' copies ' + images.length);
        if (step < fly || !cue) continue;
        const u = (step - fly) / (land - fly), f = u * u * (3 - 2 * u);
        if (cue.order <= source.order || cue.alpha !== 1 || cue.dark || cue.fit !== 'contain'
          || !coords(cue.rect).every((n, i) => near(n, coords(origin)[i] + f * (coords(end)[i] - coords(origin)[i]))))
          faults.push(label + ' flyer');
      }
      console.log('13760', JSON.stringify({ pct, route, no, x, y, endX, endY, gate, tick, origin,
        copies: trace.map(k => k.images.length), last: trace[land].images, end, picks: picks(), faults }));
    }
    expect(c.replay()!.inputs.filter(i => i.type === 'face')).toEqual([]);
    expect(faults).toEqual([]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}
