// 037:7,11–14. The HUD keeps saying the current level. Look for the
// separate, single figure under LEVEL UP in the actual composed picture.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import type { CisternDraw } from '../../src/app/hand-cistern';
import { handShowFrame } from '../../src/app/hand-show';
import { TapWatch } from '../../src/app/inputs/tap';
import { settingNumber } from '../../src/data/index';
import { xpNeed } from '../../src/sim/cards/xp';
import { iconWidth } from '../../src/ui/beside';
import { handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { reserveTemple } from '../../src/ui/binders/g2/hand-temple';
import { bindCarriedTitle, bindGeneratedTitle } from '../../src/ui/binders/g2/hand-title';
import { PANE } from '../../src/ui/binders/hand-detail';
import { FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { pctOf } from '../../src/ui/chest-extras';
import { compose, type Item } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { HAND_DEPTHS } from '../../src/ui/hand-moment';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf } from '../../src/ui/kit-register';
import { loadLaid } from '../../src/ui/laid';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { textScales, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo, windowOf } from '../app/helpers';

const { id, moment } = HAND_STANDARD;
const pct = pctOf(Math.max(...textScales()));
const ink = (i: Item): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;
const bottom = (r: Rect) => r.y + r.height;
const level = (run_level: number) => words('run.hud.level', { run_level });

beforeAll(async () => {
  await widths();
  for (const p of [pct, handRoomPct()]) await loadLayout(screens[0], HAND_MOMENTS.first, 'ipad', p);
  await loadLayout(id, moment, 'ipad', pct);
});

function opened(calm = false) {
  const c = createCore({ window: windowOf('ipad'), seed: SEED, handMoment: true, deviceReduceMotion: calm });
  c.setTextSize(pct);
  c.act('menu.title.ride');
  stepTo(c, id);
  expect(c.screen()).toMatchObject(HAND_STANDARD);
  expect(c.state()!.run.overlay).toMatchObject({ kind: 'hand', handNo: FIRST });
  expect(c.state()!.xp.handQueue).toHaveLength(0);
  return c;
}

function actual(core: Core) {
  const screen = core.screen(), state = core.state()!, facts = core.ui(), view = core.view(), flashing = core.flashing();
  const sibling = (m: string) => loadedLayout(screen.id, m, core.layout().family, core.store.textSizePct());
  const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, core.banner(), sibling);
  const draw: Parameters<typeof bindCarriedTitle>[1] = { core, state, facts, view, flashing, room,
    contact: null, layout: core.layout(), moment: facts.handMoment };
  const original = bound(screen.id, room.file, state, facts, !core.fixed(), room.sibling, view, flashing);
  return { original, draw };
}

