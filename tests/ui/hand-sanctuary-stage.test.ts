// The first playable tablet picture is not the last picture of its entrance.
// Positive submissions below model the page surface, not GPU residency.
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { drawCistern, type CisternDraw } from '../../src/app/hand-cistern';
import { TapWatch } from '../../src/app/inputs/tap';
import { overRide } from '../../src/app/title-art';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/ticks';
import { iconWidth } from '../../src/ui/beside';
import { handRoom, handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { reserveTemple } from '../../src/ui/binders/g2/hand-temple';
import { PANE } from '../../src/ui/binders/hand-detail';
import { FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { pctOf } from '../../src/ui/chest-extras';
import { compose, type Composed, type Item } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { textScales, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { SEED, stepTo, windowOf } from '../app/helpers';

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
type Route = (carried: LayoutFile, draw: CisternDraw) => LayoutFile;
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
  const laid = route(carried, draw);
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
  const frame = seal?.(page) ?? null;
  return { page, frame, key, source, laid };
}
type Picture = ReturnType<typeof picture>;

function present(v: Picture) {
  let submitted: Composed | null = null;
  const render = (p: Composed) => (submitted = p);
  if (v.frame) v.frame.submit(v.page, { visible: () => true, render });
  else render(v.page);
  expect(submitted).toBe(v.page);
}
function measure(c: Core, v: Picture) {
  const p = v.page, k = c.layout().pxPerUnit;
  const plate = p.items.find(i => i.kind === 'rect' && i.piece?.part === 'plate.lesson' && i.alpha > 0)?.rect;
  const all = selectors(p).flatMap(t => [t.hit, t.drawn, ...t.over.filter(i => i.alpha > 0).map(i => i.rect)]);
  const rows = selectors(p).map(t => texts(t.over));
  const effects = captureHandFaces(c.state()!).map(f => plain(words(f.effect.key, f.effect.vars)));
  const slots = p.items.filter(i => i.kind === 'rect' && i.piece?.part === 'slot.hud' && i.alpha > 0);
  const first = Math.min(...all.map(r => r.y));
  return { targets: targets(p), rows, effects, visible: effects.map((e, i) => rows[i]?.includes(e)),
    words: texts(p.items), lesson: plate, required: handRoom(lesson(handRoomPct())),
    gap: plate && (first - foot(plate)) / k, hud: slots.map(i => i.rect),
    counts: p.controls.filter(t => t.name.startsWith('tool ')).map(t => [t.id, texts(t.over), t.over.map(i => i.rect)]),
    depth: platesOf(v.laid.elements).flatMap(a => a.lines.map(l => l.depth)), k };
}

function arrive() {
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
  for (let step = 0; step < n; step++) {
    expect(c.ui().handMoment).toMatchObject({ name: 'entrance', step, steps: n });
    if (step === n - 1) {
      const { carried, draw } = bind(c);
      expect(reserveTemple(carried, draw, null)).toBeNull();
      const last = picture(c, ordinary);
      present(last);
      expect(c.handRest(selectors(last.page)[0]!)).toBe(false);
      console.log('entering', JSON.stringify({ step, due: h.inputFrom - c.state()!.run.gateTick,
        tools: c.ui().handMoment!.parts.tools, targets: targets(last.page) }));
    }
    c.step();
  }
  expect(c.ui().handMoment?.name).toBe('rest');
  expect(c.state()!.run.gateTick).toBeGreaterThanOrEqual(h.inputFrom);
  expect(c.ui().handMoment?.parts.tools).toBe(1);
  const { carried, draw } = bind(c);
  const route = reserveTemple(carried, draw, null) ?? ordinary;
  const landed = picture(c, route);
  present(landed);
  expect(reserveTemple(carried, draw, landed.page)).toBeNull();
  console.log('rest', JSON.stringify({ step: n, due: h.inputFrom - c.state()!.run.gateTick,
    carried: measure(c, picture(c, ordinary)), cistern: measure(c, picture(c, drawCistern)), landed: measure(c, landed) }));
  return { c, route, landed };
}

function read(c: Core, route: Route, landed: Picture) {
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
  const before = snapshot(c);
  let last = landed;
  const changes: number[] = [];
  const count = ticksOf(restTime());
  for (let step = 1; step <= count; step++) {
    c.handRested(step / c.data.stepHz);
    c.step();
    const next = picture(c, route, { taps, rest, page: last.page, frame: last.frame });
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
});
