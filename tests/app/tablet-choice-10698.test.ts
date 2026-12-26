// 037 §§2(h), 4, 6, 12; SCREENS-run:899,907. Same sink and Listener
// host as tablet-locked-entry-10643. Only inspect what render received.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { words } from '../../src/ui/words';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit, SEED } from './helpers';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { itemAddress } from '../../src/ui/item-art';
import type { Rect } from '../../src/ui/window-rule';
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

const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();

const pair = [FIRST_CARD, CARD_TOOLS], lance = 'knight_lance';
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && a.x + a.width <= b.x + b.width
  && a.y + a.height <= b.y + b.height;
const xywh = (r: Rect) => [r.x, r.y, r.width, r.height];

function read({ controls, items }: Composed, weapon: string) {
  const pieces = (part: string) => items.flatMap(i =>
    i.kind !== 'text' && i.piece?.part === part && i.alpha > 0 ? [i] : []);
  const ink = (key: string) => items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
    && i.sizePx > 0 && clean(i.text) === clean(words(key)) ? [i] : []);
  const labels = ink('run.card.badge_new');
  const pips = (r: Rect) => pieces('pips').filter(i => inside(i.rect, r)).map(i => i.piece?.state);
  const faces = controls.filter(c => !c.unseen && c.id.startsWith('card:')).map(({ name, drawn: b }) => {
    const own = labels.filter(({ rect: r }) => r.x >= b.x && r.x + r.width <= b.x + b.width);
    const rim = own.filter(i => i.rect.y < b.y && i.rect.y + i.rect.height > b.y
      && !i.clip && (i.fit ?? 1) >= 1);
    return { name, box: xywh(b), rim: rim.length, interior: own.filter(i => inside(i.rect, b)).length, pips: pips(b) };
  });
  const tools = controls.filter(c => !c.unseen && c.id.startsWith('run.card.tool_'))
    .map(c => [c.id, ...xywh(c.drawn)]);
  const icons = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part.startsWith('icon.tool.')
    ? [{ name: i.piece.part, box: xywh(i.rect), alpha: i.alpha }] : []);
  const plates = pieces('plate.lesson').filter(i => !i.clip || inside(i.rect, i.clip));
  const lessons = pair.flatMap(key => ink(key).flatMap(i => {
    const under = plates.filter(p => inside(i.rect, p.rect));
    return under.length === 1 && (!i.clip || inside(i.rect, i.clip))
      ? [{ key, panel: xywh(under[0]!.rect), line: xywh(i.rect) }] : [];
  }));
  const text = items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0
    ? [{ word: clean(i.text), box: i.rect }] : []);
  const art = items.flatMap(i => i.kind !== 'text' && i.art?.address === itemAddress(weapon) && i.alpha > 0
    ? [{ box: i.rect, alpha: i.alpha, clear: !i.clip || inside(i.rect, i.clip) }] : []);
  const slots = pieces('slot.hud').map(i => i.rect);
  return structuredClone({ faces, total: labels.length, labels: labels.map(i => [...xywh(i.rect), i.alpha]),
    tools, icons, lessons, art, slots, text, rank: slots[1] ? pips(slots[1]) : [] });
}

const gap = (a: Rect, b: Rect) => Math.max(a.x - b.x - b.width, b.x - a.x - a.width,
  a.y - b.y - b.height, b.y - a.y - a.height);

