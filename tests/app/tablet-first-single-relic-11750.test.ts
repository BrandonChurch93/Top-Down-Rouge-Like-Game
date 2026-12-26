// An earned opening single-recipe relic is neither the paired hand nor a paid
// replacement. Use 10698's listener host and sink; sample only submitted pages.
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

import { partnerItems } from '../../src/ui/card-lines';
const pair = [FIRST_CARD, CARD_TOOLS], lance = 'knight_lance';
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && a.x + a.width <= b.x + b.width
  && a.y + a.height <= b.y + b.height;
const xywh = (r: Rect) => [r.x, r.y, r.width, r.height];

function read({ controls, items }: Composed, item: string, pos: number) {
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
  const art = items.flatMap(i => i.kind !== 'text' && i.art?.address === itemAddress(item) && i.alpha > 0
    ? [{ box: i.rect, alpha: i.alpha, clear: !i.clip || inside(i.rect, i.clip) }] : []);
  const slots = pieces('slot.hud').map(i => i.rect);
  return structuredClone({ faces, total: labels.length, labels: labels.map(i => [...xywh(i.rect), i.alpha]),
    tools, icons, lessons, art, slots, text, rank: slots[pos] ? pips(slots[pos]) : [] });
}

const gap = (a: Rect, b: Rect) => Math.max(a.x - b.x - b.width, b.x - a.x - a.width,
  a.y - b.y - b.height, b.y - a.y - a.height);

const heart = 'relic_trolls_heart';
const offers = [lance, 'blight_curse', heart];
const homes = [104, 154].flatMap(y => Array.from({ length: 6 }, (_, i) =>
  ({ x: 10 + 48 * i, y, width: 44, height: 44 })));
type Art = ReturnType<typeof read>['art'];
function ownImage(images: Art, row: Rect) {
  return images.length === 1 && images.every(a => a.clear && a.alpha === 1 && inside(a.box, row));
}

