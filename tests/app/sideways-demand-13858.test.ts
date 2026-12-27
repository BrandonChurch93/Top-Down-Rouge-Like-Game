// 037:2d,4,8. A submitted first deal, not a forced overlay. As in
// sideways-entry-13602, only the display and asset boundaries are doubled.
import '../ui/fit/limit-loop';
import { nameOf, words } from '../../src/ui/words';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import type { Rect } from '../../src/ui/window-rule';
import { handLimit } from './helpers';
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

import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import type { Line } from '../../src/ui/card-lines';
import { breaks, lineMeasure, widths } from '../../src/ui/own-words';
import { linesTold } from '../../src/ui/line-break';
import { strings } from '../../src/data/text';
import plan from '../../src/ui/lay-hand.inputs.json';

const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const page = () => sink.rendered!;
const pieces = (part: string) => page().items.flatMap(i =>
  i.kind !== 'text' && i.alpha > 0 && i.piece?.part === part ? [i] : []);

const box = (r: Rect) => [r.x, r.y, r.width, r.height];
type Point = [number, number];
let destroy: (() => void) | undefined;
afterEach(() => {
  destroy?.();
  destroy = undefined;
  sink.shown = sink.rendered = null;
  vi.unstubAllGlobals();
});
const centre = (r: Rect) => r.x + r.width / 2;
const say = (line: Line) => clean(words(line.key, line.vars));

// Minimum across legal splits, not half the sentence advance. Check
// the actual breaker's output too: it can prefer whole sentences.
function fit() {
  const f = plan.families.sideways_phone, scale = 1.25;
  const size = f.line_pt * scale, inner = f.card_pt[0] - 2 * plan.picks.card_pad_pt;
  const measure = lineMeasure('ink_text')!;
  const required = (rows: string[]) => Math.max(...rows.flatMap((row, i) =>
    [measure(row, size), measure(row, size, i + 1 < rows.length)]));
  const table = Object.entries(strings).filter(([key]) => /^card\.(weapon|relic)\..*\.desc$/.test(key))
    .map(([key, text]) => {
      const choices = breaks(text).map(i => [text.slice(0, i).trimEnd(), text.slice(i)]);
      const lower = Math.min(...choices.map(required));
      const fits = (room: number) => {
        const rows = linesTold({ name: key, text_key: key, size, style: 'ink_text', scales: false, lines: 2,
          line_height: plan.picks.line_height, box: [0, 0, room, Math.ceil(4 * size * plan.picks.line_height) / 2] },
        { shape: 'sideways_phone', text_scale: scale }, text) ?? [text];
        return rows.length <= 2 && required(rows) <= room && clean(rows.join(' ')) === clean(text);
      };
      let room = Math.ceil(lower * 2) / 2;
      while (!fits(room) && room < measure(text, size)) room += 0.5;
      expect(fits(room), key).toBe(true);
      return { key, lower, room, fits: fits(inner) };
    });
  console.info('two-line measure', inner, size, JSON.stringify(table));
}

