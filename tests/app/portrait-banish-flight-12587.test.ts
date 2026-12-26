// 037:6,12. A correct award can hide a missing trip to the HUD. The tablet
// tests don't enter the portrait one-open hand or leave its Banish prompt.
import '../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { PANE } from '../../src/ui/binders/hand-detail';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import { itemAddress } from '../../src/ui/item-art';
import type { Composed } from '../../src/ui/compose';
import type { Rect } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { handLimit } from './helpers';

// Same external stage, art and browser boundaries as tablet-key-seats-12363.
// Only render publishes a page; show alone is not a presentation.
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

const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const page = () => sink.rendered!;
const ink = (key: string) => page().items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
  && i.sizePx > 0 && clean(i.text) === clean(words(key)) ? [i] : []);
const pieces = (part: string) => page().items.flatMap(i =>
  i.kind !== 'text' && i.alpha > 0 && i.piece?.part === part ? [i] : []);

const lance = 'knight_lance';
const mid = (b: Rect): Point => [b.x + b.width / 2, b.y + b.height / 2];
function art(item: string) {
  return page().items.flatMap(i => i.kind !== 'text' && i.art?.address === itemAddress(item) && i.alpha > 0
    ? [{ box: { ...i.rect }, alpha: i.alpha, dark: i.art.darken, clear: !i.clip || inside(i.rect, i.clip) }] : []);
}

function gear() {
  return pieces('slot.hud').map(({ rect, alpha }) => ({
    box: { ...rect }, alpha,
    rank: pieces('pips').filter(i => inside(i.rect, rect)).map(i => i.piece?.state),
    seated: page().items.flatMap(i => i.kind !== 'text' && i.art && i.alpha > 0 && inside(i.rect, rect)
      && i.art.address !== itemAddress(lance) ? [i.art.address] : []),
    sword: art('greatsword').filter(i => inside(i.box, rect)),
  }));
}

// Y12604: the 125% fitted heading sits wholly above the rim. On the fall
// one badge can also cross two rims. Compose walks each frame and its
// children before the next; identify that group by its actual offer art,
// not by a New rectangle. Never count a pane or the later flight as a face.
const offers = [lance, 'blight_curse', 'relic_trolls_heart'];
function labels() {
  const printed = new Set(ink('run.card.badge_new'));
  const pane = page().controls.find(t => t.name === PANE && !t.unseen)?.drawn;
  type Face = { owner: string | null; count: number; detail: boolean };
  const groups: Face[] = [];
  let current: Face | undefined, orphan = 0;
  for (const item of page().items) {
    if (item.alpha <= 0) continue;
    if (item.kind === 'text') {
      if (!printed.has(item)) continue;
      if (!current) orphan++;
      else current.count++;
      continue;
    }
    const part = item.piece?.part;
    if (part === 'card.frame.gold' || part === 'card.frame.default') {
      current = { owner: null, count: 0, detail: !!pane && inside(item.rect, pane) };
      groups.push(current);
    } else if (current && !current.owner && item.art) {
      const address = item.art.address;
      current.owner = offers.find(id => address === itemAddress(id)) ?? null;
    }
  }
  const counts = new Map<string, number>();
  for (const group of groups) {
    if (group.detail) continue;
    if (!group.owner || counts.has(group.owner)) orphan++;
    else counts.set(group.owner, group.count);
  }
  return { orphan, counts: offers.filter(id => counts.has(id)).map(id => [id, counts.get(id)] as const) };
}

type Point = [number, number];
let destroy: (() => void) | undefined;
afterEach(() => {
  destroy?.();
  destroy = undefined;
  sink.shown = sink.rendered = null;
  vi.unstubAllGlobals();
});

