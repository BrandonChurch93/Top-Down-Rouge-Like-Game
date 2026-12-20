// Two levels paid for on the field. The test is a headless consumer of the
// normal hand receipt, not a browser, a texture check or an application route.
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, SETTINGS, type Core } from '../../src/app/core';
import { drawCistern } from '../../src/app/hand-cistern';
import { TapWatch } from '../../src/app/inputs/tap';
import { underBanner } from '../../src/app/leave-banner';
import { overRide } from '../../src/app/title-art';
import { xpNeed } from '../../src/sim/cards/xp';
import type { SimEvent } from '../../src/sim/contract/events';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson, handLessonPlan, handRoom, handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { bindSteeple } from '../../src/ui/binders/g2/hand-steeple';
import { PANE } from '../../src/ui/binders/hand-detail';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type Control, type Item } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf } from '../../src/ui/kit-register';
import * as generated from '../../src/ui/laid';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { needOf, widths, wordWidth } from '../../src/ui/own-words';
import { blockRect, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, windowOf } from '../app/helpers';

const captions = [FIRST_CARD, CARD_TOOLS];
const seen = (c: Core) => (c.ui().lessonsSeen ?? []).filter(k => captions.includes(k));
const hand = (c: Core) => {
  const h = c.state()?.run.overlay;
  return h?.kind === 'hand' ? h : null;
};
const pct = 150;
const reroll = 'run.card.tool_reroll';
const note = (c: Core, data: object) => console.log('TRANSIT ' + JSON.stringify({
  family: c.layout().family, moment: c.ui().handMoment?.name ?? null,
  tick: c.state()!.clock.tick, gate: c.state()!.run.gateTick, seen: seen(c), ...data,
}));

beforeAll(async () => {
  await widths();
  for (const family of ['ipad', 'upright_phone'] as const) {
    await loadLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, pct);
    for (const moment of Object.values(HAND_MOMENTS)) {
      for (const size of [handRoomPct(), pct]) await loadLayout(screens[0], moment, family, size);
    }
  }
});

function start(window: 'ipad' | 'phoneUpright', counted: boolean) {
  const c = createCore({ seed: SEED, window: windowOf(window), ...(counted ? { handMoment: true } : {}) });
  const events: SimEvent[] = [];
  c.onStep = (_s, batch) => {
    for (const e of batch) {
      if (e.type === 'levelEarned' || e.type === 'xpGained' || e.type === 'handOpened' ||
          e.type === 'handPicked' || e.type === 'toolUsed') events.push(e);
    }
  };
  c.act(SETTINGS);
  c.act('menu.settings.group_display');
  c.act('setting:text_size_pct:more');
  c.act('setting:text_size_pct:more');
  c.act('back');
  c.setRideDevice('touch');
  c.act('menu.title.ride');
  expect(c.store.textSizePct()).toBe(pct);
  expect(c.state()!.xp).toMatchObject({ handsShown: 0, current: 0, handQueue: [] });
  expect(seen(c)).toEqual([]);
  note(c, { seed: SEED, window: c.window(), counted, level: c.state()!.meta.level, xp: c.state()!.xp });
  return { c, events, counted };
}
type Ride = ReturnType<typeof start>;

function advance(c: Core, done: () => boolean, steer = false) {
  let steps = 0;
  const limit = handLimit();
  while (!done() && steps < limit && !c.state()!.run.end) {
    if (steer) {
      const { field, rider } = c.state()!;
      let best = Infinity, x = 0, y = 0;
      for (const gem of field.gems) {
        const dx = gem.pos.x - rider.pos.x, dy = gem.pos.y - rider.pos.y;
        const d = Math.hypot(dx, dy);
        if (d > 0 && d < best) { best = d; x = dx / d; y = dy / d; }
      }
      c.steer(Math.round(x * STEER_GRID), Math.round(y * STEER_GRID));
    }
    c.step();
    steps++;
  }
  if (steer) c.steer(0, 0);
  expect(done(), JSON.stringify([steps, c.screen(), c.state()!.xp, c.state()!.run.end])).toBe(true);
  return steps;
}
function ready({ c, counted }: Ride) {
  const steps = advance(c, () => {
    const h = hand(c), run = c.state()!.run;
    return !!h && run.gateTick >= h.inputFrom && !run.pause && !run.frozen && !h.banishAsk
      && (!counted || c.ui().handMoment?.name === 'rest');
  });
  expect(c.ui().handMoment?.name ?? null).toBe(counted ? 'rest' : null);
  expect(c.screen()).toMatchObject(HAND_STANDARD);
  expect(c.ui().lesson?.device).toBe('touch');
  return steps;
}
function earn(ride: Ride, number: number) {
  const { c, events } = ride, { xp } = c.state()!;
  const from = events.length, level = xp.level, balance = xp.current;
  expect([hand(c), xp.handsShown, xp.handQueue]).toEqual([null, number - 1, []]);
  const steps = advance(c, () => !!hand(c), number > FIRST);
  const waiting = ready(ride), h = hand(c)!;
  const paid = events.slice(from);
  note(c, { earn: number, steps, waiting, balance, xp, paid, inputFrom: h.inputFrom,
    steerInputs: c.replay()!.inputs.filter(i => i.type === 'steer').length });
  expect(steps).toBeGreaterThan(0);
  expect(paid.filter(e => e.type !== 'xpGained')).toMatchObject([
    { type: 'levelEarned', level: level + 1 }, { type: 'handOpened', handNo: number, cards: h.cards },
  ]);
  const gain = paid.reduce((sum, e) => sum + (e.type === 'xpGained' ? e.amount : 0), 0);
  expect(gain).toBeGreaterThan(0);
  expect(balance + gain).toBeCloseTo(xpNeed(level) + xp.current);
  expect([h.handNo, h.cost, h.level, xp.level, xp.handsShown, xp.handQueue]).toEqual(
    [number, xpNeed(level), level + 1, level + 1, number, []]);
}