it('earns the sideways 125 first hand, reads only the held choice, releases and takes Lance once', async () => {
  await widths();
  fit();
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 852, innerHeight: 393, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 852, height: 393, style: {}, clientWidth: 852,
    clientHeight: 393, isConnected: true, hidden: false, checkVisibility: () => true,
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

  let pointer = 0;
  function send(type: 'pointerdown' | 'pointerup', [clientX, clientY]: Point) {
    const down = type === 'pointerdown', up = type === 'pointerup';
    if (down) pointer++;
    const event = Object.assign(new Event(type, { cancelable: true }), {
      clientX, clientY, pointerId: pointer, pointerType: 'touch', isPrimary: true,
      button: 0, buttons: up ? 0 : 1,
    });
    Object.defineProperty(event, 'timeStamp', { value: time + (up ? 11 : 1) });
    (down ? canvas : win).dispatchEvent(event);
  }

  function point(id: string): Point {
    const hit = page().controls.find(t => t.id === id && t.enabled && !t.unseen)?.hit;
    if (!hit) throw new Error('No submitted target: ' + id);
    return [Math.round(centre(hit)), Math.round(hit.y + hit.height / 2)];
  }
  const tap = (id: string) => {
    const p = point(id);
    send('pointerdown', p);
    send('pointerup', p);
  };
  game.setTextSize(125);
  await saves.retry();
  await game.draw();
  frame();
  tap('menu.title.ride');
  async function earn(n: number) {
    for (let i = 0; i < handLimit(); i++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      const s = c.state(), h = s?.run.overlay;
      if (h?.kind === 'hand' && h.handNo === n) return h;
      if (s?.run.end) break;
    }
    throw new Error('Missing idle hand ' + n + ' at T=' + c.state()?.clock.tick);
  }

  const hand = await earn(1), state = c.state()!;
  const faces = captureHandFaces(state);
  expect(hand.cards.map(o => o.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  expect([c.layout().family, c.layout().pxPerUnit, c.store.textSizePct(), c.ui().lesson?.device])
    .toEqual(['sideways_phone', 1, 125, 'touch']);
  const ink = () => page().items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 ? [i] : []);
  const fields = faces.map(o => [...(o.element ? [o.element] : []), ...o.body.slice(1),
    ...(o.mount ? [o.mount.gains, o.mount.stageWord, o.mount.benefit] : []), o.partner!].map(say));
  expect(faces.filter(o => o.element && o.mount)).toHaveLength(2);
  expect(faces[2].body.length).toBeGreaterThan(1);
  const extra = new Set(fields.flat());
  const leaks = new Map<string, string[]>();
  function check(label: string, owner?: number) {
    const visible = ink(), allowed = new Set(owner === undefined ? [] : fields[owner]);
    const wrong = visible.map(i => clean(i.text)).filter(t => extra.has(t) && !allowed.has(t));
    if (wrong.length && !leaks.has(label)) leaks.set(label, wrong);
    for (const t of allowed) {
      const rows = visible.filter(i => clean(i.text) === t);
      expect(rows, t).toHaveLength(1);
      const i = rows[0];
      expect([clean((i.told ?? [i.text]).join(' ')), i.fit ?? 1, i.clip, i.fade, i.ends])
        .toEqual([t, 1, undefined, undefined, undefined]);
      expect(inside(i.rect, c.layout().safe)).toBe(true);
      expect(i.sizePx).toBeGreaterThanOrEqual(13.75);
      const measure = lineMeasure('small', i.weight, i.tracking)!;
      for (const row of i.told ?? [i.text]) expect(measure(row, i.sizePx)).toBeLessThanOrEqual(i.rect.width + 0.001);
    }
  }
  const span = ticksOf(settingNumber('level_up_input_opens_s'));
  for (let n = 0; n < span; n++) {
    expect(c.ui().handMoment?.name).toBe('entrance');
    check('entrance');
    frame();
  }
  const targets = () => page().controls.filter(t => !t.unseen && /^(card:|run\.card\.tool_)/.test(t.id))
    .map(t => [t.id, box(t.drawn), box(t.hit)]);
  const fixed = targets(), charges = { ...state.charges };
  expect(fixed).toHaveLength(7);
  const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick');
  const unpaid = () => {
    expect([picks(), state.stats.cards, state.charges, state.run.overlay, c.ui().handMoment?.name])
      .toEqual([[], 0, charges, hand, 'rest']);
    expect(targets()).toEqual(fixed);
    expect(c.ui().lessonsSeen).not.toContain(FIRST_CARD);
    expect(c.ui().lessonsSeen).not.toContain(CARD_TOOLS);
  };
  const rest = () => {
    unpaid();
    expect([c.ui().handOpen, c.ui().handDetail ?? null, c.ui().handFocus ?? null]).toEqual([0, null, null]);
    check('rest');
    for (const [j, o] of faces.entries()) {
      const card = page().controls.find(t => t.id === 'card:' + j && t.enabled && !t.unseen)!;
      expect(box(card.hit)).toEqual([116 + 212 * j, 134.5, 196, 172.5]);
      expect(card.hit).toEqual(card.drawn);
      const own = ink().filter(i => inside(i.rect, card.drawn));
      for (const t of [nameOf(o.card.item!), say(o.effect), words('run.card.partner_evo')])
        expect(own.filter(i => clean(i.text) === clean(t)), t).toHaveLength(1);
      const effect = own.find(i => clean(i.text) === say(o.effect))!;
      expect([clean((effect.told ?? [effect.text]).join(' ')), effect.sizePx, effect.fit ?? 1, effect.rect.width])
        .toEqual([say(o.effect), 16.25, 1, 176]);
      expect(pieces('pips').filter(i => inside(i.rect, card.drawn))).toHaveLength(5);
    }
    expect(ink().filter(i => i.text === words('run.card.badge_new'))).toHaveLength(3);
  };
  rest();
  for (const [j, face] of faces.entries()) {
    const p = point('card:' + j);
    send('pointerdown', p);
    frame();
    expect(c.ui().handDetail ?? null).toBeNull();
    check('down');
    for (let n = 0; n < ticksOf(settingNumber('level_up_long_press_s')); n++) frame();
    expect(c.ui().handDetail).toEqual({ card: j });
    unpaid();
    check('read ' + j, j);
    if (face.mount) expect(say(face.mount.gains)).toContain(say(face.mount.name));
    send('pointerup', p);
    frame();
    rest();
  }
  tap('card:0');
  const gate = state.run.gateTick;
  for (let n = 0; n < 24; n++) {
    frame();
    expect(c.ui().handMoment).toMatchObject({ name: 'choice', step: n, chosen: 0 });
    check('choice');
    expect(picks()).toHaveLength(0);
  }
  frame();
  expect([c.screen().id, state.stats.cards, state.charges, picks(), state.build.weapons.map(w => w.item)])
    .toEqual(['hud', 1, charges, [{ type: 'pick', position: 0, tick: gate }], ['greatsword', 'knight_lance']]);
  expect(Object.fromEntries(leaks)).toEqual({});
});
