// A keyboard hover followed by the first primary press can lose the
// reading AND the flight while still granting W2. Unlike 14731, use the
// player's Settings before Ride. Each route has its own save and clock.
import { MOUSE_MODE } from '../../src/app/inputs/mouse';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { itemAddress } from '../../src/ui/item-art';
import { nameOf, words } from '../../src/ui/words';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';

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

import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { loadedLayout } from '../../src/ui/layouts';
import { pinnedRect, type Rect } from '../../src/ui/window-rule';

const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const first = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];
const fresh = clean(words('run.card.badge_new'));
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const box = (b: Rect) => [b.x, b.y, b.width, b.height];

type Mode = 'off' | 'steer' | 'face';
it('native PC150 Settings Off primary to W2', () => ride('off'), RIDES_REAL_LOOP_MS);
it('native PC150 Settings Steer primary to W2', () => ride('steer'), RIDES_REAL_LOOP_MS);
it('native PC150 Settings Face primary to W2', () => ride('face'), RIDES_REAL_LOOP_MS);
it('native PC150 Settings Off Digit2 to W2', () => ride('off', true), RIDES_REAL_LOOP_MS);

async function ride(mode: Mode, digit = false) {
  const pct = 150, dpr = 1;
  const width = 960, height = 540;
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '', getGamepads: () => [] });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: height, devicePixelRatio: dpr,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: fine)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: width * dpr, height: height * dpr, style: {}, clientWidth: width,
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
    if (c.halted() || sink.renders !== n + 1) throw new Error('Lost the live submit');
  };
  const key = (code: string, type = 'keydown', repeat = false) =>
    win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat, shiftKey: code === 'ShiftLeft' && type === 'keydown' }));
  type Point = readonly [number, number];
  function mouse(type: string, [clientX, clientY]: Point, buttons = type === 'pointerdown' ? 1 : 0) {
    const e = Object.assign(new Event(type, { cancelable: true }), {
      clientX, clientY, pointerId: 1, pointerType: 'mouse', isPrimary: true,
      button: type === 'pointermove' ? -1 : 0, buttons,
      shiftKey: false, altKey: false, ctrlKey: false, metaKey: false,
    });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.1 });
    (type === 'pointerdown' ? canvas : win).dispatchEvent(e);
  }

  const page = () => sink.rendered!;
  const active = () => page().controls.filter(k => !k.unseen && k.enabled);
  async function tap(code: string) {
    key(code); key(code, 'keyup');
    await game.draw();
    frame();
  }
  async function tabTo(id: string) {
    for (let i = 0; i < 60; i++) {
      if (game.focus() === id && active().some(k => k.id === id)) return;
      await tap('Tab');
    }
    throw Error('No live key target ' + id);
  }
  async function group(code: string, id: string) {
    await tap(code);
    for (let n = 0; n < 60; n++) {
      if (page().controls.some(k => k.id === 'menu.settings.group_' + id && k.picked)) return;
      await game.draw();
      frame();
    }
    throw Error('Missing Settings group ' + id);
  }
  function setting(id: string, value: string | number, label: string) {
    const view = c.view() as { values: Record<string, unknown> };
    expect([c.store.setting(id), c.store.settings()[id], view.values[id]]).toEqual([value, value, value]);
    expect(page().items.some(k => k.kind === 'text' && k.alpha * k.color.alpha > 0
      && clean(k.text) === clean(words('menu.settings.choice.' + label))), label).toBe(true);
  }
  try {
    await game.draw();
    frame();
    await group('KeyG', 'sound');
    await group('KeyE', 'display');
    await group('KeyE', 'danger');
    await group('KeyE', 'controls');
    const less = 'setting:mouse_control_mode:less';
    await tabTo(less);
    setting(MOUSE_MODE, 'face', 'face');
    if (mode !== 'face') {
      await tap('Enter');
      setting(MOUSE_MODE, 'steer', 'steer');
      if (mode === 'off') {
        await tabTo(less);
        await tap('Enter');
        setting(MOUSE_MODE, 'off', 'off');
      }
    }
    await group('KeyQ', 'danger');
    await group('KeyQ', 'display');
    for (const size of [125, pct]) {
      await tabTo('setting:text_size_pct:more');
      await tap('Enter');
      setting('text_size_pct', size, 'text_' + size);
    }
    await tap('Escape');
    await tabTo('menu.title.ride');
    key('Enter'); key('Enter', 'keyup');
    for (let i = 0; i < handLimit(); i++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      if (c.state()?.run.overlay?.kind === 'hand') break;
    }
    const state = c.state()!, h = state.run.overlay;
    if (h?.kind !== 'hand') throw Error('Missing earned hand');
    const layout = c.layout();
    expect([layout.family, layout.pxPerUnit, layout.scale, c.window().deviceScale, h.handNo, h.cards.map(k => k.item)])
      .toEqual(['computer', 0.5, 0.5, dpr, 1, first]);
    const homes = loadedLayout('hud', 'hud_wave', 'computer', pct)!.elements
      .filter(e => /^(weapon|relic) slot \d+$/.test(e.name)).map(e => {
        const [x, y, width, height] = e.box!;
        return pinnedRect(layout, { x, y, width, height }, 'top_left');
      });
    expect(homes).toHaveLength(12);
    for (let i = 0; i < handLimit() && c.ui().handMoment?.name !== 'rest'; i++) frame();
    frame(); frame();

    expect([c.store.setting(MOUSE_MODE), c.store.textSizePct(), c.window().touch, canvas.width, canvas.height,
      c.options().reduceMotion, game.focus(), !!game.ring(), h.op, state.clock.tick])
      .toEqual([mode, pct, false, 960, 540, false, 'card:0', true, 1, 555]);
    const middle: Point = [480, 309];
    const origin = page().controls.find(k => k.id === 'card:1')!.hit;
    const address = itemAddress(first[1]);
    const gear = () => state.build.weapons.map(w => [w.item, w.rank, w.since]);
    const before = gear(), charges = structuredClone(state.charges);
    const touches = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width
      && a.y < b.y + b.height && b.y < a.y + a.height;
    const targets = () => page().controls.filter(k => !k.unseen).map(k => [k.id, box(k.drawn), box(k.hit)]);
    const idle = targets();
    function snap(tag: string) {
      const { items, controls, depths } = page();
      const ink = items.flatMap(k => k.kind !== 'text' && k.alpha > 0 ? [k] : []);
      const text = items.flatMap(k => k.kind === 'text' && k.alpha * k.color.alpha > 0 ? [k] : []);
      const plates = ink.filter(k => k.piece?.part === 'plate.lesson');
      const teachers = [FIRST_CARD, CARD_TOOLS].map(id => text.filter(t => clean(t.text) === clean(words(id))
        && plates.some(p => inside(t.rect, p.rect))).length);
      const cards = controls.filter(k => !k.unseen && k.id.startsWith('card:'));
      const news = cards.map(({ drawn: r }) => text.filter(t => {
        const x = t.rect.x + t.rect.width / 2;
        return x >= r.x && x < r.x + r.width && t.rect.y < r.y + r.height && clean(t.text) === fresh;
      }).length);
      const slots = ink.filter(k => k.piece?.part === 'slot.hud' || k.piece?.part === 'slot.hud.final');
      const pictures = ink.filter(k => k.art?.address === address).map(k => {
        const index = items.indexOf(k);
        const later = ink.filter(i => items.indexOf(i) > index && touches(i.rect, k.rect)
          && (i.art || i.piece || i.fill?.alpha) && !['pill.dark.plain', 'ribbon.card', 'key.square'].includes(i.piece?.part ?? ''));
        return { rect: { ...k.rect }, clear: k.alpha === 1 && k.art!.darken === 0
          && inside(k.rect, layout.safe) && (!k.clip || inside(k.rect, k.clip)),
          above: later.map(i => i.piece?.part ?? i.art?.address ?? 'fill'),
          depth: depths?.filter(d => d.from <= index && index < d.to).map(d => d.name) };
      });
      const m = c.ui().handMoment;
      return { tag, news, teachers, pictures, targets: targets(), device: c.ui().lesson?.device,
        focus: c.ui().handFocus, ring: !!game.ring(), plate: plates.length === 1
          && inside(plates[0].rect, layout.safe) && controls.every(k => k.unseen
            || (!touches(k.hit, plates[0].rect) && !touches(k.drawn, plates[0].rect))),
        name: text.filter(t => clean(t.text) === clean(nameOf(first[1])) && inside(t.rect, origin)).length,
        hits: active().filter(({ hit: r }) => r.x <= 480 && r.y <= 309 && 480 < r.x + r.width && 309 < r.y + r.height).map(k => k.id),
        rack: slots.filter(k => k.alpha === 1).map(k => box(k.rect)), moment: m?.name, by: m?.by,
        chosen: m?.chosen, step: m?.step, steps: m?.steps, flight: m?.parts.flight,
        gate: state.run.gateTick, tick: state.clock.tick, cards: state.stats.cards, gear: gear(),
        sameCharges: JSON.stringify(state.charges) === JSON.stringify(charges),
        inputs: structuredClone(c.replay()!.inputs), aim: c.faceLaid(), screen: c.screen().id };
    }
    const take = (tag: string) => { frame(); return snap(tag); };
    const rest = snap('rest');
    if (!digit) mouse('pointermove', middle);
    const hover = Array.from({ length: 3 }, (_, i) => take('hover' + i));
    if (digit) key('Digit2');
    else mouse('pointerdown', middle);
    const held = Array.from({ length: 18 }, (_, i) => take('held' + i));
    const gate = state.run.gateTick;
    if (digit) key('Digit2', 'keyup');
    else mouse('pointerup', middle);
    const choice = Array.from({ length: 24 }, (_, i) => take('C' + i));
    const hud = take('HUD');
    const pending = [rest, ...hover, ...held, ...choice];
    const all = [...pending, hud];
    console.log('PC14804', JSON.stringify({ mode, digit, frames: all.map(({ targets, rack, ...f }) =>
      ({ ...f, slots: rack.length })) }));

    // Nothing visual short-circuits the award, or vice versa. Report
    // every failing submission per condition rather than only first red.
    type Frame = typeof rest;
    function check(label: string, list: Frame[], ok: (f: Frame, i: number) => boolean) {
      expect.soft(list.filter((f, i) => !ok(f, i)).map(f => f.tag), label).toEqual([]);
    }
    const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
    expect.soft(box(origin)).toEqual([331.25, 153.25, 297.25, 312.25]);
    expect.soft(before.map(w => w.slice(0, 2))).toEqual([['greatsword', 1]]);
    check('frozen until grant', pending, f => f.tick === 555 && f.cards === 0 && same(f.gear, before));
    check('no early input', pending, f => !f.inputs.length && f.aim === null);
    check('charges unchanged', all, f => f.sameCharges);
    expect.soft([hud.screen, hud.tick, hud.gate, hud.cards, hud.gear, state.build.relics, state.run.overlay])
      .toEqual(['hud', 556, gate + 1, 1, [...before, [first[1], 1, 555]], [], null]);
    expect.soft(hud.inputs).toEqual([{ type: 'pick', position: 1, tick: gate }]);
    expect.soft(hud.aim).toBeNull();
    check('rack', pending, f => same(f.rack, homes.map(box)));
    check('rest through press', [rest, ...hover, ...held], f => f.moment === 'rest');
    check('hover device', hover, f => f.device === 'keys');
    check('press device', held, f => f.device === (mode === 'steer' ? 'mouse_point' : 'keys'));
    const reading = [...hover, ...held];
    if (!digit) {
      check('sole hit', reading, f => same(f.hits, ['card:1']));
      check('native controls', reading, f => same(f.targets, idle));
      check('pointer focus', reading, f => same(f.focus, { card: 1 }) && !f.ring);
      check('Blight name', reading, f => f.name === 1);
      check('Choose alone', reading, f => same(f.teachers, [1, 0]));
      check('lesson clearance', reading, f => f.plate);
    }
    check('one New per visible card', pending, f => f.news.length > 0 && f.news.every(n => n === 1));
    check('scheduled choice', choice, (f, i) => f.moment === 'choice' && f.by === 'pick'
      && f.step === i && f.steps === 24 && f.chosen === 1 && f.gate === gate);
    check('flight fraction', choice, (f, i) => i >= 8 && i < 23
      ? f.flight != null && Math.abs(f.flight - (i - 8) / 15) < 1e-7 : f.flight === null);
    const start = rest.pictures[0], end = hud.pictures[0];
    check('single stationary portrait', [rest, ...reading], f => f.pictures.length === 1
      && f.pictures[0].clear && inside(f.pictures[0].rect, origin) && same(f.pictures[0].rect, start?.rect));
    expect.soft(hud.pictures.length === 1 && end.clear && inside(end.rect, homes[1]), 'HUD W2').toBe(true);
    check('stationary source', choice, f => !!start && !!f.pictures[0] && box(start.rect).every((v, j) => Math.abs(box(f.pictures[0].rect)[j] - v) < 1e-7));
    check('separate flyer count', choice, (f, i) => f.pictures.length === (i < 8 ? 1 : 2));
    const travel = choice.slice(8);
    check('unclipped bright flyer', travel, f => !!f.pictures[1]?.clear);
    check('no later cover', travel, f => f.pictures[1]?.above.length === 0);
    check('submitted path', travel, (f, i) => {
      if (!start || !end || !f.pictures[1]) return false;
      const t = i / 15, share = t * t * (3 - 2 * t);
      return box(start.rect).every((v, j) =>
        Math.abs(box(f.pictures[1].rect)[j] - v - share * (box(end.rect)[j] - v)) < 1e-7);
    });
    expect.soft(choice[23].pictures[1]?.rect, 'W2 before grant').toEqual(end?.rect);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}
