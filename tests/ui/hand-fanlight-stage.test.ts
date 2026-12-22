// Exercise the tablet choice at the two app boundaries: down before refreshing
// hits, then a fresh bind on each paint. Synchronous submission, not WebGL.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import type { HandFrame } from '../../src/app/hand-submit';
import { tablet as choose, tabletTouch as contact, terrace } from '../../src/app/hand-terrace';
import { TapWatch } from '../../src/app/inputs/tap';
import { playerStick } from '../../src/app/inputs/touch';
import { overRide } from '../../src/app/title-art';
import { settingNumber } from '../../src/data/index';
import { cardTold } from '../../src/sim/cards/told';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { handCards, handTools } from '../../src/ui/binders/hand-parts';
import { FIRST_CARD, CARD_TOOLS, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { bodyLines, partnerItems, partnerLine } from '../../src/ui/card-lines';
import { compose, type Composed } from '../../src/ui/compose';
import { itemOf } from '../../src/ui/item-art';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { saidBy, widths } from '../../src/ui/own-words';
import { blockRect, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo, windowOf } from '../app/helpers';

const pair = [FIRST_CARD, CARD_TOOLS];
const teacher = (pct: number) => loadedLayout('teach_captions', HAND_MOMENTS.first, 'ipad', pct)!;
const clean = (s: string) => s.replace(/[\s\u2060]+/gu, ' ').trim();
const seen = (c: Core) => c.ui().lessonsSeen?.filter(k => pair.includes(k));
const finger = { pointerId: 1, isPrimary: true, pointerType: 'touch' };
type Point = Pick<Rect, 'x' | 'y'>;
const inside = (p: Point, r: Rect) => p.x >= r.x && p.y >= r.y && p.x < r.x + r.width && p.y < r.y + r.height;
const middle = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width
  && a.y < b.y + b.height && b.y < a.y + a.height;
const boxes = (page: Composed) => page.controls.map(c => [c.id, c.name, c.enabled, c.unseen, c.drawn, c.hit,
  c.over.map(v => v.rect)]);
const ink = (page: Composed) => page.items.flatMap(i => i.kind === 'text' && i.sizePx > 0 && i.alpha * i.color.alpha > 0
  ? [{ text: clean(i.text), rect: i.rect }] : []);
function advance(core: Core, done: () => boolean) {
  for (let i = 0; !done() && i < handLimit(); i++) core.step();
  expect(done()).toBe(true);
}

beforeAll(async () => {
  await widths();
  for (const pct of [100, 125, 150]) {
    await loadLayout('level_up', 'hand_standard', 'ipad', pct);
    await loadLayout('teach_captions', HAND_MOMENTS.first, 'ipad', pct);
  }
});

type Command = ReturnType<Parameters<typeof choose>[1]['command']>;
interface Picture {
  file: LayoutFile; laid: LayoutFile; page: Composed; frame: HandFrame | null; key: string; fitted: boolean;
}
function ride(pct: number, entrance = true, reduced = false) {
  const core = createCore({ seed: SEED, window: windowOf('ipad'), handMoment: true });
  if (reduced) core.setReduceMotion('on');
  core.setTextSize(pct);
  core.setRideDevice('touch');
  const input: Command = { taps: new TapWatch(), mixed: false, rest: null, lastDevice: 'pointer',
    fingerLast: true, touch: contact(core, finger, null, null, core.layout().safe) };
  const command = () => ({ ...input });
  core.act('menu.title.ride');
  stepTo(core, 'level_up');
  const stick = playerStick(k => core.store.setting(k));
  stick.fit(core.layout().scale * core.window().deviceScale);
  let prior: Picture | undefined;
  function bind(ready = true): Picture {
    const lay = core.layout(), state = core.state()!, facts = core.ui(), screen = core.screen();
    const view = core.view(), flashing = core.flashing();
    const sibling = (m: string) => loadedLayout(screen.id, m, lay.family, pct);
    const file = sibling(screen.moment!)!;
    const room = roomUnderBanner(screen.id, file, screen.moment, core.banner(), sibling);
    const ordinary = overRide(bound(screen.id, room.file, state, facts, !core.fixed(), room.sibling, view, flashing));
    const stamp = () => JSON.stringify([state, facts, lay, view, room.file, teacher(100), teacher(pct), ordinary, input, prior?.page]);
    const before = stamp();
    const keyOf = (host: LayoutFile) => JSON.stringify([screen, false, lay, pct, {}, core.saveStands(),
      host === file ? 0 : host.elements]);
    const fitted = choose(ordinary, { core, state, facts, room, view, flashing, command,
      page: prior?.page ?? null, frame: prior?.frame ?? null }, keyOf);
    expect(stamp() === before).toBe(true);
    const laid = fitted?.laid ?? ordinary, key = fitted?.key ?? keyOf(laid);
    const seal = fitted?.seal ?? core.prepareHand(room.file, laid);
    if (prior && prior.key === key && (seal ? prior.frame?.current(room.file, prior.page) : prior.frame === null)) return prior;
    const page = compose(laid, lay, { overScene: true, words, nameOf, deviceScale: core.window().deviceScale,
      scroll: {}, shut: core.shut, cut: id => !!COMMITTED.parts[id], iconWidth: (id, h) => iconWidth(COMMITTED, id, h),
      well: (id, r) => wellOf(COMMITTED, id, r) });
    const next = { file, page, laid, key, fitted: !!fitted, frame: ready && seal ? seal(page) : null };
    if (ready) prior = next;
    return next;
  }
  function paint() {
    const next = bind();
    let draws = 0;
    const render = (page: Composed) => { expect(page === next.page).toBe(true); draws++; return page; };
    if (next.frame) next.frame.submit(next.page, { visible: () => prior === next, render });
    else render(next.page);
    expect(draws).toBe(1);
    return next;
  }
  function at(p: Point) {
    return [...bind().page.controls].reverse().find(t => t.enabled && !t.unseen && inside(p, t.hit)) ?? null;
  }
  function down(p: Picture, id: string) {
    const point = middle(p.page.controls.find(t => t.id === id)!.hit);
    expect(core.pressed(point)).toBe(true);
    core.setRideDevice('touch');
    expect(input.rest).toBeNull();
    input.touch = contact(core, finger, p.page, p.frame, point);
    const target = at(point)!;
    expect(target.id).toBe(id);
    expect(core.handRest(target)).toBe(true);
    const pointer = finger.pointerId, screen = core.screen();
    input.taps.begin({ ...point, pointer, id, along: undefined, screen: screen.id + '/' + screen.moment });
    input.rest = { pointer, id, enabled: target.enabled };
    const move = (end: Point) => input.taps.stays(pointer, end.x, end.y, (x, y) => stick.rests(x, y));
    const lift = (seconds: number, end: Point | null = point) => {
      const held = input.rest;
      input.rest = null;
      if (end) move(end);
      return releaseHand(core, input.taps, held, pointer, end !== null, seconds, at, end);
    };
    return { move, lift, proof: input.touch?.on?.id };
  }
  expect(core.ui().handMoment?.name).toBe('entrance');
  if (entrance) paint();
  advance(core, () => core.ui().handMoment?.name === 'rest' && core.state()!.run.gateTick >= core.state()!.run.overlay!.inputFrom);
  expect(firstHandLesson(core.state()!, core.ui())?.keys).toEqual(pair);
  return { core, input, bind, paint, down };
}

function cycle(pct: number) {
  const { core, input, paint, down } = ride(pct);
  const state = core.state()!, hand = state.run.overlay!;
  if (hand.kind !== 'hand') throw new Error('Expected earned hand');
  const still = () => JSON.stringify([state.charges, state.run.overlay, core.ui().handMode]);
  const initial = paint(), before = still(), controls = boxes(initial.page);
  const ids = [...hand.cards.map((_, i) => 'card:' + i),
    ...handTools(initial.laid.elements).map(t => 'run.card.tool_' + t.name.slice('tool '.length))];
  expect(ids).toHaveLength(7);
  const rect = (box: number[]) => blockRect(core.layout(), { x: box[0]!, y: box[1]!, width: box[2]!, height: box[3]! });
  const expected = platesOf(teacher(pct).elements).map(({ plate }) => rect(plate.box!));
  const positions = (p: Picture) => platesOf(p.laid.elements).filter(v => !v.plate.hidden).map(v => rect(v.plate.box!));
  const launch = { fitted: initial.fitted, positions: positions(initial), visible: pair.map(k =>
    ink(initial.page).some(v => v.text === clean(words(k)))), gate: state.run.gateTick >= hand.inputFrom };
  const hold = settingNumber('level_up_long_press_s');
  const history = [];
  const phases = () => {
    const p = core.ui().handMoment!.parts;
    return [p.raysTurn, p.pipBreath];
  };
  for (const id of ids) {
    const landing = paint(), press = down(landing, id);
    const pending = paint(), start = phases();
    const raw = () => pending.frame?.current(pending.file, pending.page);
    const live = raw();
    core.step();
    const moved = phases(), after = raw();
    const holding = paint();
    core.handRested(hold);
    core.step();
    const reading = paint(), text = ink(reading.page);
    const lessons = pair.map(k => text.filter(t => t.text === clean(words(k))).map(t => t.rect));
    const owner = core.ui().handDetail;
    const read = owner && ('card' in owner ? 'card:' + owner.card : 'run.card.tool_' + owner.tool.slice('tool '.length));
    const sheet = reading.laid.elements.find(e => !e.hidden && e.opacity !== 0 && e.role === 'read' && e.name.startsWith('detail '));
    const area = sheet?.box ? rect(sheet.box) : null;
    const complete = area && hand.cards.every((card, i) => {
      const box = id === 'card:' + i ? area : reading.page.controls.find(t => t.id === 'card:' + i)!.drawn;
      const on = text.filter(t => overlaps(t.rect, box)).map(t => t.text);
      const mate = partnerLine(card.kind, card.item);
      const benefit = bodyLines(card.kind, card.item, card.rank, state.meta.level.land);
      const needs = [...benefit, ...(mate ? [mate] : [])].map(l => clean(words(l.key, l.vars)));
      if (card.item) needs.push(clean(nameOf(card.item)));
      const mount = cardTold(state, card).mount;
      if (mount && id === 'card:' + i) for (const key of ['name', 'line']) needs.push(clean(words('card.mutation.' + mount.id + '.' + key)));
      return needs.every(t => on.includes(t));
    });
    const tool = !id.startsWith('run.card.tool_') || area && text.some(t => overlaps(t.rect, area)
      && t.text === clean(words(id.replace('tool_', 'help_'))));
    history.push({ id, proof: press.proof, read, live, after, start, moved, area, positions: positions(reading),
      routed: [landing, pending, holding, reading].map(p => p.fitted), lessons,
      same: [landing, pending, holding, reading].every(p => JSON.stringify(boxes(p.page)) === JSON.stringify(controls)),
      complete, tool, keyChanged: reading.key !== pending.key });
    expect(press.lift(hold)).toBeNull();
    expect(core.ui().handDetail).toBeNull();
    expect(still()).toBe(before);
    expect(seen(core)).toEqual([]);
    core.step();
    paint();
  }
  const all = launch.gate && launch.visible.every(Boolean) && JSON.stringify(launch.positions) === JSON.stringify(expected)
    && history.every(h => h.id === h.proof && h.id === h.read && h.live && h.after === false
    && h.start.every((s, i) => typeof s === 'number' && s !== h.moved[i])
    && h.routed.every(Boolean) && h.same && h.complete && h.tool && h.keyChanged
    && JSON.stringify(h.positions) === JSON.stringify(expected)
    && h.lessons.every((lines, i) => lines.length === 1 && inside(middle(lines[0]!), expected[i]!)));
  expect(all, 'Seven moving reads ' + JSON.stringify({ pct, expected, launch, history })).toBe(true);
  const cards = handCards(initial.laid.elements);
  for (const [i, card] of hand.cards.entries()) {
    const kids = cards[i]!.children!.filter(k => !k.hidden && !!k.box && k.opacity !== 0);
    expect(kids.filter(k => k.picture).map(k => itemOf(k.picture!))).toEqual([card.item, ...partnerItems(card.kind, card.item)]);
    expect(kids.map(saidBy).map(clean)).toContain(words('run.card.partner_evo'));
    expect(kids.find(k => k.name.endsWith(' rank'))!.children![card.rank - 1]!.state).toBe('star filled');
  }
  for (const end of [null, core.layout().safe]) {
    const press = down(paint(), 'card:1');
    core.handRested(hold);
    core.step();
    expect(boxes(paint().page)).toEqual(controls);
    if (end) expect(press.move(end)).toBe(false);
    core.step();
    expect(boxes(paint().page)).toEqual(controls);
    expect(press.lift(hold, end)).toBeNull();
    expect(still()).toBe(before);
    expect(paint().key).toBe(initial.key);
  }
  expect(input.rest).toBeNull();
  const last = down(paint(), 'card:2');
  paint();
  const tap = last.lift(0)!;
  expect(tap.id).toBe('card:2');
  expect(core.act(tap.id, tap.along)).toBe('input');
  advance(core, () => core.state()!.run.overlay?.kind !== 'hand');
  expect(seen(core)).toEqual(pair);
}

it('retains the charge lesson during seven advancing tablet reads at normal text', () => {
  cycle(100);
});

it('retains the charge lesson during seven advancing tablet reads at larger text', () => {
  cycle(125);
});

it('requires the actual visible submission before granting a landing or credit', () => {
  const { core, bind, input } = ride(100, false);
  expect(bind(false).frame).toBeNull();
  const p = bind(), point = middle(p.page.controls.find(t => t.id === 'card:0')!.hit);
  expect(contact(core, finger, p.page, p.frame, point)).toBeNull();
  p.frame!.submit(p.page, { visible: () => true, render(page) { input.mixed = true; return page; } });
  input.mixed = false;
  expect(contact(core, finger, p.page, p.frame, point)).toBeNull();
  expect(core.act('card:0')).toBe('input');
  advance(core, () => core.state()!.run.overlay?.kind !== 'hand');
  expect(seen(core)).toEqual([]);
});

it('rejects stale and copied tablet landings and preserves the largest text fallback', () => {
  const { core, paint } = ride(125), p = paint();
  const point = middle(p.page.controls.find(t => t.id === 'card:1')!.hit);
  expect(contact(core, finger, structuredClone(p.page), p.frame, point)).toBeNull();
  const win = core.window();
  core.setWindow({ ...win, name: null, width: win.width * 2, height: win.height * 2 });
  expect(contact(core, finger, p.page, p.frame, point)).toBeNull();
  expect(ride(150).bind().fitted).toBe(false);
});

it('rebinds while calm without requiring an entrance picture or moving targets', () => {
  const { core, paint, down } = ride(125, false, true);
  const first = paint(), press = down(first, 'card:1');
  expect(core.ui().handMoment!.parts).toMatchObject({ rays: 'still', raysTurn: null, pipBreath: null });
  expect(press.proof).toBe('card:1');
  paint();
  core.step();
  const hold = settingNumber('level_up_long_press_s');
  core.handRested(hold);
  const read = paint();
  expect(boxes(read.page)).toEqual(boxes(first.page));
  expect(platesOf(read.laid.elements).map(v => v.plate.box)).toEqual(platesOf(teacher(125).elements).map(v => v.plate.box));
  expect(press.lift(hold)).toBeNull();
  expect(core.ui().handDetail).toBeNull();
});

it('carries only bounded decorative phases and refuses an old frame for a new landing', () => {
  const { core, paint, bind, down } = ride(100);
  const initial = paint(), press = down(initial, 'card:0'), p = paint();
  core.step();
  expect(p.frame!.current(p.file, p.page)).toBe(false);
  expect(contact(core, finger, p.page, p.frame, middle(p.page.controls.find(c => c.id === 'card:0')!.hit))).toBeNull();
  expect(bind(false).fitted).toBe(true);
  const m = core.ui().handMoment!, hand = core.state()!.run.overlay!;
  if (hand.kind !== 'hand') throw new Error('Missing hand');
  // Negative probes only. Every read starts again from the real held page.
  function refuse<T, K extends keyof T>(object: T, key: K, replacement: T[K]) {
    const original = object[key];
    object[key] = replacement;
    try { expect(bind(false).fitted, String(key)).toBe(false); }
    finally { object[key] = original; }
  }
  for (const phase of ['raysTurn', 'pipBreath'] as const) {
    for (const bad of [null, -1, 1, NaN, Infinity]) refuse(m.parts, phase, bad);
  }
  refuse(m.parts, 'tools', 0);
  refuse(m.parts, 'slotLit', true);
  refuse(m, 'step', 0);
  refuse(hand, 'op', hand.op + 1);
  refuse(hand.cards, 0, { ...hand.cards[0]! });
  refuse(p.page.items, 0, structuredClone(p.page.items[0]!));
  const line = p.page.items.find(i => i.kind === 'text' && clean(i.text) === clean(words(CARD_TOOLS)))!;
  refuse(line, 'alpha', 0);
  refuse(line.rect, 'x', line.rect.x + 1);
  expect(bind(false).fitted).toBe(true);
  core.setTextSize(125);
  core.setTextSize(100);
  expect(bind(false).fitted).toBe(false);
  expect(press.lift(0, null)).toBeNull();
});

it('does not let another input or a recreated contact inherit the held target', () => {
  const { core, paint, down, input, bind } = ride(125);
  const first = paint(), point = middle(first.page.controls.find(c => c.id === 'card:1')!.hit);
  for (const e of [{ ...finger, isPrimary: false }, { ...finger, pointerType: 'mouse' }]) {
    expect(contact(core, e, first.page, first.frame, point)).toBeNull();
  }
  const press = down(first, 'card:1');
  paint();
  core.step();
  const rest = input.rest!, touch = input.touch!;
  const refuse = () => expect(bind(false).fitted).toBe(false);
  input.rest = { ...rest };
  refuse();
  input.rest = rest;
  input.touch = structuredClone(touch);
  refuse();
  input.touch = touch;
  input.lastDevice = 'pad';
  refuse();
  input.lastDevice = 'pointer';
  input.mixed = true;
  refuse();
  input.mixed = false;
  rest.id = 'card:0';
  refuse();
  rest.id = 'card:1';
  rest.pointer++;
  refuse();
  rest.pointer--;
  expect(bind(false).fitted).toBe(true);
  const win = core.window();
  core.setWindow({ ...win, name: null, width: win.height, height: win.width });
  core.setWindow(win);
  refuse();
  expect(press.lift(0, null)).toBeNull();
});

it('refuses a covered or interrupted submission and never spends a cancelled banish', () => {
  const { core, down, bind, paint } = ride(100);
  const charges = structuredClone(core.state()!.charges);
  const press = down(paint(), 'run.card.tool_banish');
  core.handRested(settingNumber('level_up_long_press_s'));
  core.step();
  const p = bind();
  p.frame!.submit(p.page, { visible: () => true, render(page) {
    core.setControllerLost(true);
    return page;
  } });
  expect(p.frame!.current(p.file, p.page)).toBe(false);
  expect(press.lift(0, null)).toBeNull();
  expect(core.act('run.ctrl.lost_resume')).toBe('screen');
  expect(core.act('pause')).not.toBe('none');
  core.step();
  expect(core.state()!.run.pause).not.toBeNull();
  expect(core.state()!.charges).toEqual(charges);
  expect(seen(core)).toEqual([]);
});

it('leaves disabled and later hand counterexamples to the independent original route', () => {
  // Hostile exclusions, not a claim about a second XP award or a real spend.
  const { core, input, bind } = ride(100, false);
  const state = core.state()!, hand = state.run.overlay!;
  if (hand.kind !== 'hand') throw new Error('Missing hand');
  const legacy = () => {
    const screen = core.screen(), facts = core.ui(), view = core.view(), flashing = core.flashing();
    const sibling = (m: string) => loadedLayout(screen.id, m, 'ipad', 100);
    const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, core.banner(), sibling);
    const ordinary = overRide(bound(screen.id, room.file, state, facts, !core.fixed(), room.sibling, view, flashing));
    const key = (file: LayoutFile) => JSON.stringify([screen, false, core.layout(), 100, {}, core.saveStands(), file.elements]);
    const old = terrace(ordinary, { core, state, facts, room, view, flashing, command: () => ({ ...input }),
      page: null, frame: null }, key);
    const routed = bind(false);
    expect(routed.fitted).toBe(!!old);
    expect(routed.key === (old?.key ?? key(ordinary))).toBe(true);
  };
  const before = state.charges.reroll;
  state.charges.reroll = 0;
  legacy();
  state.charges.reroll = before;
  hand.handNo++;
  legacy();
  hand.handNo--;
  expect(seen(core)).toEqual([]);
});
