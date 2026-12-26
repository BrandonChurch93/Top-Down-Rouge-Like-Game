// A nominal rank row is not its five painted pips. Compare their outer
// bounds with the actual name's descenders and the following first line.
import { capsOf, hangOf, inkRow, lineBase, stemRows } from '../../src/ui/strip-words';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { words } from '../../src/ui/words';
import styles from '../../src/data/ui/styles.json';
import { parsePaint } from '../../src/ui/compose';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit, SEED } from './helpers';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { itemAddress } from '../../src/ui/item-art';
import type { Rect } from '../../src/ui/window-rule';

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
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && a.x + a.width <= b.x + b.width
  && a.y + a.height <= b.y + b.height;

const gold = parsePaint(styles.focus_ring.gold)!;
function read({ items }: Composed, weapon: string) {
  const slots = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'slot.hud' ? [i.rect] : []);
  const rings = items.flatMap((i, j) => i.kind !== 'text' && !i.piece && i.stroke?.color === gold.color
    && i.alpha * i.stroke.alpha > 0 && i.strokeW > 0
    ? [{ box: i.rect, kind: i.kind, fill: i.fill, stroke: i.stroke, width: i.strokeW, alpha: i.alpha,
      clear: !i.clip && !items.slice(j + 1).some(k => k.alpha > 0 && k.rect.x < i.rect.x + i.rect.width
        && k.rect.x + k.rect.width > i.rect.x && k.rect.y < i.rect.y + i.rect.height && k.rect.y + k.rect.height > i.rect.y) }] : []);
  const art = items.flatMap(i => i.kind !== 'text' && i.art?.address === itemAddress(weapon) && i.alpha > 0
    ? [{ box: i.rect, alpha: i.alpha, clear: !i.clip || inside(i.rect, i.clip) }] : []);
  const rank = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'pips'
    && slots[1] && inside(i.rect, slots[1]) ? [i.piece.state] : []);
  return structuredClone({ slots, rings, art, rank });
}


const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();

const xywh = (r: Rect) => [r.x, r.y, r.width, r.height];

function layout({ controls, items }: Composed) {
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
  const slots = pieces('slot.hud').map(i => i.rect);
  return structuredClone({ faces, total: labels.length, labels: labels.map(i => [...xywh(i.rect), i.alpha]),
    tools, icons, lessons, slots, text, rank: slots[1] ? pips(slots[1]) : [] });
}