const right = (r: Rect) => r.x + r.width;
const bottom = (r: Rect) => r.y + r.height;
const meets = (a: Rect, b: Rect) => a.x < right(b) && b.x < right(a) && a.y < bottom(b) && b.y < bottom(a);
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && right(a) <= right(b) && bottom(a) <= bottom(b);
const regions = (t: Control) => [t.drawn, t.hit, ...t.over.filter(i => i.alpha > 0).map(i => i.rect)];
const ink = (i: Item): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;
const plain = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const labels = (page: Composed, k: string) => page.items.filter(ink).filter(i => plain(i.text) === words(k));
const paint = (c: Core, file: LayoutFile) => compose(file, c.layout(), {
  overScene: true, words, nameOf, deviceScale: c.window().deviceScale, scroll: {}, shut: c.shut,
  cut: p => COMMITTED.parts[p] !== undefined, well: (p, r) => wellOf(COMMITTED, p, r),
  iconWidth: (p, h) => iconWidth(COMMITTED, p, h),
});
function geometry(c: Core, page: Composed) {
  const unit = c.layout().pxPerUnit;
  const cards = page.controls.filter(t => t.id.startsWith('card:')).flatMap(regions);
  const tools = page.controls.filter(t => t.name.startsWith('tool ')).flatMap(regions);
  const top = Math.min(...cards.map(r => r.y)), foot = Math.max(...cards.map(bottom));
  const toolTop = Math.min(...tools.map(r => r.y));
  const boxes = page.items.filter(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part === 'plate.lesson').map(i => i.rect);
  const keys = captions.flatMap(k => labels(page, k).map(() => k));
  return { keys, boxes, top, foot, toolTop, air: (toolTop - foot) / unit,
    above: boxes.map(b => (top - bottom(b)) / unit), below: boxes.map(b => (b.y - foot) / unit) };
}

