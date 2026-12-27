// Rejecting a secondary button must not replace the keyboard's submitted
// hand under a stationary pointer. Use 14731's external render boundaries;
// a pick count alone cannot see a different hand between down and up.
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

it('PC150 native Face: a first right press keeps the submitted hand through lift and idle',
  () => ride(false), RIDES_REAL_LOOP_MS);
it('PC150 native Face: a fresh left press after a rejected right picks the current Blight once',
  () => ride(true), RIDES_REAL_LOOP_MS);

async function ride(thenPick: boolean) {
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
    if (c.halted() || sink.renders === n) throw new Error('Lost the live submit');
  };
  const key = (code: string, type = 'keydown', repeat = false) =>
    win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat, shiftKey: code === 'ShiftLeft' && type === 'keydown' }));
  type Point = readonly [number, number];
  function mouse(type: 'pointerdown' | 'pointermove' | 'pointerup', [clientX, clientY]: Point, button = 0) {
    const e = Object.assign(new Event(type, { cancelable: true }), {
      clientX, clientY, pointerId: 1, pointerType: 'mouse', isPrimary: true,
      button: type === 'pointermove' ? -1 : button,
      buttons: type === 'pointerdown' ? (button === 2 ? 2 : 1) : 0,
      shiftKey: false, altKey: false, ctrlKey: false, metaKey: false,
    });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.1 });
    (type === 'pointerdown' ? canvas : win).dispatchEvent(e);
  }
  const tap = (code: string) => { key(code); key(code, 'keyup'); frame(); };
  const move = (p: Point) => { mouse('pointermove', p); frame(); };
  const page = () => sink.rendered!;
  const boxOf = (id: string) => page().controls.find(k => !k.unseen && k.id === id)!;
  try {
    game.setTextSize(pct);
    await saves.retry();
    await game.draw();
    frame();
    tap('Enter');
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
    expect(c.store.setting(MOUSE_MODE)).toBe('face');
    expect([canvas.width, canvas.height, c.options().reduceMotion, game.focus(), !!game.ring()])
      .toEqual([960, 540, false, 'card:0', true]);
    const middle: Point = [480, 309];
    const actual = () => page().controls.filter(k => k.enabled && !k.unseen && k.hit.x <= middle[0]
      && k.hit.y <= middle[1] && middle[0] < k.hit.x + k.hit.width && middle[1] < k.hit.y + k.hit.height).map(k => k.id);
    const original = [0, 1, 2].map(i => box(boxOf('card:' + i).hit));
    expect(original).toEqual([24, 331.25, 638.5].map(x => [x, 153.25, 297.25, 312.25]));
    move(middle);
    expect([actual(), !!game.ring(), c.ui().handFocus, c.ui().lesson?.device])
      .toEqual([['card:1'], false, { card: 1 }, 'keys']);
    const gear = () => state.build.weapons.map(w => [w.item, w.rank]);
    const before = gear(), charges = structuredClone(state.charges);
    const credit = (keys: readonly string[]) => keys.filter(k => k === FIRST_CARD || k === CARD_TOOLS);
    const action = () => ({
      screen: c.screen().id, moment: c.ui().handMoment?.name, mode: c.ui().handMode,
      tool: c.ui().handOpen, detail: c.ui().handDetail, hand: state.run.overlay,
      gear: gear(), relics: state.build.relics, charges: state.charges, awards: state.stats.cards,
      inputs: c.replay()!.inputs, seen: credit(c.ui().lessonsSeen ?? []), saved: credit(saves.account().first_ride),
    });
    const initial = structuredClone(action());
    expect(initial).toMatchObject({ moment: 'rest', mode: 'pick', awards: 0, inputs: [], seen: [], saved: [] });

    function reading() {
      const controls = page().controls.filter(k => !k.unseen);
      const cards = controls.filter(k => k.id.startsWith('card:'));
      const ink = page().items.flatMap(k => k.kind !== 'text' && k.alpha > 0 ? [k] : []);
      const text = page().items.flatMap(k => k.kind === 'text' && k.alpha * k.color.alpha > 0 ? [k] : []);
      const plates = ink.filter(k => k.piece?.part === 'plate.lesson');
      const slots = ink.filter(k => k.piece?.part === 'slot.hud' || k.piece?.part === 'slot.hud.final');
      const art = (id: string) => page().items.flatMap(k => k.kind !== 'text' && k.alpha > 0
        && k.art?.address === itemAddress(id) ? [[...box(k.rect), k.alpha]] : []);
      // A rim tag can sit above its card; assign it by the card column,
      // not by a global total which could hide a duplicate and a hole.
      const news = cards.map(({ drawn: r }) => text.filter(k => {
        const x = k.rect.x + k.rect.width / 2, y = k.rect.y + k.rect.height / 2;
        return x >= r.x && x < r.x + r.width && y < r.y + r.height && clean(k.text) === fresh;
      }).length);
      return {
        cards: cards.map(k => [k.id, k.name, box(k.hit), box(k.drawn)]),
        controls: controls.map(k => [k.id, k.name, k.enabled, box(k.hit), box(k.drawn)]),
        hits: actual(), news, portraits: first.map(art), weapon: art('greatsword'),
        titles: first.map(id => text.filter(k => clean(k.text) === clean(nameOf(id))).map(k => box(k.rect))),
        rack: slots.map(k => [...box(k.rect), k.alpha]),
        plate: plates.map(k => box(k.rect)),
        tips: [FIRST_CARD, CARD_TOOLS].map(key => text.filter(k => clean(k.text) === clean(words(key))
          && plates.some(p => inside(k.rect, p.rect))).map(k => box(k.rect))),
        focus: c.ui().handFocus, ring: !!game.ring(), device: c.ui().lesson?.device,
      };
    }
    const hover = structuredClone(reading());
    expect(hover.cards).toEqual(first.map((id, i) => ['card:' + i, 'card ' + id, original[i], original[i]]));
    expect(hover.news).toEqual([1, 1, 1]);
    expect(hover.rack).toEqual(homes.map(r => [...box(r), 1]));
    expect(hover.plate).toHaveLength(1);
    expect(hover.tips.map(lines => lines.length)).toEqual([1, 0]);
    expect(hover.portraits[1]).toHaveLength(1);

    const differences = new Map<string, string>();
    function submit(tag: string) {
      frame();
      expect(action(), tag).toEqual(initial);
      if (thenPick) return;
      const now = reading();
      for (const key of Object.keys(hover) as (keyof typeof hover)[]) {
        if (!differences.has(key) && JSON.stringify(now[key]) !== JSON.stringify(hover[key])) differences.set(key, tag);
      }
      if (tag === 'held 1' || tag === 'up' || tag === 'idle 30')
        console.log('PC14797', tag, JSON.stringify({ now, keyboardFocus: game.focus() }));
    }
    if (!thenPick) console.log('PC14797 hover', JSON.stringify({ hover, keyboardFocus: game.focus() }));
    mouse('pointerdown', middle, 2);
    expect(action()).toEqual(initial);
    for (let i = 1; i <= 18; i++) submit('held ' + i);
    mouse('pointerup', middle, 2);
    expect(action()).toEqual(initial);
    submit('up');
    for (let i = 1; i <= 30; i++) submit('idle ' + i);
    if (!thenPick) {
      expect(Object.fromEntries(differences), 'first submitted change by field').toEqual({});
      return;
    }

    // Independently re-hit the current submission. Do not assume that
    // preserved action state proves that the old target is still here.
    const matching = () => {
      expect(actual()).toEqual(['card:1']);
      expect(boxOf('card:1').name).toBe('card ' + first[1]);
    };
    matching();
    mouse('pointerdown', middle);
    frame();
    expect(action()).toEqual(initial);
    matching();
    const gate = state.run.gateTick;
    mouse('pointerup', middle);
    for (let step = 0; step < 24; step++) {
      frame();
      expect(c.ui().handMoment).toMatchObject({ name: 'choice', by: 'pick', chosen: 1, step, steps: 24 });
      expect([state.stats.cards, c.replay()!.inputs, gear(), state.charges]).toEqual([0, [], before, charges]);
    }
    frame();
    expect([c.screen().id, state.stats.cards, c.replay()!.inputs])
      .toEqual(['hud', 1, [{ type: 'pick', position: 1, tick: gate }]]);
    expect([gear(), state.build.relics, state.charges]).toEqual([[...before, [first[1], 1]], [], charges]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}