it.each([
  { route: 'FRESH', position: 0, weapon: lance },
  { route: 'EARLY', position: 0, weapon: lance },
  { route: 'FRESH', position: 1, weapon: 'blight_curse' },
])('iPad 125: $route $weapon carries the submitted hand through Choice without covering words', async ({ route, position, weapon }) => {
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 1024, height: 768, style: {}, clientWidth: 1024,
    clientHeight: 768, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1024, height: 768 }) });
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => ({}));
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock', window: { width: 1024, height: 768, deviceScale: 1, touch: true } }, saves);
  await game.ready;
  const c = game.core;

  const frame = () => {
    const n = sink.renders;
    next(time += 16.667);
    if (c.halted() || sink.renders === n) throw new Error('Lost the live submit');
  };
  const find = (id: string) => {
    const matches = sink.rendered!.controls.filter(t => !t.unseen && t.id === id);
    if (matches.length !== 1 || !matches[0]!.enabled) throw new Error('Missing live target ' + id);
    return matches[0]!;
  };
  const down = new Map<number, { clientX: number; clientY: number; isPrimary: boolean }>();
  function send(pointerId: number, id?: string) {
    if (id) {
      const b = find(id).hit;
      down.set(pointerId, { clientX: (b.x + b.width / 2) * 1024 / canvas.width,
        clientY: (b.y + b.height / 2) * 768 / canvas.height, isPrimary: down.size === 0 });
    }
    const point = down.get(pointerId);
    if (!point) throw new Error('Lift without a down');
    const e = Object.assign(new Event(id ? 'pointerdown' : 'pointerup', { cancelable: true }),
      { pointerId, pointerType: 'touch', button: 0, buttons: id ? 1 : 0, ...point });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.5 });
    (id ? canvas : win).dispatchEvent(e);
    if (!id) down.delete(pointerId);
    expect(c.halted()).toBe(false);
  }
  try {
    game.setTextSize(125);
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    expect([c.window().touch, c.window().deviceScale, c.layout().family, c.layout().pxPerUnit,
      c.store.textSizePct(), c.options().reduceMotion, c.flashing(), c.data.number('card_input_delay_s')])
      .toEqual([true, 1, 'ipad', 1, 125, false, 'on', 0.35]);
    send(1, 'menu.title.ride');
    send(1);
    const card = 'card:' + position, locked: number[] = [];
    for (let n = 0; n < handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      const m = c.ui().handMoment;
      if (route === 'EARLY' && m?.name === 'entrance') {
        const g = c.state()!.run.gateTick;
        if (g === 638 || g === 640) {
          locked.push(g);
          send(2, g === 638 ? card : undefined);
        }
      }
      if (m?.name === 'rest') break;
    }
    const state = c.state()!, hand = state.run.overlay;
    if (hand?.kind !== 'hand') throw new Error('No earned hand');
    expect(locked).toEqual(route === 'EARLY' ? [638, 640] : []);
    expect(c.replay()!.inputs.filter(a => a.type === 'pick')).toEqual([]);
    const who = () => (c.ui().lessonsSeen ?? []).filter(k => pair.includes(k));
    const clock = () => [state.clock.tick, state.run.gateTick];
    expect([clock(), hand.handNo, hand.op, hand.level, c.ui().handMoment?.name, c.ui().lesson?.device,
      c.handSubmittedPair(), who()]).toEqual([[621, 642], 1, 1, 2, 'rest', 'touch', true, []]);
    expect(hand.cards.map(k => k.item)).toEqual([lance, 'blight_curse', 'relic_trolls_heart']);
    expect(hand.cards.every(k => k.isNew && !k.held)).toBe(true);
    const before = structuredClone({ charges: state.charges, weapons: state.build.weapons, cards: state.stats.cards });
    const pos = before.weapons.length, gate = state.run.gateTick, start = c.replay()!.inputs.length;
    const actions = () => c.replay()!.inputs.slice(start);
    const shot = (step: number | string) => {
      const page = read(sink.rendered!, weapon);
      console.log('Choice', JSON.stringify({ route, weapon, step, clock: clock(), charges: state.charges, credit: who(),
        actions: actions(), weapons: state.build.weapons.map(w => [w.item, w.rank]), cards: state.stats.cards,
        parts: c.ui().handMoment?.parts, ...page }));
      return page;
    };
    const rest = shot('rest');
    expect([pos, rest.slots.length, rest.art.length, rest.total, rest.lessons.map(l => l.key),
      rest.tools.length, rest.faces.map(f => [f.rim, f.interior])])
      .toEqual([1, 12, 1, 3, pair, 4, [[1, 0], [1, 0], [1, 0]]]);
    const target = rest.slots[pos]!;
    expect(find(card).name).toBe('card ' + weapon);
    expect(inside(rest.art[0]!.box, find(card).drawn)).toBe(true);
    send(3, card);
    frame();
    expect(clock()).toEqual([621, 643]);
    expect(actions()).toEqual([]);
    send(3);
    const wait = settingNumber('level_up_choice_fly_from_s');
    const fly = ticksOf(wait), land = ticksOf(wait + settingNumber('level_up_choice_fly_s'));
    const steps = ticksOf(settingNumber('level_up_choice_s')), fall = ticksOf(settingNumber('level_up_choice_fall_s'));
    const faults = new Map<string, number[]>();
    const shots: ReturnType<typeof read>[] = [];
    const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
    for (let n = 0; n < steps; n++) {
      frame();
      const m = c.ui().handMoment, page = shot(n);
      shots.push(page);
      expect(m).toMatchObject({ name: 'choice', chosen: position, by: 'pick', step: n, steps });
      const record = (why: string) => faults.set(why, [...(faults.get(why) ?? []), n]);
      if (!same([clock(), actions(), who(), state.charges, state.stats.cards, state.build.weapons],
        [[621, gate + 1], [], [], before.charges, before.cards, before.weapons])) record('early action, credit or time');
      // Let the pulse and the fall move the faces. Follow the actual painted
      // edges, not their resting coordinates or a renumbered control.
      const standing = n < fall ? rest.faces : [rest.faces[position]!];
      if (!n && !same(page.labels, rest.labels)) record('rim moved at release');
      if (!same(page.faces.map(f => f.name), standing.map(f => f.name))) record('wrong facing cards');
      if (page.total !== standing.length || page.faces.some(f => f.rim !== 1 || f.interior !== 0))
        record('not one New per exposed rim');
      if (!same(page.lessons, rest.lessons)) record('first hand lessons missing or moved');
      // The tools dim with the other two cards and go away. Their centres
      // do not get a second layout while still visible.
      const places = ({ icons }: typeof page) => icons.map(i => [i.name, ...i.box]);
      if (!same(page.tools, n < fall ? rest.tools : []) || !same(places(page), n < fall ? places(rest) : []))
        record('tool geometry changed before fade or survived it');
      if (!same(page.slots, rest.slots)) record('HUD slots moved');
      if (page.art.length !== 1 + Number(n >= fly && n <= land)) record('wrong weapon count');
      if (n >= fly && n <= land) {
        const cue = page.art.at(-1)!;
        for (const ink of page.text) if (gap(cue.box, ink.box) < 2) record('flight across ' + ink.word);
        for (const { key, panel: [x, y, width, height] } of page.lessons)
          if (gap(cue.box, { x, y, width, height }) < 2) record('flight across ' + key);
      }
    }
    frame();
    const hud = shot('close');
    expect([c.screen().id, state.run.overlay, c.ui().handMoment, actions(), who(), state.charges, state.stats.cards])
      .toEqual(['hud', null, null, [{ type: 'pick', position, tick: gate + 1 }], pair, before.charges, before.cards + 1]);
    expect(clock()).toEqual([622, 644]);
    expect(state.build.weapons.slice(0, pos)).toEqual(before.weapons);
    expect(state.build.weapons).toHaveLength(pos + 1);
    expect(state.build.weapons[pos]).toMatchObject({ item: weapon, rank: 1 });
    expect(hud.slots).toEqual(rest.slots);
    expect(hud.art).toHaveLength(1);
    const arrival = hud.art[0]!;
    expect([arrival.clear, arrival.alpha, inside(arrival.box, target), hud.rank])
      .toEqual([true, 1, true, ['diamond filled', ...Array(4).fill('diamond empty')]]);
    // The arrival before combat owes the icon, not an early rank award.
    expect(shots[land]!.art).toContainEqual(arrival);
    const from = rest.art[0]!.box;
    for (let n = fly; n < land; n++) {
      const t = (n - fly) / (land - fly), u = t * t * (3 - 2 * t);
      const travel = shots[n]!.art.filter(a => a.clear && a.alpha === 1 &&
        (['x', 'y', 'width', 'height'] as const).every(k =>
          Math.abs(a.box[k] - (from[k] * (1 - u) + arrival.box[k] * u)) < 1e-5));
      if (!travel.length) faults.set('missing flight', [...(faults.get('missing flight') ?? []), n]);
    }
    expect(Object.fromEntries(faults), 'Submitted rest → Choice → first live HUD').toEqual({});
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