function picture(c: Core) {
  const state = c.state()!, ui = c.ui(), lay = c.layout(), screen = c.screen();
  const due = firstHandLesson(state, ui), moment = screen.moment!;
  const held = (id: string, m: string) => loadedLayout(id, m, lay.family, pct);
  const sibling = (m: string) => held(screen.id, m);
  const source = sibling(formMoment(screen.id, moment, lay.family, pct))!;
  const room = roomUnderBanner(screen.id, source, moment, c.banner(), sibling);
  const lesson = due && held(screens[0], due.moment);
  const reference = due && loadedLayout(screens[0], due.moment, lay.family, handRoomPct());
  const view = c.view(), flashing = c.flashing();
  const inputs = () => JSON.stringify([source, room.file, lesson, reference, view, lay, state, ui, c.replay()!.inputs]);
  const pristine = inputs();
  const original = bound(screen.id, room.file, state, ui, !c.fixed(), room.sibling, view, flashing);
  const before = JSON.stringify(original);
  // Check only a held generated form. Never load a sideways sample into a touch family it does not fit.
  const made = generated.loadedLaid(screen.id, moment, lay.family, pct);
  const offer = lay.family === 'ipad'
    ? drawCistern(original, { core: c, room, state, facts: ui, view, flashing, contact: null })
    : bindSteeple({ state, ui, lay, file: room.file, lesson, reference }) ?? original;
  expect(JSON.stringify(original)).toBe(before);
  expect(inputs()).toBe(pristine);
  const carried = paint(c, original);
  const laid = overRide(underBanner(screen.id, c.saveStands(), offer, held)!);
  const key = JSON.stringify([screen, false, lay, pct, {}, c.saveStands(), laid.elements]);
  const seal = c.prepareHand(room.file, laid);
  const page = paint(c, laid);
  expect(COMMITTED_FAULTS).toEqual([]);
  for (const i of page.items) {
    if (i.kind !== 'text' && i.piece?.part.startsWith('plate.lesson')) expect(rowOf(COMMITTED, i.piece)).not.toBeNull();
  }
  const frame = seal?.(page) ?? null;
  const actual = geometry(c, page), old = geometry(c, carried);
  const targets = (p: Composed) => p.controls.map(t => [t.id, t.enabled, t.hit.width, t.hit.height]);
  const requests = lesson && platesOf(lesson.elements).map(({ plate, lines }) => {
    const [x, y, width, height] = plate.box!;
    const box = blockRect(lay, { x, y, width, height });
    return { box, blocked: carried.controls.filter(t => regions(t).some(r => meets(box, r))).map(t => t.name),
      text: lines.map(l => [l.text_key, l.box, needOf(l, lesson), wordWidth(l, lesson)]),
      spare: old.air - height, availableWidth: Math.min(lay.safe.width, box.width) / lay.pxPerUnit };
  });
  note(c, { hand: hand(c)!.handNo, op: hand(c)!.op, due, unit: lay.pxPerUnit, safe: lay.safe,
    generated: made?.screen ?? null, alternate: offer !== original, requests, old, actual,
    planShift: handLessonPlan(due, room.file, lesson, reference).by, receipt: !!frame,
    targets: page.controls.map(t => [t.id, t.enabled, t.hit, t.drawn]), words: captions.flatMap(k => labels(page, k)) });
  expect(inputs()).toBe(pristine);
  if (offer !== original) expect(JSON.stringify(original)).toBe(before);
  expect(targets(page)).toEqual(targets(carried));
  if (lay.family === 'ipad' || offer === original) {
    const positions = (p: Composed) => p.controls.map(t => [t.hit, t.drawn]);
    expect(positions(page)).toEqual(positions(carried));
  }
  const units = platesOf(laid.elements).filter(p => !p.plate.hidden);
  expect(units.flatMap(p => p.lines.filter(l => !l.hidden).map(l => l.text_key))).toEqual(actual.keys);
  expect(actual.boxes).toHaveLength(actual.keys.length);
  for (const [index, k] of actual.keys.entries()) {
    const box = actual.boxes[index]!, label = labels(page, k)[0]!;
    expect(inside(box, lay.safe) && inside(label.rect, box)).toBe(true);
    expect(page.controls.flatMap(regions).filter(b => meets(b, box))).toEqual([]);
    expect(label.sizePx).toBeGreaterThan(0);
    expect(label.fit ?? 1).toBeGreaterThanOrEqual(1);
    expect(label.clip).toBeUndefined();
    expect(plain((label.told ?? [label.text]).join(' '))).toBe(words(k));
    expect(page.items.slice(page.items.indexOf(label) + 1).filter(i => i.alpha > 0 && meets(i.rect, label.rect))).toEqual([]);
    if (k === FIRST_CARD) expect(actual.above[index]).toBeGreaterThanOrEqual(handRoom(reference!)!);
    if (k === CARD_TOOLS) expect(actual.below[index]).toBeGreaterThanOrEqual(0);
    expect(units[index]!.lines[0]!.depth).toBeDefined();
  }
  return { source: room.file, frame, page, due, actual, key };
}
type Picture = ReturnType<typeof picture>;

function submit(c: Core, p: Picture, expected: string) {
  expect(p.actual.keys, 'Clear instruction at the live input gate: ' + expected).toEqual([expected]);
  expect(p.frame?.current(p.source, p.page)).toBe(true);
  const prior = seen(c), shown: Composed[] = [];
  // Synchronous headless display of the inspected page. No simulated GPU,
  // no key supplied to Core, no UI fact written, and no detached credit API.
  p.frame!.submit(p.page, {
    visible: () => !c.halted() && !c.holding() && !c.fading() && c.screen().id === HAND_STANDARD.id,
    render(page) { shown.push(page); return page; },
  });
  expect(shown).toHaveLength(1);
  expect(shown[0]).toBe(p.page);
  expect(seen(c)).toEqual(prior);
  note(c, { submitted: p.actual.keys, hand: hand(c)!.handNo, op: hand(c)!.op });
}