async function firstRest(size: number) {
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 393, innerHeight: 852, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 393, height: 852, style: {}, clientWidth: 393,
    clientHeight: 852, isConnected: true, hidden: false, checkVisibility: () => true,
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
  destroy = () => game.destroy();
  await game.ready;
  const c = game.core;
  const frame = (ticks = 1) => {
    const count = sink.renders;
    next(time += ticks * 16.667);
    if (sink.renders === count || !sink.rendered || c.halted()) throw new Error('No live submission');
  };
  let pointer = 1;
  function send(type: 'pointerdown' | 'pointermove' | 'pointerup' | 'pointercancel', [clientX, clientY]: Point) {
    const down = type === 'pointerdown', move = type === 'pointermove';
    if (down) pointer++;
    const event = Object.assign(new Event(type, { cancelable: type !== 'pointercancel' }), {
      clientX, clientY, pointerId: pointer, pointerType: 'touch', isPrimary: true,
      button: down || type === 'pointerup' ? 0 : -1, buttons: down || move ? 1 : 0,
    });
    Object.defineProperty(event, 'timeStamp', { value: time + (down || move ? 1 : 11) });
    (down ? canvas : win).dispatchEvent(event);
    if (c.halted()) throw new Error('Halted on ' + type);
  }
  function centre(id: string): Point {
    const targets = page().controls.filter(t => t.id === id && t.name !== PANE && !t.unseen && t.enabled);
    if (targets.length !== 1) throw new Error('No unique enabled ' + id);
    const b = targets[0]!.hit;
    return [b.x + b.width / 2, b.y + b.height / 2];
  }
  function tap(id: string) {
    const p = centre(id);
    send('pointerdown', p);
    frame();
    send('pointerup', p);
  }
  async function menu() {
    await game.draw();
    for (let n = 0; n < 3; n++) frame();
  }
  await menu();

  if (size > 100) {
    tap('settings');
    await menu();
    tap('menu.settings.group_display');
    await menu();
    send('pointerdown', [83, 716]);
    for (let i = 1; i <= 8; i++) {
      frame();
      send('pointermove', [83, 716 - i * 47]);
    }
    frame();
    send('pointerup', [83, 340]);
    await menu();
    for (const pct of [125, 150]) {
      if (pct > size) break;
      tap('setting:text_size_pct:more');
      await menu();
      expect(c.store.textSizePct()).toBe(pct);
    }
    tap('back');
    await menu();
  }
  expect([c.layout().family, c.window().touch, c.window().deviceScale, c.store.textSizePct()])
    .toEqual(['upright_phone', true, 1, size]);
  tap('menu.title.ride');
  const ready = (number: number) => {
    const state = c.state(), h = state?.run.overlay;
    return state && h?.kind === 'hand' && h.handNo === number && c.ui().handMoment?.name === 'rest'
      && state.run.gateTick >= h.inputFrom;
  };
  for (let i = 0; i < handLimit() && !ready(1); i++) {
    if (c.asking() || game.world().entering) await game.draw();
    frame();
  }
  const state = c.state()!;
  if (!ready(1)) throw new Error('First eligible hand not reached');
  const clocks = () => ({ G: state.run.gateTick, T: state.clock.tick });

  return { frame, send, tap, centre, c, state, clocks };
}

