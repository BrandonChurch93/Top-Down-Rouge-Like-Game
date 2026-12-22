// Earn the refill. Model synchronous, kit-ready surfaces and pointer events;
// no DOM, texture loading, or substitute lesson state.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import type { HandFrame } from '../../src/app/hand-submit';
import { tablet, tabletRoute, tabletTouch } from '../../src/app/hand-terrace';
import { TapWatch } from '../../src/app/inputs/tap';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson, handRoom } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { aisle } from '../../src/ui/binders/g2/hand-aisle';
import { handCards } from '../../src/ui/binders/hand-parts';
import { FIRST_CARD, CARD_TOOLS, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type ComposeOptions, type Composed } from '../../src/ui/compose';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { needOf, widths } from '../../src/ui/own-words';
import { blockRect, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { composed, handLimit, SEED, toHand, windowOf } from '../app/helpers';

const pair = [FIRST_CARD, CARD_TOOLS];
const teacher = (pct: number) => loadedLayout('teach_captions', HAND_MOMENTS.first, 'ipad', pct)!;
const seen = (c: Core) => c.ui().lessonsSeen?.filter(k => pair.includes(k));
const touch = { pointerId: 7, isPrimary: true, pointerType: 'touch' };
const banish = 'run.card.tool_banish', confirm = 'run.card.banish_confirm';
type Command = ReturnType<Parameters<typeof tablet>[1]['command']>;
type Point = Pick<Rect, 'x' | 'y'>;
const center = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const apart = (a: Rect, b: Rect) => a.x + a.width <= b.x || b.x + b.width <= a.x
  || a.y + a.height <= b.y || b.y + b.height <= a.y;
const normalize = (s: string) => s.replace(/\s+/g, ' ').trim();
const owed = () => pair.map(k => normalize(words(k)));
const ink = (p: Composed) => p.items.flatMap(i => i.kind === 'text' && i.alpha > 0
  && i.color.alpha > 0 && i.sizePx > 0 ? [normalize(i.text)] : []);

beforeAll(async () => {
  await widths();
  for (const pct of [100, 125]) {
    await loadLayout('level_up', 'hand_standard', 'ipad', pct);
    await loadLayout('teach_captions', HAND_MOMENTS.first, 'ipad', pct);
  }
});

function until(c: Core, done: () => boolean) {
  for (let n = 0; !done() && n < handLimit(); n++) c.step();
  expect(done()).toBe(true);
}

function ready(c: Core) {
  const run = c.state()!.run, h = run.overlay;
  return h?.kind === 'hand' && run.gateTick >= h.inputFrom && c.ui().handMoment?.name === 'rest';
}

function earn(pct: number) {
  const c = createCore({ window: windowOf('ipad'), seed: SEED, handMoment: true });
  c.setTextSize(pct);
  c.setRideDevice('touch');
  toHand(c);
  until(c, () => ready(c));
  const state = c.state()!, hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('No earned hand');
  const first = hand.cards[0]!.item, charges = structuredClone(state.charges);
  expect([hand.handNo, hand.op, charges.banish]).toEqual([1, 1, 1]);
  expect(c.act(banish)).toBe('screen');
  expect(c.act('card:0')).toBe('input');
  until(c, () => c.screen().id === 'banish_confirm' && ready(c));
  expect(hand.banishAsk).toBe(0);
  expect(state.charges).toEqual(charges);
  const prompt = composed(c);
  const on = prompt.controls.find(t => t.id === confirm && t.enabled && !t.unseen)!;
  const prior = tabletTouch(c, touch, prompt, null, center(on.hit));
  expect(prior).toBeNull();
  expect(c.act(confirm)).toBe('input');
  c.step();
  expect([hand.handNo, hand.op, hand.banishAsk]).toEqual([1, 2, null]);
  expect(state.build.banished).toEqual([first]);
  expect(hand.cards[0]!.item).not.toBe(first);
  expect(state.charges).toEqual({ ...charges, banish: 0 });
  expect(ready(c)).toBe(false);
  expect(c.act('card:0')).toBe('none');
  until(c, () => ready(c));
  expect(firstHandLesson(state, c.ui())?.keys).toEqual(pair);
  return scene(c, prior);
}

function scene(core: Core, prior: Command['touch']) {
  const input: Command = { lastDevice: 'pointer', fingerLast: true, mixed: false,
    touch: prior, taps: new TapWatch(), rest: null };
  let page: Composed | null = null, frame: HandFrame | null = null;
  const route = tabletRoute(core, () => ({ page, frame, input, stale: false }));
  function draw(measure = false) {
    const state = core.state()!, screen = core.screen(), lay = core.layout(), facts = core.ui();
    const pct = core.store.textSizePct(), view = core.view(), flashing = core.flashing();
    const sibling = (m: string) => loadedLayout(screen.id, m, lay.family, pct);
    const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, core.banner(), sibling);
    const original = bound(screen.id, room.file, state, facts, !core.fixed(), room.sibling, view, flashing);
    const options: ComposeOptions = { overScene: true, nameOf, words, deviceScale: core.window().deviceScale,
      scroll: {}, shut: core.shut, cut: p => COMMITTED.parts[p] !== undefined,
      well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
    const given = () => JSON.stringify([state, facts, room.file, original, lay, teacher(100), teacher(pct), input, page]);
    const before = given();
    const witness = measure ? aisle({ file: room.file, carried: original, state, ui: facts, lay,
      sibling: room.sibling, view, flashing, textPct: pct, by: 'finger', clear: true }, loadedLayout) : null;
    const keyOf = (file: LayoutFile) => JSON.stringify([screen, false, lay, pct, options.scroll, core.saveStands(), file.elements]);
    const proposal = tablet(original, { core, room, state, facts, view, flashing, command: () => input, page, frame }, keyOf);
    expect(given() === before).toBe(true);
    const stock = compose(original, lay, options);
    let laid = proposal?.laid ?? original;
    let key = proposal?.key ?? keyOf(laid);
    const seal = proposal?.seal ?? core.prepareHand(room.file, laid);
    page = compose(laid, lay, options);
    frame = seal?.(page) ?? null;
    if (proposal && !frame) {
      laid = original;
      key = keyOf(laid);
      const fallback = core.prepareHand(room.file, laid);
      page = compose(laid, lay, options);
      frame = fallback?.(page) ?? null;
    }
    expect(page.controls).toEqual(stock.controls);
    return { page, frame, key, laid, original, room, lay, pct, witness };
  }
  return { core, draw, route, input };
}
type Shot = ReturnType<ReturnType<typeof scene>['draw']>;

function check(d: Shot, first: Shot) {
  expect(d.page.controls).toEqual(first.page.controls);
  expect(ink(d.page).filter(t => owed().includes(t))).toEqual(owed());
  const base = (file: LayoutFile) => file.elements.filter(e => e.part !== 'plate.lesson');
  expect(base(d.laid)).toEqual(base(d.original));
  const cards = handCards(d.laid.elements);
  expect(cards).toHaveLength(3);
  const top = Math.min(...cards.map(c => c.box![1]! + Math.min(0,
    ...c.children!.filter(k => !k.hidden && k.box).map(k => k.box![1]!))));
  const plates = platesOf(d.laid.elements);
  expect(plates.map(p => p.lines[0]!.text_key)).toEqual(pair);
  const boxes = plates.map(({ plate, lines }, i) => {
    const [x, y, width, height] = plate.box!;
    expect(plate.box).toEqual(platesOf(first.laid.elements)[i]!.plate.box);
    expect([width, height]).toEqual(platesOf(teacher(d.pct).elements)[i]!.plate.box!.slice(2));
    expect(needOf(lines[0]!, d.laid)?.lines).toBe(1);
    expect(top - y - height).toBeGreaterThanOrEqual(handRoom(teacher(100))!);
    const r = blockRect(d.lay, { x, y, width, height });
    for (const t of d.page.controls) for (const b of [t.hit, t.drawn, ...t.over.map(k => k.rect)]) {
      expect(apart(r, b)).toBe(true);
    }
    return r;
  });
  expect(apart(boxes[0]!, boxes[1]!)).toBe(true);
}

function hit(p: Point, page: Composed) {
  const rows = [...page.controls].reverse().filter(t => !t.unseen && p.x >= t.hit.x && p.y >= t.hit.y
    && p.x < t.hit.x + t.hit.width && p.y < t.hit.y + t.hit.height);
  return rows.find(t => t.enabled) ?? rows[0] ?? null;
}

function pick(pct: number) {
  const { core, route, draw, input } = earn(pct);
  const first = draw(true), { page, frame } = first;
  const charges = structuredClone(core.state()!.charges);
  const id = 'card:0', pointer = touch.pointerId;
  const at = center(page.controls.find(t => t.id === id)!.hit);
  const on = hit(at, page)!;
  expect(on.id).toBe(id);
  expect(page.controls.find(t => t.id === banish)?.enabled).toBe(false);
  const measured = first.witness;
  const boxes = measured && platesOf(measured.laid.elements).map(p => p.plate.box);
  const shots = [first];
  route.submit(frame!, page, { visible: () => true, render: p => p });
  expect(route.down(touch, at)).toBeUndefined();
  input.touch = tabletTouch(core, touch, page, frame, at);
  shots.push(draw());
  expect(core.handRest(on)).toBe(true);
  const rest = { pointer, id, enabled: on.enabled };
  input.rest = rest;
  input.taps.begin({ pointer, id, ...at, screen: core.screen().id + '/' + core.screen().moment, along: undefined });
  const held = draw();
  shots.push(held);
  route.submit(held.frame!, held.page, { visible: () => true, render: p => p });
  input.rest = null;
  const tap = releaseHand(core, input.taps, rest, pointer, true, 0, p => {
    const now = draw();
    shots.push(now);
    return hit(p, now.page);
  }, at);
  expect(tap?.id).toBe(id);
  expect(shots).toHaveLength(5);
  expect(seen(core)).toEqual([]);
  expect(core.act(tap!.id)).toBe('input');
  until(core, () => core.state()!.run.overlay?.kind !== 'hand');
  expect(core.state()!.charges).toEqual(charges);
  const visible = shots.map(d => ink(d.page).filter(t => owed().includes(t)));
  expect(visible, 'Full refill lessons at ' + pct + '; measured ' + JSON.stringify(boxes)).toEqual(shots.map(() => owed()));
  for (const d of shots) check(d, first);
  expect(seen(core)).toEqual(pair);
}

it('Shows both lessons through a confirmed tablet refill and new pick at normal text', () => {
  pick(100);
});

it('Shows both lessons through a confirmed tablet refill and new pick at larger text', () => {
  pick(125);
});

function stock(d: Shot) {
  expect(d.laid).toBe(d.original);
}

it('Leaves the initial deal and a rerolled second operation on their existing routes', () => {
  const c = createCore({ window: windowOf('ipad'), seed: SEED, handMoment: true });
  c.setRideDevice('touch');
  toHand(c);
  until(c, () => ready(c));
  const { draw } = scene(c, null);
  stock(draw());
  expect(c.act('run.card.tool_reroll')).toBe('input');
  c.step();
  until(c, () => ready(c));
  expect(c.state()!.run.overlay).toMatchObject({ kind: 'hand', handNo: 1, op: 2 });
  expect(c.state()!.build.banished).toEqual([]);
  stock(draw());
});

it('Rejects competing devices and pending taps without promoting an ordinary hold', () => {
  const { core, input, draw } = earn(100);
  const charges = structuredClone(core.state()!.charges);
  input.mixed = true;
  stock(draw());
  input.mixed = false;
  input.lastDevice = 'keys';
  stock(draw());
  input.lastDevice = 'pointer';
  input.fingerLast = false;
  const ordinary = draw();
  stock(ordinary);
  input.fingerLast = true;
  const on = ordinary.page.controls.find(t => t.id === 'card:0')!;
  const pointer = touch.pointerId, at = center(on.hit);
  expect(tabletTouch(core, touch, ordinary.page, ordinary.frame, at)).toBeNull();
  input.taps.begin({ pointer, ...at, id: on.id, screen: 'level_up/hand_standard', along: undefined });
  stock(draw());
  expect(core.handRest(on)).toBe(true);
  input.rest = { pointer, id: on.id, enabled: on.enabled };
  stock(draw());
  input.taps.drop();
  stock(draw());
  core.handCancel();
  input.rest = null;
  expect(core.state()!.charges).toEqual(charges);
  expect(seen(core)).toEqual([]);
});

it('Does not count hidden interrupted or replaced pictures when the hand closes', () => {
  const { core, draw, route, input } = earn(125);
  const hidden = draw();
  check(hidden, hidden);
  const at = center(hidden.page.controls.find(t => t.id === 'card:0')!.hit);
  expect(tabletTouch(core, touch, hidden.page, hidden.frame, at)).toBeNull();
  route.submit(hidden.frame!, hidden.page, { visible: () => false, render: p => p });
  expect(tabletTouch(core, touch, hidden.page, hidden.frame, at)).toBeNull();
  const interrupted = draw();
  route.submit(interrupted.frame!, interrupted.page, { visible: () => true, render(p) { input.mixed = true; return p; } });
  input.mixed = false;
  expect(tabletTouch(core, touch, interrupted.page, interrupted.frame, at)).toBeNull();
  const replaced = draw();
  route.submit(replaced.frame!, replaced.page, { visible: () => true, render: p => ({ ...p }) });
  expect(core.act('card:0')).toBe('input');
  until(core, () => core.state()!.run.overlay?.kind !== 'hand');
  expect(seen(core)).toEqual([]);
});

it('Refuses stale landings after a resize and earlier or copied contacts', () => {
  const { core, input, route, draw } = earn(100);
  const d = draw();
  const at = center(d.page.controls.find(t => t.id === 'card:1')!.hit);
  const surface = { visible: () => true, render: (p: Composed) => p };
  route.submit(d.frame!, d.page, surface);
  const old = tabletTouch(core, touch, d.page, d.frame, at);
  expect(old).not.toBeNull();
  input.touch = structuredClone(old);
  stock(draw());
  input.touch = null;
  const later = draw();
  route.submit(later.frame!, later.page, surface);
  expect(tabletTouch(core, touch, d.page, d.frame, at)).toBeNull();
  expect(tabletTouch(core, { ...touch, pointerId: touch.pointerId + 1 }, later.page, later.frame, at)).not.toBeNull();
  input.touch = old;
  stock(draw());
  input.touch = null;
  const win = core.window();
  core.setWindow({ ...win, name: null, width: win.width * 2, height: win.height * 2 });
  expect(later.frame!.current(later.room.file, later.page)).toBe(false);
  expect(tabletTouch(core, touch, later.page, later.frame, at)).toBeNull();
});

it('Preserves the spent Banish reason and card read across a moving rest without spending again', () => {
  const { core, input, route, draw } = earn(125);
  const state = core.state()!, charges = structuredClone(state.charges);
  const initial = structuredClone(state.run.overlay);
  for (const id of [banish, 'card:1']) {
    const d = draw();
    const on = d.page.controls.find(t => t.id === id)!;
    const at = center(on.hit), pointer = touch.pointerId;
    route.submit(d.frame!, d.page, { visible: () => true, render: p => p });
    input.touch = tabletTouch(core, touch, d.page, d.frame, at);
    expect(input.touch?.on?.id).toBe(id);
    expect(core.handRest(on)).toBe(true);
    const rest = { id, pointer, enabled: on.enabled };
    input.rest = rest;
    input.taps.begin({ pointer, ...at, id, screen: 'level_up/hand_standard', along: undefined });
    core.step();
    expect(d.frame!.current(d.room.file, d.page)).toBe(false);
    const held = draw();
    check(held, d);
    until(core, () => core.ui().handDetail != null);
    const read = draw();
    expect(ink(read.page).filter(t => owed().includes(t))).toEqual(owed());
    expect(read.page.controls.map(t => t.hit)).toEqual(d.page.controls.map(t => t.hit));
    if (id === banish) expect(ink(read.page)).toContain(normalize(words('run.card.tool_dim_used')));
    else expect(core.ui().handDetail).toEqual({ card: 1 });
    if (id === banish) input.taps.drop();
    input.rest = null;
    expect(releaseHand(core, input.taps, rest, pointer, true, undefined, p => hit(p, read.page), at)).toBeNull();
    expect(core.ui().handDetail).toBeNull();
    expect(state.run.overlay).toEqual(initial);
    expect(state.charges).toEqual(charges);
  }
});