function tap(c: Core, { page }: Picture, id: string) {
  const target = page.controls.find(t => t.id === id && t.name !== PANE && t.enabled && !t.unseen)!;
  const hit = (p: { x: number; y: number }) => [...page.controls].reverse().find(t => t.enabled && !t.unseen
    && p.x >= t.hit.x && p.x < right(t.hit) && p.y >= t.hit.y && p.y < bottom(t.hit)) ?? null;
  const { x, y, width, height } = target.hit;
  const point = { x: x + width / 2, y: y + height / 2 };
  const taps = new TapWatch(), pointer = page.controls.indexOf(target);
  expect(hit(point)).toBe(target);
  expect(c.pressed(point) && c.handRest(target)).toBe(true);
  taps.begin({ pointer, id, screen: c.screen().id + '/' + c.screen().moment,
    ...point, along: (point.x - target.drawn.x) / target.drawn.width });
  const up = releaseHand(c, taps, { pointer, id, enabled: target.enabled }, pointer, true, 0, hit, point);
  expect(up?.id).toBe(id);
  expect(c.act(up!.id, up!.along)).toBe('input');
  note(c, { lifted: id, point, inputFrom: hand(c)!.inputFrom });
}
function close({ c, events }: Ride, p: Picture, credit: string[]) {
  const before = seen(c), number = hand(c)!.handNo;
  expect(c.ui().handOpen).toBe(0);
  tap(c, p, 'card:0');
  expect(seen(c)).toEqual(before);
  const steps = advance(c, () => !hand(c));
  const picks = c.replay()!.inputs.filter(i => i.type === 'pick');
  note(c, { closed: number, steps, picks, xp: c.state()!.xp });
  expect(c.state()!.run.end).toBeNull();
  expect(picks).toHaveLength(number);
  expect(events.filter(e => e.type === 'handPicked').at(-1)).toMatchObject({ handNo: number, position: 0 });
  expect(seen(c)).toEqual(credit);
  if (p.frame) expect(p.frame.current(p.source, p.page)).toBe(false);
}

function transit(ride: Ride, discardSecond = false) {
  const { c, events } = ride;
  earn(ride, FIRST);
  const first = picture(c);
  expect(first.due?.keys).toEqual(captions);
  submit(c, first, FIRST_CARD);
  close(ride, first, [FIRST_CARD]);
  earn(ride, FIRST + 1);
  const second = picture(c);
  expect(first.frame!.current(first.source, first.page)).toBe(false);
  expect(second.due).toEqual({ moment: HAND_MOMENTS.second, keys: [CARD_TOOLS] });
  expect(seen(c)).toEqual([FIRST_CARD]);
  if (!discardSecond) submit(c, second, CARD_TOOLS);
  else expect(second.frame?.current(second.source, second.page)).toBe(true);

  const { op, inputFrom } = hand(c)!, charges = c.state()!.charges.reroll;
  tap(c, second, reroll);
  advance(c, () => hand(c)?.op === op + 1);
  expect(hand(c)!.inputFrom).toBeGreaterThan(inputFrom);
  expect(c.state()!.run.gateTick).toBeLessThan(hand(c)!.inputFrom);
  expect(second.frame!.current(second.source, second.page)).toBe(false);
  const waiting = ready(ride);
  note(c, { reroll: [charges, c.state()!.charges.reroll], waiting, inputFrom: hand(c)!.inputFrom });
  expect(c.state()!.charges.reroll).toBe(charges - 1);
  expect(events.filter(e => e.type === 'toolUsed')).toMatchObject([{ tool: 'reroll', handNo: FIRST + 1 }]);
  expect(c.replay()!.inputs.filter(i => i.type === 'reroll')).toHaveLength(1);
  const fresh = picture(c);
  expect(fresh.key).not.toBe(second.key);
  expect(fresh.actual.keys).toEqual([CARD_TOOLS]);
  expect(seen(c)).toEqual([FIRST_CARD]);
  // No new submission after the swap: the earlier real one must suffice;
  // preparing, sealing and reading the two pictures alone must not suffice.
  close(ride, fresh, discardSecond ? [FIRST_CARD] : captions);
  earn(ride, FIRST + 2);
  const next = picture(c);
  expect(next.actual.keys).toEqual(discardSecond ? [CARD_TOOLS] : []);
  if (discardSecond) expect(next.due?.keys).toEqual([CARD_TOOLS]);
  else expect([next.due, next.frame]).toEqual([null, null]);
}

it('Credits only the submitted iPad lessons across earned hands and a Reroll at Text 150', () => {
  transit(start('ipad', true));
});

it('Keeps the unsubmitted iPad tools instruction due after an earned hand and a Reroll', () => {
  transit(start('ipad', true), true);
});

it('Shows the remaining tools instruction on the earned upright phone hand without counted Core moments', () => {
  transit(start('phoneUpright', false));
});

it('Carries the upright phone lessons from the first clear instruction through earned hands with counted motion', () => {
  transit(start('phoneUpright', true));
});