for (const size of [150, 125, 100]) for (const cancel of [false, true]) {
  it(size + '% portrait touch: Lance ' + (cancel ? 'after Blight Banish cancel' : 'direct')
    + ' keeps the rack, one New per offer and a continuous flight', async () => {
    const { frame, send, tap, centre, c, state, clocks } = await firstRest(size);
    const hand = state.run.overlay;
    if (hand?.kind !== 'hand') throw new Error('No earned hand');
    const names = hand.cards.map(k => k.item);
    expect([hand.level, names, c.ui().lesson?.device, c.options().reduceMotion])
      .toEqual([2, offers, 'touch', false]);
    expect(hand.cards.every(k => k.isNew)).toBe(true);
    const held = () => structuredClone({ cards: hand.cards, charges: state.charges, weapons: state.build.weapons,
      relics: state.build.relics, banished: state.build.banished, count: state.stats.cards, time: state.clock.tick });
    const prior = held(), start = c.replay()!.inputs.length;
    const actions = () => c.replay()!.inputs.slice(start);
    const prefix: { type: 'banish' | 'cancel'; position?: number; tick: number }[] = [];
    const rack = gear(), faults = new Map<string, string>(), route: string[] = [];
    const check = (what: string, ok: boolean, when: string) => {
      if (!ok && !faults.has(what)) faults.set(what, when);
    };
    const observe = (when: string, count: number) => {
      const seen = gear(), marks = labels();
      check('equipment changed', JSON.stringify(seen) === JSON.stringify(rack), when + ': ' + seen.length + ' slots');
      check('New per offer', !marks.orphan && marks.counts.length === count
        && marks.counts.every(([id, n], j) => id === offers[j] && n === 1), when + ': ' + JSON.stringify(marks));
      expect([state.run.overlay === hand, held(), actions()]).toEqual([true, prior, prefix]);
    };
    expect(prior.weapons.map(w => w.item)).toEqual(['greatsword']);
    expect(prior.charges.banish).toBeGreaterThan(0);
    check('rest equipment', rack.length === 12 && rack[0].sword.length === 1 && !rack[1].seated.length
      && !art(lance).some(a => inside(a.box, rack[1].box)), 'rest: ' + rack.length + ' slots');
    observe('rest', 3);
    function enter(id: string, action?: 'banish' | 'cancel') {
      route.push(id);
      tap(id);
      if (action === 'banish') prefix.push({ type: action, position: 1, tick: clocks().G });
      if (action === 'cancel') prefix.push({ type: action, tick: clocks().G });
      // No refreshing getters between release and the next submitted page.
      for (let n = 0; n < 4; n++) frame();
      observe(id, 3);
    }
    const open = (index: number) => {
      const current = c.ui().handOpen;
      if (current != null && current !== index) {
        enter('card:' + index);
        expect([c.ui().handOpen, hand.banishAsk, c.ui().handMoment?.name]).toEqual([index, null, 'rest']);
      }
    };
    if (cancel) {
      enter('run.card.tool_banish');
      expect(c.ui().handMode).toBe('banish');
      open(1);
      enter('card:1', 'banish');
      expect([hand.banishAsk, c.screen().id]).toEqual([1, 'banish_confirm']);
      centre('run.card.banish_confirm');
      enter('run.card.cancel', 'cancel');
      expect([hand.banishAsk, c.ui().handMode, c.screen().id]).toEqual([null, 'pick', 'level_up']);
    }
    open(0);
    const point = centre('card:0'), row = page().controls.find(t => t.id === 'card:0' && t.name !== PANE && !t.unseen)!;
    const origin = art(lance).filter(a => inside(a.box, row.drawn));
    expect(origin).toHaveLength(1);
    const from = origin[0]!.box;
    send('pointerdown', point);
    frame();
    observe('pressed', 3);
    const gate = clocks(), count = sink.renders;
    send('pointerup', point);
    expect(sink.renders).toBe(count);
    const wait = settingNumber('level_up_choice_fly_from_s'), fly = ticksOf(wait);
    const land = ticksOf(wait + settingNumber('level_up_choice_fly_s'));
    const steps = ticksOf(settingNumber('level_up_choice_s')), fall = ticksOf(settingNumber('level_up_choice_fall_s'));
    const path: Rect[] = [], trace: unknown[] = [];
    for (let n = 0; n < steps; n++) {
      frame();
      expect(c.ui().handMoment).toMatchObject({ name: 'choice', by: 'pick', chosen: 0, step: n, steps });
      expect(clocks()).toEqual(gate);
      observe('choice ' + n, n < fall ? 3 : 1);
      const images = art(lance);
      if ([0, fly, land - 1, land, steps - 1].includes(n))
        trace.push({ n, slots: gear().length, labels: labels(), images });
      if (n < fly || n > land) continue;
      // The stationary face is not a flying icon, even on frame zero of the flight.
      const cue = images.at(-1);
      check('separate flight', images.length === origin.length + 1, String(n));
      if (cue && images.length > origin.length) {
        check('bright and unclipped', cue.alpha === 1 && cue.dark === 0 && cue.clear
          && inside(cue.box, c.layout().safe), String(n));
        path.push(cue.box);
      }
    }
    frame();
    expect([c.screen().id, state.run.overlay, c.ui().handMoment, actions(), state.stats.cards, state.charges,
      state.build.banished, state.build.relics]).toEqual(['hud', null, null,
      [...prefix, { type: 'pick', position: 0, tick: gate.G }], prior.count + 1, prior.charges, prior.banished, prior.relics]);
    expect(state.build.weapons.map(w => [w.item, w.rank])).toEqual([['greatsword', 1], [lance, 1]]);
    const hud = gear(), seated = art(lance);
    expect(hud).toHaveLength(12);
    check('slot geometry', JSON.stringify(hud.map(s => s.box)) === JSON.stringify(rack.map(s => s.box)), 'HUD');
    expect(seated).toHaveLength(1);
    const arrival = seated[0]!, to = arrival.box;
    expect([inside(to, hud[1]!.box), arrival.alpha, arrival.dark, arrival.clear, hud[1]!.rank])
      .toEqual([true, 1, 0, true, ['diamond filled', ...Array(4).fill('diamond empty')]]);
    console.log('portrait', JSON.stringify({ size, cancel, route, gate, from, trace, to, hud: clocks(),
      steps, fly, land, flightFrames: path.length, faults: [...faults] }));
    expect([...faults]).toEqual([]);
    expect(path).toHaveLength(land - fly + 1);
    expect(path[0]).toEqual(from);
    expect(path.at(-1)).toEqual(to);
    const distance = (a: Rect, b: Rect) => Math.hypot(mid(a)[0] - mid(b)[0], mid(a)[1] - mid(b)[1]);
    for (const [i, b] of path.entries()) {
      const t = i / (land - fly), ease = t * t * (3 - 2 * t);
      for (const k of ['width', 'height'] as const) expect(b[k]).toBeCloseTo(from[k] + (to[k] - from[k]) * ease, 5);
      if (i) {
        expect(distance(b, to)).toBeLessThan(distance(path[i - 1]!, to));
        expect(distance(b, path[i - 1]!)).toBeLessThan(2 * distance(from, to) / (land - fly));
      }
    }
  });
}
