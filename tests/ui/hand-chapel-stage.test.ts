import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { createChapel } from '../../src/app/hand-chapel';
import type { CisternDraw, CisternPress } from '../../src/app/hand-cistern';
import type { HandFrame } from '../../src/app/hand-submit';
import { TapWatch } from '../../src/app/inputs/tap';
import { overRide } from '../../src/app/title-art';
import { settingNumber } from '../../src/data/index';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { iconWidth } from '../../src/ui/beside';
import { handRoom, handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { reserveTemple } from '../../src/ui/binders/g2/hand-temple';
import { PANE } from '../../src/ui/binders/hand-detail';
import { handCards } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import type { Line } from '../../src/ui/card-lines';
import { pctOf } from '../../src/ui/chest-extras';
import { compose, type Composed, type Control, type Item } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { itemOf } from '../../src/ui/item-art';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { textScales, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo, windowOf } from '../app/helpers';

const pct = pctOf(Math.max(...textScales()));
const lesson = (size: number) => loadedLayout(screens[0], HAND_MOMENTS.first, 'ipad', size)!;
const long = () => settingNumber('level_up_long_press_s');
const plain = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const said = (line: Line) => plain(words(line.key, line.vars));
const ink = (i: Item): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;
const bottom = (r: Rect) => r.y + r.height;
const right = (r: Rect) => r.x + r.width;
const meets = (a: Rect, b: Rect) => a.x < right(b) && b.x < right(a) && a.y < bottom(b) && b.y < bottom(a);
const regions = (t: Control) => [t.hit, t.drawn, ...t.over.filter(i => i.alpha > 0).map(i => i.rect)];
const centre = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const hit = (p: Composed, at: { x: number; y: number }) => [...p.controls].reverse().find(t =>
  t.enabled && !t.unseen && at.x >= t.hit.x && at.x < right(t.hit) && at.y >= t.hit.y && at.y < bottom(t.hit)) ?? null;
const boxes = (page: Composed) => page.controls.map(t => [t.id, t.name, t.hit, t.drawn, t.enabled]);
const labels = (page: Composed, box: Rect) => page.items.filter(ink).filter(i => meets(i.rect, box)).map(i => plain(i.text));
const stock = (c: Core) => JSON.stringify([c.state()!.run.overlay, c.state()!.charges,
  c.replay()!.inputs.filter(i => ['hold', 'banish', 'confirm', 'reroll', 'skip', 'pick'].includes(i.type))]);

beforeAll(async () => {
  await widths();
  for (const size of [handRoomPct(), pct]) await loadLayout(screens[0], HAND_MOMENTS.first, 'ipad', size);
  for (const size of [handRoomPct(), pct]) await loadLayout(screens[0], HAND_MOMENTS.second, 'ipad', size);
  await loadLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'ipad', pct);
});