function clearance({ controls, items }: Composed, stage: string) {
  const face = controls.find(t => t.name === 'card longbow' && !t.unseen)!.drawn;
  const lines = items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
    && i.sizePx > 0 && inside(i.rect, face) ? [i] : []);
  const title = lines.find(i => clean(i.text) === 'Longbow')!;
  const pips = items.flatMap(i => i.kind !== 'text' && i.piece?.part === 'pips' && i.alpha > 0 && inside(i.rect, face)
    ? [{ rect: i.rect, state: i.piece.state, clip: i.clip }] : []).sort((a, b) => a.rect.x - b.rect.x);
  const body = lines.find(i => i.rect.y > title.rect.y)!;
  const firstBase = (i: typeof title) => {
    const height = i.sizePx * i.lineHeight;
    const caps = capsOf(i.sizePx, i.weight)!;
    expect(caps).toBeGreaterThan(0);
    expect([i.unit, i.fit ?? 1, !!i.ink]).toEqual([1, 1, false]);
    // With fit one, inkRow plus the canvas baseline cancels that
    // integer. Otherwise the first of the filed lines uses wordPlace.
    if (i.caps && (i.told?.length ?? 1) === 1) return inkRow(i.rect, caps, 0, 1) - (i.lift ?? 0);
    const room = i.rect.height - height * (i.told?.length ?? 1);
    const y = i.rect.y + (i.valign === 'top' ? 0 : i.valign === 'bottom' ? room : room / 2);
    return lineBase({ ...i, rect: { ...i.rect, height, y } }, 1)!;
  };
  const upper = lines.filter(i => i.rect.y < title.rect.y);
  const above = Math.max(...upper.map(i => i.rect.y + i.rect.height));
  const base = firstBase(title), tail = hangOf(title.text, title.sizePx, title.weight)!;
  const top = base - stemRows(title.sizePx, title.weight)!;
  const next = firstBase(body) - stemRows(body.sizePx, body.weight)!;
  const gaps = [top - above, Math.min(...pips.map(p => p.rect.y)) - (base + tail),
    next - Math.max(...pips.map(p => p.rect.y + p.rect.height))];
  if (stage === 'rest') console.log('bounds', JSON.stringify({ face, lines, pips, top, base, tail, above, next, gaps,
    peers: items.flatMap(i => i.kind !== 'text' && i.piece?.part === 'pips' && i.rect.y > 300 ? [i.rect] : []) }));
  expect([title.sizePx, title.weight, title.told?.length ?? 1, !!title.clip, pips.length, pips[2]!.state])
    .toEqual([35, 700, 1, false, 5, 'diamond empty']);
  expect(pips.map(k => k.state)).toEqual(['star filled', ...Array(4).fill('diamond empty')]);
  expect(upper.length).toBeGreaterThan(0);
  expect(tail).toBeGreaterThan(0);
  expect(pips.every(p => !p.clip && p.rect.y === pips[2]!.rect.y)).toBe(true);
  for (const [i, gap] of gaps.entries())
    expect.soft(gap, stage + ': ' + ['header → name', 'name → pips', 'pips → description'][i])
      .toBeGreaterThanOrEqual(inputs.rule.rows_clear_pt);
  return { title: title.rect, pips, body: body.rect };
}

