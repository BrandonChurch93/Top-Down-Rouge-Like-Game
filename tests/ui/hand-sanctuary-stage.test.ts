// The first playable tablet picture is not the last picture of its entrance.
// Positive submissions below model the page surface, not GPU residency.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { drawCistern, type CisternDraw, type CisternPress } from '../../src/app/hand-cistern';
import type { HandFrame } from '../../src/app/hand-submit';
import { TapWatch } from '../../src/app/inputs/tap';
import { overRide } from '../../src/app/title-art';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/ticks';
import { iconWidth } from '../../src/ui/beside';
import { handRoom, handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { reserveTemple, watchTemple } from '../../src/ui/binders/g2/hand-temple';
import { PANE } from '../../src/ui/binders/hand-detail';
import { FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { pctOf } from '../../src/ui/chest-extras';
import { compose, type Composed, type Item } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { itemAddress } from '../../src/ui/item-art';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { textScales, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo, windowOf } from '../app/helpers';

const pct = pctOf(Math.max(...textScales()));
const lesson = (p: number) => loadedLayout(screens[0], HAND_MOMENTS.first, 'ipad', p)!;
const restTime = () => settingNumber('level_up_long_press_s');
const selectors = (p: Composed) => p.controls.filter(t => t.id.startsWith('card:') && t.name !== PANE);
const targets = (p: Composed) => p.controls.map(t => [t.id, t.name, t.enabled, t.drawn, t.hit]);
const ink = (i: Item): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' && i.alpha * i.color.alpha > 0;
const plain = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const texts = (items: Item[]) => items.filter(ink).map(i => plain(i.text));
const foot = (r: Rect) => r.y + r.height;
const hit = (p: Composed, at: { x: number; y: number }) => [...p.controls].reverse().find(t =>
  t.enabled && !t.unseen && t.hit.x <= at.x && at.x < t.hit.x + t.hit.width && t.hit.y <= at.y && at.y < foot(t.hit)) ?? null;
const snapshot = (c: Core) => JSON.stringify([captureHandFaces(c.state()!), c.state()!.charges,
  c.ui().handOpen, c.ui().lessonsSeen, c.replay()!.inputs]);
interface Watching {
  watch: NonNullable<ReturnType<typeof watchTemple>>;
  page: Composed;
  frame: HandFrame;
}
type Route = Watching | ((carried: LayoutFile, draw: CisternDraw) => LayoutFile);
const ordinary: Route = file => file;

beforeAll(async () => {
  await widths();
  for (const p of [handRoomPct(), pct]) await loadLayout(screens[0], HAND_MOMENTS.first, 'ipad', p);
  await loadLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'ipad', pct);
});

function bind(core: Core, contact: CisternDraw['contact'] = null) {
  const state = core.state()!, facts = core.ui(), view = core.view(), flashing = core.flashing();
  const { id, moment } = core.screen();
  const sibling = (m: string) => loadedLayout(id, m, core.layout().family, core.store.textSizePct());
  const room = roomUnderBanner(id, sibling(moment!)!, moment, core.banner(), sibling);
  const carried = overRide(bound(id, room.file, state, facts, !core.fixed(), room.sibling, view, flashing));
  const draw: CisternDraw = { core, state, facts, room, view, flashing, contact };
  return { carried, draw };
}

function picture(core: Core, route: Route, contact: CisternDraw['contact'] = null) {
  const { carried, draw } = bind(core, contact);
  const source = draw.room.file;
  const original = () => JSON.stringify([source, lesson(pct), lesson(handRoomPct()), carried, draw.state,
    draw.facts, core.layout(), core.replay()!.inputs]);
  const before = original();
  const candidate = typeof route === 'function' ? null : route.watch.bind(carried, draw, route.page, route.frame);
  const laid = typeof route === 'function' ? route(carried, draw) : candidate?.laid ?? carried;
  expect(original()).toBe(before);
  const key = JSON.stringify([core.screen(), false, core.layout(), pct, {}, core.saveStands(), laid.elements]);
  const seal = core.prepareHand(source, laid);
  const page = compose(laid, core.layout(), { overScene: true, words, nameOf, deviceScale: core.window().deviceScale,
    scroll: {}, shut: core.shut, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
  expect(COMMITTED_FAULTS).toEqual([]);
  for (const i of page.items) {
    if (i.kind === 'rect' && i.piece && /^(plate\.lesson|card\.frame\.default|badge\.count)/.test(i.piece.part))
      expect(rowOf(COMMITTED, i.piece)).not.toBeNull();
  }
  const raw = seal?.(page) ?? null;
  const frame = candidate ? candidate.protect(page, raw) : raw;
  if (candidate && typeof route !== 'function') {
    expect(frame?.current(source, page)).toBe(true);
    route.page = page;
    route.frame = frame!;
  }
  return { page, frame, key, source, laid, carried };
}
type Picture = ReturnType<typeof picture>;

function present(v: Picture) {
  let submitted: Composed | null = null;
  const render = (p: Composed) => (submitted = p);
  if (v.frame) v.frame.submit(v.page, { visible: () => true, render });
  else render(v.page);
  expect(submitted).toBe(v.page);
}
const contains = (a: Rect, b: Rect) => a.x <= b.x && b.x + b.width <= a.x + a.width &&
  a.y <= b.y && foot(b) <= foot(a);
const meets = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width &&
  a.y < foot(b) && b.y < foot(a);
// over contains only edge-crossers. Use actual painted owner bounds and
// reject duplicate, clipped, shortened, squeezed or subsequently covered ink.
function onFace(p: Composed, owner: Rect, expected: string) {
  const matches = p.items.filter(ink).filter(i => plain(i.text) === expected);
  const line = matches[0];
  return matches.length === 1 && contains(owner, line.rect) && !line.clip && line.sizePx > 0 &&
    (line.fit ?? 1) >= 1 && (line.told?.length ?? 1) <= line.lines &&
    plain((line.told ?? [line.text]).join(' ')) === expected &&
    !p.items.slice(p.items.indexOf(line) + 1).some(i => i.alpha > 0 && meets(line.rect, i.rect) &&
      (i.kind === 'text' ? i.color.alpha > 0 || !!i.icon : !!i.piece || !!i.art || !!i.glow ||
        !!i.wash || (i.fill?.alpha ?? 0) > 0 || (i.stroke?.alpha ?? 0) > 0));
}
function measure(c: Core, v: Picture) {
  const p = v.page, k = c.layout().pxPerUnit;
  const plate = p.items.find(i => i.kind === 'rect' && i.piece?.part === 'plate.lesson' && i.alpha > 0)?.rect;
  const all = selectors(p).flatMap(t => [t.hit, t.drawn, ...t.over.filter(i => i.alpha > 0).map(i => i.rect)]);
  const rows = selectors(p).map(t => texts(p.items.filter(i => contains(t.drawn, i.rect))));
  const effects = captureHandFaces(c.state()!).map(f => plain(words(f.effect.key, f.effect.vars)));
  const slots = p.items.filter(i => i.kind === 'rect' && i.piece?.part === 'slot.hud' && i.alpha > 0);
  const first = Math.min(...all.map(r => r.y));
  return { targets: targets(p), rows, effects, visible: effects.map((e, i) =>
    rows[i]?.includes(e) && onFace(p, selectors(p)[i]!.drawn, e)),
    words: texts(p.items), lesson: plate, required: handRoom(lesson(handRoomPct())),
    gap: plate && (first - foot(plate)) / k, hud: slots.map(i => i.rect),
    counts: p.controls.filter(t => t.name.startsWith('tool ')).map(t => [t.id,
      texts(p.items.filter(i => meets(t.drawn, i.rect))), t.over.map(i => i.rect)]),
    depth: platesOf(v.laid.elements).flatMap(a => a.lines.map(l => l.depth)), k };
}

function arrive(report = true) {
  const c = createCore({ window: windowOf('ipad'), seed: SEED, handMoment: true });
  c.setTextSize(pct);
  c.act('menu.title.ride');
  stepTo(c, HAND_STANDARD.id);
  const h = c.state()!.run.overlay;
  if (h?.kind !== 'hand') throw new Error('A live hand is required');
  expect(h.handNo).toBe(FIRST);
  expect(h.cards.map(card => card.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  expect(c.options().reduceMotion).toBe(false);
  const n = ticksOf(settingNumber('level_up_input_opens_s'));
  let route: Watching | undefined;
  for (let step = 0; step < n; step++) {
    expect(c.ui().handMoment).toMatchObject({ name: 'entrance', step, steps: n });
    if (step === n - 1) {
      const { carried, draw } = bind(c);
      expect(reserveTemple(carried, draw, null)).toBeNull();
      const last = picture(c, ordinary);
      const watch = watchTemple(draw, last.page, last.frame)!;
      expect(watch).not.toBeNull();
      last.frame = watch.frame;
      route = { watch, page: last.page, frame: watch.frame };
      present(last);
      expect(c.handRest(selectors(last.page)[0]!)).toBe(false);
      if (report) console.log('entering', JSON.stringify({ step, due: h.inputFrom - c.state()!.run.gateTick,
        tools: c.ui().handMoment!.parts.tools, targets: targets(last.page) }));
    }
    c.step();
  }
  expect(c.ui().handMoment?.name).toBe('rest');
  expect(c.state()!.run.gateTick).toBeGreaterThanOrEqual(h.inputFrom);
  expect(c.ui().handMoment?.parts.tools).toBe(1);
  const { carried, draw } = bind(c);
  if (!route) throw new Error('No final entrance');
  const landed = picture(c, route);
  expect(landed.laid).not.toBe(landed.carried);
  present(landed);
  expect(reserveTemple(carried, draw, landed.page)).toBeNull();
  if (report) console.log('rest', JSON.stringify({ step: n, due: h.inputFrom - c.state()!.run.gateTick,
    carried: measure(c, picture(c, ordinary)), cistern: measure(c, picture(c, drawCistern)), landed: measure(c, landed) }));
  return { c, route, landed };
}

function read(c: Core, route: Watching, landed: Picture) {
  const row = selectors(landed.page)[0]!;
  const { x, y, width, height } = row.hit;
  const point = { x: x + width / 2, y: y + height / 2 };
  const pointer = landed.page.controls.indexOf(row), taps = new TapWatch();
  expect(hit(landed.page, point)).toBe(row);
  expect(c.pressed(point)).toBe(true);
  expect(c.handRest(row)).toBe(true);
  const rest = { pointer, id: row.id, enabled: row.enabled };
  taps.begin({ pointer, id: rest.id, ...point, screen: c.screen().id + '/' + c.screen().moment,
    along: (point.x - row.drawn.x) / row.drawn.width });
  expect(route.watch.land({ taps, rest, page: landed.page, frame: landed.frame })).toBe(true);
  const before = snapshot(c);
  let last = landed;
  const changes: number[] = [];
  const count = ticksOf(restTime());
  for (let step = 1; step <= count; step++) {
    c.handRested(step / c.data.stepHz);
    c.step();
    const next = picture(c, route, { taps, rest, page: last.page, frame: last.frame });
    expect(last.frame?.current(last.source, last.page)).toBe(false);
    expect(measure(c, next).visible).toEqual([true, true, true]);
    if (JSON.stringify(targets(next.page)) !== JSON.stringify(targets(landed.page))) changes.push(step);
    if (step === 1 || step === count) console.log('hold', JSON.stringify({ step,
      priorCurrent: last.frame?.current(last.source, last.page), ...measure(c, next) }));
    present(next);
    last = next;
  }
  expect(c.ui().handDetail).toEqual({ card: 0 });
  expect(releaseHand(c, taps, rest, pointer, true, restTime(), q => hit(last.page, q), point)).toBeNull();
  expect(c.ui().handDetail == null).toBe(true);
  expect(snapshot(c)).toBe(before);
  const after = picture(c, route);
  present(after);
  console.log('released', JSON.stringify({ changes, same: snapshot(c) === before, targets: targets(after.page) }));
  return { last, after, changes };
}

it('The first playable tablet picture names the Lance once and leaves all three effects on their cards', () => {
  const { c, landed } = arrive();
  const m = measure(c, landed);
  expect(m.words.filter(s => s === plain(nameOf('knight_lance'))), 'one Lance on the landing').toHaveLength(1);
  expect(m.visible).toEqual([true, true, true]);
  expect(m.gap).toBeGreaterThanOrEqual(m.required!);
  expect(m.words).toContain(plain(words(FIRST_CARD)));
  const pane = landed.page.controls.find(t => t.name === PANE)!;
  expect(pane.id).toBe(selectors(landed.page)[0]!.id);
  expect(landed.page.items.filter(i => i.kind === 'rect' && i.alpha > 0 &&
    i.art?.address === itemAddress('knight_lance') && contains(pane.drawn, i.rect))).toHaveLength(1);
  for (const slot of m.hud) expect(meets(slot, m.lesson!)).toBe(false);
  expect(m.hud.length).toBeGreaterThan(0);
  const charges = landed.page.items.filter(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part.startsWith('badge.count'));
  expect(charges.length).toBeGreaterThan(0);
  for (const i of charges) {
    expect(meets(i.rect, m.lesson!)).toBe(false);
    expect(meets(i.rect, pane.drawn)).toBe(false);
  }
  for (const t of landed.page.controls.filter(t => t.name.startsWith('tool '))) {
    expect(meets(t.hit, m.lesson!)).toBe(false);
    for (const i of t.over) expect(meets(i.rect, m.lesson!)).toBe(false);
  }
});

it('The first long read keeps the landing targets through the moving rays and releases without a pick', () => {
  const { c, route, landed } = arrive();
  const { last, after, changes } = read(c, route, landed);
  expect(changes, 'a live hold must not switch the targets beneath the finger').toEqual([]);
  expect(targets(after.page)).toEqual(targets(landed.page));
  const m = measure(c, last), halo = captureHandFaces(c.state()!)[0]!.mount!;
  expect(m.words).toContain(plain(words(halo.gains.key, halo.gains.vars)));
  expect(m.words).toContain(plain(words(halo.benefit.key, halo.benefit.vars)));
  expect(m.words.filter(s => s === plain(nameOf('knight_lance')))).toHaveLength(1);
  expect(m.visible).toEqual([true, true, true]);
  expect(m.gap).toBeGreaterThanOrEqual(m.required!);
  for (const fact of [halo.gains, halo.benefit])
    expect(onFace(last.page, selectors(last.page)[0]!.drawn, plain(words(fact.key, fact.vars)))).toBe(true);
});

function touch(c: Core, route: Watching, v: Picture, t = selectors(v.page)[0]!) {
  const point = { x: t.hit.x + t.hit.width / 2, y: t.hit.y + t.hit.height / 2 };
  expect(hit(v.page, point)).toBe(t);
  expect(c.pressed(point)).toBe(true);
  expect(c.handRest(t)).toBe(true);
  const taps = new TapWatch(), pointer = v.page.controls.indexOf(t);
  const rest = { pointer, id: t.id, enabled: t.enabled };
  taps.begin({ pointer, id: t.id, screen: c.screen().id + '/' + c.screen().moment, ...point,
    along: (point.x - t.drawn.x) / t.drawn.width });
  const press: CisternPress = { taps, rest, page: v.page, frame: v.frame };
  expect(route.watch.land(press)).toBe(true);
  const up = (p: Composed, seconds: number, cancel = false) =>
    releaseHand(c, taps, rest, pointer, !cancel, seconds, q => hit(p, q), cancel ? null : point);
  return { press, up };
}

it('The original Temple contract still names the open owner in its reading strip', () => {
  const c = createCore({ window: windowOf('ipad'), seed: SEED, handMoment: true });
  c.setTextSize(pct);
  c.act('menu.title.ride');
  stepTo(c, HAND_STANDARD.id);
  for (let n = 0; n < handLimit() && c.ui().handMoment?.name !== 'rest'; n++) c.step();
  const { carried, draw } = bind(c);
  const original = reserveTemple(carried, draw, null)!;
  const v = picture(c, original);
  expect(v.laid).not.toBe(v.carried);
  const pane = v.page.controls.find(t => t.name === PANE)!;
  expect(texts(v.page.items.filter(i => contains(pane.drawn, i.rect)))).toContain(nameOf('knight_lance'));
  expect(original(carried, { ...draw, contact: 'mixed' })).toBe(carried);
  expect(watchTemple(draw, v.page, v.frame!)).toBeNull();
});

it('A slide and cancellation spend nothing and the fresh short tap chooses exactly once', () => {
  const { c, route, landed } = arrive(false);
  const before = snapshot(c);
  const a = touch(c, route, landed);
  a.press.taps.drop();
  c.step();
  const moved = picture(c, route, a.press);
  expect(targets(moved.page)).toEqual(targets(landed.page));
  present(moved);
  expect(a.up(moved.page, restTime() / 2)).toBeNull();
  expect(touch(c, route, moved).up(moved.page, restTime() / 2, true)).toBeNull();
  expect(snapshot(c)).toBe(before);
  const pick = touch(c, route, moved).up(moved.page, restTime() / 2)!;
  expect(c.act(pick.id, pick.along)).toBe('input');
  expect(c.ui().lessonsSeen).not.toContain(FIRST_CARD);
  for (let n = 0; n < handLimit(); n++) {
    const h = c.state()!.run.overlay;
    if (h?.kind !== 'hand' || h.handNo !== FIRST) break;
    c.step();
  }
  expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toMatchObject([{ position: 0 }]);
  expect(c.ui().lessonsSeen?.filter(k => k === FIRST_CARD)).toEqual([FIRST_CARD]);
});

it('A held Banish stays a read and mixed input never adopts the reservation', () => {
  const { c, route, landed } = arrive(false);
  const before = snapshot(c);
  const tool = landed.page.controls.find(t => t.id === 'run.card.tool_banish')!;
  const a = touch(c, route, landed, tool);
  c.step();
  c.handRested(restTime());
  const held = picture(c, route, a.press);
  expect(targets(held.page)).toEqual(targets(landed.page));
  expect(texts(held.page.items)).toContain(plain(words('run.card.help_banish')));
  present(held);
  expect(a.up(held.page, restTime())).toBeNull();
  expect(c.ui().handMode).toBe('pick');
  const mix = picture(c, route, 'mixed');
  expect(mix.laid).toBe(mix.carried);
  expect(snapshot(c)).toBe(before);
});

it('Only the actual prior visible submission can carry a stepped contact', () => {
  for (const fault of ['unsent', 'hidden', 'replacement', 'covered']) {
    const { c, route } = arrive(false);
    c.step();
    const v = picture(c, route);
    if (fault === 'covered') {
      const line = v.page.items.filter(ink).find(i => plain(i.text) === plain(words(FIRST_CARD)))!;
      v.page.items.push({ kind: 'rect', rect: { ...line.rect }, fill: { ...line.color, alpha: 1 },
        stroke: null, strokeW: 0, radius: 0, alpha: 1 });
    }
    if (fault !== 'unsent') v.frame!.submit(v.page, { visible: () => fault !== 'hidden',
      render: p => fault === 'replacement' ? structuredClone(p) : p });
    c.step();
    const absent = picture(c, route);
    expect(absent.laid, fault).toBe(absent.carried);
  }
});

it('Changed words or controls and a skipped step retire the reservation', () => {
  for (const fault of ['words', 'controls', 'gap', 'owner']) {
    const { c, route, landed } = arrive(false);
    const a = touch(c, route, landed);
    const before = snapshot(c);
    if (fault === 'words') landed.page.items.filter(ink).find(i => i.text === nameOf('knight_lance'))!.text = nameOf('blight_curse');
    if (fault === 'controls') selectors(landed.page)[0]!.hit.x = selectors(landed.page)[1]!.hit.x;
    if (fault === 'gap') c.step();
    if (fault === 'owner') a.press.rest.id = selectors(landed.page)[1]!.id;
    c.step();
    const v = picture(c, route, a.press);
    expect(v.laid, fault).toBe(v.carried);
    expect(a.up(v.page, restTime(), true)).toBeNull();
    expect(snapshot(c)).toBe(before);
  }
});

it('Resize and pause immediately invalidate a resting picture', () => {
  for (const resize of [true, false]) {
    const { c, route, landed } = arrive(false);
    const { carried, draw } = bind(c);
    if (resize) c.setWindow(windowOf('wide'));
    else { expect(c.act('pause')).not.toBe('none'); c.step(); }
    expect(landed.frame!.current(landed.source, landed.page)).toBe(false);
    expect(route.watch.bind(carried, draw, landed.page, landed.frame)).toBeNull();
    expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toHaveLength(0);
  }
});