function hand(c: Core) {
  const h = c.state()?.run.overlay;
  if (h?.kind !== 'hand') throw new Error('The live ride has not earned a hand');
  return h;
}
function until(c: Core, ready: () => boolean) {
  for (let n = 0; n < handLimit() && !ready(); n++) c.step();
  expect(ready()).toBe(true);
}
function earn(calm: boolean) {
  const c = createCore({ seed: SEED, window: windowOf('ipad'), handMoment: true });
  c.setTextSize(pct);
  if (calm) c.setReduceMotion('on');
  c.act('menu.title.ride');
  stepTo(c, HAND_STANDARD.id);
  expect(hand(c).handNo).toBe(FIRST);
  expect(c.ui().handMoment?.name).toBe('entrance');
  return c;
}
function settle(c: Core) {
  until(c, () => c.ui().handMoment?.name === 'rest');
  expect(c.state()!.run.gateTick).toBeGreaterThanOrEqual(hand(c).inputFrom);
  expect(c.state()!.run.frozen).toBe(false);
  expect(hand(c).cards.map(k => k.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
}
function binding(c: Core, contact: CisternDraw['contact']) {
  const state = c.state()!, facts = c.ui(), screen = c.screen(), view = c.view(), flashing = c.flashing();
  const sibling = (m: string) => loadedLayout(screen.id, m, c.layout().family, c.store.textSizePct());
  const source = sibling(screen.moment!)!;
  const room = roomUnderBanner(screen.id, source, screen.moment, c.banner(), sibling);
  const original = overRide(bound(screen.id, room.file, state, facts, !c.fixed(), room.sibling, view, flashing));
  const draw: CisternDraw = { core: c, state, facts, room, view, flashing, contact };
  const keyOf = (file: LayoutFile) => JSON.stringify([screen, false, c.layout(), pct, {}, c.saveStands(), file.elements]);
  const record = () => JSON.stringify([room.file, lesson(pct), lesson(handRoomPct()), state, facts, original, c.replay()!.inputs]);
  return { original, draw, keyOf, record };
}
function composeNow(c: Core, file: LayoutFile) {
  const page = compose(file, c.layout(), { overScene: true, words, nameOf, deviceScale: c.window().deviceScale,
    scroll: {}, cut: p => COMMITTED.parts[p] !== undefined, shut: c.shut,
    well: (p, box) => wellOf(COMMITTED, p, box), iconWidth: (p, size) => iconWidth(COMMITTED, p, size) });
  expect(COMMITTED_FAULTS).toEqual([]);
  for (const i of page.items) if (i.kind !== 'text' && i.piece && ['plate.lesson', 'card.frame.default',
    'badge.count', 'badge.count.wide'].includes(i.piece.part)) expect(rowOf(COMMITTED, i.piece)).not.toBeNull();
  return page;
}
interface Picture { page: Composed; frame: HandFrame | null; key: string; laid: LayoutFile; source: LayoutFile }
function submit(v: Picture, visible = true) {
  const calls: Composed[] = [];
  v.frame!.submit(v.page, { visible: () => visible, render(p) { calls.push(p); return p; } });
  expect(calls.length).toBe(1);
  expect(calls[0]).toBe(v.page);
}
function display(c: Core, chapel = createChapel(), ready = () => true) {
  let standing: Picture | null = null;
  return (press: Pick<CisternPress, 'rest' | 'taps'> | null = null): Picture => {
    const page = standing?.page ?? null, frame = standing?.frame ?? null;
    const { original, draw, keyOf, record } = binding(c, press && { ...press, page, frame });
    const before = record();
    const entering = draw.facts.handMoment?.name === 'entrance';
    const host = entering ? null : chapel.draw(original, draw, { page, frame }, ready, keyOf);
    const laid = host?.laid ?? original;
    const key = host?.key ?? keyOf(laid);
    expect(record()).toBe(before);
    const seal = host?.seal ?? c.prepareHand(draw.room.file, laid);
    const next = composeNow(c, laid);
    standing = { page: next, frame: seal?.(next) ?? null, key, laid, source: draw.room.file };
    if (entering && ready()) chapel.enter(draw, standing);
    return standing;
  };
}
function down(c: Core, v: Picture, id: string) {
  const row = v.page.controls.find(t => t.id === id && t.name !== PANE)!;
  const point = centre(row.hit), pointer = v.page.controls.indexOf(row), taps = new TapWatch();
  expect(hit(v.page, point)).toBe(row);
  expect(c.pressed(point)).toBe(true);
  c.setRideDevice('touch');
  expect(c.handRest(row)).toBe(true);
  const rest = { pointer, id, enabled: row.enabled };
  taps.begin({ ...point, pointer, id, screen: c.screen().id + '/' + c.screen().moment,
    along: (point.x - row.drawn.x) / row.drawn.width });
  const up = (page: Composed, seconds: number, end: typeof point | null = point) =>
    releaseHand(c, taps, rest, pointer, end !== null, seconds, p => hit(page, p), end);
  return { rest, taps, up };
}
function measure(c: Core, v: Picture) {
  const { page } = v, cells = page.controls.filter(t => t.id.startsWith('card:'));
  const tools = page.controls.filter(t => t.name.startsWith('tool '));
  const plate = page.items.find(i => i.kind === 'rect' && i.piece?.part === 'plate.lesson')?.rect;
  const rows = cells.filter(t => t.name !== PANE).map(t => labels(page, t.drawn));
  const pane = cells.find(t => t.name === PANE);
  const top = Math.min(...cells.flatMap(regions).map(r => r.y));
  const k = c.layout().pxPerUnit;
  const gap = plate && (top - bottom(plate)) / k;
  const hud = page.items.filter(i => i.kind === 'rect' && i.piece?.part === 'slot.hud').map(i => i.rect);
  const lower = (Math.min(...tools.flatMap(regions).map(r => r.y)) - Math.max(...cells.flatMap(regions).map(bottom))) / k;
  const reading = pane && labels(page, pane.drawn);
  console.log('tablet', JSON.stringify({ gap, lower, plate, hud, rows, reading, controls: boxes(page),
    letters: page.items.filter(ink).map(i => [i.text, i.sizePx, i.rect]) }));
  return { rows, reading, gap, lower, hud, top, tools, k };
}
function offers(c: Core, v: Picture, m: ReturnType<typeof measure>) {
  for (const [at, face] of captureHandFaces(c.state()!).entries()) {
    const row = m.rows[at]!;
    expect(row, 'primary statement in its own choice').toContain(said(face.effect));
    expect(row).toContain(plain(nameOf(face.card.item!)));
    expect(row).toContain(words(face.kindKey));
    expect(row).toContain(words('run.card.badge_new'));
    if (face.mount) {
      expect(row).toContain(said(face.mount.gains));
      expect(row).toContain(said(face.mount.benefit));
    }
    if (face.partners.length) expect(row).toContain(words('run.card.partner_evo'));
    const children = handCards(v.laid.elements)[at]!.children!;
    expect(children.filter(e => e.picture && !e.hidden).map(e => itemOf(e.picture!)).sort())
      .toEqual([face.card.item, ...face.partners].sort());
  }
  expect(m.hud.length).toBeGreaterThan(0);
  expect(m.top - Math.max(...m.hud.map(bottom))).toBeGreaterThanOrEqual(inputs.rule.rows_clear_pt * m.k);
  expect(m.gap).toBeGreaterThanOrEqual(handRoom(lesson(handRoomPct()))!);
  expect(m.lower).toBeGreaterThan(0);
  expect(m.tools.length).toBe(inputs.tools.order.length);
  expect(v.page.items.filter(ink).filter(i => plain(i.text) === words(FIRST_CARD))).toHaveLength(1);
  expect(platesOf(v.laid.elements)[0]!.lines[0]!.depth).toBeDefined();
}
function read(c: Core, id: string) {
  const chapel = createChapel(), paint = display(c, chapel);
  paint();
  settle(c);
  const initial = stock(c), first = paint();
  expect(chapel.canPress(first)).toBe(false);
  submit(first);
  expect(chapel.canPress(first)).toBe(true);
  const p = down(c, first, id);
  c.step();
  const short = paint(p);
  submit(short);
  c.handRested(long());
  const held = paint(p);
  submit(held);
  expect(p.up(held.page, long())).toBeNull();
  const lifted = paint();
  submit(lifted);
  expect(chapel.canPress(lifted)).toBe(true);
  expect(stock(c)).toBe(initial);
  expect(c.ui().lessonsSeen).not.toContain(FIRST_CARD);
  const views = [first, short, held, lifted], measurements = views.map(v => measure(c, v));
  for (const [n, v] of views.entries()) {
    offers(c, v, measurements[n]!);
    expect(boxes(v.page)).toEqual(boxes(first.page));
  }
  return { held: measurements[2]!, lifted };
}

it('The first tablet rest and a held curse keep all three complete offers above the tools', () => {
  const c = earn(true);
  const { held, lifted } = read(c, 'card:1');
  const face = captureHandFaces(c.state()!)[1]!;
  expect(held.reading).toContain(nameOf(face.card.item!));
  expect(held.reading).toContain(said(face.rankWord!));
  expect(held.reading).toContain(said(face.partner!));
  const id = 'card:' + c.ui().handOpen;
  const tap = down(c, lifted, id).up(lifted.page, long() / 2)!;
  expect(c.act(tap.id, tap.along)).toBe('input');
  until(c, () => c.state()!.run.overlay?.kind !== 'hand');
  expect(c.ui().lessonsSeen?.filter(k => k === FIRST_CARD)).toEqual([FIRST_CARD]);
  expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toMatchObject([{ position: 0 }]);
});

it('Reading Banish keeps every deal target and the first lesson on the same tablet page', () => {
  const c = earn(true);
  const { held } = read(c, 'run.card.tool_banish');
  expect(held.reading).toContain(words('run.card.help_banish'));
});

it('An animated tablet never reuses an earlier picture as a current lesson receipt', () => {
  const c = earn(false);
  settle(c);
  const { original, draw, keyOf, record } = binding(c, null);
  const before = record(), reserve = reserveTemple(original, draw, null)!;
  const laid = reserve(original, draw);
  const key = keyOf(laid), source = draw.room.file;
  expect(record()).toBe(before);
  const seal = c.prepareHand(source, laid)!;
  const page = composeNow(c, laid), frame = seal(page);
  const v = { page, frame, key, laid, source };
  submit(v);
  offers(c, v, measure(c, v));
  const press = down(c, v, 'card:1'), start = c.ui().handMoment?.parts;
  c.step();
  expect(frame.current(source, page)).toBe(false);
  const next = binding(c, { ...press, page, frame });
  const result = reserve(next.original, next.draw);
  console.log('ordinary step', JSON.stringify({ start, end: c.ui().handMoment?.parts,
    carried: result === next.original, targets: boxes(composeNow(c, result)) }));
  expect(press.up(page, long(), null)).toBeNull();
  expect(c.ui().lessonsSeen).not.toContain(FIRST_CARD);
});

it('A real next level remains on the carried tablet with its own tools lesson', () => {
  const c = earn(true), chapel = createChapel(), paint = display(c, chapel);
  paint();
  settle(c);
  const first = paint();
  submit(first);
  expect(chapel.canPress(first)).toBe(true);
  const t = down(c, first, 'card:0').up(first.page, long() / 2)!;
  expect(c.act(t.id, t.along)).toBe('input');
  const state = c.state()!;
  until(c, () => {
    const h = state.run.overlay;
    if (!h && state.run.pause === null) {
      const p = state.rider.pos;
      let best = Infinity, x = 0, y = 0;
      for (const { pos } of state.field.gems) {
        const dx = pos.x - p.x, dy = pos.y - p.y, d = Math.hypot(dx, dy);
        if (d <= 0 || d >= best) continue;
        best = d;
        x = Math.round(dx / d * STEER_GRID) + 0;
        y = Math.round(dy / d * STEER_GRID) + 0;
      }
      c.steer(x, y);
    }
    return h?.kind === 'hand' && h.handNo === FIRST + 1 && state.run.gateTick >= h.inputFrom
      && !state.run.frozen && c.ui().handMoment?.name === 'rest';
  });
  c.steer(0, 0);
  expect(c.ui().lessonsSeen).toContain(FIRST_CARD);
  expect(c.ui().lessonsSeen).not.toContain(CARD_TOOLS);
  const second = paint(), stockPage = binding(c, null);
  expect(chapel.owns()).toBe(false);
  expect(second.key).toBe(stockPage.keyOf(stockPage.original));
  expect(second.page.items.filter(ink).map(i => plain(i.text))).toContain(plain(words(CARD_TOOLS)));
  measure(c, second);
  expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toMatchObject([{ position: 0 }]);
});

it('An unseen page and a replaced picture cannot authorize a landing or earn credit on close', () => {
  const c = earn(true), chapel = createChapel(), paint = display(c, chapel);
  paint();
  settle(c);
  const v = paint();
  expect(chapel.owns()).toBe(true);
  submit(v, false);
  v.frame!.submit(v.page, { visible: () => true, render: () => ({ ...v.page }) });
  expect(chapel.canPress(v)).toBe(false);
  chapel.reset();
  submit(v);
  expect(v.frame!.current(v.source, v.page)).toBe(false);
  const ordinary = paint();
  expect(chapel.owns()).toBe(false);
  expect(c.act(ordinary.page.controls.find(t => t.id === 'card:0')!.id)).toBe('input');
  until(c, () => c.state()!.run.overlay?.kind !== 'hand');
  expect(c.ui().lessonsSeen).not.toContain(FIRST_CARD);
});

it('A stock rest or a finger already down forbids late ownership even after release', () => {
  const c = earn(true), chapel = createChapel(), paint = display(c, chapel);
  paint();
  settle(c);
  const ordinary = display(c)();
  submit(ordinary);
  const f = binding(c, null), before = f.record();
  expect(chapel.draw(f.original, f.draw, ordinary, () => true, f.keyOf)).toBeNull();
  expect(f.record()).toBe(before);
  const press = down(c, ordinary, 'card:1');
  expect(paint(press).key).toBe(ordinary.key);
  expect(press.up(ordinary.page, long(), null)).toBeNull();
  expect(paint().key).toBe(ordinary.key);
  expect(chapel.owns()).toBe(false);
});

it('A mixed command cancels the held tool without dispatching it or reusing its receipt', () => {
  const c = earn(true), chapel = createChapel(), paint = display(c, chapel);
  paint();
  settle(c);
  const first = paint(), before = stock(c);
  submit(first);
  const p = down(c, first, 'run.card.tool_banish');
  const short = paint(p);
  expect(boxes(short.page)).toEqual(boxes(first.page));
  const f = binding(c, 'mixed'), saved = f.record();
  expect(chapel.draw(f.original, f.draw, short, () => true, f.keyOf)).toBeNull();
  expect(f.record()).toBe(saved);
  expect(short.frame!.current(short.source, short.page)).toBe(false);
  expect(p.up(short.page, long() / 2, null)).toBeNull();
  expect(stock(c)).toBe(before);
  expect(chapel.owns()).toBe(false);
});

it('Resize and controller interruptions invalidate the exact first picture', () => {
  for (const interrupt of [(c: Core) => c.setWindow(windowOf('ipad')), (c: Core) => {
    c.setControllerLost(true);
    c.setControllerLost(false);
  }]) {
    const c = earn(true), chapel = createChapel(), paint = display(c, chapel);
    paint();
    settle(c);
    const v = paint();
    expect(chapel.owns()).toBe(true);
    v.frame!.submit(v.page, { visible: () => true, render(page) { interrupt(c); return page; } });
    expect(chapel.canPress(v)).toBe(false);
    expect(v.frame!.current(v.source, v.page)).toBe(false);
    expect(c.ui().lessonsSeen).not.toContain(FIRST_CARD);
    expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toEqual([]);
  }
});

it('A missing form or a copied source leaves the original binding untouched', () => {
  for (const copied of [true, false]) {
    const c = earn(true), chapel = createChapel(), paint = display(c, chapel);
    const entry = paint();
    settle(c);
    const f = binding(c, null), saved = f.record();
    const draw = copied ? { ...f.draw, room: { ...f.draw.room, file: structuredClone(f.draw.room.file) } } : f.draw;
    expect(chapel.draw(f.original, draw, entry, () => copied, f.keyOf)).toBeNull();
    expect(chapel.owns()).toBe(false);
    expect(f.record()).toBe(saved);
    expect(chapel.draw(f.original, f.draw, entry, () => true, f.keyOf)).toBeNull();
  }
});