type Draw = typeof bindCarriedTitle;
const ordinary: Draw = bindCarriedTitle;
function picture(c: Core, render: Draw, contact: CisternDraw['contact'] = null) {
  const { original, draw } = actual(c);
  const snapshot = () => JSON.stringify([original, draw.room.file, draw.facts, draw.state, draw.view,
    loadedLayout(screens[0], HAND_MOMENTS.first, 'ipad', pct), c.layout(), c.replay()!.inputs]);
  const before = snapshot();
  const laid = render(original, { ...draw, contact });
  expect(snapshot()).toBe(before);
  const key = JSON.stringify([c.screen(), false, c.layout(), c.store.textSizePct(), {}, c.saveStands(), laid.elements]);
  const seal = c.prepareHand(draw.room.file, laid);
  const page = compose(laid, c.layout(), { overScene: true, words, nameOf, scroll: {}, shut: c.shut,
    deviceScale: c.window().deviceScale, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
  expect(COMMITTED_FAULTS).toEqual([]);
  for (const item of page.items) {
    if (item.kind !== 'text' && item.piece?.part === 'pill.dark') expect(rowOf(COMMITTED, item.piece)).not.toBeNull();
  }
  const frame = seal?.(page) ?? null;
  return { page, original, laid, frame, key, source: draw.room.file };
}

function read(c: Core, v: ReturnType<typeof picture>, calm: boolean) {
  const { page } = v, state = c.state()!, now = c.ui().handMoment!;
  const said = now.stage.words, roll = now.parts.roll;
  const next = state.xp.level, prior = next - 1;
  const text = page.items.filter(ink);
  const figures = text.filter(i => i.text === level(next) || i.text === level(prior));
  const title = text.filter(i => i.text === words('run.card.title'));
  expect(title).toHaveLength(Number(!!said));
  expect(figures.map(i => i.text), 'HUD then one heading level at roll ' + roll)
    .toEqual(said ? [level(next), level(roll < 0.5 ? prior : next)] : [level(next)]);
  if (!said) return;
  const line = figures[1]!, heading = title[0]!;
  expect(heading.alpha).toBeCloseTo(said.light);
  expect(line.alpha).toBeCloseTo(said.light);
  expect(bottom(heading.rect)).toBeLessThanOrEqual(line.rect.y);
  const lesson = page.items.find(i => i.kind === 'rect' && i.piece?.part === 'plate.lesson');
  expect(lesson).toBeDefined();
  expect(bottom(line.rect)).toBeLessThan(lesson!.rect.y);
  expect(platesOf(v.laid.elements).flatMap(p => p.lines.map(k => k.text_key))).toContain(FIRST_CARD);
  const show = handShowFrame({ state, composed: page, moment: now, flashing: c.flashing(),
    reduceMotion: calm, window: c.layout() })!;
  expect(show.words!.box).toEqual(heading.rect);
  expect(show.words!.light).toBeCloseTo(said.light);
  for (const name of [HAND_DEPTHS.words, HAND_DEPTHS.behindWords, HAND_DEPTHS.overWords, HAND_DEPTHS.rest, HAND_DEPTHS.strike]) {
    expect(page.depths!.filter(d => d.name === name)).toHaveLength(1);
  }
  return { line, heading, gap: lesson!.rect.y - bottom(line.rect) };
}

it('The earned tablet entrance rolls once under the title and leaves the lesson and HUD alone', () => {
  for (const calm of [false, true]) {
    const c = opened(calm);
    const count = c.ui().handMoment!.steps!;
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThanOrEqual(handLimit());
    const positions = new Set<number>(), heights = new Set<number>();
    let gap = Infinity;
    for (let step = 0; step <= count; step++) {
      const now = c.ui().handMoment!;
      expect(now.name).toBe(step === count ? 'rest' : 'entrance');
      if (calm) expect(now.parts.roll).toBe(1);
      const v = picture(c, ordinary);
      const seen = read(c, v, calm);
      if (seen) {
        positions.add(seen.line.rect.y);
        heights.add(seen.heading.rect.height);
        gap = Math.min(gap, seen.gap);
      }
      if (step !== count) expect(c.step()).toBe(true);
    }
    expect(positions.size > 1).toBe(!calm);
    expect(heights.size > 1).toBe(!calm);
    console.log('tablet entrance', { calm, count, gap, positions: positions.size, heights: heights.size });
  }
});

it('A newly reserved resting Temple already has a single level and will not replace a standing page', () => {
  const c = opened();
  for (let step = 0; step < handLimit(); step++) {
    const state = c.state()!, hand = state.run.overlay;
    if (hand?.kind === 'hand' && c.ui().handMoment?.name === 'rest' && !state.run.frozen && state.run.gateTick >= hand.inputFrom) break;
    c.step();
  }
  const { original, draw } = actual(c);
  const temple = reserveTemple(original, draw, null);
  expect(temple).not.toBeNull();
  const v = picture(c, temple!);
  expect(v.laid).not.toBe(v.original);
  expect(v.laid.elements.find(e => e.name === 'head pill')?.text_key).toBe('run.hud.level');
  expect(read(c, v, false)!.gap).toBeGreaterThan(0);
  expect(reserveTemple(original, draw, v.page)).toBeNull();
});

it('The generated sideways source keeps its own pinned heading and rolling child', () => {
  const c = createCore({ window: windowOf('phoneSideways'), seed: SEED, handMoment: true });
  c.act('menu.title.ride');
  stepTo(c, id);
  const file = (awaitedSideways)!;
  const total = c.ui().handMoment!.steps!;
  expect(total).toBeGreaterThan(0);
  expect(total).toBeLessThanOrEqual(handLimit());
  for (let step = 0; step <= total; step++) {
    const elements = structuredClone(file.elements), state = c.state()!, facts = c.ui();
    const before = JSON.stringify([elements, file, facts, state]);
    const result = bindGeneratedTitle(elements, file, state, facts);
    expect(JSON.stringify([elements, file, facts, state])).toBe(before);
    if (!result.ok) throw new Error(result.reason);
    const pill = result.elements.find(e => e.name === 'head pill')!;
    const roll = facts.handMoment!.parts.roll;
    expect(pill.pin).toBe('top');
    expect(pill.children).toHaveLength(1);
    expect(pill.children![0].vars).toEqual({ run_level: state.xp.level - Number(roll < 0.5) });
    expect(result.elements.filter(e => e.depth === HAND_DEPTHS.words)).toHaveLength(1);
    if (step !== total) expect(c.step()).toBe(true);
  }
});

let awaitedSideways: LayoutFile | null;
beforeAll(async () => {
  awaitedSideways = await loadLaid(id, moment, 'sideways_phone', pctOf(Math.min(...textScales())));
});

function standing() {
  const c = opened();
  for (let n = 0; n < handLimit(); n++) {
    const state = c.state()!, hand = state.run.overlay;
    if (hand?.kind === 'hand' && c.ui().handMoment?.name === 'rest' && state.run.gateTick >= hand.inputFrom) return c;
    c.step();
  }
  throw new Error('No open gate');
}

it('The whole frame translates as one while the stationary pill holds both sides of the roll', () => {
  const c = opened();
  const positions = new Set<string>(), signs = new Set<number>();
  const total = c.ui().handMoment!.steps!;
  expect(total).toBeLessThanOrEqual(handLimit());
  for (let step = 0; step <= total; step++) {
    const { original, draw } = actual(c);
    const out = ordinary(original, draw);
    expect(out).not.toBe(original);
    const pill = out.elements.find(e => e.name === 'head pill')!;
    positions.add(JSON.stringify(pill.box));
    const line = pill.children![0];
    const roll = draw.moment!.parts.roll;
    const offset = line.box![1] + line.box![3] / 2 - pill.box![3] / 2;
    signs.add(Math.sign(offset));
    expect(Math.sign(offset)).toBe(roll === 0 || roll === 1 ? 0 : roll < 0.5 ? -1 : 1);
    expect(line.box![1]).toBeGreaterThanOrEqual(0);
    expect(line.box![1] + line.box![3]).toBeLessThanOrEqual(pill.box![3]);
    expect(!!pill.hidden).toBe(!draw.moment!.stage.words);
    expect(pill.children).toHaveLength(1);
    const relative = (f: LayoutFile) => {
      const rect = (d: string) => f.elements.find(e => e.depth === d)!.box!;
      const home = rect(HAND_DEPTHS.rest);
      return [HAND_DEPTHS.words, HAND_DEPTHS.strike].flatMap(d => rect(d).map((n, i) => i < 2 ? n - home[i] : n));
    };
    const prior = relative(original);
    relative(out).forEach((n, i) => expect(n).toBeCloseTo(prior[i]));
    if (step !== total) c.step();
  }
  expect(positions.size).toBe(1);
  expect(signs).toEqual(new Set([0, -1, 1]));
  console.log('stationary pill in layout units', [...positions]);
});

it('A queue fixture on the ordinary carried banner uses the bound chain and not the sample counter', () => {
  // Static counter stress, NOT an earned multi-level witness. As in the
  // title-stage test, add another owed hand at the real XP cost.
  const c = standing(), xp = c.state()!.xp;
  const cost = xpNeed(xp.level);
  xp.level++;
  xp.handQueue.push({ level: xp.level, cost });
  const v = picture(c, ordinary);
  const chain = { from: 1, to: 1 + xp.handQueue.length };
  const counter = v.original.elements.find(e => e.name === 'title banner counter')!;
  expect(counter.vars).toEqual(chain);
  const pill = v.laid.elements.find(e => e.name === 'head pill')!;
  expect(pill.children!.map(e => e.vars)).toEqual([{ run_level: xp.level }, chain]);
  const text = v.page.items.filter(ink);
  const queue = text.filter(e => e.text === words('run.card.queue', chain));
  expect(queue).toHaveLength(1);
  expect(queue[0].sizePx).toBeLessThan(counter.size! * c.layout().pxPerUnit);
  const levels = text.filter(e => e.text === level(xp.level));
  expect(levels).toHaveLength(2);
  const r = levels[1].rect;
  expect(r.x + r.width).toBeLessThan(queue[0].rect.x);
  expect(r.y).toBe(queue[0].rect.y);
  expect(reserveTemple(v.original, actual(c).draw, null)).toBeNull();
  console.log('counter fixture', pill.box, queue[0].text);
});

it('Stale contexts, mixed input and malformed anchors leave the original untouched', () => {
  const c = opened(), first = actual(c);
  c.step();
  expect(ordinary(first.original, first.draw)).toBe(first.original);
  const { original, draw } = actual(c);
  const before = JSON.stringify(original);
  expect(ordinary(original, { ...draw, contact: 'mixed' })).toBe(original);
  expect(ordinary(original, { ...draw, facts: { ...draw.facts } })).toBe(original);
  expect(ordinary(original, { ...draw, room: { ...draw.room, file: structuredClone(draw.room.file) } })).toBe(original);
  expect(ordinary(original, { ...draw, layout: { ...draw.layout } })).toBe(original);
  for (const breakIt of [
    (f: LayoutFile) => f.elements.push({ name: 'duplicate', depth: HAND_DEPTHS.rest }),
    (f: LayoutFile) => f.elements.find(e => e.depth === HAND_DEPTHS.strike)!.box![1] -= 1,
    (f: LayoutFile) => f.elements.find(e => e.depth === HAND_DEPTHS.words)!.box![0] = NaN,
    (f: LayoutFile) => f.elements.find(e => e.name === 'title banner counter')!.vars!.to += 'stale',
    (f: LayoutFile) => platesOf(f.elements)[0].plate.box![1] = 0,
  ]) {
    const broken = structuredClone(original);
    breakIt(broken);
    const saved = structuredClone(broken);
    expect(ordinary(broken, draw)).toBe(broken);
    expect(broken).toEqual(saved);
  }
  expect(JSON.stringify(original)).toBe(before);
  const fresh = picture(c, ordinary);
  expect(ordinary(fresh.laid, draw)).toBe(fresh.laid);
  c.setWindow(windowOf('wide'));
  expect(fresh.frame!.current(fresh.source, fresh.page)).toBe(false);
  c.step();
  expect(ordinary(original, draw)).toBe(original);
  expect(c.ui().lessonsSeen).not.toContain(FIRST_CARD);
});

type Picture = ReturnType<typeof picture>;
const geometry = (v: Picture) => v.page.controls.map(t => [t.id, t.name, t.drawn, t.hit, t.enabled]);
function down(c: Core, v: Picture) {
  const row = v.page.controls.find(t => t.id === 'card:' + c.ui().handOpen && t.name !== PANE)!;
  const { hit } = row, pointer = v.page.controls.indexOf(row);
  const point = { x: hit.x + hit.width / 2, y: hit.y + hit.height / 2 };
  expect(c.pressed(point)).toBe(true);
  expect(c.handRest(row)).toBe(true);
  const taps = new TapWatch(), rest = { pointer, id: row.id, enabled: row.enabled };
  taps.begin({ pointer, id: row.id, screen: id + '/' + moment, ...point, along: (point.x - row.drawn.x) / row.drawn.width });
  const up = (page: Picture['page'], seconds: number) => releaseHand(c, taps, rest, pointer, true, seconds,
    p => [...page.controls].reverse().find(t => t.enabled && !t.unseen && p.x >= t.hit.x && p.y >= t.hit.y &&
      p.x < t.hit.x + t.hit.width && p.y < t.hit.y + t.hit.height) ?? null, point);
  return { contact: { rest, taps, page: v.page, frame: v.frame }, up };
}

it('The heading does not move a landing or credit a hidden submission', () => {
  const long = settingNumber('level_up_long_press_s');
  for (const visible of [true, false]) {
    const c = standing(), stock = picture(c, f => f), v = picture(c, ordinary);
    expect(geometry(v)).toEqual(geometry(stock));
    const stockBefore = JSON.stringify([c.state()!.charges, c.replay()!.inputs]);
    const press = down(c, v);
    const { original, draw } = actual(c);
    expect(ordinary(original, { ...draw, contact: { ...press.contact, page: stock.page, frame: stock.frame } })).toBe(original);
    c.handRested(long);
    const held = picture(c, ordinary, press.contact);
    expect(held.laid).not.toBe(held.original);
    expect(geometry(held)).toEqual(geometry(picture(c, f => f, press.contact)));
    expect(press.up(held.page, long)).toBeNull();
    expect(JSON.stringify([c.state()!.charges, c.replay()!.inputs])).toBe(stockBefore);
    const next = picture(c, ordinary);
    expect(geometry(next)).toEqual(geometry(v));
    expect(next.frame!.current(next.source, next.page)).toBe(true);
    next.frame!.submit(next.page, { visible: () => visible, render: p => p });
    expect(c.ui().lessonsSeen).not.toContain(FIRST_CARD);
    const tap = down(c, next).up(next.page, long / 2)!;
    expect(c.act(tap.id, tap.along)).toBe('input');
    for (let n = 0; n < handLimit() && c.state()!.run.overlay?.kind === 'hand'; n++) c.step();
    expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toHaveLength(1);
    expect(c.ui().lessonsSeen?.filter(k => k === FIRST_CARD)).toEqual(visible ? [FIRST_CARD] : []);
  }
});

it('Only the moving title child keeps its signed offset on a lone pill', () => {
  const c = opened();
  const total = c.ui().handMoment!.steps!;
  expect(total).toBeLessThanOrEqual(handLimit());
  const signs = new Set<number>();
  for (let step = 0; step < total; step++) {
    const roll = c.ui().handMoment!.parts.roll;
    if (roll > 0 && roll < 1) {
      const real = picture(c, ordinary);
      const pill = real.laid.elements.find(e => e.name === 'head pill')!;
      const child = pill.children![0];
      const offset = child.box![1] + child.box![3] / 2 - pill.box![3] / 2;
      const scale = c.layout().pxPerUnit;
      const middle = (pill.box![1] + pill.box![3] / 2) * scale;
      const drawn = (v: ReturnType<typeof picture>) => {
        const word = read(c, v, false)!.line;
        expect(word.caps).toBe(true);
        return word.rect.y + word.rect.height / 2 - middle;
      };
      expect(drawn(real)).toBeCloseTo(offset * scale);
      signs.add(Math.sign(offset));
      // Same real label and same shifted box on an unrelated parent:
      // the ordinary one-line plate rule must still centre it.
      const other = picture(c, (original, draw) => {
        const laid = ordinary(original, draw);
        return { ...laid, elements: laid.elements.map(e => e.name === 'head pill' ? { ...e, name: 'other pill' } : e) };
      });
      expect(drawn(other)).toBeCloseTo(0);
    }
    expect(c.step()).toBe(true);
  }
  expect(signs).toEqual(new Set([-1, 1]));
});
