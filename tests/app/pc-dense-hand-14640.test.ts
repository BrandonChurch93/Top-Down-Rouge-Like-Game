// 037:4,6,10–12. pc-hover reads detail only at 125; pc-dense-hand
// requires the large reading on H2. Inspect all of H1, including the last
// pre-credit submit. Same external boundaries as the live pc-hover ride.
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
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import { bodyLines } from '../../src/ui/card-lines';

const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const first = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];
const dpr = 2, width = 960, height = 540;
const fresh = clean(words('run.card.badge_new'));
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const box = (b: Rect) => [b.x, b.y, b.width, b.height];

for (const pct of [100, 125, 150]) for (const seen of [false, true])
  it('dense H1 PC' + pct + ' seen=' + seen, () => ride(pct, seen), RIDES_REAL_LOOP_MS);

async function ride(pct: number, seen: boolean) {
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
  if (seen) await saves.changeAccount(draft => { draft.first_ride.push(FIRST_CARD, CARD_TOOLS); });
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
  function mouse(type: string, [clientX, clientY]: Point, buttons = type === 'pointerdown' ? 1 : 0) {
    const e = Object.assign(new Event(type, { cancelable: true }), {
      clientX, clientY, pointerId: 1, pointerType: 'mouse', isPrimary: true,
      button: type === 'pointermove' ? -1 : 0, buttons, shiftKey: false, altKey: false, ctrlKey: false, metaKey: false,
    });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.1 });
    (type === 'pointerdown' ? canvas : win).dispatchEvent(e);
  }
  const tap = (code: string) => { key(code); key(code, 'keyup'); frame(); };
  const move = (p: Point) => { mouse('pointermove', p); frame(); };
  const page = () => sink.rendered!;
  const boxOf = (id: string) => page().controls.find(k => !k.unseen && k.id === id)!;
  const centre = (id: string): Point => {
    const { x, y, width, height } = boxOf(id).hit;
    return [(x + width / 2) / dpr, (y + height / 2) / dpr];
  };
  const labels = () => page().items.flatMap(k => k.kind === 'text' && k.alpha * k.color.alpha > 0
    ? [{ text: clean(k.text), x: k.rect.x + k.rect.width / 2, y: k.rect.y + k.rect.height / 2 }] : []);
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
      .toEqual(['computer', 1, 0.5, 2, 1, first]);
    const homes = loadedLayout('hud', 'hud_wave', 'computer', pct)!.elements
      .filter(e => /^(weapon|relic) slot \d+$/.test(e.name)).map(e => {
        const [x, y, width, height] = e.box!;
        return pinnedRect(layout, { x, y, width, height }, 'top_left');
      });
    expect(homes).toHaveLength(12);
    const effects = h.cards.map(k => {
      const line = bodyLines(k.kind, k.item, k.rank, state.meta.level.land)[0];
      return clean(words(line.key, line.vars));
    });
    const faults = new Map<string, string>();
    const art = () => page().items.flatMap(i => i.kind !== 'text' && i.art?.address === itemAddress(first[1])
      && i.alpha > 0 ? [i] : []);
    const targets = () => page().controls.filter(k => !k.unseen && /^(card:|run\.card\.tool_)/.test(k.id))
      .map(k => [k.id, k.drawn, k.hit]);
    const audit = (at: string, read?: number) => {
      const check = (ok: boolean, why: string) => {
        if (!ok && !faults.has(why)) faults.set(why, at);
      };
      const ink = page().items.flatMap(k => k.kind !== 'text' && k.alpha > 0 ? [k] : []);
      const slots = ink.filter(k => k.piece?.part === 'slot.hud' || k.piece?.part === 'slot.hud.final');
      check(equal(slots.map(k => box(k.rect)), homes.map(box)) && slots.every(k => k.alpha === 1), 'pinned gear');
      const text = page().items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 ? [i] : []);
      const faces = page().controls.filter(k => !k.unseen && k.id.startsWith('card:'));
      for (const f of faces) {
        const r = f.drawn;
        const local = labels().filter(k => k.x >= r.x && k.x < r.x + r.width && k.y < r.y + r.height);
        check(local.filter(k => k.text === fresh).length === 1, 'one New per face');
        if (read !== undefined) {
          const i = Number(f.id.slice(5));
          check(local.filter(k => k.text === effects[i]).length === 1, 'one short effect');
          check(ink.filter(k => k.piece?.part === 'pips' && inside(k.rect, r)).length === 5, 'five pips');
        }
      }
      if (read !== undefined) {
        expect(c.ui().handFocus).toEqual({ card: read });
        expect(faces).toHaveLength(3);
        const bottom = Math.max(...faces.map(f => f.drawn.y + f.drawn.height));
        const strip = text.filter(i => i.rect.y >= bottom);
        const names = strip.map(i => clean(i.text)).filter(s => first.some(id => clean(nameOf(id)) === s));
        check(equal(names, [clean(nameOf(first[read]))])
          && strip.filter(i => clean(i.text) === fresh).length === 1, 'named focus reading');
        check(strip.every(i => inside(i.rect, layout.safe) && (!i.clip || inside(i.rect, i.clip))
          && (i.fit ?? 1) === 1), 'reading fit');
        const lessons = ink.filter(k => k.piece?.part === 'plate.lesson');
        check(seen ? lessons.length === 0 : lessons.length > 0, 'owed teachers');
        check(lessons.every(t => page().controls.every(k => k.unseen || [k.drawn, k.hit].every(r =>
          r.x + r.width <= t.rect.x || t.rect.x + t.rect.width <= r.x
          || r.y + r.height <= t.rect.y || t.rect.y + t.rect.height <= r.y))), 'teacher clearance');
        if (at === 'rest') console.log('reading', pct, seen, JSON.stringify({ targets: targets(), teachers: lessons.map(i => box(i.rect)),
          words: text.map(i => [clean(i.text), box(i.rect), i.sizePx]), gear: slots.map(i => box(i.rect)) }));
      }
      check(state.stats.cards === 0 && !c.replay()!.inputs.length, 'pre-credit');
    };
    const span = ticksOf(settingNumber('level_up_input_opens_s'));
    for (let i = 0; i < span; i++) {
      expect(c.ui().handMoment).toMatchObject({ name: 'entrance', step: i });
      audit('E' + i);
      frame();
    }
    frame();
    frame();
    audit('rest', 0);
    const base = targets();
    const right = centre('card:2'), mid = boxOf('card:1').hit;
    const gap: Point = [(mid.x + mid.width + boxOf('card:2').hit.x) / (2 * dpr), right[1]];
    tap('ArrowRight');
    audit('key', 1);
    for (const [p, index] of [[right, 2], [gap, 1], [right, 2]] as const) {
      move(p);
      audit('preview ' + index, index);
      expect(targets()).toEqual(base);
    }
    key('Enter');
    frame();
    audit('held', 1);
    expect(targets()).toEqual(base);
    const gate = state.run.gateTick;
    key('Enter', 'keyup');
    const path = new Map<number, number[]>();
    for (let step = 0; step < 24; step++) {
      frame();
      const m = c.ui().handMoment!;
      expect(m).toMatchObject({ name: 'choice', step, chosen: 1 });
      audit('C' + step);
      if (step >= 8) {
        const copies = art();
        const cue = copies[Number(m.parts.cards[1].light > 0)];
        if (cue?.alpha === 1 && copies.length === Number(m.parts.cards[1].light > 0) + 1)
          path.set(step, box(cue.rect));
      }
    }
    frame();
    expect([c.screen().id, state.stats.cards, c.replay()!.inputs])
      .toEqual(['hud', 1, [{ type: 'pick', position: 1, tick: gate }]]);
    const arrived = art();
    expect(arrived).toHaveLength(1);
    expect(inside(arrived[0].rect, homes[1])).toBe(true);
    expect.soft([...path.keys()]).toEqual(Array.from({ length: 16 }, (_, i) => i + 8));
    expect.soft(path.get(23), 'C23 at actual first HUD inset').toEqual(box(arrived[0].rect));
    expect(Object.fromEntries(faults)).toEqual({});
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}