it.each([false, true])('earned tablet title clears its full-size rank, quiet=%s', async calm => {
  const weapon = 'longbow';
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
  const find = (id: string) => {
    const matches = sink.rendered!.controls.filter(t => !t.unseen && t.id === id);
    if (matches.length !== 1 || !matches[0]!.enabled) throw new Error('Missing live target ' + id);
    return matches[0]!;
  };
  const down = new Map<number, { clientX: number; clientY: number; isPrimary: boolean }>();
  function send(pointerId: number, id?: string) {
    if (id) {
      const b = find(id).hit;
      down.set(pointerId, { clientX: (b.x + b.width / 2) * win.innerWidth / canvas.width,
        clientY: (b.y + b.height / 2) * win.innerHeight / canvas.height, isPrimary: down.size === 0 });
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
    if (calm) c.setReduceMotion('on');
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    expect([c.window().touch, c.window().deviceScale, c.layout().family, c.layout().pxPerUnit,
      c.store.textSizePct(), c.options().reduceMotion, c.flashing(), c.data.number('card_input_delay_s')])
      .toEqual([true, 1, 'ipad', 1, 125, calm, calm ? 'reduced' : 'on', 0.35]);
    send(1, 'menu.title.ride');
    send(1);
    for (let n = 0; n < handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      if (c.ui().handMoment?.name === 'rest') break;
    }
    const state = c.state()!, hand = state.run.overlay;
    if (hand?.kind !== 'hand') throw new Error('No earned hand');
    const who = () => (c.ui().lessonsSeen ?? []).filter(k => pair.includes(k));
    const clock = () => [state.clock.tick, state.run.gateTick];
    const before = structuredClone({ charges: state.charges, weapons: state.build.weapons, cards: state.stats.cards });
    const pos = before.weapons.length, start = c.replay()!.inputs.length;
    const actions = () => c.replay()!.inputs.slice(start);
    expect([state.clock.tick, hand.handNo, hand.op, hand.level, c.ui().handMoment?.name, c.ui().lesson?.device,
      c.handSubmittedPair(), who(), state.charges.reroll]).toEqual([621, 1, 1, 2, 'rest', 'touch', true, [], 1]);
    expect(state.run.gateTick).toBe(642);
    const landing = () => read(sink.rendered!, weapon);
    const gear = landing().slots;
    expect([pos, gear.length, landing().rings]).toEqual([1, 12, []]);
    const snap = () => {
      const p = layout(sink.rendered!);
      return [p.total, p.faces, p.tools, p.lessons, p.slots, p.text, landing().art];
    };
    const reach = (gate: number) => {
      for (let n = 0; n < handLimit() && state.run.gateTick < gate; n++) frame();
      expect(clock()).toEqual([621, gate]);
    };
    reach(649);
    send(2, 'run.card.tool_reroll');
    frame();
    expect([actions(), state.charges]).toEqual([[], before.charges]);
    const charge = state.run.gateTick;
    send(2);
    frame();
    const spent = { ...before.charges, reroll: 0 }, paid = [{ type: 'reroll', tick: charge }];
    const unpicked = () => {
      expect(state.run.overlay).toBe(hand);
      expect([actions(), state.charges, state.build.weapons, state.stats.cards, who(), hand.handNo, hand.op,
        state.xp.handsShown]).toEqual([paid, spent, before.weapons, before.cards, [], 1, 2, 1]);
    };
    expect(charge).toBe(650);
    reach(684);
    unpicked();
    const checkRest = clearance(sink.rendered!, 'rest'), page = snap();
    const fitted = layout(sink.rendered!);
    expect([fitted.lessons.map(l => l.key), fitted.tools.map(t => t[1]), fitted.total])
      .toEqual([pair, [48.5, 132.5, 835.5, 919.5], 3]);
    expect(find('card:1').name).toBe('card longbow');
    send(5, 'card:1');
    frame();
    expect(clearance(sink.rendered!, 'down')).toEqual(checkRest);
    expect(snap()).toEqual(page);
    unpicked();
    const gate = state.run.gateTick;
    send(5);
    const frames: ReturnType<typeof landing>[] = [];
    for (let step = 0; step < 24; step++) {
      frame();
      expect(c.ui().handMoment).toMatchObject({ name: 'choice', chosen: 1, by: 'pick', step, steps: 24 });
      unpicked();
      expect(clock()).toEqual([621, gate]);
      if (!step) expect(clearance(sink.rendered!, 'release')).toEqual(checkRest);
      frames.push(landing());
    }
    frame();
    const hud = landing(), arrival = hud.art[0]!;
    console.log('receipt', JSON.stringify({ calm, gate, counts: frames.map(f => [f.art.length, f.rings.length]),
      arrival, inputs: c.replay()!.inputs.slice(start) }));
    expect([c.screen().id, state.run.overlay, actions(), who(), state.charges, state.stats.cards, clock()])
      .toEqual(['hud', null, [...paid, { type: 'pick', position: 1, tick: gate }], pair, spent, before.cards + 1, [622, gate + 1]]);
    expect(state.build.weapons).toHaveLength(pos + 1);
    expect(state.build.weapons[pos]).toMatchObject({ item: weapon, rank: 1 });
    expect(gate).toBe(685);
    expect([hud.slots, hud.art.length, hud.rings, inside(arrival.box, gear[pos]!), hud.rank])
      .toEqual([gear, 1, [], true, ['diamond filled', ...Array(4).fill('diamond empty')]]);
    for (const [step, f] of frames.entries()) {
      expect([f.slots, f.rank]).toEqual([gear, []]);
      if (calm) {
        expect(f.rings).toEqual([{ box: gear[pos], kind: 'rect', fill: null, stroke: gold,
          width: styles.focus_ring.gold_w, alpha: 1, clear: true }]);
        expect(f.art).toHaveLength(step < 9 ? 1 : 0);
      } else {
        expect(f.art).toHaveLength(step >= 8 ? 2 : 1);
        if (step === 23) expect(f.art).toContainEqual(arrival);
      }
    }
    for (let n = 0; n < 3; n++) frame();
    expect([actions(), state.charges, state.stats.cards, state.build.weapons.length, who(), landing().rings])
      .toEqual([[...paid, { type: 'pick', position: 1, tick: gate }], spent, before.cards + 1, pos + 1, pair, []]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