it.each(offers)('iPad 125 earned op1: %s from its own face to the first real award', async item => {
  const position = offers.indexOf(item), relic = item === heart;
  expect(SEED).toBe(20261202);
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
    const card = 'card:' + position;
    for (let n = 0; n < handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      const m = c.ui().handMoment;
      if (m?.name === 'rest') break;
    }
    const state = c.state()!, hand = state.run.overlay;
    if (hand?.kind !== 'hand') throw new Error('No earned hand');
    expect(c.replay()!.inputs.filter(a => a.type === 'pick')).toEqual([]);
    const who = () => (c.ui().lessonsSeen ?? []).filter(k => pair.includes(k));
    const clock = () => [state.clock.tick, state.run.gateTick];
    expect([clock(), hand.handNo, hand.op, hand.level, c.ui().handMoment?.name, c.ui().lesson?.device,
      c.handSubmittedPair(), who()]).toEqual([[621, 642], 1, 1, 2, 'rest', 'touch', true, []]);
    expect(hand.cards.map(k => k.item)).toEqual([lance, 'blight_curse', 'relic_trolls_heart']);
    expect(hand.cards.every(k => k.isNew && !k.held)).toBe(true);
    const before = structuredClone({ charges: state.charges, weapons: state.build.weapons,
      relics: state.build.relics, cards: state.stats.cards });
    const pos = relic ? 6 : 1, gate = state.run.gateTick, start = c.replay()!.inputs.length;
    const actions = () => c.replay()!.inputs.slice(start);
    const shot = () => read(sink.rendered!, item, pos);
    const rest = shot(), control = find(card);
    expect([before.weapons.length, before.relics.length, rest.slots, rest.total, rest.lessons.map(l => l.key),
      rest.tools.length, rest.faces.map(f => [f.rim, f.interior])])
      .toEqual([1, 0, homes, 3, pair, 4, [[1, 0], [1, 0], [1, 0]]]);
    expect(control.name).toBe('card ' + item);
    expect(ownImage(rest.art, control.drawn)).toBe(true);
    const from = rest.art[0]!.box;
    if (relic) {
      const row = control.drawn;
      expect(hand.cards.map(k => partnerItems(k.kind, k.item).length)).toEqual([1, 1, 1]);
      expect(partnerItems('relic', item)).toEqual(['censer']);
      const mate = read(sink.rendered!, 'censer', pos).art;
      expect(ownImage(mate, row)).toBe(true);
      // Negative controls for the observation, not edits to the live game.
      const own = rest.art[0]!;
      expect(ownImage(rest.art, find('card:1').drawn)).toBe(false);
      expect(ownImage([own, own], row)).toBe(false);
      expect(ownImage([{ ...own, clear: false }], row)).toBe(false);
      expect(ownImage([{ ...own, alpha: 0 }], row)).toBe(false);
      expect(ownImage([{ ...own, box: { ...from, x: row.x - 1 } }], row)).toBe(false);
      expect(ownImage(mate, from)).toBe(false);
      expect(ownImage(read(sink.rendered!, lance, pos).art, row)).toBe(false);
    }
    send(3, card);
    frame();
    expect(clock()).toEqual([621, 643]);
    expect(actions()).toEqual([]);
    send(3);
    const wait = settingNumber('level_up_choice_fly_from_s');
    const fly = ticksOf(wait), land = ticksOf(wait + settingNumber('level_up_choice_fly_s'));
    const steps = ticksOf(settingNumber('level_up_choice_s')), fall = ticksOf(settingNumber('level_up_choice_fall_s'));
    expect([fly, land, steps]).toEqual([8, 23, 24]);
    const faults = new Map<string, number[]>();
    const shots: ReturnType<typeof read>[] = [];
    const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
    for (let n = 0; n < steps; n++) {
      frame();
      const m = c.ui().handMoment, page = shot();
      shots.push(page);
      expect(m).toMatchObject({ name: 'choice', chosen: position, by: 'pick', step: n, steps });
      const record = (why: string) => faults.set(why, [...(faults.get(why) ?? []), n]);
      if (!same([clock(), actions(), who(), state.charges, state.stats.cards, state.build.weapons, state.build.relics],
        [[621, gate + 1], [], [], before.charges, before.cards, before.weapons, before.relics])) record('early action, credit or time');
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
      if (page.rank.length) record('early rank');
      if (page.art.length !== (n < fly ? 1 : 2)) record('wrong visible image count');
      if (n >= fly && page.art.length === 2) {
        const cue = page.art[1]!;
        if (!cue.clear || cue.alpha !== 1) record('clipped or dim cue');
        for (const ink of page.text) if (gap(cue.box, ink.box) < 2) record('flight across ' + ink.word);
        for (const { key, panel: [x, y, width, height] } of page.lessons)
          if (gap(cue.box, { x, y, width, height }) < 2) record('flight across ' + key);
      }
    }
    frame();
    const hud = shot();
    expect([c.screen().id, state.run.overlay, c.ui().handMoment, actions(), who(), state.charges, state.stats.cards])
      .toEqual(['hud', null, null, [{ type: 'pick', position, tick: gate + 1 }], pair, before.charges, before.cards + 1]);
    expect(clock()).toEqual([622, 644]);
    expect(state.build.weapons.slice(0, 1)).toEqual(before.weapons);
    expect([state.build.weapons.length, state.build.relics.length]).toEqual(relic ? [1, 1] : [2, 0]);
    const grant = relic ? state.build.relics[0] : state.build.weapons[1];
    expect(grant).toMatchObject({ item, rank: 1 });
    expect(hud.slots).toEqual(homes);
    expect(hud.art).toHaveLength(1);
    const arrival = hud.art[0]!;
    expect([arrival.clear, arrival.alpha, arrival.box, hud.rank]).toEqual([true, 1,
      { x: homes[pos]!.x + 4, y: homes[pos]!.y + 4, width: 36, height: 36 },
      ['diamond filled', ...Array(4).fill('diamond empty')]]);
    // Y can bend around the lesson. Horizontal progress and shrink still
    // follow the choice clock. At launch the two images coincide.
    for (let n = fly; n < land; n++) {
      const t = (n - fly) / (land - fly), u = t * t * (3 - 2 * t);
      const cue = shots[n]!.art[1], prior = shots[n - 1]!.art[1];
      if (!cue || (['x', 'width', 'height'] as const).some(k =>
        Math.abs(cue.box[k] - (from[k] * (1 - u) + arrival.box[k] * u)) > 1e-5)
        || (n === fly ? cue.box.y !== from.y : !prior || cue.box.y >= prior.box.y || cue.box.y <= arrival.box.y))
        faults.set('missing or discontinuous flight', [...(faults.get('missing or discontinuous flight') ?? []), n]);
    }
    if (!same(shots[land]!.art[1], arrival)) faults.set('gap to real HUD', [land]);
    console.log('first-single', JSON.stringify({ item, position, gate, from, actions: actions(), grant, arrival,
      frames: shots.map((p, n) => [n, p.art, p.faces.map(f => f.box), p.lessons, p.total, p.slots.length]),
      faults: Object.fromEntries(faults) }));
    expect(Object.fromEntries(faults), 'Submitted rest → Choice → first live HUD').toEqual({});
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
