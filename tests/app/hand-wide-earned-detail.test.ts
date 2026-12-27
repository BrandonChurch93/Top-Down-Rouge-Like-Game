// Fixed Text 150, fresh account, actual first pick and earned second deal.
// Headless consumer of the ordinary game.ts binding / compose / submission seam.
// The synchronous surface below witnesses page identity, not a browser, GPU,
// texture residency, or installation by game.refresh. No alternate fitter.
import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { formsOf } from '../../src/app/forms';
import { handPressKey } from '../../src/app/hand-baton';
import { marginalia } from '../../src/app/hand-marginalia';
import { handPortico } from '../../src/app/hand-portico';
import { handSconce } from '../../src/app/hand-sconce';
import type { HandFrame } from '../../src/app/hand-submit';
import type { ComposeOptions } from '../../src/ui/compose';
import type { LayoutFile } from '../../src/ui/layouts';
import { thinUnder } from '../../src/ui/slots-thin';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { capCode, keyIntent, ownKeys } from '../../src/app/inputs/keyboard';
import { TapWatch } from '../../src/app/inputs/tap';
import { underBanner } from '../../src/app/leave-banner';
import { LiftChoice } from '../../src/app/lift-choice';
import { overRide } from '../../src/app/title-art';
import { settingNumber } from '../../src/data/index';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import { cardTold, toolTold } from '../../src/sim/cards/told';
import { xpNeed, xpTotalTo } from '../../src/sim/cards/xp';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson, HAND_ROOM_FORMS, handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type Control, type Item } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf } from '../../src/ui/kit-register';
import { loadedLayout } from '../../src/ui/layouts';
import { lineMeasure } from '../../src/ui/own-words';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { partnerLine } from '../../src/ui/card-lines';
import { clearOf, lay } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { paintedClear, wordInk } from '../../src/ui/strip-words';
import { pinnedRect, unitsPerPt } from '../../src/ui/window-rule';
import { handLimit, layoutFile, SEED, windowOf } from './helpers';
import y1468F100 from '../../src/ui/laid/teach_captions/teach_first_hand_touch_sideways_phone.json';
import y1468F125 from '../../src/ui/laid/teach_captions/teach_first_hand_touch_sideways_phone_t125.json';
import y1468F150 from '../../src/ui/laid/teach_captions/teach_first_hand_touch_sideways_phone_t150.json';
import y1468S100 from '../../src/ui/laid/teach_captions/teach_second_hand_touch_sideways_phone.json';
import y1468S125 from '../../src/ui/laid/teach_captions/teach_second_hand_touch_sideways_phone_t125.json';
import y1468S150 from '../../src/ui/laid/teach_captions/teach_second_hand_touch_sideways_phone_t150.json';

const family = 'computer', pct = 150;
const lessons = [FIRST_CARD, CARD_TOOLS];
const reroll = 'run.card.tool_reroll';
const seen = (c: Core) => (c.ui().lessonsSeen ?? []).filter(k => lessons.includes(k));
const hand = (c: Core) => {
  const h = c.state()?.run.overlay;
  return h?.kind === 'hand' ? h : null;
};
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const right = (r: Rect) => r.x + r.width;
const foot = (r: Rect) => r.y + r.height;
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && right(a) <= right(b) && foot(a) <= foot(b);
const meets = (a: Rect, b: Rect) => a.x < right(b) && b.x < right(a) && a.y < foot(b) && b.y < foot(a);
const ink = (i: Item): i is Extract<Item, { kind: 'text' }> =>
  i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 && i.sizePx > 0;
const lines = (page: Composed, value: string) => page.items.filter(ink).filter(t => clean(t.text) === clean(value));
const shapes = (page: Composed) => page.controls.map(({ id, name, hit, drawn, enabled, unseen }) =>
  ({ id, name, hit, drawn, enabled, unseen }));
function target(page: Composed, id: string) {
  const found = page.controls.filter(t => t.id === id && !t.unseen);
  expect(found, id).toHaveLength(1);
  return found[0]!;
}
function unchanged(c: Core) {
  const s = c.state()!;
  return JSON.stringify([hand(c), s.build, s.charges, s.xp, seen(c), c.replay()!.inputs]);
}
function advance(c: Core, done: () => boolean, steer = false) {
  const limit = handLimit();
  for (let n = 0; n < limit && !done() && !c.state()!.run.end; n++) {
    if (steer) {
      const { field, rider } = c.state()!;
      let x = 0, y = 0, nearest = Infinity;
      for (const gem of field.gems) {
        const dx = gem.pos.x - rider.pos.x, dy = gem.pos.y - rider.pos.y;
        const d = Math.hypot(dx, dy);
        if (d > 0 && d < nearest) { nearest = d; x = dx / d; y = dy / d; }
      }
      c.steer(Math.round(x * STEER_GRID), Math.round(y * STEER_GRID));
    }
    c.step();
  }
  if (steer) c.steer(0, 0);
  expect(done(), JSON.stringify([c.screen(), c.state()!.xp, c.ui().handMoment?.name])).toBe(true);
}
function settled(c: Core) {
  advance(c, () => {
    const h = hand(c), run = c.state()!.run;
    return !!h && !run.frozen && !run.pause && !c.ui().controllerLost && h.banishAsk === null
      && c.ui().handMoment?.name === 'rest' && run.gateTick >= h.inputFrom;
  });
  expect(c.screen()).toMatchObject(HAND_STANDARD);
}
function earn(c: Core, n: 1 | 2) {
  const total = () => xpTotalTo(c.state()!.xp.level) + c.state()!.xp.current;
  const prior = total();
  expect(hand(c)).toBeNull();
  expect(c.state()!.xp.level).toBe(n);
  expect(c.state()!.xp.handQueue).toHaveLength(0);
  advance(c, () => hand(c) !== null, n === 2);
  settled(c);
  expect(total()).toBeGreaterThan(prior);
  expect(c.state()!.xp).toMatchObject({ level: n + 1, handsShown: n });
  expect(hand(c)).toMatchObject({ handNo: n, level: n + 1, op: 1, cost: xpNeed(n) });
  expect(hand(c)!.cards).toHaveLength(3);
}

async function openFirst() {
  const forms = formsOf();
  await forms.hold(family, pct);
  expect(forms.state(family, pct)).toBe('held');
  for (const [id, m] of HAND_ROOM_FORMS) {
    for (const size of [handRoomPct(), pct]) expect(loadedLayout(id, m, family, size)).not.toBeNull();
  }
  const c = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true, forms: forms.state });
  c.setTextSize(pct);
  c.setAttached({ keyboard: true, controller: false });
  c.setRideDevice('keys');
  c.act('menu.title.ride');
  const focus = new Focus(), lifts = new LiftChoice();
  const live = pcSurface(c, forms, focus, lifts);
  const credited = new Set<string>();
  const picks = () => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
  const dealKey = () => handPressKey(c.screen(), c.state()!.run.overlay);

  function draw() {
    const screen = c.screen(), layout = c.layout(), state = c.state()!, ui = c.ui();
    expect(screen).toMatchObject(HAND_STANDARD);
    expect([layout.family, c.store.textSizePct(), forms.state(family, pct), c.fixed(), c.banner(), c.fading()])
      .toEqual([family, pct, 'held', false, null, null]);
    const get = (id: string, m: string) => loadedLayout(id, m, family, pct);
    const sibling = (m: string) => get(screen.id, m);
    const source = sibling(formMoment(screen.id, screen.moment!, family, pct))!;
    const room = roomUnderBanner(screen.id, source, screen.moment, c.banner(), sibling);
    expect(room.file).toBe(source);
    expect(source.text_scale).toBe(pct / 100);
    expect('lessonLane' in source).toBe(false);
    const original = JSON.stringify(source), before = unchanged(c);
    const installed = live.install();
    const { key, page, frame, laid } = installed;
    expect(installed.source).toBe(room.file);
    expect(COMMITTED_FAULTS).toEqual([]);
    if (hand(c)!.handNo === 1) {
      expect(installed.offered).toHaveLength(1);
      expect(installed.plan?.laid).toBe(laid);
      expect(live.installed.owner).toBe(true);
      focus.sees(screen);
      expect(focus.on(screen, page.controls)).toBe('card:0');
    }
    // Count only actual ink in a plate of this picture. A due lesson by itself
    // is not a receipt. Do not require the known O2673 omission to persist.
    const shown = lessons.filter(k => lines(page, words(k)).length > 0);
    const due = firstHandLesson(state, ui)?.keys ?? [];
    const plates = platesOf(laid.elements).filter(p => !p.plate.hidden);
    expect(plates.flatMap(p => p.lines.filter(l => !l.hidden).map(l => l.text_key)).sort()).toEqual([...shown].sort());
    for (const k of shown) {
      expect(due).toContain(k);
      const hits = lines(page, words(k));
      expect(hits).toHaveLength(1);
      const t = hits[0]!;
      expect(inside(t.rect, layout.safe)).toBe(true);
      expect(t.fit ?? 1).toBe(1);
      expect(page.items.filter(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'plate.lesson'
        && rowOf(COMMITTED, i.piece) && inside(t.rect, i.rect))).toHaveLength(1);
      expect(page.items.slice(page.items.indexOf(t) + 1).some(i => i.alpha > 0 && meets(t.rect, i.rect))).toBe(false);
    }
    expect(frame !== null).toBe(shown.length > 0);
    const visible = () => c.screen().id === screen.id && !c.halted() && !c.holding() && !c.fading()
      && c.layout() === layout && state === c.state() && !state.run.pause && !ui.controllerLost;
    expect(live.installed.page).toBe(page);
    expect(live.installed.frame).toBe(frame);
    expect(visible()).toBe(true);
    const calls: Composed[] = [];
    const render = (picture: Composed) => { calls.push(picture); return picture; };
    if (frame) {
      expect(frame.current(room.file, page)).toBe(true);
      frame.submit(page, { visible, render });
      expect(frame.current(room.file, page)).toBe(true);
      for (const k of shown) credited.add(k);
    } else render(page);
    expect(calls).toHaveLength(1);
    expect(calls[0]).toBe(page);
    expect(JSON.stringify(source)).toBe(original);
    expect(unchanged(c)).toBe(before);
    focus.sees(screen);
    return { key, page, frame, source, shown };
  }
  type Picture = ReturnType<typeof draw>;
  function tell(p: Picture) {
    const id = focus.peek(c.screen(), p.page.controls)!;
    const on = target(p.page, id);
    expect(on.enabled).toBe(true);
    c.handFocus({ id: on.id, name: on.name });
    return id;
  }
  function read(p: Picture, slot: number) {
    const before = unchanged(c);
    focus.on(c.screen(), p.page.controls);
    // Use the previous picture's actual enabled controls to move the ring.
    let id = tell(p);
    for (let n = 0; n < p.page.controls.length && id !== 'card:' + slot; n++) {
      expect(c.pressed()).toBe(true);
      const move = keyIntent('ArrowRight', 'hand', false, c.bindings())!;
      expect(move.kind).toBe('focus');
      expect(takeIntent(c, focus, p.page.controls, move)).toBe('screen');
      id = tell(p);
      p = draw();
    }
    expect(id).toBe('card:' + slot);
    expect(c.ui().handFocus).toEqual({ card: slot });
    const next = draw();
    expect(focus.peek(c.screen(), next.page.controls)).toBe(id);
    expect(shapes(next.page)).toEqual(shapes(p.page));
    expect(unchanged(c)).toBe(before);
    return next;
  }
  function choose(p: Picture, slot: number) {
    const no = hand(c)!.handNo, code = 'Enter', id = 'card:' + slot;
    expect(c.pressed()).toBe(true);
    if (no === 1) c.setRideDevice('keys');
    expect(keyIntent(code, 'hand', false, c.bindings())?.kind).toBe('confirm');
    if (no === 1) {
      const down = live.install();
      expect(down.page).toBe(p.page);
      expect(down.frame).toBe(p.frame);
      expect(live.installed.owner).toBe(true);
      expect(c.state()!.run.gateTick).toBeGreaterThanOrEqual(hand(c)!.inputFrom);
      c.handFocus(target(down.page, id));
      expect(c.ui().handFocus).toEqual({ card: slot });
    }
    expect(tell(p)).toBe(id);
    if (no === 1) expect(live.rail.land(code, id, p.page, p.frame)).toBe(id);
    lifts.press(code, id, dealKey());
    expect(lifts.holds(code)).toBe(true);
    expect(picks()).toHaveLength(no - 1);
    const up = draw();
    if (no === 1) {
      const release = live.install();
      expect(release.page).toBe(up.page);
      expect(release.frame).toBe(up.frame);
      expect([seen(c), picks()]).toEqual([[], []]);
    }
    expect(lifts.lift(code, dealKey())).toBe(id);
    if (no === 1) { live.rail.clear(); live.installed.owner = false; }
    expect(c.pressed()).toBe(true);
    expect(target(up.page, id).enabled).toBe(true);
    if (no === 1) {
      c.handFocus(target(up.page, id));
      expect(c.ui().handFocus).toEqual({ card: slot });
    }
    lifts.clear();
    focus.press(c.screen(), id);
    expect(c.act(id)).toBe('input');
    advance(c, () => hand(c) === null);
    expect(c.state()!.run.end).toBeNull();
    expect(picks()).toHaveLength(no);
    expect(picks().at(-1)).toBe(slot);
    expect([...seen(c)].sort()).toEqual([...credited].sort());
    if (up.frame) expect(up.frame.current(up.source, up.page)).toBe(false);
    focus.sees(c.screen());
    return up;
  }

  earn(c, 1);
  expect(seen(c)).toEqual([]);
  expect(firstHandLesson(c.state()!, c.ui())).toEqual({ moment: HAND_MOMENTS.first, keys: lessons });
  expect(c.ui().handFocus ?? null).toBeNull();
  expect(live.installed.page).toBeNull();
  const first = draw();
  expect(c.ui().handFocus ?? null).toBeNull();
  expect(first.shown).toEqual([FIRST_CARD]);
  expect(first.frame).not.toBeNull();
  expect([seen(c), picks()]).toEqual([[], []]);
  return { c, focus, draw, read, choose, first, picks, dealKey };
}

it('PC150: the first choice stays visible through focus and earns only its own instruction on release', async () => {
  const { c, first, read, choose, picks } = await openFirst();
  const key = 'run.teach.first_card';
  const marks = () => (c.ui().lessonsSeen ?? []).filter(k => k === key || k === 'run.teach.first_card_tools');
  const charges = { ...c.state()!.charges };
  const layout = c.layout();
  expect(c.ui().handFocus ?? null).toBeNull();
  expect(marks()).toEqual([]);
  const focused = read(first, 0);
  expect(marks()).toEqual([]);
  expect(picks()).toEqual([]);
  const held = choose(focused, 0);
  expect(picks()).toEqual([0]);
  expect(c.state()!.charges).toEqual(charges);

  // Inspect the submitted pictures, not the due list or the helper's expected credit.
  for (const [stage, picture] of [['opening', first], ['focused', focused], ['Enter down', held]] as const) {
    const { page, frame, source } = picture;
    const instruction = lines(page, 'Choose a weapon or relic');
    expect(instruction, stage).toHaveLength(1);
    expect(picture.shown, stage).toEqual([key]);
    expect(frame, stage).not.toBeNull();
    expect(frame!.current(source, page), stage).toBe(false);
    expect(shapes(page), stage).toEqual(shapes(first.page));
    const plates = page.items.filter(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'plate.lesson');
    expect(plates, stage).toHaveLength(1);
    const plate = plates[0]!.rect;
    expect(inside(instruction[0]!.rect, plate) && inside(plate, layout.safe), stage).toBe(true);
    const cards = [0, 1, 2].map(slot => target(page, 'card:' + slot));
    const tools = ['reroll', 'hold', 'banish', 'skip'].map(id => target(page, 'run.card.tool_' + id));
    for (const t of [...cards, ...tools]) {
      expect(under(page, centre(t)), stage + ': ' + t.id).toBe(t);
      expect(inside(t.drawn, layout.safe), t.id).toBe(true);
    }
    expect(cards.every(t => t.enabled), stage).toBe(true);
    const bounds = (t: Control) => [t.drawn, ...t.over.map(i => i.rect)];
    expect(page.controls.flatMap(bounds).some(r => meets(plate, r)), stage).toBe(false);
    const top = Math.min(...cards.flatMap(bounds).map(r => r.y));
    expect((top - foot(plate)) / layout.pxPerUnit, stage).toBeGreaterThanOrEqual(60.5);
  }
  expect(marks()).toEqual([key]);
});

async function second() {
  const { c, focus, draw, read, choose, first, picks, dealKey } = await openFirst();
  choose(read(first, 0), 0);
  const closed = seen(c);
  earn(c, 2);
  expect(seen(c)).toEqual(closed);
  expect(firstHandLesson(c.state()!, c.ui())).toEqual(closed.includes(CARD_TOOLS)
    ? null : { moment: HAND_MOMENTS.second, keys: [CARD_TOOLS] });
  if (first.frame) expect(first.frame.current(first.source, first.page)).toBe(false);
  const opening = draw();
  expect(closed).toEqual([FIRST_CARD]);
  expect(opening.shown).toEqual([CARD_TOOLS]);
  expect(opening.frame).not.toBeNull();
  expect(seen(c)).toEqual([FIRST_CARD]);
  expect(picks()).toEqual([0]);
  return { c, focus, draw, read, choose, opening, picks, dealKey };
}

it('PC150: only submitted instruction words follow the first pick into the earned second deal', async () => {
  const { c, opening, read, choose, picks } = await second();
  const before = seen(c);
  const next = read(opening, 0);
  expect(seen(c)).toEqual(before);
  expect(next.shown).toEqual(opening.shown);
  choose(next, 0);
  expect(picks()).toEqual([0, 0]);
});

it('PC150: keyboard focus discloses the earned mount stage, gain and benefit before choosing', async () => {
  const { c, opening, read, choose } = await second();
  const s = c.state()!, h = hand(c)!, before = unchanged(c);
  // Ask the rules before the pick, never the current label or a simulated replacement.
  const offers = h.cards.map(card => ({ card, mount: cardTold(s, card).mount }));
  const slot = offers.findIndex(o => o.mount !== null);
  expect(slot, 'This earned deal must exercise a real mount advance: ' + JSON.stringify(offers)).toBeGreaterThanOrEqual(0);
  const { card, mount } = offers[slot]!;
  const prefix = 'card.mutation.' + mount!.id;
  const wanted = [words('card.mutation.stage', { n: mount!.stage }),
    words('run.card.mutation_line', { stage: words(prefix + '.name') }), words(prefix + '.line')];
  // Arrive from a different owner, even when the mutation is in slot zero.
  const away = read(opening, slot === 0 ? 1 : slot - 1);
  const active = read(away, slot);
  expect(unchanged(c)).toBe(before);
  expect(shapes(active.page)).toEqual(shapes(opening.page));
  const owner = target(active.page, 'card:' + slot);
  expect(owner.name).toBe('card ' + card.item);
  const inCard = (t: Extract<Item, { kind: 'text' }>) => inside(t.rect, owner.drawn);
  expect(lines(active.page, nameOf(card.item!)).some(inCard)).toBe(true);
  // Accept the focused face or newly disclosed detail outside the controls.
  // An identical phrase on another card, HUD or always-on global label is not proof.
  const local = active.page.items.filter(ink).filter(t => inCard(t) || (
    !active.page.controls.some(control => meets(t.rect, control.drawn))
    && !lines(away.page, t.text).some(old => inside(old.rect, t.rect) && inside(t.rect, old.rect))));
  const diag = JSON.stringify({ slot, item: card.item, mount, changed: away.key !== active.key,
    visible: local.map(t => clean(t.text)) });
  const absent = wanted.filter(v => local.filter(t => clean(t.text) === clean(v)).length !== 1);
  expect(absent, diag).toEqual([]);
  for (const value of wanted) {
    const t = local.find(i => clean(i.text) === clean(value))!;
    expect(inside(t.rect, c.layout().safe) && (!t.clip || inside(t.rect, t.clip)), value).toBe(true);
    expect(t.fit ?? 1, value).toBe(1);
    const measure = lineMeasure('ink_text', t.weight, t.tracking)!;
    for (const row of t.told ?? [t.text]) expect(measure(row, t.sizePx), value).toBeLessThanOrEqual(t.rect.width + 0.01);
    expect(active.page.items.slice(active.page.items.indexOf(t) + 1)
      .some(i => i.alpha > 0 && i.kind !== 'text' && i.piece && meets(i.rect, t.rect)), value).toBe(false);
  }
  choose(active, slot);
});

function badges(c: Core, page: Composed, rounding = 0) {
  const state = c.state()!, h = hand(c)!;
  for (const id of ['reroll', 'hold', 'banish', 'skip'] as const) {
    const host = target(page, 'run.card.tool_' + id);
    const value = id === 'skip' ? words('run.card.tool_skip_xp',
      { xp: Math.max(SKIP_FLOOR_XP, Math.floor(h.cost * settingNumber('skip_xp_share'))) }) : String(state.charges[id]);
    const part = id === 'skip' ? 'badge.count.wide' : 'badge.count';
    const boxes = page.items.filter(i => i.kind !== 'text' && i.piece?.part === part && i.alpha > 0
      && meets(i.rect, host.drawn));
    expect(boxes, id).toHaveLength(1);
    const box = boxes[0]!.rect;
    expect(inside(box, c.layout().safe)).toBe(true);
    // A centred text box can coincide with the entire badge yet differ
    // by one rounding step at fractional scale (e.g. 2/3).
    expect(lines(page, value).filter(({ rect }) => inside(rect, box) ||
      (rect.width === box.width && rect.height === box.height
        && Math.abs(rect.x - box.x) <= rounding && Math.abs(rect.y - box.y) <= rounding)), id + ': ' + value).toHaveLength(1);
  }
}
function centre(t: Control) {
  return { x: t.hit.x + t.hit.width / 2, y: t.hit.y + t.hit.height / 2 };
}
function under(page: Composed, point: { x: number; y: number }) {
  return [...page.controls].reverse().find(t => !t.unseen && point.x >= t.hit.x && point.x < right(t.hit)
    && point.y >= t.hit.y && point.y < foot(t.hit)) ?? null;
}

it('PC150: an earned Reroll redraws the counts and explains zero without another spend', async () => {
  const { c, opening, focus, draw, dealKey, picks } = await second();
  const before = { ...c.state()!.charges }, original = dealKey(), prior = seen(c);
  const rolls = () => c.replay()!.inputs.filter(i => i.type === 'reroll');
  expect(rolls()).toHaveLength(0);
  expect(before.reroll).toBe(1);
  expect(toolTold(c.state()!, hand(c)!).reroll).toBe('ready');
  badges(c, opening.page);
  expect(target(opening.page, reroll).enabled).toBe(true);
  focus.on(c.screen(), opening.page.controls);
  expect(c.pressed()).toBe(true);
  const intent = keyIntent('KeyR', 'hand', false, c.bindings())!;
  expect(intent.kind).toBe('reroll');
  expect(takeIntent(c, focus, opening.page.controls, intent)).toBe('input');
  advance(c, () => !!hand(c) && dealKey() !== original && c.state()!.charges.reroll === 0);
  settled(c);
  expect(hand(c)!.handNo).toBe(2);
  expect(c.state()!.charges).toEqual({ ...before, reroll: 0 });
  expect(toolTold(c.state()!, hand(c)!).reroll).toBe('used');
  if (opening.frame) expect(opening.frame.current(opening.source, opening.page)).toBe(false);
  const fresh = draw(), spent = target(fresh.page, reroll);
  expect(fresh.key).not.toBe(opening.key);
  expect(spent.enabled).toBe(false);
  expect(fresh.page.items.some(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'button.round.iron'
    && inside(i.rect, spent.drawn))).toBe(true);
  badges(c, fresh.page);
  const stable = unchanged(c), point = centre(spent);
  const hovered = under(fresh.page, point)!;
  expect(hovered.id).toBe(reroll);
  // The mouse can read a dim control even though keyboard traversal skips it.
  c.handFocus(hovered);
  expect(c.ui().handFocus).toEqual({ tool: spent.name });
  const dim = draw();
  expect(shapes(dim.page)).toEqual(shapes(fresh.page));
  expect(dim.key).not.toBe(fresh.key);
  badges(c, dim.page);
  for (const k of ['run.card.help_reroll', 'run.card.tool_dim_used']) {
    const shown = lines(dim.page, words(k));
    expect(shown, k).toHaveLength(1);
    const t = shown[0]!;
    expect(inside(t.rect, c.layout().safe) && (!t.clip || inside(t.rect, t.clip)), k).toBe(true);
    expect(t.fit ?? 1, k).toBe(1);
    expect(dim.page.items.filter(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part.startsWith('badge.count')
      && meets(t.rect, i.rect)), k).toHaveLength(0);
  }
  c.handFocus(null);
  const base = draw();
  expect(lines(base.page, words('run.card.tool_dim_used'))).toHaveLength(0);
  const taps = new TapWatch(), pointer = 1, screen = c.screen();
  const at = under(base.page, point)!;
  expect([at.id, at.enabled]).toEqual([reroll, false]);
  expect(c.handRest(at)).toBe(true);
  taps.begin({ pointer, id: at.id, screen: screen.id + '/' + screen.moment, ...point, along: undefined });
  const held = { pointer, id: at.id, enabled: at.enabled };
  const down = draw();
  expect(releaseHand(c, taps, held, pointer, true, 0, p => under(down.page, p), point)).toBeNull();
  expect(taps.waits(pointer)).toBe(false);
  const tipped = draw();
  expect(lines(tipped.page, words('run.card.tool_dim_used'))).toHaveLength(1);
  expect(unchanged(c)).toBe(stable);
  expect(seen(c)).toEqual(prior);
  expect(picks()).toEqual([0]);
  expect(rolls()).toHaveLength(1);
});

// 038:3,5. Measure this ordinary submission, not a second layout or a fitter's verdict.
it('PC150: the earned hand balances painted margins and reserves the focused detail lane', async () => {
  const { c, opening, read } = await second();
  const state = c.state()!, cards = hand(c)!.cards, before = unchanged(c);
  const slot = cards.findIndex(card => cardTold(state, card).mount !== null);
  expect(slot, 'earned mount offer').toBeGreaterThanOrEqual(0);
  const card = cards[slot]!, mount = cardTold(state, card).mount!;
  const away = read(opening, slot === 0 ? 1 : slot - 1), active = read(away, slot);
  expect(unchanged(c)).toBe(before);
  expect(shapes(active.page)).toEqual(shapes(opening.page));
  const layout = c.layout(), unit = unitsPerPt(family) * layout.pxPerUnit;
  const tolerance = inputs.rule.within_pt * unit, gap = inputs.rule.rows_clear_pt * unit;
  const issues: string[] = [];
  const check = (ok: boolean, why: string) => { if (!ok) issues.push(why); };
  const edges = (items: Item[], ...parts: string[]) => items.flatMap(i => {
    if (i.kind === 'text' || !i.piece || i.alpha <= 0 || !parts.includes(i.piece.part)) return [];
    const drawn = lay(COMMITTED, i.piece, i.rect);
    const clear = clearOf(COMMITTED, i.piece, i.rect) ?? (drawn.kind === 'slices'
      ? { kind: 'plate' as const, left: drawn.cut.left * drawn.scale, right: drawn.cut.right * drawn.scale }
      : { kind: 'piece' as const });
    const trim = paintedClear(drawn, i.rect, clear)?.paint;
    if (!trim) { issues.push('No measured paint: ' + i.piece.part); return []; }
    check(!i.clip || inside(i.rect, i.clip), 'Clipped ' + i.piece.part);
    return [{ rect: i.rect, top: i.rect.y + trim.top, bottom: foot(i.rect) - trim.foot }];
  });

  // No focus need paint a strip on opening. Witness its reserved extent on the
  // focused page by the visible backing containing words of this choice.
  const owner = target(active.page, 'card:' + slot), prefix = 'card.mutation.' + mount.id;
  const partner = partnerLine(card.kind, card.item);
  expect(partner, 'earned evolution partner').not.toBeNull();
  const wanted = [words('card.mutation.stage', { n: mount.stage }),
    words('run.card.mutation_line', { stage: words(prefix + '.name') }), words(prefix + '.line'),
    words(partner!.key, partner!.vars)];
  const floor = Math.max(...cards.map((_, i) => foot(target(active.page, 'card:' + i).drawn)));
  const lane = active.page.items.filter(i => i.kind === 'rect' && i.alpha > 0 && (i.piece || i.fill?.alpha)
    && i.rect.y >= floor && inside(i.rect, layout.safe) && (!i.clip || inside(i.rect, i.clip))
    && !active.page.controls.some(t => !t.unseen && meets(i.rect, t.drawn))
    && wanted.some(value => lines(active.page, value).some(t => inside(t.rect, i.rect)
      && !lines(away.page, value).some(old => inside(old.rect, i.rect)))));
  check(lane.length === 1, 'Expected one painted focused detail strip with new offer text, got ' + lane.length);
  const strip = lane.length === 1 ? lane[0]!.rect : null;
  for (const value of wanted) {
    const local = lines(active.page, value).filter(t => inside(t.rect, owner.drawn) || (strip && inside(t.rect, strip)));
    check(local.length === 1, 'Expected exactly once across focused card and detail: ' + value + ' ×' + local.length);
  }
  // The carried XP well spans the top. The ordinary computer HUD composes
  // its right end at the last plate before Pause (strip-bar-end, rule P).
  // Compare both earned views to that HUD, not to a raw or inferred width.
  const hud = layoutFile('hud', 'hud_wave', family, pct / 100);
  const rawXP = hud.elements.filter(e => e.part === 'bar.xp.track');
  expect(rawXP).toHaveLength(1);
  expect(rawXP[0]!.pin).toBe('span_top');
  const [left, top, wide, tall] = rawXP[0]!.box! as [number, number, number, number];
  const untrimmed = pinnedRect(layout, { x: left, y: top, width: wide, height: tall }, 'span_top');
  const home = compose(hud, layout, {
    words, nameOf, overScene: true, deviceScale: c.window().deviceScale,
    cut: p => COMMITTED.parts[p] !== undefined, well: (p, r) => wellOf(COMMITTED, p, r),
    iconWidth: (p, h) => iconWidth(COMMITTED, p, h),
  });
  const ordinary = home.items;
  const tracks = edges(ordinary, 'bar.xp.track');
  expect(tracks).toHaveLength(1);
  // Frames have no entry in part-edges. Check the actual sliced frame
  // against the drawn control, not the larger hit box or the smaller icon.
  const pause = target(home, 'pause');
  expect(pause.role).toBe('pause');
  const box = 'button.iconbox.pause';
  const frames = ordinary.flatMap(i => {
    if (i.kind === 'text' || i.piece?.part !== box || !(i.alpha > 0)) return [];
    expect(!i.clip || inside(i.rect, i.clip), 'Clipped Pause frame').toBe(true);
    expect(rowOf(COMMITTED, i.piece)?.row.kind).toBe('frame');
    const art = lay(COMMITTED, i.piece, i.rect);
    if (art.kind !== 'slices' || art.part !== box || !(art.scale > 0))
      throw new Error('No sliced Pause frame: ' + JSON.stringify(i.rect));
    return [i.rect];
  });
  expect(frames, 'Pause frame vs control.drawn').toEqual([pause.drawn]);
  const icons = edges(ordinary, 'icon.pause');
  expect(icons).toHaveLength(1);
  expect(inside(icons[0]!.rect, pause.drawn) && icons[0]!.bottom > icons[0]!.top,
    'Pause ink vs frame: ' + JSON.stringify({ icons, frames })).toBe(true);
  const expected = tracks[0]!.rect, limit = pause.drawn.x;
  const plates = edges(ordinary, 'pill.dark.plain');
  expect(plates).toHaveLength(2);
  const ends = plates.map(i => right(i.rect)).filter(x => x <= limit);
  expect(ends).toHaveLength(2);
  expect([expected.x, expected.y, expected.height]).toEqual([untrimmed.x, untrimmed.y, untrimmed.height]);
  expect(right(expected), JSON.stringify({ expected, ends, limit })).toBe(Math.max(...ends));
  expect(right(expected)).toBeLessThanOrEqual(limit);
  for (const [at, { page, source }] of [['opening', opening], ['focused', active]] as const) {
    const test = (ok: boolean, why: string) => check(ok, at + ': ' + why);
    const slots = edges(page.items, 'slot.hud', 'slot.hud.final'), xp = edges(page.items, 'bar.xp.track');
    test(slots.length === 12 && xp.length === 1, 'Expected 12 gear slots and one XP track');
    const raw = source.elements.filter(e => e.part === 'bar.xp.track');
    expect(raw.map(e => [e.pin, e.box]), at + ': raw XP').toEqual(rawXP.map(e => [e.pin, e.box]));
    test(xp.length === 1 && inside(xp[0]!.rect, expected) && inside(expected, xp[0]!.rect),
      'XP differs from ordinary hud_wave: ' + JSON.stringify({ actual: xp.map(i => i.rect), expected, ends, limit }));
    const gear = source.elements.filter(e => /^(weapon|relic) slot \d+$/.test(e.name));
    test(gear.length === 12, 'Expected 12 carried gear slots');
    for (const e of gear) {
      const [x, y, width, height] = e.box! as [number, number, number, number];
      const held = pinnedRect(layout, { x, y, width, height }, 'top_left');
      test(slots.some(i => inside(i.rect, held) && inside(held, i.rect)), 'Lost or moved ' + e.name);
    }
    const tags = cards.flatMap((_, i) => {
      const row = target(page, 'card:' + i);
      const found = edges(row.over, 'pill.dark.plain', 'ribbon.card');
      test(found.length > 0, 'No painted tags on ' + row.name);
      return found;
    });
    const tag = Math.min(...tags.map(e => e.top)), build = Math.max(...slots.map(e => e.bottom));
    if (tags.length && slots.length) test(tag - build >= gap, 'Tag/build clearance ' + (tag - build) + ' < ' + gap);
    const tools = inputs.tools.order.map(id => target(page, 'run.card.tool_' + id));
    const owned = (...parts: string[]) => tools.flatMap(tool => {
      const found = edges(page.items, ...parts).filter(e => meets(e.rect, tool.drawn));
      test(found.length === 1, tool.name + ' needs one ' + parts.join('/') + ', got ' + found.length);
      return found;
    });
    const caps = owned('key.square', 'key.wide'), counts = owned('badge.count', 'badge.count.wide');
    const titles = lines(page, words('run.card.title')), title = titles[0];
    const letters = title && wordInk(title.text, title.sizePx, title.weight);
    test(titles.length === 1 && !!letters, 'Missing unique measurable LEVEL UP ink');
    if (title && letters && caps.length) {
      const upper = title.rect.y + (title.rect.height - letters.caps) / 2;
      const lower = layout.heightPx - Math.max(...caps.map(e => e.bottom));
      test(upper >= 0 && lower >= 0 && Math.abs(upper - lower) <= tolerance, 'Title/cap margins ' + upper + ' vs ' + lower);
      if (xp.length) test(upper >= xp[0]!.bottom, 'Title ink crosses XP');
    }
    const level = lines(page, words('run.hud.level', { run_level: state.xp.level }));
    const pills = edges(page.items, 'pill.dark').filter(e => level.some(t => inside(t.rect, e.rect)));
    test(pills.length === 1, 'Expected one painted level pill bearing the earned level, got ' + pills.length);
    if (strip && pills.length === 1 && tags.length && counts.length) {
      const above = tag - pills[0]!.bottom, below = Math.min(...counts.map(e => e.top)) - foot(strip);
      test(above > 0 && below > 0 && Math.abs(above - below) <= tolerance, 'Pill/tag vs strip/count ' + above + ' vs ' + below);
    }
  }
  expect(issues, issues.join('\n')).toEqual([]);
  badges(c, opening.page);
  badges(c, active.page);
});

// Shared by the original assertions and the lifecycle witnesses. This is the
// synchronous held-forms seam; it neither simulates a browser nor fabricates
// controls, submission, input provenance or a prior hand picture.
function pcSurface(c: Core, forms: ReturnType<typeof formsOf>, focus: Focus, lifts: LiftChoice) {
  const rail = handSconce(true);
  const installed: { page: Composed | null; frame: HandFrame | null; key: string; owner: boolean; screen: string | null } =
    { page: null, frame: null, key: '', owner: false, screen: null };
  function install() {
    const screen = c.screen(), layout = c.layout(), state = c.state()!, ui = c.ui();
    const view = c.view(), flashing = c.flashing();
    expect(screen).toMatchObject(HAND_STANDARD);
    const clear = () => c.layout() === layout && c.state() === state && c.ui() === ui
      && c.screen().id === screen.id && c.screen().moment === screen.moment
      && forms.state(family, pct) === 'held' && c.store.textSizePct() === pct && layout.family === family
      && !c.fixed() && !c.halted() && !c.holding() && !c.asking() && !c.banner() && !c.fading()
      && !ui.controllerLost && !state.run.pause && !state.run.frozen && !state.run.end;
    expect(clear()).toBe(true);
    if (hand(c)!.handNo === 1) expect(ui.lesson?.device).toBe('keys');
    const get = (id: string, m: string) => loadedLayout(id, m, family, pct);
    const sibling = (m: string) => get(screen.id, m);
    const source = sibling(formMoment(screen.id, screen.moment!, family, pct))!;
    const room = roomUnderBanner(screen.id, source, screen.moment, c.banner(), sibling);
    expect(room.file).toBe(source);
    const file = bound(screen.id, room.file, state, ui, !c.fixed(), room.sibling, view, flashing);
    const carried = overRide(underBanner(screen.id, c.saveStands(), file, get)!);
    const options: ComposeOptions = { overScene: true, words, nameOf, deviceScale: c.window().deviceScale,
      scroll: {}, shut: c.shut, cut: p => COMMITTED.parts[p] !== undefined,
      well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
    const keyOf = (host: LayoutFile) =>
      JSON.stringify([screen, false, layout, pct, options.scroll, c.saveStands(), host.elements]);
    const command = () => ({ lastDevice: 'keys' as const, focus, lifts, codes: lifts.sources(),
      priorScreen: installed.screen,
      page: installed.page, frame: installed.frame, controls: installed.page?.controls ?? [],
      clear: clear(), mixed: false });
    const prior = command(), ring = focus.peek(screen, prior.controls);
    const enabled = prior.controls.some(t => t.id === ring && t.enabled && !t.unseen);
    const offered: ReturnType<typeof rail.propose>[] = [];
    let laid = handPortico({ core: c, screen, layout, room, carried, state, ui, view, flashing,
      contact: null, options }, reading => {
      const plan = rail.propose(reading.carried, { ...reading, facts: reading.ui, command }, keyOf);
      offered.push(plan);
      return plan?.laid ?? null;
    });
    const plan = offered[0];
    if (!plan && installed.owner) { rail.clear(); installed.owner = false; }
    let key = plan?.key ?? keyOf(laid);
    const seal = plan?.seal ?? c.prepareHand(source, laid);
    // game.ts:1647: on H1 there is no second-entrance pointer owner.
    const reuse = hand(c)!.handNo === 1 && key === installed.key && !!installed.page
      && (seal ? !!installed.frame?.current(source, installed.page) : !installed.frame);
    let result = 'reuse';
    if (!reuse) {
      let next = compose(laid, layout, options);
      let receipt = seal?.(next) ?? null;
      result = plan ? 'protected' : receipt ? 'ordinary receipt' : 'ordinary';
      if (plan && !receipt) {
        result = 'seal failed, ordinary fallback';
        if (installed.owner) rail.clear();
        laid = carried;
        key = keyOf(laid);
        const ordinary = c.prepareHand(source, laid);
        next = compose(laid, layout, options);
        receipt = ordinary?.(next) ?? null;
      }
      installed.page = next;
      installed.frame = receipt;
      installed.owner = !!receipt && laid === plan?.laid;
      installed.screen = screen.id;
      installed.key = key;
    }
    const page = installed.page!, frame = installed.frame;
    return { screen, layout, state, ui, source, page, frame, key, laid, clear, prior, ring,
      enabled, offered, plan, result };
  }

  // Sole input to the other-screen case: a real live HUD, not a previous hand.
  // Only its ordinary controls are material. No scene markers or GPU are modeled.
  function field() {
    expect(installed.page).toBeNull();
    const screen = c.screen(), layout = c.layout(), state = c.state()!;
    expect(screen.id).toBe('hud');
    expect(hand(c)).toBeNull();
    expect([c.fixed(), c.banner(), c.fading()]).toEqual([false, null, null]);
    const get = (id: string, m: string) => loadedLayout(id, m, family, pct);
    const sibling = (m: string) => get(screen.id, m);
    const source = sibling(formMoment(screen.id, screen.moment!, family, pct))!;
    const room = roomUnderBanner(screen.id, source, screen.moment, c.banner(), sibling);
    const file = bound(screen.id, room.file, state, c.ui(), !c.fixed(), room.sibling, c.view(), c.flashing());
    const host = overRide(underBanner(screen.id, c.saveStands(), file, get)!);
    const laid = { ...host, elements: thinUnder(host.elements, c.slotsUnder(), screen.id) };
    const options: ComposeOptions = { overScene: true, words, nameOf, deviceScale: c.window().deviceScale,
      scroll: {}, shut: c.shut, cut: p => COMMITTED.parts[p] !== undefined,
      well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
    const keyOf = (host: LayoutFile) =>
      JSON.stringify([screen, false, layout, pct, options.scroll, c.saveStands(), host.elements]);
    const page = compose(laid, layout, options);
    expect(COMMITTED_FAULTS).toEqual([]);
    expect(page.controls.some(k => k.id === 'pause' && k.enabled && !k.unseen)).toBe(true);
    expect(page.controls.some(k => k.id.startsWith('card:'))).toBe(false);
    installed.page = page;
    installed.key = keyOf(laid);
    installed.screen = screen.id;
    focus.sees(screen);
    focus.on(screen, page.controls);
    return page;
  }
  return { install, field, installed, rail };
}

// Diagnostic only. Compare zero previous hand pictures with ordinary entrance
// pictures. The first visible submission is never a hidden priming draw.
// Model a ready single-keyboard headless surface, not GPU/DOM or kit loading.
async function traceFirst(route: 'cold' | 'entrance' | 'hud', press: 'immediate' | 'focused') {
  const forms = formsOf();
  await forms.hold(family, pct);
  expect(forms.state(family, pct)).toBe('held');
  for (const [id, m] of HAND_ROOM_FORMS) {
    for (const size of [handRoomPct(), pct]) expect(loadedLayout(id, m, family, size)).not.toBeNull();
  }
  const c = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true, forms: forms.state });
  c.setTextSize(pct);
  c.setAttached({ keyboard: true, controller: false });
  c.setRideDevice('keys');
  c.act('menu.title.ride');
  const focus = new Focus(), lifts = new LiftChoice();
  const { install, field, installed, rail } = pcSurface(c, forms, focus, lifts);
  const picks = () => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
  const deal = () => handPressKey(c.screen(), c.state()!.run.overlay);
  const ready = () => !!hand(c) && c.ui().handMoment?.name === 'rest'
    && c.state()!.run.gateTick >= hand(c)!.inputFrom;
  const trace: unknown[] = [];
  const report = () => JSON.stringify([route, press, trace.length,
    trace.length <= 12 ? trace : [trace[0], trace[1], '...', ...trace.slice(-10)]]);
  const tell = () => {
    const controls = installed.page?.controls ?? [];
    const id = focus.peek(c.screen(), controls);
    c.handFocus(controls.find(t => t.id === id) ?? null);
  };
  function refresh(stage: string, display: boolean) {
    const before = unchanged(c);
    const start = c.screen();
    const pristine = loadedLayout(start.id, formMoment(start.id, start.moment!, family, pct), family, pct)!;
    const original = JSON.stringify(pristine);
    const { screen, source, ui, page, frame, laid, clear, prior, ring, enabled, offered, plan, result } = install();
    expect(source).toBe(pristine);
    expect(ui.lesson?.device).toBe('keys');
    const renders: Composed[] = [];
    const checks: boolean[] = [];
    const shown: string[] = [];
    if (display) {
      focus.sees(screen);
      focus.on(screen, page.controls);
      const surface = {
        visible() {
          const visible = clear() && page === installed.page && frame === installed.frame;
          checks.push(visible);
          return visible;
        },
        render(p: Composed) {
          renders.push(p);
          if (!clear() || p !== installed.page) return null;
          for (const k of lessons) if (lines(p, words(k)).length) shown.push(k);
          return p;
        },
      };
      if (frame) frame.submit(page, surface);
      else surface.render(page);
    }
    const current = frame?.current(source, page) ?? false;
    const proposedKeys = platesOf(laid.elements).filter(p => !p.plate.hidden)
      .flatMap(p => p.lines.filter(l => !l.hidden).map(l => l.text_key));
    const row = { stage, hand: hand(c)!.handNo, moment: ui.handMoment?.name, step: ui.handMoment?.step,
      proposedKeys, visibleCards: page.controls.filter(t => !t.unseen && t.enabled && t.id.startsWith('card:')).length,
      ready: ready(), prior: !!prior.page, priorScreen: prior.priorScreen, ring, enabled, focus: ui.handFocus ?? null,
      callbacks: offered.length, plan: !!plan, result, owner: installed.owner, current,
      liveRing: focus.peek(screen, page.controls), checks, renders: renders.length, shown, seen: seen(c) };
    trace.push(row);
    expect(COMMITTED_FAULTS).toEqual([]);
    expect(JSON.stringify(source)).toBe(original);
    expect(unchanged(c)).toBe(before);
    if (display) {
      expect(renders, report()).toHaveLength(1);
      expect(renders[0]).toBe(page);
      if (frame) {
        expect.soft(current, report()).toBe(true);
        expect.soft(checks.length >= 2 && checks.every(Boolean), report()).toBe(true);
      }
    }
    return { source, page, frame, row, prior };
  }
  type Picture = ReturnType<typeof refresh>;
  function firstInk(p: Picture) {
    expect.soft(p.row.proposedKeys, report()).toEqual([FIRST_CARD]);
    expect.soft([p.row.callbacks, p.row.plan, p.row.owner, p.row.liveRing], report())
      .toEqual([1, true, true, 'card:0']);
    const wordsOnPage = lines(p.page, 'Choose a weapon or relic');
    const plates = p.page.items.filter(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'plate.lesson');
    expect.soft([p.row.shown, wordsOnPage.length, plates.length, p.row.current], report())
      .toEqual([[FIRST_CARD], 1, 1, true]);
    if (wordsOnPage.length === 1 && plates.length === 1) {
      const t = wordsOnPage[0], box = plates[0].rect;
      expect.soft(inside(t.rect, box) && inside(box, c.layout().safe) && (t.fit ?? 1) === 1, report()).toBe(true);
      expect.soft(p.page.items.slice(p.page.items.indexOf(t) + 1)
        .some(i => i.alpha > 0 && meets(t.rect, i.rect)), report()).toBe(false);
      const cards = [0, 1, 2].map(i => target(p.page, 'card:' + i));
      const boxes = (t: Control) => [t.drawn, ...t.over.map(i => i.rect)];
      expect.soft(p.page.controls.flatMap(boxes).some(r => meets(r, box)), report()).toBe(false);
      expect.soft((Math.min(...cards.flatMap(boxes).map(r => r.y)) - foot(box)) / c.layout().pxPerUnit,
        report()).toBeGreaterThanOrEqual(60.5);
    }
  }
    let hud: Composed | null = null;
    if (route === 'hud') {
      advance(c, () => c.screen().id === 'hud' || !!hand(c));
      hud = field();
    }
    if (route !== 'entrance') earn(c, 1);
    else advance(c, () => !!hand(c));
    expect(hand(c)).toMatchObject({ handNo: 1, op: 1, level: 2 });
    let prior = 0, restSeen = false;
    const limit = Math.min(handLimit(), 120);
    while (!ready() && prior < limit) {
      const picture = refresh('entrance ' + prior, true);
      if (picture.row.moment === 'rest' && !restSeen) {
        expect(picture.row.focus, report()).toBeNull();
        firstInk(picture);
        restSeen = true;
      }
      expect(seen(c)).toEqual([]);
      tell();
      c.step();
      prior++;
    }
    expect(ready(), report()).toBe(true);
    if (route === 'entrance') expect.soft(prior, report()).toBeGreaterThan(0);
    expect(firstHandLesson(c.state()!, c.ui())).toEqual({ moment: HAND_MOMENTS.first, keys: lessons });
    const charges = { ...c.state()!.charges };
    expect([c.ui().handFocus ?? null, c.ui().handDetail ?? null, picks(), lifts.sources().size])
      .toEqual([null, null, [], 0]);
    const opening = refresh('first eligible', true);
    expect(opening.row.focus, report()).toBeNull();
    expect(opening.prior.priorScreen).toBe(route === 'cold' ? null : route === 'hud' ? 'hud' : HAND_STANDARD.id);
    if (route !== 'entrance') {
      expect(opening.prior.page).toBe(hud);
      expect(opening.prior.frame).toBeNull();
      if (hud) expect(opening.prior.controls).toBe(hud.controls);
      else expect(opening.prior.controls).toEqual([]);
    }
    firstInk(opening);
    expect.soft(opening.row.callbacks, report()).toBe(1);
    expect.soft(opening.row.owner, report()).toBe(true);
    expect(seen(c)).toEqual([]);
    let submitted = opening;
    if (press === 'focused') {
      tell();
      c.step();
      const focused = refresh('focused', true);
      expect(c.ui().handFocus, report()).toEqual({ card: 0 });
      firstInk(focused);
      expect.soft(shapes(focused.page), report()).toEqual(shapes(opening.page));
      submitted = focused;
    }
    const code = 'Enter';
    expect(c.pressed()).toBe(true);
    c.setRideDevice('keys');
    expect(keyIntent(code, 'hand', false, c.bindings())?.kind).toBe('confirm');
    const restore = installed.owner && !c.ui().handFocus;
    if (press === 'immediate') expect.soft(restore, report()).toBe(true);
    const down = refresh('liftCard refresh, not presented', false);
    expect(down.page, report()).toBe(submitted.page);
    expect(down.frame, report()).toBe(submitted.frame);
    expect(down.row.renders).toBe(0);
    const id = focus.peek(c.screen(), down.page.controls);
    expect(id, report()).toBe('card:0');
    const card = target(down.page, id!);
    expect(card.enabled && ready()).toBe(true);
    c.handFocus(card);
    expect(c.ui().handFocus).toEqual({ card: 0 });
    let landed: string | null = null;
    if (installed.owner) {
      if (restore) c.handFocus(null); else tell();
      if (restore) expect(c.ui().handFocus ?? null).toBeNull();
      landed = rail.land(code, card.id, down.page, down.frame);
      if (restore) tell();
    }
    trace.push({ restore, landed, focus: c.ui().handFocus });
    expect.soft(landed, report()).toBe(card.id);
    // No visual failure vetoes the real choice.
    lifts.press(code, card.id, deal());
    expect(lifts.holds(code)).toBe(true);
    const held = refresh('Enter down', true);
    firstInk(held);
    expect.soft(held.row.owner, report()).toBe(true);
    expect.soft(shapes(held.page), report()).toEqual(shapes(opening.page));
    expect([seen(c), picks(), c.state()!.charges]).toEqual([[], [], charges]);
    const up = refresh('liftOf refresh, not presented', false);
    expect(up.page, report()).toBe(held.page);
    expect(up.frame, report()).toBe(held.frame);
    expect(up.row.renders).toBe(0);
    const released = lifts.lift(code, deal());
    if (installed.owner) rail.clear();
    installed.owner = false;
    expect(released).toBe(card.id);
    expect(c.pressed()).toBe(true);
    const on = target(up.page, released!);
    expect(on.enabled && ready()).toBe(true);
    c.handFocus(on);
    expect(c.ui().handFocus).toEqual({ card: 0 });
    lifts.clear();
    focus.press(c.screen(), on.id);
    expect([seen(c), picks()]).toEqual([[], []]);
    expect(c.act(on.id)).toBe('input');
    advance(c, () => hand(c) === null);
    expect(picks()).toEqual([0]);
    expect(c.state()!.charges).toEqual(charges);
    expect.soft(seen(c), report()).toEqual([FIRST_CARD]);
    for (const p of [opening, held]) if (p.frame) expect(p.frame.current(p.source, p.page)).toBe(false);
    focus.sees(c.screen());
    earn(c, 2);
    expect(firstHandLesson(c.state()!, c.ui())).toEqual({ moment: HAND_MOMENTS.second, keys: [CARD_TOOLS] });
    const secondPage = refresh('earned H2', true);
    expect.soft(secondPage.row.shown, report()).toEqual([CARD_TOOLS]);
    expect.soft(secondPage.row.current, report()).toBe(true);
    expect.soft(lines(secondPage.page, words(CARD_TOOLS)), report()).toHaveLength(1);
    expect.soft(seen(c), report()).toEqual([FIRST_CARD]);
    expect(picks()).toEqual([0]);
    expect.soft(secondPage.row.proposedKeys, report()).toEqual(secondPage.row.shown);
    expect.soft(secondPage.row.owner, report()).toBe(false);
    expect.soft(secondPage.row.callbacks, report()).toBe(0);
}

it('PC150 trace: cold rest without a previous hand page, then keyboard focus', async () => {
  await traceFirst('cold', 'focused');
});
it('PC150 trace: stepped entrance, then immediate Enter on the first eligible picture', async () => {
  await traceFirst('entrance', 'immediate');
});
it('PC150 trace: stepped entrance, then reported keyboard focus before Enter', async () => {
  await traceFirst('entrance', 'focused');
});

it('PC150: immediate Enter owns the first submitted cold page with no prior layout', async () => {
  await traceFirst('cold', 'immediate');
});
it('PC150: the real field HUD is not a previous hand landing', async () => {
  await traceFirst('hud', 'immediate');
});

// Both controls use a genuine protected cold proposal, never a raw fallback.
// Neither a prepared page nor a renderer that returns null may mint a landing
// or credit. The real simulation still receives the press and release.
async function rejectedFirst(reject: 'prepared' | 'unreturned') {
  const forms = formsOf();
  await forms.hold(family, pct);
  expect(forms.state(family, pct)).toBe('held');
  for (const [id, m] of HAND_ROOM_FORMS) {
    for (const size of [handRoomPct(), pct]) expect(loadedLayout(id, m, family, size)).not.toBeNull();
  }
  const c = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true, forms: forms.state });
  c.setTextSize(pct);
  c.setAttached({ keyboard: true, controller: false });
  c.setRideDevice('keys');
  c.act('menu.title.ride');
  const focus = new Focus(), lifts = new LiftChoice();
  const { install, rail } = pcSurface(c, forms, focus, lifts);
  earn(c, 1);
  expect(c.ui().handFocus ?? null).toBeNull();
  const { page, frame, source, prior, plan, clear } = install();
  expect(prior.page).toBeNull();
  expect(plan).toBeTruthy();
  if (!frame) throw new Error('Missing cold receipt');
  expect(lines(page, words(FIRST_CARD))).toHaveLength(1);
  expect(frame.current(source, page)).toBe(true);
  const attempted: Composed[] = [];
  if (reject === 'unreturned') {
    focus.sees(c.screen());
    focus.on(c.screen(), page.controls);
    frame.submit(page, { visible: clear, render(p) { attempted.push(p); return null; } });
    expect(attempted).toHaveLength(1);
    expect(attempted[0]).toBe(page);
  }
  expect(seen(c)).toEqual([]);
  const code = 'Enter', deal = () => handPressKey(c.screen(), c.state()!.run.overlay);
  expect(c.pressed()).toBe(true);
  expect(keyIntent(code, 'hand', false, c.bindings())?.kind).toBe('confirm');
  const down = install();
  const id = focus.peek(c.screen(), down.page.controls);
  expect(id).toBe('card:0');
  const card = target(down.page, id!);
  expect(card.enabled).toBe(true);
  c.handFocus(card);
  expect(c.ui().handFocus).toEqual({ card: 0 });
  c.handFocus(null);
  expect(rail.land(code, card.id, down.page, down.frame)).toBeNull();
  c.handFocus(card);
  lifts.press(code, card.id, deal());
  expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toEqual([]);
  const release = install();
  expect(release.plan).toBeFalsy();
  expect(lifts.lift(code, deal())).toBe(card.id);
  rail.clear();
  expect(c.pressed()).toBe(true);
  const up = target(release.page, card.id);
  expect(up.enabled).toBe(true);
  c.handFocus(up);
  lifts.clear();
  focus.press(c.screen(), up.id);
  expect(c.act(up.id)).toBe('input');
  advance(c, () => hand(c) === null);
  expect(c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : [])).toEqual([0]);
  expect(seen(c)).toEqual([]);
}
it('PC150: a prepared but unsubmitted first picture grants no landing or lesson', async () => {
  await rejectedFirst('prepared');
});
it('PC150: a renderer returning null grants no landing or lesson', async () => {
  await rejectedFirst('unreturned');
});

it('PC150: Digit2 keeps FIRST still and read-only on every choice frame until close', async () => {
  const forms = formsOf();
  await forms.hold(family, pct);
  const c = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true, forms: forms.state });
  c.setTextSize(pct);
  c.setAttached({ keyboard: true, controller: false });
  c.setRideDevice('keys');
  c.act('menu.title.ride');
  const focus = new Focus(), lifts = new LiftChoice();
  const { install, installed, rail } = pcSurface(c, forms, focus, lifts);
  earn(c, 1);
  const charges = structuredClone(c.state()!.charges);
  const picks = () => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
  const deal = () => handPressKey(c.screen(), c.state()!.run.overlay);
  function show(leaving: boolean) {
    const before = unchanged(c);
    const { screen, source, page, frame, laid, clear } = install();
    focus.sees(screen);
    focus.on(screen, page.controls);
    const drawn: Composed[] = [];
    const render = (p: Composed) => { drawn.push(p); return p; };
    if (frame) frame.submit(page, { visible: clear, render });
    else render(page);
    expect(drawn).toHaveLength(1);
    expect(drawn[0]).toBe(page);
    expect(frame?.current(source, page) ?? false).toBe(!leaving);
    expect(unchanged(c)).toBe(before);
    expect([seen(c), picks(), c.state()!.charges]).toEqual([[], [], charges]);
    const plates = platesOf(laid.elements);
    expect(plates.flatMap(p => p.lines.map(l => l.text_key))).toEqual([FIRST_CARD]);
    expect(plates[0]!.plate.role).toBe('read');
    expect(lines(page, words(CARD_TOOLS))).toHaveLength(0);
    const labels = lines(page, words(FIRST_CARD));
    const faces = page.items.filter(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'plate.lesson');
    expect(labels).toHaveLength(1);
    expect(faces).toHaveLength(1);
    const label = labels[0]!, plate = faces[0]!, box = plate.rect;
    expect(inside(label.rect, box) && inside(box, c.layout().safe) && (label.fit ?? 1) === 1).toBe(true);
    expect(page.items.slice(page.items.indexOf(label) + 1).some(i => i.alpha > 0 && meets(i.rect, label.rect))).toBe(false);
    expect(page.controls.flatMap(t => [t.drawn, ...t.over.map(i => i.rect)]).some(r => meets(r, box))).toBe(false);
    if (leaving) {
      expect(plates[0]!.lines[0]!.depth).toBeUndefined();
      expect(laid.elements.some(k => k.name === 'detail strip')).toBe(false);
      const lit = c.ui().handMoment!.parts.cards.filter(k => k.light > 0);
      expect(lines(page, words('run.card.badge_new'))).toHaveLength(lit.length);
    }
    return { page, frame, geometry: structuredClone([box, plate.alpha, label.rect, label.alpha, label.sizePx]) };
  }
  const rest = show(false);
  const ring = focus.peek(c.screen(), rest.page.controls);
  expect(ring).toBe('card:0');
  c.handFocus(target(rest.page, ring!));
  c.step();
  const focused = show(false);
  expect(focused.geometry).toEqual(rest.geometry);
  const code = 'Digit2';
  expect(c.pressed()).toBe(true);
  c.setRideDevice('keys');
  const intent = keyIntent(code, 'hand', false, c.bindings());
  if (intent?.kind !== 'quick') throw new Error('Missing quick pick');
  expect(intent.position).toBe(1);
  const down = install();
  expect(down.page).toBe(focused.page);
  expect(down.frame).toBe(focused.frame);
  const card = target(down.page, 'card:' + intent.position);
  expect(card.enabled).toBe(true);
  c.handFocus(card);
  c.handFocus(target(down.page, ring!));
  expect(rail.land(code, card.id, down.page, down.frame)).toBe(card.id);
  lifts.press(code, card.id, deal());
  const held = show(false);
  expect(held.geometry).toEqual(rest.geometry);
  const up = install();
  expect(up.page).toBe(held.page);
  expect(up.frame).toBe(held.frame);
  expect(lifts.lift(code, deal())).toBe(card.id);
  rail.clear();
  installed.owner = false;
  expect(c.pressed()).toBe(true);
  const on = target(up.page, card.id);
  expect(on.enabled).toBe(true);
  c.handFocus(on);
  lifts.clear();
  focus.press(c.screen(), on.id);
  expect(c.act(on.id)).toBe('input');
  c.step();
  const steps = c.ui().handMoment!.steps!;
  expect(steps).toBeGreaterThan(0);
  expect(steps).toBeLessThanOrEqual(handLimit());
  for (let step = 0; step < steps; step++) {
    expect(c.ui().handMoment).toMatchObject({ name: 'choice', step, steps, by: 'pick', chosen: 1 });
    expect(show(true).geometry, 'choice ' + step).toEqual(rest.geometry);
    c.step();
  }
  expect(hand(c)).toBeNull();
  expect([seen(c), picks(), c.state()!.charges]).toEqual([[FIRST_CARD], [1], charges]);
  focus.sees(c.screen());
  earn(c, 2);
  expect(firstHandLesson(c.state()!, c.ui())).toEqual({ moment: HAND_MOMENTS.second, keys: [CARD_TOOLS] });
});

// Earned H2, 037:4 and 038:3–5. One gold edge alone doesn't say whose gain
// is printed beneath three offers. Inspect the actual submitted reading.
import { bodyLines } from '../../src/ui/card-lines';
import { factsOf } from '../../src/sim/weapons/recipes';
import detailStyles from '../../src/data/ui/styles.json';

it('PC150: the earned strip names only its focused or held weapon beside the rank before any choice', async () => {
  const { c, opening, read, draw, picks } = await second();
  const state = c.state()!, cards = hand(c)!.cards, before = unchanged(c);
  const offers = cards.map(card => {
    if (card.kind !== 'weapon' || !card.item || !card.isNew) throw new Error('Expected three earned new weapons');
    const effect = bodyLines(card.kind, card.item, card.rank, state.meta.level.land)[0]!;
    const partner = partnerLine(card.kind, card.item)!;
    return { name: nameOf(card.item), effect: words(effect.key, effect.vars),
      element: words('card.element.' + factsOf(card.item)!.element.toLowerCase()),
      partner: words(partner.key, partner.vars), mount: cardTold(state, card).mount };
  });
  expect(new Set(offers.map(o => o.name)).size).toBe(3);
  const changed = offers.findIndex(o => o.mount !== null), plain = offers.findIndex(o => o.mount === null);
  expect(changed).toBeGreaterThanOrEqual(0);
  expect(plain).toBeGreaterThanOrEqual(0);
  const level = words('run.hud.level', { run_level: state.xp.level });
  const gear = (page: Composed) => page.items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.piece
    && ['slot.hud', 'slot.hud.final', 'bar.xp.track'].includes(i.piece.part) ? [[i.piece.part, i.rect]] : []);
  const home = gear(opening.page);
  expect(home).toHaveLength(13);
  let strip: Rect | undefined;
  function check(picture: typeof opening, slot: number | null, stage: string) {
    const { page } = picture;
    const rows = offers.map((_, i) => target(page, 'card:' + i).drawn);
    const floor = Math.max(...rows.map(foot));
    const safe = c.layout().safe;
    const one = (value: string, box: Rect) => {
      const found = lines(page, value).filter(t => inside(t.rect, box));
      expect(found, stage + ': ' + value).toHaveLength(1);
      const t = found[0]!;
      expect(inside(t.rect, safe) && (!t.clip || inside(t.rect, t.clip)), value).toBe(true);
      expect(t.fit ?? 1, value).toBe(1);
      return t;
    };
    const lowerNames = offers.flatMap(o => lines(page, o.name).filter(t => t.rect.y >= floor));
    if (slot === null) {
      expect(lowerNames.map(t => clean(t.text)), stage).toEqual([]);
    } else {
      const offer = offers[slot]!, owner = rows[slot]!;
      const panels = page.items.filter(i => i.kind === 'rect' && i.alpha > 0 && (i.fill?.alpha || i.piece)
        && i.rect.y >= floor && inside(i.rect, safe) && (!i.clip || inside(i.rect, i.clip))
        && !page.controls.some(t => !t.unseen && meets(t.drawn, i.rect))
        && lines(page, offer.partner).some(t => inside(t.rect, i.rect)));
      expect(panels, stage + ': painted partner strip').toHaveLength(1);
      const panel = panels[0]!, box = panel.rect;
      strip ??= box;
      expect(box, stage).toEqual(strip);
      const rank = one(words('run.card.rank_new'), box);
      const element = one(offer.element, box), partner = one(offer.partner, box);
      if (offer.mount) {
        const prefix = 'card.mutation.' + offer.mount.id;
        one(words('card.mutation.stage', { n: offer.mount.stage }), box);
        one(words('run.card.mutation_line', { stage: words(prefix + '.name') }), box);
        one(words(prefix + '.line'), box);
      }
      // A rival's label, the face title, a focus flag or an unnamed rule cannot satisfy this.
      expect(lowerNames.map(t => clean(t.text)), stage + ': visible detail owner for ' + offer.name)
        .toEqual([clean(offer.name)]);
      const label = one(offer.name, box);
      expect(page.items.indexOf(label)).toBeGreaterThan(page.items.indexOf(panel));
      expect(label.lines).toBe(1);
      expect(label.sizePx).toBeGreaterThanOrEqual(rank.sizePx);
      expect(label.alpha * label.color.alpha).toBeGreaterThanOrEqual(rank.alpha * rank.color.alpha);
      expect(clean((label.told ?? [label.text]).join(' '))).toBe(clean(offer.name));
      const measure = lineMeasure('small', label.weight, label.tracking)!;
      expect(measure(label.text, label.sizePx)).toBeLessThanOrEqual(label.rect.width + 0.01);
      const mid = (r: Rect) => r.y + r.height / 2;
      for (const field of [rank, element, partner]) {
        expect(right(label.rect)).toBeLessThan(field.rect.x);
        expect(Math.abs(mid(label.rect) - mid(field.rect))).toBeLessThanOrEqual(
          inputs.rule.within_pt * unitsPerPt(family) * c.layout().pxPerUnit);
      }
      expect(page.items.filter(ink).some(t => t !== label && meets(t.rect, label.rect))).toBe(false);
      expect(page.items.slice(page.items.indexOf(label) + 1).some(i => i.kind !== 'text'
        && i.alpha > 0 && (i.piece || i.fill?.alpha) && meets(i.rect, label.rect))).toBe(false);
      const gold = detailStyles.focus_ring;
      const marks = page.items.filter(i => i.kind === 'rect' && i.alpha > 0 && i.fill && i.fill.alpha > 0
        && i.fill.color === Number.parseInt(gold.gold.slice(1), 16) && i.rect.y === box.y
        && inside(i.rect, box) && (!i.clip || inside(i.rect, i.clip)));
      expect(marks.map(i => i.rect), stage + ': gold edge on the same weapon')
        .toEqual([{ x: owner.x, y: box.y, width: owner.width, height: gold.gold_w }]);
    }
    offers.forEach((o, i) => {
      one(o.name, rows[i]!);
      one(o.effect, rows[i]!);
      one(words('run.card.partner_evo'), rows[i]!);
    });
    expect(shapes(page)).toEqual(shapes(opening.page));
    expect(gear(page)).toEqual(home);
    expect(lines(page, level).map(t => t.rect)).toEqual(lines(opening.page, level).map(t => t.rect));
    expect(picture.shown).toEqual([CARD_TOOLS]);
    badges(c, page);
    expect(unchanged(c)).toBe(before);
    expect(picks()).toEqual([0]);
  }
  const focused = read(opening, changed);
  check(focused, changed, 'earned mutation');
  let page = focused;
  for (const i of offers.keys()) {
    page = read(page, i);
    check(page, i, 'focus ' + i);
  }
  const other = read(page, plain);
  expect(c.handRest(target(other.page, 'card:' + changed))).toBe(true);
  c.handRested(settingNumber('level_up_long_press_s'));
  expect(c.ui().handFocus).toEqual({ card: plain });
  expect(c.ui().handDetail).toEqual({ card: changed });
  check(draw(), changed, 'held mutation over another focus');
  expect(c.handLift()).toBe('read');
  check(draw(), plain, 'lift restores focus');
  c.handFocus(target(other.page, reroll));
  const tool = draw();
  check(tool, null, 'tool');
  expect(lines(tool.page, words('run.card.help_reroll'))).toHaveLength(1);
  c.handFocus(null);
  check(draw(), null, 'clear');
});

import * as pc150PadInput from '../../src/app/inputs/gamepad';

it('PC150: controller Confirm starts the ride and the first earned landing teaches FIRST before any card input', async () => {
  const forms = formsOf();
  await forms.hold(family, pct);
  expect(forms.state(family, pct)).toBe('held');
  for (const [id, m] of HAND_ROOM_FORMS) {
    for (const size of [handRoomPct(), pct]) expect(loadedLayout(id, m, family, size)).not.toBeNull();
  }
  const c = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true, forms: forms.state });
  c.setTextSize(pct);
  const focus = new Focus(), reader = new pc150PadInput.PadReader();
  const device = { connected: true, axes: [0, 0, 0, 0], id: 'Xbox Wireless Controller' };
  c.setAttached({ controller: device.connected, pad: device.id });
  const { confirm } = pc150PadInput.fixedPlaces(c.bindings().prompts);
  function read(down: boolean, riding: boolean) {
    const buttons = Array.from({ length: 17 }, (_, i) => ({ pressed: down && i === confirm }));
    const event = reader.read({ ...device, buttons }, riding, false, c.bindings());
    if (event.active) c.setRideDevice('controller');
    return event;
  }
  // Use the actual Title controls and the controller's fresh Confirm, not a direct start.
  const title = c.screen();
  expect(title.id).toBe('title');
  const menu = layoutFile(title.id, title.moment!, family, pct / 100);
  const controls = compose(bound(title.id, menu, c.state(), c.ui(), !c.fixed(), undefined, c.view()),
    c.layout(), { overScene: false, words, nameOf, deviceScale: c.window().deviceScale, shut: c.shut }).controls;
  focus.sees(title);
  expect(focus.on(title, controls)).toBe('menu.title.ride');
  expect(read(false, false).active).toBe(false);
  const start = read(true, false);
  expect(start.active).toBe(true);
  expect(start.intents.map(i => i.kind)).toEqual(['confirm']);
  expect(start.by).toEqual([confirm]);
  expect(c.pressed()).toBe(true);
  expect(takeIntent(c, focus, controls, start.intents[0]!)).not.toBe('none');
  expect(c.state()).not.toBeNull();
  expect(read(false, true).lifted).toEqual([confirm]);
  earn(c, 1);
  const screen = c.screen(), state = c.state()!, layout = c.layout(), ui = c.ui();
  expect([layout.family, c.store.textSizePct(), c.fixed(), c.banner(), c.fading(), ui.lesson?.device])
    .toEqual([family, pct, false, null, null, 'controller']);
  expect(seen(c)).toEqual([]);
  expect(firstHandLesson(state, ui)).toEqual({ moment: HAND_MOMENTS.first, keys: lessons });
  expect(ui.handFocus ?? null).toBeNull();
  const get = (id: string, m: string) => loadedLayout(id, m, family, pct);
  const sibling = (m: string) => get(screen.id, m);
  const source = sibling(formMoment(screen.id, screen.moment!, family, pct))!;
  const room = roomUnderBanner(screen.id, source, screen.moment, c.banner(), sibling);
  expect(room.file).toBe(source);
  const before = unchanged(c), original = JSON.stringify(source);
  // game.refresh: the controller at 150 takes the ordinary held page, not the keys-only rail.
  const file = bound(screen.id, room.file, state, ui, !c.fixed(), room.sibling, c.view(), c.flashing());
  const laid = overRide(underBanner(screen.id, c.saveStands(), file, get)!);
  const seal = c.prepareHand(source, laid);
  const page = compose(laid, layout, { overScene: true, words, nameOf, deviceScale: c.window().deviceScale,
    scroll: {}, shut: c.shut, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
  const frame = seal?.(page) ?? null;
  expect(COMMITTED_FAULTS).toEqual([]);
  focus.sees(screen);
  expect(focus.on(screen, page.controls)).toBe('card:0');
  const rendered: Composed[] = [];
  const visible = () => c.screen().id === screen.id && c.screen().moment === screen.moment
    && c.layout() === layout && c.state() === state && c.ui() === ui && !c.halted() && !c.holding()
    && !c.fading() && !ui.controllerLost && !state.run.pause && !state.run.frozen && !state.run.end
    && forms.state(family, pct) === 'held' && sibling(screen.moment!) === source;
  const render = (p: Composed) => { rendered.push(p); return p; };
  expect(visible()).toBe(true);
  if (frame) frame.submit(page, { visible, render });
  else render(page);
  expect(rendered).toHaveLength(1);
  const shown = rendered[0]!;
  expect(shown).toBe(page);
  expect(visible()).toBe(true);
  expect(JSON.stringify(source)).toBe(original);
  expect(unchanged(c)).toBe(before);
  expect(shown.controls.filter(t => !t.unseen && t.enabled && t.id.startsWith('card:')).map(t => t.id))
    .toEqual(['card:0', 'card:1', 'card:2']);
  const first = lines(shown, words(FIRST_CARD));
  expect(first, 'Controller-led first earned PC150 picture must show FIRST exactly once').toHaveLength(1);
  expect(lines(shown, words(CARD_TOOLS))).toHaveLength(0);
  const text = first[0]!;
  expect(inside(text.rect, layout.safe)).toBe(true);
  expect(text.fit ?? 1).toBe(1);
  expect(shown.items.filter(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'plate.lesson'
    && rowOf(COMMITTED, i.piece) && inside(text.rect, i.rect))).toHaveLength(1);
  expect(shown.items.slice(shown.items.indexOf(text) + 1).some(i => i.alpha > 0 && meets(text.rect, i.rect))).toBe(false);
  expect(frame?.current(source, shown)).toBe(true);
  expect(seen(c)).toEqual([]);
});

import * as pad1079 from '../../src/app/inputs/gamepad';
import { blockRect as padBlock1079 } from '../../src/ui/window-rule';
import { handRoom as padRoom1079 } from '../../src/ui/binders/first-hand-lesson';

// Headless candidate for the PC150 projector, not proof game.refresh routes
// to it. One connected Xbox, no other inputs. Never use the keyboard harness
// or count an ordinary fallback as a protected controller presentation.
it('PC150 pad: fixed FIRST and physical legends survive a D-pad circuit; only returned pictures earn on close', async () => {
  const forms = formsOf();
  await forms.hold(family, pct);
  expect(forms.state(family, pct)).toBe('held');
  const first = loadedLayout('teach_captions', HAND_MOMENTS.first, family, pct)!;
  const base = loadedLayout('teach_captions', HAND_MOMENTS.first, family, handRoomPct())!;
  const [x, y, width, height] = platesOf(first.elements)[0]!.plate.box!;
  const clearance = padRoom1079(base);
  expect(clearance).toBeGreaterThan(0);
  const { PAD, PadReader, fixedPlaces, ownButtons, padCap, padPlace, padSource } = pad1079;
  for (const returned of [true, false]) {
    const c = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true, forms: forms.state });
    c.setTextSize(pct);
    const device = { connected: true, axes: [0, 0, 0, 0], id: 'Xbox Wireless Controller' };
    c.setAttached({ controller: device.connected, pad: device.id });
    const focus = new Focus(), reader = new PadReader(), lifts = new LiftChoice();
    const sample = (at: number | null) => ({ ...device,
      buttons: Array.from({ length: 17 }, (_, n) => ({ pressed: at === n })) });
    let lastDevice: 'pointer' | 'pad' = 'pointer';
    function poll(at: number | null, ride = false) {
      const event = reader.read(sample(at), ride, false, c.bindings());
      if (event.active) { lastDevice = 'pad'; c.setRideDevice('controller'); }
      return event;
    }
    const title = c.screen(), prompts = c.bindings().prompts;
    expect([title.id, prompts, poll(null).active]).toEqual(['title', 'xbox', false]);
    const menu = layoutFile(title.id, title.moment!, family, pct / 100);
    const buttons = compose(bound(title.id, menu, c.state(), c.ui(), !c.fixed(), undefined, c.view()),
      c.layout(), { overScene: false, words, nameOf, deviceScale: c.window().deviceScale, shut: c.shut }).controls;
    focus.sees(title);
    expect(focus.on(title, buttons)).toBe('menu.title.ride');
    const { confirm } = fixedPlaces(prompts);
    const boot = poll(confirm);
    expect([boot.active, boot.intents.map(i => i.kind), boot.by, c.pressed()]).toEqual([true, ['confirm'], [confirm], true]);
    expect(takeIntent(c, focus, buttons, boot.intents[0]!)).not.toBe('none');
    expect(poll(null, true).lifted).toEqual([confirm]);
    earn(c, 1);
    const layout = c.layout(), state = c.state()!, ui = c.ui(), screen = c.screen();
    expect([lastDevice, ui.lesson?.device, ui.handFocus ?? null, seen(c)]).toEqual(['pad', 'controller', null, []]);
    expect(firstHandLesson(state, ui)?.keys).toEqual(lessons);
    const wanted = padBlock1079(layout, { x, y, width, height });
    const ids = ['card:0', 'card:1', 'card:2', ...inputs.tools.order.map(a => 'run.card.tool_' + a)];
    const bindings = c.bindings(), defaults = ownButtons(prompts);
    const slots = (a: string) => bindings.controller?.[a] ?? defaults[a];
    for (const i of [1, 2, 3]) expect(slots('quick_pick_' + i)).toEqual([null]);
    const legends = inputs.tools.order.map(action => {
      const label = slots(action)![0]!;
      const at = padPlace(label, prompts)!;
      expect(padCap(at, prompts)).toBe(label);
      const probe = new PadReader().read(sample(at), false, false, bindings);
      expect(probe.intents.map(i => i.kind)).toContain(action);
      expect([PAD.x, PAD.y, PAD.lb, PAD.rb] as number[]).toContain(at);
      return { action, label, part: at === PAD.x || at === PAD.y ? 'cap.round' : 'cap.bumper' };
    });
    const get = (id: string, m: string) => loadedLayout(id, m, family, pct);
    const sibling = (m: string) => get(screen.id, m);
    const source = sibling(formMoment(screen.id, screen.moment!, family, pct))!;
    const original = JSON.stringify([source, first, base]);
    const rail = handSconce(true);
    const installed: { page: Composed | null; frame: HandFrame | null } = { page: null, frame: null };
    const clear = () => c.layout() === layout && c.state() === state && c.ui() === ui && device.connected
      && c.screen().id === screen.id && c.screen().moment === screen.moment && c.store.textSizePct() === pct
      && forms.state(family, pct) === 'held' && !c.fixed() && !c.holding() && !c.halted() && !c.asking()
      && !c.refused() && !c.formRefused() && !c.banner() && !c.fading() && !ui.controllerLost
      && !state.run.pause && !state.run.end && !state.run.frozen && ui.lesson?.device === 'controller';
    const command = () => ({ lastDevice, focus, lifts, codes: lifts.sources(), page: installed.page,
      frame: installed.frame, priorScreen: installed.page ? screen.id : null, controls: installed.page?.controls ?? [],
      clear: clear(), openingClear: device.connected && lastDevice === 'pad' && !installed.page, mixed: false });
    function present() {
      expect(clear()).toBe(true);
      const before = unchanged(c);
      const room = roomUnderBanner(screen.id, source, screen.moment, c.banner(), sibling);
      expect(room.file).toBe(source);
      const view = c.view(), flashing = c.flashing();
      const raw = bound(screen.id, source, state, ui, !c.fixed(), room.sibling, view, flashing);
      const carried = overRide(underBanner(screen.id, c.saveStands(), raw, get)!);
      const options: ComposeOptions = { overScene: true, words, nameOf, deviceScale: c.window().deviceScale,
        scroll: {}, shut: c.shut, cut: p => COMMITTED.parts[p] !== undefined,
        well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
      const keyOf = (f: LayoutFile) => JSON.stringify([screen, false, layout, pct, options.scroll, c.saveStands(), f.elements]);
      const offers: ReturnType<typeof rail.propose>[] = [];
      const laid = handPortico({ core: c, screen, layout, room, carried, state, ui, view, flashing, options,
        contact: null }, r => {
        const plan = rail.propose(r.carried, { ...r, facts: r.ui, command }, keyOf);
        offers.push(plan);
        return plan?.laid ?? null;
      });
      expect(offers, 'PC150 controller projection callback').toHaveLength(1);
      const plan = offers[0];
      if (!plan) throw new Error('No controller plan for ' + JSON.stringify(ui.handFocus));
      expect(laid).toBe(plan.laid);
      const page = compose(laid, layout, options);
      expect(COMMITTED_FAULTS).toEqual([]);
      const frame = plan.seal(page);
      if (!frame) throw new Error('Controller proposal lost its seal');
      installed.page = page;
      installed.frame = frame;
      focus.sees(screen);
      const ring = focus.on(screen, page.controls);
      expect(frame.current(source, page)).toBe(true);
      const events: string[] = [];
      frame.submit(page, {
        visible() {
          events.push('visible');
          return clear() && installed.page === page && installed.frame === frame;
        },
        render(p) { events.push('render'); expect(p).toBe(page); return returned ? p : null; },
      });
      expect(events).toEqual(returned ? ['visible', 'render', 'visible'] : ['visible', 'render']);
      expect([unchanged(c), seen(c), JSON.stringify([source, first, base])]).toEqual([before, [], original]);
      const parts = (pattern: RegExp) => page.items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.piece
        && pattern.test(i.piece.part) ? [i] : []);
      expect(parts(/^plate\.lesson$/).map(i => i.rect)).toEqual([wanted]);
      expect(inside(wanted, layout.safe)).toBe(true);
      const text = lines(page, words(FIRST_CARD));
      expect(text).toHaveLength(1);
      const t = text[0]!;
      expect(inside(t.rect, wanted) && (!t.clip || inside(t.rect, t.clip)) && (t.fit ?? 1) === 1).toBe(true);
      expect(page.items.slice(page.items.indexOf(t) + 1).some(i => i.alpha > 0 && meets(i.rect, t.rect))).toBe(false);
      expect(lines(page, words(CARD_TOOLS))).toHaveLength(0);
      const live = ids.map(id => target(page, id));
      expect(live.every(k => k.enabled)).toBe(true);
      const boxes = (k: Control) => [k.drawn, ...k.over.map(o => o.rect)];
      expect(page.controls.flatMap(boxes).some(r => meets(r, wanted))).toBe(false);
      expect(Math.min(...live.slice(0, 3).flatMap(boxes).map(r => r.y)) - foot(wanted))
        .toBeGreaterThanOrEqual(clearance! * layout.pxPerUnit);
      const caps = parts(/^(key\.|cap\.)/).filter(i => live.some(k => meets(k.drawn, i.rect)));
      expect(caps).toHaveLength(4);
      for (const { action, label, part } of legends) {
        const tool = target(page, 'run.card.tool_' + action);
        const hits = caps.filter(i => inside(i.rect, tool.hit) && inside(i.rect, tool.drawn));
        expect(hits.map(i => i.piece!.part), action).toEqual([part]);
        const cap = hits[0]!;
        expect(rowOf(COMMITTED, cap.piece!)).not.toBeNull();
        expect(inside(cap.rect, layout.safe) && (!cap.clip || inside(cap.rect, cap.clip))).toBe(true);
        const marks = page.items.filter(ink).filter(i => inside(i.rect, cap.rect));
        expect(marks.map(i => clean(i.text))).toEqual([label]);
        const mark = marks[0]!;
        expect(page.items.indexOf(mark)).toBeGreaterThan(page.items.indexOf(cap));
        expect((mark.fit ?? 1) === 1 && (!mark.clip || inside(mark.rect, mark.clip))).toBe(true);
      }
      const strips = laid.elements.filter(e => e.name === 'detail strip' && !e.hidden);
      expect(strips).toHaveLength(ui.handFocus ? 1 : 0);
      if (ui.handFocus && 'tool' in ui.handFocus) {
        const action = ring!.slice('run.card.tool_'.length);
        expect(lines(page, words('run.card.help_' + action))).toHaveLength(1);
      }
      return { page, frame, ring };
    }
    let shot = present();
    expect(shot.ring).toBe(ids[0]);
    const stable = structuredClone(shapes(shot.page));
    if (returned) {
      for (const [i, id] of [...ids, ids[0]!].entries()) {
        if (i > 0) {
          const move = poll(PAD.right);
          expect(move.intents.map(k => k.kind)).toEqual(['focus']);
          expect(c.pressed()).toBe(true);
          expect(takeIntent(c, focus, shot.page.controls, move.intents[0]!)).toBe('screen');
          expect(poll(null).lifted).toEqual([PAD.right]);
        }
        expect(focus.peek(screen, shot.page.controls)).toBe(id);
        c.handFocus(target(shot.page, id));
        c.step();
        shot = present();
        expect([shot.ring, shapes(shot.page)]).toEqual([id, stable]);
      }
    }
    const down = poll(confirm);
    expect([down.intents.map(k => k.kind), down.by, c.pressed()]).toEqual([['confirm'], [confirm], true]);
    const code = padSource(down.by[0]!);
    const on = target(shot.page, focus.peek(screen, shot.page.controls)!);
    expect(on.id).toBe('card:0');
    const deal = () => handPressKey(c.screen(), c.state()!.run.overlay);
    const cold = !ui.handFocus;
    c.handFocus(on);
    if (cold) c.handFocus(null);
    expect(rail.land(code, on.id, shot.page, shot.frame)).toBe(returned ? on.id : null);
    c.handFocus(on);
    lifts.press(code, on.id, deal());
    if (returned) {
      shot = present();
      expect(shapes(shot.page)).toEqual(stable);
    }
    const up = poll(null);
    expect(up.lifted).toEqual([confirm]);
    const chosen = lifts.lift(padSource(up.lifted[0]!), deal());
    expect(chosen).toBe(on.id);
    rail.clear();
    expect(c.pressed()).toBe(true);
    const pick = target(shot.page, chosen!);
    expect(pick.enabled).toBe(true);
    c.handFocus(pick);
    lifts.clear();
    focus.press(screen, pick.id);
    expect(c.act(pick.id)).toBe('input');
    expect(seen(c)).toEqual([]);
    advance(c, () => hand(c) === null);
    expect(c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : [])).toEqual([0]);
    expect(seen(c)).toEqual(returned ? [FIRST_CARD] : []);
  }
});

// One ride, one reader. Public input and held-page seams, not game.pollPad,
// game.refresh, browser attachment or a GPU. Only the opening of H2 is submitted.
it('PC150 Xbox: after the first Confirm pick, the earned Level 3 opening teaches TOOLS with its actual pad bindings', async () => {
  const forms = formsOf();
  await forms.hold(family, pct);
  expect(forms.state(family, pct)).toBe('held');
  const c = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true, forms: forms.state });
  c.setTextSize(pct);
  const { PadReader, fixedPlaces, padSource, ownButtons, padPlace } = pad1079;
  const focus = new Focus(), reader = new PadReader(), lifts = new LiftChoice(), rail = handSconce(true);
  const device = { connected: true, id: 'Xbox Wireless Controller' };
  c.setAttached({ controller: true, pad: device.id });
  const sample = (at: number | null, x = 0, y = 0) => ({ ...device, axes: [x, y, 0, 0],
    buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === at })) });
  let lastDevice: 'pointer' | 'pad' = 'pointer';
  function poll(at: number | null, ride = false, x = 0, y = 0) {
    const r = reader.read(sample(at, x, y), ride, false, c.bindings());
    if (r.active) { lastDevice = 'pad'; c.setRideDevice('controller'); }
    return r;
  }
  const title = c.screen(), prompts = c.bindings().prompts;
  expect([title.id, prompts, poll(null).active]).toEqual(['title', 'xbox', false]);
  const { confirm } = fixedPlaces(prompts);
  function down() {
    const r = poll(confirm);
    expect([r.intents.map(i => i.kind), r.by, c.pressed()]).toEqual([['confirm'], [confirm], true]);
    return r;
  }
  const menu = layoutFile(title.id, title.moment!, family, pct / 100);
  const controls = compose(bound(title.id, menu, c.state(), c.ui(), !c.fixed(), undefined, c.view()),
    c.layout(), { overScene: false, words, nameOf, deviceScale: c.window().deviceScale, shut: c.shut }).controls;
  focus.sees(title);
  expect(focus.on(title, controls)).toBe('menu.title.ride');
  expect(takeIntent(c, focus, controls, down().intents[0]!)).not.toBe('none');
  expect(poll(null, true).lifted).toEqual([confirm]);
  earn(c, 1);

  const picks = () => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
  const deal = () => handPressKey(c.screen(), c.state()!.run.overlay);
  const installed: { page: Composed | null; frame: HandFrame | null } = { page: null, frame: null };
  function present(first: boolean, send = true) {
    const state = c.state()!, ui = c.ui(), layout = c.layout(), screen = c.screen();
    const before = unchanged(c), view = c.view(), flashing = c.flashing();
    const get = (id: string, m: string) => loadedLayout(id, m, family, pct);
    const sibling = (m: string) => get(screen.id, m);
    const source = sibling(formMoment(screen.id, screen.moment!, family, pct))!;
    const room = roomUnderBanner(screen.id, source, screen.moment, c.banner(), sibling);
    expect(room.file).toBe(source);
    const clear = () => c.state() === state && c.ui() === ui && c.layout() === layout && layout.family === family
      && c.screen().id === screen.id && c.screen().moment === screen.moment && c.store.textSizePct() === pct
      && forms.state(family, pct) === 'held' && !c.halted() && !c.holding() && !c.fixed() && !c.asking()
      && !c.refused() && !c.formRefused() && !c.banner() && !c.fading() && !state.run.pause && !state.run.end
      && !state.run.frozen && !ui.controllerLost && ui.lesson?.device === 'controller' && lastDevice === 'pad';
    expect(clear()).toBe(true);
    const raw = bound(screen.id, source, state, ui, !c.fixed(), room.sibling, view, flashing, 'presenter');
    const carried = overRide(underBanner(screen.id, c.saveStands(), raw, get)!);
    const options: ComposeOptions = { overScene: true, words, nameOf, deviceScale: c.window().deviceScale,
      scroll: {}, shut: c.shut, cut: p => COMMITTED.parts[p] !== undefined,
      well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
    const command = () => ({ lastDevice, focus, lifts, codes: lifts.sources(), page: installed.page,
      frame: installed.frame, priorScreen: installed.page ? screen.id : null, controls: installed.page?.controls ?? [],
      clear: clear(), openingClear: !installed.page && device.connected && lastDevice === 'pad', mixed: false });
    const offers: ReturnType<typeof rail.propose>[] = [];
    const laid = handPortico({ core: c, screen, layout, room, carried, state, ui, view, flashing, options,
      contact: null }, r => {
      const plan = rail.propose(r.carried, { ...r, facts: r.ui, command },
        f => JSON.stringify([screen, false, layout, pct, options.scroll, c.saveStands(), f.elements]));
      offers.push(plan);
      return plan?.laid ?? null;
    });
    expect(offers).toHaveLength(first ? 1 : 0);
    if (first) expect(laid).toBe(offers[0]?.laid);
    else expect(laid).toBe(carried);
    const seal = first ? offers[0]?.seal : c.prepareHand(source, laid);
    const page = compose(laid, layout, options), frame = seal?.(page);
    if (!frame) throw new Error('Missing submitted hand frame at Level ' + state.xp.level);
    installed.page = page;
    installed.frame = frame;
    focus.sees(screen);
    expect(focus.on(screen, page.controls)).toBe('card:0');
    expect(frame.current(source, page)).toBe(true);
    if (!send) return { screen, page, frame, source };
    const calls: string[] = [];
    frame.submit(page, {
      visible() { calls.push('visible'); return clear() && installed.page === page && installed.frame === frame; },
      render(p) { calls.push('render'); expect(p).toBe(page); return p; },
    });
    expect(calls).toEqual(['visible', 'render', 'visible']);
    expect(unchanged(c)).toBe(before);
    expect(lines(page, words(FIRST_CARD))).toHaveLength(first ? 1 : 0);
    expect(lines(page, words(CARD_TOOLS))).toHaveLength(first ? 0 : 1);
    return { screen, page, frame, source };
  }
  function choose(shot: ReturnType<typeof present>, first: boolean) {
    const prior = seen(c), code = padSource(down().by[0]!);
    const on = target(shot.page, focus.peek(shot.screen, shot.page.controls)!);
    expect([on.id, on.enabled]).toEqual(['card:0', true]);
    c.handFocus(on);
    expect(c.ui().handFocus).toMatchObject({ card: 0 });
    if (first) {
      c.handFocus(null);
      expect(rail.land(code, on.id, shot.page, shot.frame)).toBe(on.id);
      c.handFocus(on);
    }
    lifts.press(code, on.id, deal());
    // Rebind the focused reading before lift. No second H2 submission
    // can rescue an opening which did not record the tools instruction.
    const held = present(first, first);
    expect(held.source).toBe(shot.source);
    expect(picks()).toHaveLength(first ? 0 : 1);
    const up = poll(null);
    expect(up.lifted).toEqual([confirm]);
    const id = lifts.lift(padSource(up.lifted[0]!), deal());
    expect(id).toBe(on.id);
    rail.clear();
    expect(c.pressed()).toBe(true);
    const pick = target(held.page, id!);
    expect(pick.enabled).toBe(true);
    c.handFocus(pick);
    lifts.clear();
    focus.press(held.screen, pick.id);
    expect(c.act(pick.id)).toBe('input');
    expect(seen(c)).toEqual(prior);
    advance(c, () => hand(c) === null);
    installed.page = installed.frame = null;
  }
  expect([seen(c), picks(), c.ui().handFocus ?? null]).toEqual([[], [], null]);
  choose(present(true), true);
  expect([seen(c), picks()]).toEqual([[FIRST_CARD], [0]]);
  const ride = c.state()!;
  expect(ride.xp).toMatchObject({ level: 2, handQueue: [] });
  focus.sees(c.screen());
  // Same nearest-gem policy as advance, through this Xbox's left stick.
  const limit = handLimit();
  for (let n = 0; n < limit && !hand(c) && !ride.run.end; n++) {
    let x = 0, y = 0, nearest = Infinity;
    for (const gem of ride.field.gems) {
      const dx = gem.pos.x - ride.rider.pos.x, dy = gem.pos.y - ride.rider.pos.y;
      const d = Math.hypot(dx, dy);
      if (d > 0 && d < nearest) { nearest = d; x = dx / d; y = dy / d; }
    }
    const { steer } = poll(null, true, x, y);
    c.steer(steer.x, steer.y);
    c.step();
  }
  expect(hand(c)).not.toBeNull();
  const neutral = poll(null);
  expect(neutral.intents).toEqual([]);
  c.steer(neutral.steer.x, neutral.steer.y);
  settled(c);
  expect(c.state()).toBe(ride);
  expect(ride.xp).toMatchObject({ level: 3, handsShown: 2 });
  const h = hand(c)!;
  expect(h).toMatchObject({ handNo: 2, op: 1, level: 3, cost: xpNeed(2) });
  expect([seen(c), picks(), c.ui().handFocus ?? null]).toEqual([[FIRST_CARD], [0], null]);
  expect(firstHandLesson(ride, c.ui())).toEqual({ moment: HAND_MOMENTS.second, keys: [CARD_TOOLS] });
  const offers = h.cards.slice();
  expect(offers).toHaveLength(3);
  const opening = present(false);
  expect(seen(c)).toEqual([FIRST_CARD]);
  badges(c, opening.page);
  const bindings = c.bindings(), defaults = ownButtons(prompts);
  const slots = (id: string) => bindings.controller?.[id] ?? defaults[id];
  const caps = opening.page.items.filter(i => i.kind !== 'text' && i.alpha > 0 && i.piece
    && /^(key\.|cap\.)/.test(i.piece.part));
  const legends = (host: Control) => caps.filter(i => meets(i.rect, host.drawn))
    .flatMap(i => opening.page.items.filter(ink).filter(t => inside(t.rect, i.rect)).map(t => clean(t.text)));
  const actual: Record<string, string[]> = {}, wanted: Record<string, string[]> = {};
  for (const [i, card] of offers.entries()) {
    expect(hand(c)!.cards[i]).toBe(card);
    const control = target(opening.page, 'card:' + i);
    expect([control.enabled, control.name]).toEqual([true, 'card ' + card.item]);
    expect(lines(opening.page, nameOf(card.item!)).some(t => inside(t.rect, control.drawn))).toBe(true);
    expect(slots('quick_pick_' + (i + 1))).toEqual([null]);
    actual[control.id] = legends(control);
    wanted[control.id] = [];
  }
  for (const action of inputs.tools.order) {
    const tool = target(opening.page, 'run.card.tool_' + action);
    expect(tool.enabled).toBe(true);
    const label = slots(action)![0]!, place = padPlace(label, prompts)!;
    expect(new PadReader().read(sample(place), false, false, bindings).intents.map(i => i.kind)).toContain(action);
    actual[action] = legends(tool);
    wanted[action] = [label];
  }
  choose(opening, false);
  expect(picks()).toEqual([0, 0]);
  expect([...seen(c)].sort()).toEqual([...lessons].sort());
  expect(actual, 'Level 3 must teach the buttons that work, not keyboard shortcuts').toEqual(wanted);
});

import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { itemAddress } from '../../src/ui/item-art';
import { capsOf, hangOf, inkRow, lineBase, stemRows, tailOf, tailRow, TAIL_CLEAR_PX } from '../../src/ui/strip-words';

it('PC150: after Blight Curse the earned Longbow tail clears the third rank diamond at rest and in focus', async () => {
  const forms = formsOf();
  await forms.hold(family, pct);
  const c = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true, forms: forms.state });
  c.setTextSize(pct);
  c.setAttached({ keyboard: true, controller: false });
  c.setRideDevice('keys');
  c.act('menu.title.ride');
  const focus = new Focus(), lifts = new LiftChoice();
  const live = pcSurface(c, forms, focus, lifts);
  const { install, installed, rail } = live;
  earn(c, 1);
  expect(c.layout()).toMatchObject({ widthPx: 1920, heightPx: 1080 });
  expect(hand(c)!.cards.map(o => o.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  const slot = hand(c)!.cards.findIndex(o => o.item === 'blight_curse');
  expect(slot).toBe(1);
  const charges = structuredClone(c.state()!.charges);
  const picks = () => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
  const deal = () => handPressKey(c.screen(), c.state()!.run.overlay);
  function show(leaving: boolean) {
    const before = unchanged(c);
    const { screen, source, page, frame, laid, clear } = install();
    focus.sees(screen);
    focus.on(screen, page.controls);
    const drawn: Composed[] = [];
    const render = (p: Composed) => { drawn.push(p); return p; };
    if (frame) frame.submit(page, { visible: clear, render });
    else render(page);
    expect(drawn).toHaveLength(1);
    expect(drawn[0]).toBe(page);
    expect(frame?.current(source, page) ?? false).toBe(!leaving);
    expect(unchanged(c)).toBe(before);
    expect([seen(c), picks(), c.state()!.charges]).toEqual([[], [], charges]);
    const plates = platesOf(laid.elements);
    expect(plates.flatMap(p => p.lines.map(l => l.text_key))).toEqual([FIRST_CARD]);
    expect(plates[0]!.plate.role).toBe('read');
    expect(lines(page, words(CARD_TOOLS))).toHaveLength(0);
    const labels = lines(page, words(FIRST_CARD));
    const faces = page.items.filter(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'plate.lesson');
    expect(labels).toHaveLength(1);
    expect(faces).toHaveLength(1);
    const label = labels[0]!, plate = faces[0]!, box = plate.rect;
    expect(inside(label.rect, box) && inside(box, c.layout().safe) && (label.fit ?? 1) === 1).toBe(true);
    expect(page.items.slice(page.items.indexOf(label) + 1).some(i => i.alpha > 0 && meets(i.rect, label.rect))).toBe(false);
    expect(page.controls.flatMap(t => [t.drawn, ...t.over.map(i => i.rect)]).some(r => meets(r, box))).toBe(false);
    if (leaving) {
      expect(plates[0]!.lines[0]!.depth).toBeUndefined();
      expect(laid.elements.some(k => k.name === 'detail strip')).toBe(false);
      const lit = c.ui().handMoment!.parts.cards.filter(k => k.light > 0);
      expect(lines(page, words('run.card.badge_new'))).toHaveLength(lit.length);
    }
    return { page, frame, geometry: structuredClone([box, plate.alpha, label.rect, label.alpha, label.sizePx]) };
  }
  const rest = show(false);
  const ring = focus.peek(c.screen(), rest.page.controls);
  expect(ring).toBe('card:0');
  c.handFocus(target(rest.page, ring!));
  c.step();
  const focused = show(false);
  expect(focused.geometry).toEqual(rest.geometry);
  const code = 'Digit2';
  expect(c.pressed()).toBe(true);
  c.setRideDevice('keys');
  const intent = keyIntent(code, 'hand', false, c.bindings());
  if (intent?.kind !== 'quick') throw new Error('Missing quick pick');
  expect(intent.position).toBe(1);
  const down = install();
  expect(down.page).toBe(focused.page);
  expect(down.frame).toBe(focused.frame);
  const card = target(down.page, 'card:' + intent.position);
  expect(card.enabled).toBe(true);
  c.handFocus(card);
  c.handFocus(target(down.page, ring!));
  expect(rail.land(code, card.id, down.page, down.frame)).toBe(card.id);
  lifts.press(code, card.id, deal());
  const held = show(false);
  expect(held.geometry).toEqual(rest.geometry);
  const up = install();
  expect(up.page).toBe(held.page);
  expect(up.frame).toBe(held.frame);
  expect(lifts.lift(code, deal())).toBe(card.id);
  rail.clear();
  installed.owner = false;
  expect(c.pressed()).toBe(true);
  const on = target(up.page, card.id);
  expect(on.enabled).toBe(true);
  c.handFocus(on);
  lifts.clear();
  focus.press(c.screen(), on.id);
  expect(c.act(on.id)).toBe('input');
  c.step();
  const steps = c.ui().handMoment!.steps!;
  expect(steps).toBeGreaterThan(0);
  expect(steps).toBeLessThanOrEqual(handLimit());
  for (let step = 0; step < steps; step++) {
    expect(c.ui().handMoment).toMatchObject({ name: 'choice', step, steps, by: 'pick', chosen: 1 });
    expect(show(true).geometry, 'choice ' + step).toEqual(rest.geometry);
    c.step();
  }
  expect(hand(c)).toBeNull();
  expect([seen(c), picks(), c.state()!.charges]).toEqual([[FIRST_CARD], [1], charges]);
  focus.sees(c.screen());
  earn(c, 2);
  expect(firstHandLesson(c.state()!, c.ui())).toEqual({ moment: HAND_MOMENTS.second, keys: [CARD_TOOLS] });

  // The same live surface, after the real quick-pick release and earned second deal.
  const credited = new Set<string>();
  function draw() {
    const screen = c.screen(), layout = c.layout(), state = c.state()!, ui = c.ui();
    expect(screen).toMatchObject(HAND_STANDARD);
    expect([layout.family, c.store.textSizePct(), forms.state(family, pct), c.fixed(), c.banner(), c.fading()])
      .toEqual([family, pct, 'held', false, null, null]);
    const get = (id: string, m: string) => loadedLayout(id, m, family, pct);
    const sibling = (m: string) => get(screen.id, m);
    const source = sibling(formMoment(screen.id, screen.moment!, family, pct))!;
    const room = roomUnderBanner(screen.id, source, screen.moment, c.banner(), sibling);
    expect(room.file).toBe(source);
    expect(source.text_scale).toBe(pct / 100);
    expect('lessonLane' in source).toBe(false);
    const original = JSON.stringify(source), before = unchanged(c);
    const installed = live.install();
    const { key, page, frame, laid } = installed;
    expect(installed.source).toBe(room.file);
    expect(COMMITTED_FAULTS).toEqual([]);
    if (hand(c)!.handNo === 1) {
      expect(installed.offered).toHaveLength(1);
      expect(installed.plan?.laid).toBe(laid);
      expect(live.installed.owner).toBe(true);
      focus.sees(screen);
      expect(focus.on(screen, page.controls)).toBe('card:0');
    }
    // Count only actual ink in a plate of this picture. A due lesson by itself
    // is not a receipt. Do not require the known O2673 omission to persist.
    const shown = lessons.filter(k => lines(page, words(k)).length > 0);
    const due = firstHandLesson(state, ui)?.keys ?? [];
    const plates = platesOf(laid.elements).filter(p => !p.plate.hidden);
    expect(plates.flatMap(p => p.lines.filter(l => !l.hidden).map(l => l.text_key)).sort()).toEqual([...shown].sort());
    for (const k of shown) {
      expect(due).toContain(k);
      const hits = lines(page, words(k));
      expect(hits).toHaveLength(1);
      const t = hits[0]!;
      expect(inside(t.rect, layout.safe)).toBe(true);
      expect(t.fit ?? 1).toBe(1);
      expect(page.items.filter(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'plate.lesson'
        && rowOf(COMMITTED, i.piece) && inside(t.rect, i.rect))).toHaveLength(1);
      expect(page.items.slice(page.items.indexOf(t) + 1).some(i => i.alpha > 0 && meets(t.rect, i.rect))).toBe(false);
    }
    expect(frame !== null).toBe(shown.length > 0);
    const visible = () => c.screen().id === screen.id && !c.halted() && !c.holding() && !c.fading()
      && c.layout() === layout && state === c.state() && !state.run.pause && !ui.controllerLost;
    expect(live.installed.page).toBe(page);
    expect(live.installed.frame).toBe(frame);
    expect(visible()).toBe(true);
    const calls: Composed[] = [];
    const render = (picture: Composed) => { calls.push(picture); return picture; };
    if (frame) {
      expect(frame.current(room.file, page)).toBe(true);
      frame.submit(page, { visible, render });
      expect(frame.current(room.file, page)).toBe(true);
      for (const k of shown) credited.add(k);
    } else render(page);
    expect(calls).toHaveLength(1);
    expect(calls[0]).toBe(page);
    expect(JSON.stringify(source)).toBe(original);
    expect(unchanged(c)).toBe(before);
    focus.sees(screen);
    return { key, page, frame, source, shown };
  }
  type Picture = ReturnType<typeof draw>;
  function tell(p: Picture) {
    const id = focus.peek(c.screen(), p.page.controls)!;
    const on = target(p.page, id);
    expect(on.enabled).toBe(true);
    c.handFocus({ id: on.id, name: on.name });
    return id;
  }
  function read(p: Picture, slot: number) {
    const before = unchanged(c);
    focus.on(c.screen(), p.page.controls);
    // Use the previous picture's actual enabled controls to move the ring.
    let id = tell(p);
    for (let n = 0; n < p.page.controls.length && id !== 'card:' + slot; n++) {
      expect(c.pressed()).toBe(true);
      const move = keyIntent('ArrowRight', 'hand', false, c.bindings())!;
      expect(move.kind).toBe('focus');
      expect(takeIntent(c, focus, p.page.controls, move)).toBe('screen');
      id = tell(p);
      p = draw();
    }
    expect(id).toBe('card:' + slot);
    expect(c.ui().handFocus).toEqual({ card: slot });
    const next = draw();
    expect(focus.peek(c.screen(), next.page.controls)).toBe(id);
    expect(shapes(next.page)).toEqual(shapes(p.page));
    expect(unchanged(c)).toBe(before);
    return next;
  }
  expect(seen(c)).toEqual([FIRST_CARD]);
  expect(c.ui().handMoment?.name).toBe('rest');
  const opening = draw(), before = unchanged(c), faces = captureHandFaces(c.state()!);
  expect(c.ui().handFocus ?? null).toBeNull();
  expect(faces.map(f => f.card.item)).toEqual(['thunder_bell', 'iron_bulwark', 'longbow']);
  expect(nameOf('longbow')).toBe('Longbow');
  for (const { page, frame, shown } of [opening, read(opening, 2)]) {
    expect(frame).not.toBeNull();
    expect(shown).toEqual([CARD_TOOLS]);
    expect(shapes(page)).toEqual(shapes(opening.page));
    badges(c, page);
    for (const [i, { card, effect, partners, kindKey }] of faces.entries()) {
      const box = target(page, 'card:' + i).drawn;
      expect(inside(box, c.layout().safe)).toBe(true);
      const local = (v: Item) => v.alpha > 0 && inside(v.rect, box) && (!v.clip || inside(v.rect, v.clip));
      const word = (value: string) => {
        const found = lines(page, value).filter(local);
        expect(found, value).toHaveLength(1);
        const t = found[0]!, { rect, sizePx, weight } = t;
        const n = t.told?.length ?? 1, pitch = sizePx * Math.max(1, t.lineHeight);
        const caps = capsOf(sizePx, weight), stems = stemRows(sizePx, weight);
        if (!caps || !stems || !n || n > t.lines || (t.fit ?? 1) !== 1) throw new Error(value);
        const y = rect.y + (rect.height - n * pitch) * (t.valign === 'top' ? 0 : t.valign === 'bottom' ? 1 : 0.5);
        const row = n === 1 && (t.ink || t.caps) ? inkRow(rect, caps, 0, 1)
          : lineBase({ ...t, rect: { ...rect, y, height: pitch } }, 1);
        if (row === null) throw new Error(value);
        const base = row - (t.lift ?? 0);
        return { t, n, top: base - stems, last: tailRow(base, hangOf(value, sizePx, weight) ?? 0) };
      };
      const art = (id: string) => {
        const found = page.items.filter(v => v.kind !== 'text' && local(v) && v.art?.address === itemAddress(id));
        expect(found, id).toHaveLength(1);
        return found[0]!.rect;
      };
      const title = word(nameOf(card.item!)), grade = word(words(kindKey)), evo = word(words('run.card.partner_evo'));
      const body = word(words(effect.key, effect.vars));
      expect([title.n, title.t.sizePx, title.t.weight, grade.n, evo.n, partners.length]).toEqual([1, 57, 700, 1, 1, 1]);
      const icon = art(card.item!), partner = art(partners[0]!);
      expect(right(icon)).toBeLessThan(title.t.rect.x);
      expect(title.top).toBeGreaterThan(Math.max(grade.last + 1, evo.last + 1, foot(partner)));
      const pips = page.items.flatMap(v => v.kind !== 'text' && local(v) && v.piece?.part === 'pips'
        ? [{ piece: v.piece, rect: v.rect }] : []).sort((a, b) => a.rect.x - b.rect.x);
      expect(pips).toHaveLength(settingNumber('rank_cap'));
      const laid = pips.map(({ piece, rect }, j) => {
        const state = j + 1 === card.rank ? 'star filled' : j + 1 < card.rank ? 'diamond filled' : 'diamond empty';
        expect(piece.state).toBe(state);
        const pic = lay(COMMITTED, piece, rect);
        if (pic.kind !== 'whole') throw new Error('Missing rank picture: ' + state);
        expect(pic.part).toBe(rowOf(COMMITTED, piece)!.name);
        expect(pic.width > 0 && pic.height > 0 && inside(pic, box)).toBe(true);
        expect(body.top).toBeGreaterThan(foot(pic));
        return pic;
      });
      if (i === 2) {
        expect(tailOf(title.t.text, title.t.sizePx, title.t.weight)).toBeGreaterThan(0);
        expect(laid[2]!.part).toMatch(/^pips\.diamond\./);
        expect(laid[2]!.x + laid[2]!.width / 2).toBeCloseTo(title.t.rect.x + title.t.rect.width / 2);
      }
      // Count whole empty rows between the last ink row and each trimmed picture, not its layout cell.
      for (const [j, pic] of laid.entries()) {
        expect.soft(Math.floor(pic.y) - title.last - 1, card.item + ' rank ' + (j + 1)).toBeGreaterThanOrEqual(TAIL_CLEAR_PX);
      }
    }
  }
  expect(unchanged(c)).toBe(before);
  expect(picks()).toEqual([slot]);
});

import { designBox } from '../../src/ui/window-rule';
import { RIDES_LOOP_MS } from '../ui/fit/patience';

// Compare the visible return with the separate authored file, never the proposed
// layout, the list of lessons due, or the set credited on close. No DOM/GPU claim.
it('PC keyboard: both earned hands keep each instruction in its own native plate before and during Confirm at all three sizes', async () => {
  for (const size of [100, 125, 150]) {
    const forms = formsOf();
    await forms.hold(family, size);
    expect(forms.state(family, size)).toBe('held');
    const c = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true, forms: forms.state });
    c.setTextSize(size);
    c.setAttached({ keyboard: true, controller: false });
    c.setRideDevice('keys');
    c.act('menu.title.ride');
    const picks = () => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
    const focus = new Focus(), lifts = new LiftChoice(), rail = handSconce(true);
    for (const n of [1, 2] as const) {
      earn(c, n);
      const old = n === 1 ? [] : size === 150 ? [FIRST_CARD] : lessons;
      const keys = size === 150 ? [n === 1 ? FIRST_CARD : CARD_TOOLS] : n === 1 ? lessons : [];
      const file = layoutFile('teach_captions', n === 1 ? HAND_MOMENTS.first : HAND_MOMENTS.second, family, size / 100);
      const native = platesOf(file.elements);
      expect(native.flatMap(p => p.lines.map(l => l.text_key))).toEqual(keys);
      expect([c.layout().family, c.store.textSizePct(), c.ui().lesson?.device, c.ui().handFocus ?? null, seen(c)])
        .toEqual([family, size, 'keys', null, old]);
      const card = structuredClone(hand(c)!.cards[0]!), charges = structuredClone(c.state()!.charges);
      const token = () => handPressKey(c.screen(), c.state()!.run.overlay);
      const host: { page: Composed | null; frame: HandFrame | null } = { page: null, frame: null };
      function show(stage: 'cold' | 'focus' | 'held') {
        const label = 'PC' + size + ' H' + n + ' ' + stage, before = unchanged(c);
        const screen = c.screen(), state = c.state()!, layout = c.layout(), ui = c.ui(), view = c.view(), flashing = c.flashing();
        const get = (id: string, m: string) => loadedLayout(id, m, family, size);
        const sibling = (m: string) => get(screen.id, m);
        const source = sibling(formMoment(screen.id, screen.moment!, family, size))!;
        const room = roomUnderBanner(screen.id, source, screen.moment, c.banner(), sibling);
        expect(room.file).toBe(source);
        const bare = bound(screen.id, room.file, state, ui, !c.fixed(), room.sibling, view, flashing);
        const carried = overRide(underBanner(screen.id, c.saveStands(), bare, get)!);
        const options: ComposeOptions = { overScene: true, words, nameOf, scroll: {}, shut: c.shut,
          deviceScale: c.window().deviceScale, cut: p => COMMITTED.parts[p] !== undefined,
          well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
        const visible = () => c.state() === state && c.layout() === layout && !c.fixed() && !c.halted() && !c.holding()
          && !c.asking() && !c.fading() && !c.banner() && !ui.controllerLost && !state.run.pause && !state.run.frozen
          && c.ui() === ui && !state.run.end && c.screen().id === screen.id && forms.state(family, size) === 'held';
        expect(visible()).toBe(true);
        const command = () => ({ ...host, focus, lifts, lastDevice: 'keys' as const, codes: lifts.sources(),
          controls: host.page?.controls ?? [], priorScreen: host.page ? screen.id : null, clear: visible(), mixed: false });
        const keyOf = (f: LayoutFile) => JSON.stringify([screen, false, layout, size, options.scroll, c.saveStands(), f.elements]);
        const plans: ReturnType<typeof rail.propose>[] = [];
        const laid = size === 100 ? carried : handPortico({ core: c, screen, state, layout, room, carried, ui, view, flashing,
          options, contact: null }, r => {
          const plan = rail.propose(r.carried, { ...r, facts: r.ui, command }, keyOf);
          plans.push(plan);
          return plan?.laid ?? null;
        });
        const plan = plans[0];
        if (n === 1 && (size === 150 || (size === 125 && stage !== 'cold'))) expect(plan, label).toBeTruthy();
        const seal = plan?.seal ?? c.prepareHand(room.file, laid);
        const page = compose(laid, layout, options), frame = seal?.(page) ?? null;
        host.page = page; host.frame = frame;
        focus.sees(screen);
        expect(focus.on(screen, page.controls)).toBe('card:0');
        expect(!!frame, label).toBe(keys.length > 0);
        const returned: Composed[] = [];
        const render = (p: Composed) => { returned.push(p); return p; };
        if (frame) {
          expect(frame.current(room.file, page) && visible()).toBe(true);
          frame.submit(page, { visible, render });
        } else render(page);
        expect(returned).toHaveLength(1);
        expect(returned[0]).toBe(page);
        expect([unchanged(c), seen(c)]).toEqual([before, old]);
        const plates = page.items.filter(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part === 'plate.lesson');
        expect(plates, label).toHaveLength(keys.length);
        const scale = layout.pxPerUnit, design = designBox(family);
        for (const k of lessons) {
          const hits = lines(page, words(k));
          expect(hits, label + ' ' + k).toHaveLength(keys.includes(k) ? 1 : 0);
          if (!hits.length) continue;
          const t = hits[0]!, matches = plates.filter(p => inside(t.rect, p.rect));
          expect(matches, label).toHaveLength(1);
          const b = matches[0]!.rect;
          expect(inside(b, layout.safe) && (!t.clip || inside(t.rect, t.clip)) && (t.fit ?? 1) === 1).toBe(true);
          expect(page.items.slice(page.items.indexOf(t) + 1).some(i => i.alpha > 0 && meets(t.rect, i.rect))).toBe(false);
          const want = native.find(p => p.lines.some(l => l.text_key === k))!.plate.box!;
          const got = [(b.x - layout.block.x) / scale + design.x, (b.y - layout.block.y) / scale + design.y,
            b.width / scale, b.height / scale];
          expect.soft(Math.max(...got.map((v, i) => Math.abs(v - want[i]!))),
            label + ' ' + k + ' ' + JSON.stringify({ want, got })).toBeLessThan(0.5);
        }
        const on = target(page, 'card:0');
        expect([on.enabled, on.name]).toEqual([true, 'card ' + card.item]);
        return on;
      }
      c.handFocus(show('cold'));
      const on = show('focus');
      expect(c.pressed()).toBe(true);
      expect(keyIntent('Enter', 'hand', false, c.bindings())?.kind).toBe('confirm');
      if (n === 1 && size !== 100) expect(rail.land('Enter', on.id, host.page, host.frame)).toBe(on.id);
      lifts.press('Enter', on.id, token());
      const up = show('held');
      expect([up.id, up.hit, up.drawn, picks().length]).toEqual([on.id, on.hit, on.drawn, n - 1]);
      expect(lifts.lift('Enter', token())).toBe(on.id);
      rail.clear(); lifts.clear();
      expect(c.pressed()).toBe(true);
      c.handFocus(up);
      focus.press(c.screen(), up.id);
      expect(c.act(up.id)).toBe('input');
      advance(c, () => !hand(c));
      const { build } = c.state()!;
      expect([...build.weapons, ...build.relics].filter(v => v.item === card.item).map(v => v.rank)).toEqual([card.rank]);
      expect([picks(), c.state()!.charges, seen(c)]).toEqual([Array(n).fill(0), charges, [...old, ...keys]]);
      focus.sees(c.screen());
    }
  }
}, RIDES_LOOP_MS);

import { widthsOwed } from '../../src/ui/own-words';

// The line belongs to one choice. Measure the advances on the returned
// page, not the padded cells. Leave real air between fields, but no more
// than an em; centre the group on the owner as far as the strip permits.
function joinedReading(page: Composed, strip: Rect, owner: Rect, at: string) {
  const text = page.items.filter(ink).filter(t => inside(t.rect, strip));
  const spans = text.map(t => {
    const width = lineMeasure('small', t.weight, t.tracking)!(t.text, t.sizePx);
    const left = t.rect.x + (t.rect.width - width) / 2;
    return { left, end: left + width, em: t.sizePx, value: clean(t.text) };
  });
  const gaps = spans.slice(1).map((s, i) => s.left - spans[i].end);
  const first = spans[0], last = spans[spans.length - 1];
  const half = (last.end - first.left) / 2, mid = owner.x + owner.width / 2;
  const ideal = Math.max(strip.x + half, Math.min(mid, right(strip) - half));
  const drift = Math.abs(first.left + half - ideal);
  const why = at + ' advances ' + JSON.stringify({ spans, gaps, drift });
  expect.soft(text.every((t, i) => t.align === 'center' && spans[i].left >= t.rect.x
    && spans[i].end <= right(t.rect)) && gaps.length > 0 && gaps.every((g, i) =>
    g >= inputs.rule.rows_clear_pt * unitsPerPt(family) && g <= Math.min(spans[i].em, spans[i + 1].em))
    && drift <= first.em, why).toBe(true);
  return spans;
}

// The ordinary ribbon straddles the card rim. Count returned words once by
// their owner, not by text key, page total, or the separate on-demand read.
it('PC125 keys: one visible New per earned choice at rest and passive focus, before and after Digit2 Blight Curse', async () => {
  const size = 125, code = 'Digit2', forms = formsOf();
  await forms.hold(family, size);
  const c = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true, forms: forms.state });
  c.setTextSize(size);
  c.setAttached({ keyboard: true, controller: false });
  c.setRideDevice('keys');
  c.act('menu.title.ride');
  const focus = new Focus(), lifts = new LiftChoice(), rail = handSconce(true);
  const picks = () => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
  const deal = () => handPressKey(c.screen(), c.state()!.run.overlay);
  const fresh = words('run.card.badge_new');
  expect([fresh, words('run.card.rank_new')]).toEqual(['New', 'New']);
  earn(c, 1);
  const charges = structuredClone(c.state()!.charges);

  for (const n of [1, 2] as const) {
    if (n === 2) earn(c, 2);
    const h = hand(c)!, faces = captureHandFaces(c.state()!), old = n === 1 ? [] : lessons;
    expect(faces.map(f => f.card.item)).toEqual(n === 1 ? ['knight_lance', 'blight_curse', 'relic_trolls_heart']
      : ['thunder_bell', 'iron_bulwark', 'longbow']);
    expect([seen(c), picks(), c.state()!.charges, c.handSubmittedPair(), c.ui().handFocus ?? null])
      .toEqual([old, n === 1 ? [] : [1], charges, false, null]);
    const host: { page: Composed | null; frame: HandFrame | null; key: string; owner: boolean } =
      { page: null, frame: null, key: '', owner: false };

    // As in layScreen, a prepared proposal is NOT the installed page. On
    // seal failure compose the ordinary result of this same Portico call.
    function install() {
      const screen = c.screen(), layout = c.layout(), state = c.state()!, ui = c.ui(), view = c.view(), flashing = c.flashing();
      expect(screen).toMatchObject(HAND_STANDARD);
      expect(layout).toMatchObject({ family, widthPx: 1920, heightPx: 1080 });
      const get = (id: string, m: string) => loadedLayout(id, m, family, size);
      const sibling = (m: string) => get(screen.id, m);
      const source = sibling(formMoment(screen.id, screen.moment!, family, size))!;
      const room = roomUnderBanner(screen.id, source, screen.moment, c.banner(), sibling);
      expect(room.file).toBe(source);
      const bare = bound(screen.id, source, state, ui, !c.fixed(), room.sibling, view, flashing);
      const carried = overRide(underBanner(screen.id, c.saveStands(), bare, get)!);
      const options: ComposeOptions = { overScene: c.state() !== null, words, nameOf, deviceScale: c.window().deviceScale,
        scroll: {}, shut: c.shut, cut: p => COMMITTED.parts[p] !== undefined,
        well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, a) => iconWidth(COMMITTED, p, a) };
      const visible = () => c.state() === state && c.ui() === ui && c.layout() === layout && hand(c) === h
        && c.screen().id === screen.id && c.screen().moment === screen.moment && !c.fixed() && !c.halted()
        && !c.holding() && !c.asking() && !c.banner() && !c.fading() && !state.run.pause && !state.run.frozen
        && !state.run.end && !ui.controllerLost && c.store.textSizePct() === size && forms.state(family, size) === 'held'
        && ui.handMoment?.name === 'rest' && ui.handMode === 'pick' && state.run.gateTick >= h.inputFrom;
      expect(visible() && ui.lesson?.device === 'keys').toBe(true);
      const command = () => ({ page: host.page, frame: host.frame, focus, lifts, codes: lifts.sources(),
        controls: host.page?.controls ?? [], priorScreen: host.page ? screen.id : null,
        openingClear: !host.owner && widthsOwed() === null, clear: visible(), mixed: false, lastDevice: 'keys' as const });
      const keyOf = (f: LayoutFile) => JSON.stringify([screen, false, layout, size, options.scroll, c.saveStands(), f.elements]);
      const proposals: ReturnType<typeof rail.propose>[] = [];
      let ordinary = carried;
      const laid = handPortico({ core: c, screen, layout, room, carried, state, ui, view, flashing,
        options, contact: null }, (r, fallback) => {
        ordinary = fallback;
        const plan = rail.propose(r.carried, { ...r, facts: r.ui, command }, keyOf);
        proposals.push(plan);
        return plan?.laid ?? null;
      });
      const plan = proposals[0];
      if (!plan) { rail.clear(); host.owner = false; }
      const key = plan?.key ?? keyOf(laid), seal = plan?.seal ?? c.prepareHand(source, laid);
      let route = 'reuse';
      if (!host.page || host.key !== key || !(seal ? host.frame?.current(source, host.page) : !host.frame)) {
        const page = compose(laid, layout, options), frame = seal?.(page) ?? null;
        if (plan && !frame) {
          rail.clear();
          const fallback = c.prepareHand(source, ordinary), next = compose(ordinary, layout, options);
          Object.assign(host, { page: next, frame: fallback?.(next) ?? null, key: keyOf(ordinary), owner: false });
          route = 'seal refused: ordinary';
        } else {
          Object.assign(host, { page, frame, key, owner: !!plan && !!frame });
          route = plan ? 'protected' : proposals.length ? 'Vault' : laid === carried ? 'carried' : 'ordinary projection';
        }
      }
      return { page: host.page!, frame: host.frame, source, visible, layout, state, route, laid };
    }

    let passive: unknown;
    function show(stage: 'cold' | 'passive' | 'held') {
      const before = unchanged(c);
      const { page, frame, source, visible, layout, state, route, laid } = install();
      const at = 'PC125 H' + n + ' ' + stage + ' ' + route + ' focus=' + JSON.stringify(c.ui().handFocus ?? null);
      focus.sees(c.screen());
      expect(focus.on(c.screen(), page.controls), at).toBe('card:0');
      const returned: Composed[] = [];
      const render = (p: Composed) => {
        if (stage === 'cold') expect.soft(c.handSubmittedPair(), at + ' before return').toBe(false);
        returned.push(p);
        return p;
      };
      expect(visible(), at).toBe(true);
      if (frame) {
        expect(frame.current(source, page), at).toBe(true);
        frame.submit(page, { visible, render });
        expect.soft(frame.current(source, page), at + ' after return').toBe(true);
      } else render(page);
      expect(returned, at).toHaveLength(1);
      expect(returned[0], at).toBe(page);
      expect.soft([!!frame, c.handSubmittedPair(), seen(c), unchanged(c)], at).toEqual([n === 1, n === 1, old, before]);
      const items = returned[0]!.items;
      const whole = (i: Item) => i.alpha > 0 && i.rect.width > 0 && i.rect.height > 0
        && inside(i.rect, layout.safe) && (!i.clip || inside(i.rect, i.clip));
      for (const key of lessons) {
        const labels = lines(page, words(key));
        expect.soft(labels.filter(whole).length, at + ' ' + key).toBe(n === 1 ? 1 : 0);
      }
      if (n === 1 && stage !== 'cold') {
        const [x, y, width, height] = laid.elements.find(e => e.name === 'detail strip')!.box!;
        const strip = { x, y, width, height }, owner = target(page, 'card:0').drawn;
        const spans = joinedReading(returned[0]!, strip, owner, at);
        const edges = items.flatMap(i => i.kind === 'rect' && i.fill && whole(i) && i.fill.alpha > 0
          && inside(i.rect, strip) && !inside(strip, i.rect)
          ? [[i.rect.x, i.rect.y, i.rect.width, i.rect.height, i.fill.color, i.alpha * i.fill.alpha]] : []);
        const { gold, gold_w } = detailStyles.focus_ring;
        expect.soft([c.ui().handFocus, picks(), state.charges, seen(c)], at).toEqual([{ card: 0 }, [], charges, []]);
        expect.soft(edges, at + ' reading owner').toContainEqual([owner.x, y, owner.width, gold_w, parseInt(gold.slice(1), 16), 1]);
        // The last caption sits above the strip, not in it. A descender can cross
        // the gold even when the two text and fill boxes merely meet.
        const rim = items.flatMap(i => i.kind === 'rect' && whole(i) && i.fill?.alpha
          && i.fill.color === parseInt(gold.slice(1), 16) && inside(i.rect, strip)
          && !inside(strip, i.rect) ? [i.rect] : []);
        const top = rim.filter(r => r.y === y && r.width > r.height);
        const bottom = rim.find(r => foot(r) === foot(strip) && r.width === width)!;
        const sides = rim.filter(r => r.height > r.width).sort((a, b) => a.x - b.x);
        expect(sides, at).toHaveLength(2);
        const bounds = (t: Extract<Item, { kind: 'text' }>) => {
          const { rect, sizePx, weight } = t, value = t.told?.[0] ?? t.text;
          const face = wordInk(value, sizePx, weight), stems = stemRows(sizePx, weight);
          if (!face || !stems || !whole(t) || t.ends || t.fade || t.icon || (t.fit ?? 1) !== 1
            || (t.told?.length ?? 1) !== 1 || clean(value) !== clean(t.text)
            || t.align !== 'center' || !(t.caps || t.ink)) throw new Error(at + ' unmeasured ' + t.text);
          const base = inkRow(rect, face.caps, 0, 1) - (t.lift ?? 0);
          const advance = lineMeasure('small', weight, t.tracking)!(value, sizePx) - (t.tracking ?? 0) * sizePx;
          // Centre by ink; allow half a pixel either way for the rounded canvas origin.
          const half = (advance - face.left - face.right) / 2 + .5, mid = rect.x + rect.width / 2;
          return { value, left: Math.floor(mid - half), end: Math.ceil(mid + half), first: base - stems,
            last: tailRow(base, hangOf(value, sizePx, weight) ?? 0) };
        };
        const over = (b: ReturnType<typeof bounds>) => {
          const bars = top.filter(r => r.x < b.end && right(r) > b.left);
          expect(bars.length, at + ' top edge at ' + b.value).toBeGreaterThan(0);
          return bars;
        };
        for (const [i, face] of faces.entries()) {
          const lane = target(page, 'card:' + i).drawn, partner = face.partner!;
          const found = lines(page, words(partner.key, partner.vars)).filter(t =>
            t.rect.y < y && t.rect.x + t.rect.width / 2 >= lane.x && t.rect.x + t.rect.width / 2 < right(lane));
          expect(found, at + ' partner ' + i).toHaveLength(1);
          const b = bounds(found[0]!);
          expect.soft(Math.floor(Math.min(...over(b).map(r => r.y))) - b.last - 1,
            at + ' caption ' + i + ' ' + b.value).toBeGreaterThanOrEqual(TAIL_CLEAR_PX);
        }
        const fields = items.filter(ink).filter(t => inside(t.rect, strip)).map(bounds);
        for (const b of fields) {
          const above = b.first - Math.ceil(Math.max(...over(b).map(foot)));
          const below = Math.floor(bottom.y) - b.last - 1;
          expect.soft(Math.min(above, below), at + ' reading ' + b.value).toBeGreaterThanOrEqual(TAIL_CLEAR_PX);
        }
        expect.soft(fields[0]!.left - Math.ceil(right(sides[0]!)), at + ' left inset').toBeGreaterThanOrEqual(TAIL_CLEAR_PX);
        expect.soft(Math.floor(sides[1]!.x) - fields[fields.length - 1]!.end, at + ' right inset').toBeGreaterThanOrEqual(TAIL_CLEAR_PX);
        const view = { strip, spans, edges, controls: shapes(page) };
        if (stage === 'passive') passive = view;
        else expect.soft(view, at + ' stable reading and complete perimeter').toEqual(passive);
      }
      if (stage === 'held') return page;
      const cards = page.controls.filter(t => !t.unseen && t.id.startsWith('card:'));
      expect.soft(cards.length, at).toBe(3);
      expect.soft(cards.every((k, i) => inside(k.drawn, layout.safe)
        && cards.slice(i + 1).every(other => !meets(other.drawn, k.drawn))), at + ' separate cards').toBe(true);
      const pictures = items.filter((i): i is Exclude<Item, { kind: 'text' }> => i.kind !== 'text' && whole(i));
      const local = (box: Rect) => pictures.filter(i => inside(i.rect, box));
      const arts = (box: Rect) => local(box).flatMap(i => i.art ? [i.art.address] : []);
      const pips = (box: Rect) => local(box).filter(i => i.piece?.part === 'pips').sort((a, b) => a.rect.x - b.rect.x);
      const candidates = lines(page, fresh).map(t => {
        const owners = cards.filter(k => inside(t.rect, k.drawn) || k.over.includes(t) || k.over.some(i =>
          i.kind !== 'text' && i.piece?.part === 'ribbon.card' && inside(t.rect, i.rect)));
        const blocked = items.slice(items.indexOf(t) + 1).some(i => i.alpha > 0 && meets(i.rect, t.rect)
          && (!i.clip || meets(i.clip, t.rect)) && (i.kind === 'text' ? ink(i) && !!i.text.trim()
            : !!(i.piece || i.art || i.wash || i.glow || i.fill?.alpha || i.stroke?.alpha)));
        const fit = t.fit ?? 1, told = clean(t.told?.join(' ') ?? t.text);
        const hidden = !!t.clip && (t.clip.width <= 0 || t.clip.height <= 0 || !meets(t.rect, t.clip));
        return { owners: owners.map(k => k.id), rect: t.rect, clip: t.clip, hidden, blocked, fit, told,
          visible: whole(t) && !blocked && !t.fade && !t.ends && fit === 1 && told === fresh };
      });
      for (const [i, f] of faces.entries()) {
        const id = 'card:' + i, owner = cards.find(t => t.id === id);
        const eligible = f.card.isNew && !!f.card.item && !f.card.held && !f.loan && f.badges.includes('run.card.badge_new');
        const hits = candidates.filter(v => v.owners.includes(id));
        const why = at + ' ' + id + ' ' + f.card.item + ' ' + JSON.stringify({ eligible, isNew: f.card.isNew,
          held: f.card.held, loan: f.loan, badges: f.badges, hits });
        expect.soft([eligible, f.card.rank, owner?.enabled, owner?.name], why).toEqual([true, 1, true, 'card ' + f.card.item]);
        expect.soft(hits.filter(v => v.visible && v.owners.length === 1).length, why).toBe(1);
        expect.soft(hits.every(v => v.hidden || (v.visible && v.owners.length === 1)),
          why + ' partly clipped, covered or shared').toBe(true);
        if (!owner) continue;
        const box = owner.drawn, marks = pips(box);
        expect.soft(lines(page, nameOf(f.card.item!)).filter(t => whole(t) && inside(t.rect, box)).length, why).toBe(1);
        expect.soft(arts(box).filter(a => a === itemAddress(f.card.item!)).length, why).toBe(1);
        expect.soft(marks.map(m => m.piece?.state?.includes('filled')), why)
          .toEqual(Array.from({ length: settingNumber('rank_cap') }, (_, j) => j < f.card.rank));
      }
      const slots = source.elements.filter(e => /^(weapon|relic) slot \d+$/.test(e.name));
      expect.soft(slots.length, at).toBe(12);
      for (const slot of slots) {
        const [x, y, width, height] = slot.box! as [number, number, number, number];
        const box = pinnedRect(layout, { x, y, width, height }, 'top_left');
        const gear = (slot.name.startsWith('weapon') ? state.build.weapons : state.build.relics)[Number(slot.name.split(' ').pop()) - 1];
        expect.soft([local(box).filter(i => i.piece?.part === 'slot.hud').length, arts(box),
          pips(box).filter(i => i.piece?.state?.includes('filled')).length], at + ' ' + slot.name)
          .toEqual([1, gear ? [itemAddress(gear.item)] : [], gear?.rank ?? 0]);
      }
      const ready = toolTold(state, h);
      for (const id of ['reroll', 'hold', 'banish', 'skip'] as const) {
        const tool = page.controls.find(k => !k.unseen && k.id === 'run.card.tool_' + id);
        const value = id === 'skip' ? words('run.card.tool_skip_xp',
          { xp: Math.max(SKIP_FLOOR_XP, Math.floor(h.cost * settingNumber('skip_xp_share'))) }) : String(charges[id]);
        const boxes = pictures.filter(i => i.piece?.part === (id === 'skip' ? 'badge.count.wide' : 'badge.count')
          && tool && meets(i.rect, tool.drawn));
        expect.soft([tool?.enabled, boxes.length, lines(page, value).filter(t => whole(t)
          && boxes.some(b => inside(t.rect, b.rect))).length], at + ' ' + id + ' ' + value).toEqual([ready[id] === 'ready', 1, 1]);
      }
      return page;
    }

    function tell(page: Composed) {
      const id = focus.peek(c.screen(), page.controls);
      const on = page.controls.find(k => k.id === id && k.enabled && !k.unseen);
      if (!on) throw new Error('No live keyboard ring H' + n);
      c.handFocus({ id: on.id, name: on.name });
    }
    const cold = show('cold');
    expect(c.ui().handFocus ?? null).toBeNull();
    tell(cold);
    c.step();
    expect(c.ui().handFocus).toEqual({ card: 0 });
    const focused = show('passive');
    expect([picks(), seen(c), c.state()!.charges]).toEqual([n === 1 ? [] : [1], old, charges]);
    if (n === 2) break;

    expect(c.pressed()).toBe(true);
    c.setRideDevice('keys');
    const intent = keyIntent(code, 'hand', false, c.bindings());
    if (intent?.kind !== 'quick' || intent.position !== 1) throw new Error('Missing Digit2 quick pick');
    const down = install();
    expect(down.page).toBe(focused);
    expect.soft(host.owner, 'H1 Digit2 after passive focus: ' + down.route).toBe(true);
    const card = target(down.page, 'card:' + intent.position);
    expect([card.enabled, card.name]).toEqual([true, 'card blight_curse']);
    c.handFocus(card);
    expect(c.ui().handFocus).toEqual({ card: 1 });
    if (host.owner) {
      tell(down.page);
      expect.soft(rail.land(code, card.id, down.page, down.frame), 'Digit2 landing').toBe(card.id);
    }
    lifts.press(code, card.id, deal());
    const held = show('held'), up = install();
    expect(up.page).toBe(held);
    expect(lifts.lift(code, deal())).toBe(card.id);
    rail.clear();
    expect(c.pressed()).toBe(true);
    const on = target(up.page, card.id);
    expect(on.enabled).toBe(true);
    c.handFocus(on);
    lifts.clear();
    focus.press(c.screen(), on.id);
    expect(c.act(on.id)).toBe('input');
    c.step();
    expect(c.ui().handMoment).toMatchObject({ name: 'choice', step: 0, by: 'pick', chosen: 1 });
    expect([picks(), seen(c), c.state()!.charges]).toEqual([[], [], charges]);
    advance(c, () => !hand(c));
    expect([picks(), seen(c), c.state()!.charges]).toEqual([[1], lessons, charges]);
    expect(c.state()!.build.weapons.filter(w => w.item === faces[1]!.card.item).map(w => w.rank)).toEqual([faces[1]!.card.rank]);
    focus.sees(c.screen());
  }
}, RIDES_LOOP_MS);

import { sizeAt as stripSize } from '../../src/ui/text-size';

// The broad, bright segment still belongs to one card. The thin returns
// enclose ONE reading, not three columns. Inspect the returned frame.
it('earned H1: a continuous inset edge joins the entire reading to just its owner (125 keys / 150 pad)', async () => {
  for (const size of [125, 150]) {
    const pad = size === 150, forms = formsOf(), device = pad ? 'controller' : 'keys';
    await forms.hold(family, size);
    const c = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true, forms: forms.state });
    const focus = new Focus(), lifts = new LiftChoice(), rail = handSconce(true);
    const reader = new pad1079.PadReader(), id = 'Xbox Wireless Controller';
    const poll = (n = -1) => reader.read({ connected: true, axes: [0, 0, 0, 0], id,
      buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === n })) }, false, false, c.bindings());
    c.setTextSize(size);
    c.setAttached(pad ? { controller: true, pad: id } : { keyboard: true, controller: false });
    if (pad) poll();
    c.setRideDevice(device);
    c.act('menu.title.ride');
    earn(c, 1);
    const state = c.state()!, screen = c.screen(), layout = c.layout(), faces = captureHandFaces(state);
    expect(faces[0]!.card.item).toBe('knight_lance');
    const get = (s: string, m: string) => loadedLayout(s, m, family, size);
    const sibling = (m: string) => get(screen.id, m);
    const source = sibling(formMoment(screen.id, screen.moment!, family, size))!;
    const body = source.elements.flatMap(e => e.children ?? []).find(k => k.name.endsWith(' stat 1'))!;
    const host: { page: Composed | null; frame: HandFrame | null } = { page: null, frame: null };
    function draw() {
      const ui = c.ui(), view = c.view(), flashing = c.flashing(), before = unchanged(c);
      const clear = () => c.state() === state && c.ui() === ui && c.layout() === layout && !c.fixed()
        && c.screen().moment === screen.moment && c.screen().id === screen.id && !c.asking() && !c.halted()
        && !c.fading() && !c.banner() && !c.holding() && !state.run.frozen && !state.run.pause && !state.run.end
        && !ui.controllerLost && ui.lesson?.device === device && ui.handMoment?.name === 'rest'
        && forms.state(family, size) === 'held' && c.store.textSizePct() === size;
      const room = roomUnderBanner(screen.id, source, screen.moment, c.banner(), sibling);
      const file = bound(screen.id, source, state, ui, !c.fixed(), room.sibling, view, flashing);
      const carried = overRide(underBanner(screen.id, c.saveStands(), file, get)!);
      const options: ComposeOptions = { overScene: true, words, nameOf, deviceScale: c.window().deviceScale,
        scroll: {}, shut: c.shut, cut: p => !!COMMITTED.parts[p], well: (p, r) => wellOf(COMMITTED, p, r),
        iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
      const lastDevice = pad ? 'pad' as const : 'keys' as const;
      const command = () => ({ ...host, focus, lifts, lastDevice, codes: lifts.sources(), mixed: false,
        controls: host.page?.controls ?? [], priorScreen: host.page ? screen.id : null,
        clear: clear(), openingClear: !host.page && widthsOwed() === null });
      const plans: ReturnType<typeof rail.propose>[] = [];
      const laid = handPortico({ core: c, screen, layout, room, carried, state, ui, view, flashing,
        contact: null, options }, r => {
        const p = rail.propose(r.carried, { ...r, facts: r.ui, command }, f =>
          JSON.stringify([screen, false, layout, size, options.scroll, c.saveStands(), f.elements]));
        plans.push(p);
        return p?.laid ?? null;
      });
      expect(laid).toBe(plans[0]?.laid);
      const page = compose(laid, layout, options), frame = plans[0]!.seal(page)!;
      host.page = page;
      host.frame = frame;
      focus.sees(screen);
      const ring = focus.on(screen, page.controls), shown: Composed[] = [];
      expect(frame.current(source, page)).toBe(true);
      frame.submit(page, { visible: clear, render(p) { shown.push(p); return p; } });
      expect(shown).toHaveLength(1);
      expect(shown[0]).toBe(page);
      expect([unchanged(c), seen(c)]).toEqual([before, []]);
      return { page: shown[0]!, laid, ring };
    }
    let shot = draw();
    const stable = shapes(shot.page);
    for (const [n, f] of faces.entries()) {
      if (n) {
        const move = pad ? poll(pad1079.PAD.right).intents[0]! : keyIntent('ArrowRight', 'hand', false, c.bindings())!;
        expect(c.pressed()).toBe(true);
        expect(takeIntent(c, focus, shot.page.controls, move)).toBe('screen');
        if (pad) poll();
      }
      const key = 'card:' + n;
      expect(focus.peek(screen, shot.page.controls)).toBe(key);
      c.handFocus(target(shot.page, key));
      c.step();
      shot = draw();
      const { page, laid, ring } = shot;
      expect([ring, shapes(page)]).toEqual([key, stable]);
      const a = target(page, key).drawn;
      const [x, y, w, h] = laid.elements.find(e => e.name === 'detail strip')!.box! as [number, number, number, number];
      const b = { x, y, width: w, height: h };
      expect(inside(b, layout.safe)).toBe(true);
      expect(page.items.filter(i => i.kind === 'rect' && i.alpha > 0 && i.fill?.alpha
        && inside(i.rect, b) && inside(b, i.rect))).toHaveLength(1);
      expect(page.controls.some(t => !t.unseen && meets(t.drawn, b))).toBe(false);
      const text = page.items.filter(ink).filter(t => inside(t.rect, b));
      const read = [f.rankWord, f.element, ...f.body.slice(1), f.mount?.stageWord, pad ? f.partner : f.mount?.benefit];
      const facts = read.flatMap(l => l ? [clean(words(l.key, l.vars))] : []);
      expect(text.map(t => clean(t.text))).toEqual(pad ? facts : [clean(nameOf(f.card.item!)), ...facts]);
      joinedReading(page, b, a, size + ' ' + key);
      expect(text.every(t => (t.fit ?? 1) === 1 && t.sizePx === stripSize({ ...body, style: 'small' }, source)
        && !t.ends && !t.fade && (!t.clip || inside(t.rect, t.clip)))).toBe(true);
      const { gold, gold_w } = detailStyles.focus_ring;
      const edges = page.items.flatMap(i => i.kind === 'rect' && i.fill && i.alpha * i.fill.alpha > 0
        && inside(i.rect, b) && !inside(b, i.rect) && (!i.clip || inside(i.rect, i.clip))
        ? [[i.rect.x, i.rect.y, i.rect.width, i.rect.height, i.fill.color, i.alpha * i.fill.alpha]] : []);
      const color = parseInt(gold.slice(1), 16);
      expect(edges).toContainEqual([a.x, y, a.width, gold_w, color, 1]);
      const start = x === a.x ? gold_w : 1, end = right(a) === right(b) ? gold_w : 1;
      const rim = [[x, y, a.x - x, 1], [right(a), y, right(b) - right(a), 1],
        [x, y + start, 1, h - start - 1], [right(b) - 1, y + end, 1, h - end - 1],
        [x, foot(b) - 1, w, 1]]
        .filter(r => r[2]! > 0);
      expect.soft(edges.length, size + ' ' + key + ' one owner and one perimeter, no dividers')
        .toBe(1 + rim.length);
      expect.soft(edges.filter(e => e[5]! < 1 && e[5]! >= .35 && e[4] === color).map(e => e.slice(0, 4)),
        size + ' ' + key + ' continuous returns').toEqual(expect.arrayContaining(rim));
      expect(edges.every(([x, y, width, height]) => text.every(t =>
        !meets(t.rect, { x: x!, y: y!, width: width!, height: height! })))).toBe(true);
    }
  }
}, RIDES_LOOP_MS);

import { clerestoryRoute } from '../../src/app/hand-clerestory-route';
import { widths } from '../../src/ui/own-words';
import { composed } from './helpers';

// Both candidates are due. Only FIRST has a plate in this size's first
// lesson file. Credit is read after a Core choice, not inferred from a bind.
it('Upright 150: the earned first hand returns and credits FIRST with or without the reference insets', async () => {
  await widths();
  expect(COMMITTED_FAULTS).toEqual([]);
  const ref = windowOf('phoneUpright'), shape = 'upright_phone', forms = formsOf();
  await forms.hold(shape, pct);
  const get = (id: string, m: string) => loadedLayout(id, m, shape, pct);
  const native = platesOf(get('teach_captions', HAND_MOMENTS.first)!.elements);
  expect(native.flatMap(p => p.lines.map(l => l.text_key))).toEqual([FIRST_CARD]);
  const deals: unknown[] = [];
  for (const win of [{ ...ref, name: null, insets: { top: 0, bottom: 0, left: 0, right: 0 } }, ref]) {
    const c = createCore({ seed: SEED, window: win, handMoment: true, forms: forms.state });
    c.setTextSize(pct);
    const title = composed(c), ride = 'menu.title.ride', point = centre(target(title, ride));
    expect(under(title, point)?.id).toBe(ride);
    expect(c.pressed(point)).toBe(true);
    c.setRideDevice('touch');
    c.act(ride);
    const state = c.state()!, start = state.xp.current;
    expect([hand(c), state.xp.level, state.xp.handQueue]).toEqual([null, 1, []]);
    advance(c, () => !!hand(c));
    expect(c.ui().handMoment?.name).toBe('entrance');
    expect(state.run.gateTick).toBeLessThan(hand(c)!.inputFrom);
    const layout = c.layout(), taps = new TapWatch();
    const host: { page: Composed | null; frame: HandFrame | null; key: string } = { page: null, frame: null, key: '' };
    const route = clerestoryRoute(c, () => ({ ...host, taps, stale: false, onHand: !!host.page,
      lastDevice: 'pointer', fingerLast: true, mixed: false, rest: null }));
    function present() {
      const screen = c.screen(), facts = c.ui(), view = c.view(), flashing = c.flashing();
      const sibling = (m: string) => get(screen.id, m);
      const source = sibling(formMoment(screen.id, screen.moment!, shape, pct))!;
      const room = roomUnderBanner(screen.id, source, screen.moment, c.banner(), sibling);
      // As in game.ts, the fitter receives stock, not the projected equipment rows.
      let stock: LayoutFile | undefined;
      const projected = bound(screen.id, room.file, state, facts, !c.fixed(), room.sibling, view, flashing, 'presenter', false,
        file => { stock = file; });
      expect(stock).toBeDefined();
      const original = stock ?? projected;
      const dress = (f: LayoutFile) => overRide(underBanner(screen.id, c.saveStands(), f, get)!);
      const ordinary = dress(projected);
      const keyOf = (f: LayoutFile) => JSON.stringify([screen, false, layout, pct, {}, c.saveStands(), f === source ? 0 : f.elements]);
      const composePage = (f: LayoutFile) => compose(f, layout, { overScene: true, words, nameOf, scroll: {},
        deviceScale: win.deviceScale, shut: c.shut, cut: p => COMMITTED.parts[p] !== undefined,
        well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
      const kitHolds = (p: Composed) => p.items.every(i => i.kind !== 'rect' || !i.piece?.part.startsWith('plate.lesson')
        || (!!rowOf(COMMITTED, i.piece) && lay(COMMITTED, i.piece, i.rect).kind !== 'stand_in'));
      const ready = forms.state(shape, pct) === 'held' && !widthsOwed() && !c.fixed() && !c.fading() && !c.review;
      expect(ready).toBe(true);
      const plan = route.largeDeal() ? route.plan({ original, ordinary, room, state, facts, view, flashing,
        dress, composePage, keyOf, ready, kitHolds, lackingKey: null }) : null;
      if (plan && plan.kind !== 'install') throw new Error(plan.kind);
      const seal = plan ? null : c.prepareHand(source, ordinary);
      const page = plan?.next ?? composePage(ordinary), frame = plan?.receipt ?? seal?.(page) ?? null;
      expect(kitHolds(page)).toBe(true);
      Object.assign(host, { page, frame, key: plan?.key ?? keyOf(ordinary) });
      route.installed(page);
      const returned: Composed[] = [];
      const visible = () => host.page === page && host.frame === frame && c.state() === state && c.ui() === facts
        && c.layout() === layout && !c.fading() && !c.halted() && !c.holding() && !c.banner() && !state.run.pause;
      const render = (p: Composed) => { returned.push(p); return p; };
      if (frame) frame.submit(page, { visible, render });
      else render(page);
      expect(returned).toHaveLength(1);
      expect(returned[0]).toBe(page);
      return { page: returned[0]!, current: visible() && !!frame?.current(source, page), fitted: !!plan, file: plan?.laid ?? ordinary };
    }
    present();
    settled(c);
    expect([layout.family, c.store.textSizePct(), c.ui().lesson?.device]).toEqual([shape, pct, 'touch']);
    expect(state.xp).toMatchObject({ level: 2, handsShown: 1 });
    expect(xpNeed(1) + state.xp.current - start).toBeGreaterThan(0);
    expect(hand(c)).toMatchObject({ handNo: 1, op: 1, level: 2, cost: xpNeed(1) });
    deals.push(structuredClone(hand(c)!.cards));
    expect(deals.at(-1)).toEqual(deals[0]);
    expect(firstHandLesson(state, c.ui())).toEqual({ moment: HAND_MOMENTS.first, keys: lessons });
    const before = unchanged(c), { page, current, fitted, file } = present();
    expect(unchanged(c)).toBe(before);
    const parts = (part: string) => page.items.filter(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part === part);
    const plates = parts('plate.lesson'), studs = parts('plate.lesson.stud'), labels = lines(page, words(FIRST_CARD));
    const shown = lessons.filter(k => lines(page, words(k)).length);
    const row = page.controls.filter(t => !t.unseen && (t.id.startsWith('card:') || t.id.startsWith('run.card.tool_')));
    const label = labels[0], plate = plates[0];
    const clear = plates.length === 1 && !plate!.clip && inside(plate!.rect, layout.safe) && studs.length === 2
      && studs.every(s => !s.clip && inside(s.rect, plate!.rect)) && labels.length === 1 && !!label
      && !label.clip && !label.fade && !label.ends && (label.fit ?? 1) === 1 && inside(label.rect, plate!.rect)
      && clean((label.told ?? [label.text]).join(' ')) === clean(words(FIRST_CARD))
      && page.items.slice(page.items.indexOf(label) + 1).every(i => !i.alpha || !meets(i.rect, label.rect))
      && row.length === 7 && row.every(t => !meets(plate!.rect, t.hit) && !meets(plate!.rect, t.drawn));
    expect(seen(c)).toEqual([]);
    expect(target(page, 'card:0').enabled).toBe(true);
    expect(c.act('card:0')).toBe('input');
    advance(c, () => !hand(c));
    expect(c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : [])).toEqual([0]);
    const bands = file.elements.filter(e => e.part === 'plate.lesson' || e.name === 'reading rail' || e.name.startsWith('entry '));
    console.info('O2673 upright H1', JSON.stringify({ name: win.name, layout, fitted, current, shown,
      cards: deals[0], bands: bands.map(e => [e.name, e.box]), hits: row.map(t => [t.id, t.hit]),
      slots: parts('slot.hud').map(i => i.rect), lesson: label?.rect }));
    expect({ current, clear, shown, credited: seen(c) }, win.name ?? 'zero insets')
      .toEqual({ current: true, clear: true, shown: [FIRST_CARD], credited: [FIRST_CARD] });
  }
}, RIDES_LOOP_MS);

import { BACK } from '../../src/app/core';
import { handPointer } from '../../src/app/hand-pointer';
import { tabletRoute } from '../../src/app/hand-terrace';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { codeOf } from '../../src/ui/kit-register';
import { PANE } from '../../src/ui/binders/hand-detail';

// SCREENS-run:907: at 125 both phone shapes teach both lines on hand one.
// Compare identical fresh rides, not the layout helper against a different
// deal. The surface witnesses the page returned to submit, not GPU output.
it('Sideways touch 125: the first earned pair reaches the inset phone and only the returned lesson earns credit', async () => {
  const f = 'sideways_phone', size = 125;
  const named = windowOf('phoneSideways');
  expect(named).toMatchObject({ name: 'phoneSideways', width: 2556, height: 1179, deviceScale: 3, touch: true,
    insets: { top: 0, bottom: 20, left: 59, right: 59 } });
  expect(COMMITTED_FAULTS).toEqual([]);
  async function ride(win: typeof named) {
    const saves = createSaves({ door: memoryDoor(new Map<string, string>()) });
    expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
    const forms = formsOf();
    const c = createCore({ window: win, seed: SEED, saves, forms: forms.state, handMoment: true });
    c.setTextSize(size);
    const saved = () => saves.account().first_ride.filter(k => lessons.includes(k));
    const picks = () => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
    let asked = 0;
    c.onLandAsk = () => { asked++; };
    const title = composed(c), start = target(title, 'menu.title.ride'), at = centre(start);
    expect(under(title, at)).toBe(start);
    expect(c.pressed(at)).toBe(true);
    c.setRideDevice('touch');
    expect(c.act(start.id, (at.x - start.drawn.x) / start.drawn.width)).toBe('screen');
    expect([asked, c.asking(), c.state(), saved()]).toEqual([1, true, null, []]);
    await forms.hold(f, size, true);
    expect([forms.state(f, size), widthsOwed()]).toEqual(['held', null]);
    c.landAnswer(true);
    advance(c, () => !!hand(c));
    const state = c.state()!, h = hand(c)!, layout = c.layout(), k = layout.pxPerUnit;
    expect([layout.family, k, state.meta.capRow.name, state.meta.start.firstRun, c.ui().look,
      c.ui().lesson?.device, c.store.textSizePct(), c.ui().handMoment?.name])
      .toEqual([f, 3, 'phone', true, {}, 'touch', size, 'entrance']);
    expect(state.run.gateTick).toBeLessThan(h.inputFrom);
    const taps = new TapWatch();
    const live: { page: Composed | null; frame: HandFrame | null; key: string; stale: boolean } =
      { page: null, frame: null, key: '', stale: false };
    const input = () => ({ taps, lastDevice: 'pointer' as const, fingerLast: true, mixed: false, rest: null, touch: null });
    const route = clerestoryRoute(c, () => ({ ...live, ...input(), onHand: live.page !== null }));
    const tablet = tabletRoute(c, () => ({ ...live, input: input() }));
    const visible = () => c.layout() === layout && state === c.state() && hand(c) === h && !live.stale
      && c.screen().id === HAND_STANDARD.id && !c.asking() && !c.holding() && !c.halted()
      && !c.fading() && !c.banner() && !c.fixed() && c.review === null && !state.run.pause
      && !c.ui().controllerLost && forms.state(f, size) === 'held' && widthsOwed() === null;
    // Point resolution only: validate the installed, unchanged hit map. A
    // direct Core choice below is not a pointer-down or lift simulation.
    const pointer = handPointer(c, false, HAND_STANDARD.id, route, () => { expect(visible()).toBe(true); },
      () => live.page?.controls ?? [], () => false, BACK, { taken: null, stale: false,
        get composed() { return live.page; }, busy: id => taps.waits(id) || taps.other(id) });
    function present() {
      expect(visible()).toBe(true);
      const screen = c.screen(), facts = c.ui(), view = c.view(), flashing = c.flashing();
      const get = (id: string, m: string) => loadedLayout(id, m, f, size);
      const sibling = (m: string) => get(screen.id, m);
      const source = sibling(formMoment(screen.id, screen.moment!, f, size))!;
      const room = roomUnderBanner(screen.id, source, screen.moment, c.banner(), sibling);
      expect(room.file).toBe(source);
      const original = bound(screen.id, room.file, state, facts, !c.fixed(), room.sibling, view, flashing, 'presenter', false);
      const dress = (file: LayoutFile) => {
        const dressed = underBanner(screen.id, c.saveStands(), file, get);
        return dressed && overRide(dressed);
      };
      const ordinary = dress(original)!;
      const keyOf = (file: LayoutFile) => JSON.stringify([screen, false, layout, size, {}, c.saveStands(),
        file === source ? 0 : file.elements]);
      const composePage = (file: LayoutFile) => compose(file, layout, { overScene: true, words, nameOf,
        scroll: {}, shut: c.shut, deviceScale: win.deviceScale, cut: p => !!COMMITTED.parts[p],
        well: (p, b) => wellOf(COMMITTED, p, b), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
      const kitHolds = (page: Composed) => page.items.every(i => i.kind === 'text' || !i.piece
        || !!COMMITTED.parts[i.piece.part] || codeOf(COMMITTED, i.piece) !== null);
      const requested = route.transeptDeal() || route.largeDeal();
      const offer = requested ? route.plan({ state, facts, view, flashing, room, original, ordinary,
        keyOf, dress, composePage, kitHolds, lackingKey: null, ready: visible() }) : null;
      if (offer && offer.kind !== 'install') throw Error('Unexpected ' + offer.kind + ' on a new hand picture');
      const fit = offer?.kind === 'install' ? offer : null;
      const laid = fit?.laid ?? ordinary;
      const seal = fit ? null : c.prepareHand(room.file, ordinary);
      const page = fit?.next ?? composePage(ordinary);
      expect(kitHolds(page)).toBe(true);
      const frame = fit?.receipt ?? seal?.(page) ?? null;
      Object.assign(live, { page, frame, key: fit?.key ?? keyOf(ordinary) });
      route.installed(page);
      pointer.installed(page, !!fit);
      const returned: Composed[] = [];
      const current = () => visible() && live.page === page && live.frame === frame && c.ui() === facts;
      const render = (p: Composed) => { expect(current()).toBe(true); returned.push(p); return p; };
      expect(current()).toBe(true);
      if (frame || pointer.active()) {
        pointer.present(page, { visible: current, render }, surface => {
          if (frame) {
            expect(frame.current(source, page)).toBe(true);
            tablet.submit(frame, page, surface);
          } else { surface.render(page); tablet.leave(); }
        });
      } else { pointer.interrupt(); render(page); tablet.leave(); }
      expect([current(), returned.length]).toEqual([true, 1]);
      expect(returned[0]).toBe(page);
      return { page: returned[0]!, laid, requested, installed: !!fit, frame: !!frame };
    }
    const entrance = present();
    expect([c.handSubmittedPair(), seen(c), saved(), picks()]).toEqual([false, [], [], []]);
    settled(c);
    expect(h).toMatchObject({ handNo: 1, op: 1, level: 2, cost: xpNeed(1) });
    expect(state.xp).toMatchObject({ handsShown: 1, level: 2, handQueue: [] });
    expect(h.cards.map(o => o.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
    const due = firstHandLesson(state, c.ui());
    expect(due).toMatchObject({ keys: lessons, moment: HAND_MOMENTS.first });
    const prior = unchanged(c), charges = { ...state.charges }, before = JSON.stringify([h.cards, state.xp,
      state.build, charges, h.inputFrom, state.run.gateTick, c.ui().handOpen, c.replay()!.inputs]);
    const result = present(), { page, laid } = result;
    expect(unchanged(c)).toBe(prior);
    const controls = page.controls.filter(t => !t.unseen && /^(card:|run\.card\.tool_)/.test(t.id));
    const ids = [...h.cards.map((_, i) => 'card:' + i), ...inputs.tools.order.map(t => 'run.card.tool_' + t)];
    expect(controls.filter(t => t.name !== PANE).map(t => t.id).sort()).toEqual([...ids].sort());
    for (const t of controls) {
      expect(t.enabled, t.name).toBe(true);
      expect(pointer.controlAt(centre(t))).toBe(t);
    }
    const pieces = (part: string) => page.items.flatMap(i =>
      i.kind === 'rect' && i.alpha > 0 && i.piece?.part === part ? [i.rect] : []);
    const plates = pieces('plate.lesson'), shown = lessons.filter(key => lines(page, words(key)).length);
    const declared = platesOf(laid.elements).filter(p => !p.plate.hidden).flatMap(p =>
      p.lines.filter(l => !l.hidden).map(l => l.text_key));
    expect(declared).toEqual(shown);
    const pair = c.handSubmittedPair();
    expect(pair).toBe(shown.length === 2);
    const first = loadedLayout('teach_captions', HAND_MOMENTS.first, f, handRoomPct())!;
    const gap = padRoom1079(first);
    expect(gap).not.toBeNull();
    const rects = controls.flatMap(t => [t.drawn, t.hit, ...t.over.map(i => i.rect)]);
    const top = Math.min(...controls.filter(t => t.id.startsWith('card:')).flatMap(t =>
      [t.drawn.y, ...t.over.map(i => i.rect.y)]));
    const plate = plates[0], clearance = plate ? (top - foot(plate)) / k : null;
    if (shown.length) {
      expect(result.frame).toBe(true);
      expect(plates).toHaveLength(1);
      expect(inside(plate!, layout.safe)).toBe(true);
      expect(rects.some(b => meets(plate!, b))).toBe(false);
      // Same seed and pair, different authored treatments. Zero insets must
      // still use the single horizontal lane, never the stacked inset form.
      const [a, b] = lessons.map(key => lines(page, words(key))[0]!.rect);
      if (win.insets.bottom === 0) {
        expect(right(a!) <= b!.x && a!.y === b!.y).toBe(true);
      } else {
        expect(foot(a!) <= b!.y).toBe(true);
        y1468Ink(y1468Native(layout, 125, 1), page, laid, 'named inset pair');
      }
      expect(clearance).toBeGreaterThanOrEqual(gap! - 0.001);
      expect(pieces('slot.hud')).toHaveLength(12);
      expect(pieces('bar.xp.track')).toHaveLength(1);
      expect(lines(page, words('run.card.hint_read_all'))).toHaveLength(0);
      for (const key of shown) {
        const hits = lines(page, words(key));
        expect(hits).toHaveLength(1);
        const t = hits[0]!;
        expect(clean((t.told ?? [t.text]).join(' '))).toBe(clean(words(key)));
        expect([inside(t.rect, plate!), t.fit ?? 1, !!t.clip]).toEqual([true, 1, false]);
        expect(t.sizePx).toBeGreaterThanOrEqual(13.75 * k);
        expect(page.items.slice(page.items.indexOf(t) + 1).some(i => i.alpha > 0 && meets(t.rect, i.rect))).toBe(false);
      }
    }
    const teach = loadedLayout('teach_captions', HAND_MOMENTS.first, f, size)!;
    const [x, y, width, height] = platesOf(teach.elements)[0]!.plate.box!;
    const native = padBlock1079(layout, { x: x!, y: y!, width: width!, height: height! });
    const collisions = controls.filter(t => [t.drawn, t.hit, ...t.over.map(i => i.rect)].some(b => meets(b, native)));
    const box = (b: Rect) => [b.x, b.y, b.width, b.height].map(v => v / k);
    const witness = { name: win.name, safePt: box(layout.safe), entry: entrance.requested,
      requested: result.requested, installed: result.installed, sealed: result.frame, submittedPair: pair,
      shown, platePt: plate && box(plate), gap, clearance, nativePt: box(native), conflicts: collisions.map(t => t.name),
      hits: controls.map(t => [t.id, t.name, box(t.hit), inside(t.hit, layout.safe)]) };
    expect(unchanged(c)).toBe(prior);
    expect(c.act('card:0')).toBe('input');
    advance(c, () => !hand(c));
    expect([picks(), state.charges, seen(c), saved()]).toEqual([[0], charges, shown, shown]);
    return { before, witness, credited: seen(c) };
  }
  const control = await ride({ ...named, name: null, insets: { top: 0, bottom: 0, left: 0, right: 0 } });
  expect(control.credited, JSON.stringify(control.witness)).toEqual(lessons);
  const reference = await ride(named);
  expect(reference.before).toBe(control.before);
  expect(reference.credited, JSON.stringify([control.witness, reference.witness])).toEqual(lessons);
}, RIDES_LOOP_MS);

import { playerStick } from '../../src/app/inputs/touch';
import { tabletTouch, type TabletLift } from '../../src/app/hand-terrace';
import { xpShare } from '../../src/ui/bind';

// One live touch surface. A lookup may rebind but cannot submit a picture.
// Only the page actually returned through present() supplies evidence below.
function insetGlass(c: Core, ready: () => boolean) {
  const state = c.state()!, layout = c.layout(), size = c.store.textSizePct(), taps = new TapWatch();
  const get = (id: string, m: string) => loadedLayout(id, m, layout.family, size);
  const stick = playerStick(k => c.store.setting(k));
  stick.fit(layout.scale * c.window().deviceScale);
  const live: { page: Composed | null; frame: HandFrame | null; key: string; stale: boolean } =
    { page: null, frame: null, key: '', stale: false };
  let rest: { id: string; pointer: number; enabled: boolean; allow?: TabletLift } | null = null;
  let touch: ReturnType<typeof tabletTouch> = null, laid: LayoutFile;
  const input = () => ({ taps, rest, touch, mixed: false, lastDevice: 'pointer' as const, fingerLast: true });
  const route = clerestoryRoute(c, () => ({ ...live, ...input(), onHand: !!live.page }));
  const tablet = tabletRoute(c, () => ({ ...live, input: input() }));
  const pointer = handPointer(c, false, HAND_STANDARD.id, route, refresh, () => live.page?.controls ?? [],
    () => false, BACK, { taken: null, stale: false, get composed() { return live.page; },
      busy: n => !!rest || taps.waits(n) || taps.other(n) });
  const visible = () => ready() && c.state() === state && c.layout() === layout && c.screen().id === HAND_STANDARD.id
    && !c.asking() && !c.fading() && !c.holding() && !c.halted() && !c.fixed() && !c.banner()
    && !state.run.pause && !c.ui().controllerLost && c.review === null;
  function refresh(): void {
    expect(visible()).toBe(true);
    const screen = c.screen(), facts = c.ui(), view = c.view(), flashing = c.flashing();
    const sibling = (m: string) => get(screen.id, m);
    const source = sibling(formMoment(screen.id, screen.moment!, layout.family, size))!;
    const room = roomUnderBanner(screen.id, source, screen.moment, c.banner(), sibling);
    // As in game.ts, the fitter receives stock, not the projected equipment rows.
    // These rides enter H2 on the held native inset, from the first locked
    // picture through gate equality. A hold or lift at rest is not an entry.
    const deal = hand(c)!, moment = facts.handMoment;
    const opening = layout.family === 'sideways_phone' && deal.handNo === 2 && moment?.name === 'entrance';
    if (opening) {
      expect([layout.pxPerUnit, deal.op, facts.handMode, facts.lesson?.device]).toEqual([3, 1, 'pick', 'touch']);
      expect([100, 125, 150]).toContain(size);
      expect(deal.cards.map(card => card.item)).toEqual(['censer', 'iron_bulwark', 'longbow']);
      expect(seen(c)).toEqual(size === 125 ? lessons : [FIRST_CARD]);
      expect(state.run.gateTick).toBeLessThanOrEqual(deal.inputFrom);
    }
    const suppliesStock = layout.family === 'upright_phone' || opening;
    const plain = (file: LayoutFile) => bound(screen.id, file, state, facts, true, room.sibling, view, flashing,
      'presenter', false, false);
    const stock: LayoutFile[] = [];
    const projected = bound(screen.id, room.file, state, facts, true, room.sibling, view, flashing, 'presenter', false,
      file => { stock.push(file); });
    expect(stock).toHaveLength(suppliesStock ? 1 : 0);
    const original = suppliesStock ? stock[0]! : projected;
    if (suppliesStock) {
      expect(original).not.toBe(room.file);
      expect(original).toStrictEqual(plain(room.file));
    }
    if (opening) {
      expect(projected).not.toBe(original);
      expect(projected.elements).not.toBe(original.elements);
      expect(projected.elements.filter(e => e.name === 'head plate')).toHaveLength(1);
      expect(projected.elements.filter(e => e.part === 'slot.hud' && !e.hidden)).toHaveLength(12);
      // The same words on a foreign file do not qualify for the lanes.
      // Neither this lookup nor the plain binding submits a picture.
      if (moment.step === 0) {
        const copy = { ...room.file };
        const fallback = bound(screen.id, copy, state, facts, true, room.sibling, view, flashing, 'presenter', false,
          () => { throw Error('Projected a copy of the held entrance'); });
        expect(fallback).toStrictEqual(plain(copy));
      }
    } else if (layout.family === 'upright_phone' && (moment?.name === 'entrance' || facts.handDetail)) {
      expect(projected).toBe(original);
    }
    const dress = (f: LayoutFile) => overRide(underBanner(screen.id, c.saveStands(), f, get)!);
    const ordinary = dress(projected);
    const keyOf = (f: LayoutFile) => JSON.stringify([screen, false, layout, size, {}, c.saveStands(), f === source ? 0 : f.elements]);
    const composePage = (f: LayoutFile) => compose(f, layout, { words, nameOf, overScene: true, scroll: {},
      deviceScale: c.window().deviceScale, shut: c.shut, cut: p => !!COMMITTED.parts[p],
      well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
    const kitHolds = (p: Composed) => p.items.every(i => i.kind === 'text' || !i.piece
      || (i.piece.part.startsWith('plate.lesson') ? lay(COMMITTED, i.piece, i.rect).kind !== 'stand_in'
        : !!COMMITTED.parts[i.piece.part] || codeOf(COMMITTED, i.piece) !== null));
    const offer = route.plan({ state, facts, view, flashing, room, original, ordinary, dress, keyOf,
      composePage, kitHolds, ready: visible(), lackingKey: null });
    if (offer?.kind === 'wait') throw Error('Stale during inset touch: ' + rest?.id);
    if (offer?.kind === 'reuse') return;
    const fit = offer?.kind === 'install' ? offer : null;
    const seal = fit ? null : c.prepareHand(room.file, ordinary);
    laid = fit?.laid ?? ordinary;
    const key = fit?.key ?? keyOf(laid);
    if (!fit && live.page && key === live.key && pointer.reusableOrdinary()
      && (seal ? live.frame?.current(source, live.page) : !live.frame)) return;
    const page = fit?.next ?? composePage(laid), frame = fit?.receipt ?? seal?.(page) ?? null;
    expect(kitHolds(page)).toBe(true);
    if (frame) expect(frame.current(source, page)).toBe(true);
    Object.assign(live, { page, frame, key });
    route.installed(page);
    pointer.installed(page, !!fit);
  }
  function draw() {
    refresh();
    const page = live.page!, frame = live.frame, returned: Composed[] = [], pair = c.handSubmittedPair();
    pointer.present(page, { visible, render(p) {
      expect(visible() && live.page === p && live.frame === frame).toBe(true);
      expect(c.handSubmittedPair()).toBe(pair);
      returned.push(p);
      return p;
    } }, surface => {
      if (frame) tablet.submit(frame, page, surface);
      else { surface.render(page); tablet.leave(); }
    });
    expect(returned).toHaveLength(1);
    expect(returned[0]).toBe(page);
    return { page: returned[0]!, laid, frame };
  }
  const finger = { pointerId: 2, pointerType: 'touch', isPrimary: true };
  const stays = (p: ReturnType<typeof centre>) => taps.stays(finger.pointerId, p.x, p.y, (x, y) => stick.rests(x, y));
  function down(id: string) {
    const p = centre(target(live.page!, id)), e = { ...finger, type: 'pointerdown', button: 0, buttons: 1 };
    expect(c.pressed(p)).toBe(true);
    expect(tablet.down(e, p)).toBeUndefined();
    const gate = pointer.phoneDown(e, p);
    if (!gate) throw Error('Unpainted landing ' + id);
    c.setRideDevice('touch');
    touch = tabletTouch(c, e, live.page, live.frame, p);
    const landed = pointer.landing(gate, pointer.controlAt(p));
    if (!landed || landed.under.id !== id) throw Error('Missed touch ' + id);
    const { under: hit, phoneAllow: allow } = landed;
    taps.begin({ pointer: e.pointerId, id, ...p, screen: c.screen().id + '/' + c.screen().moment,
      along: (p.x - hit.drawn.x) / hit.drawn.width });
    rest = { pointer: e.pointerId, id, enabled: hit.enabled, allow };
    pointer.hold(rest, e);
    return p;
  }
  function up(end: ReturnType<typeof centre>, seconds: number) {
    const held = rest!, e = { ...finger, type: 'pointerup', button: 0, buttons: 0 };
    rest = null;
    stays(end);
    const tap = releaseHand(c, taps, held, e.pointerId, true, seconds, p => {
      const hit = pointer.controlAt(p);
      return hit && pointer.release(held, e, p, hit) && (!held.allow || held.allow(e, hit)) ? hit : null;
    }, end);
    expect(taps.waits(e.pointerId)).toBe(false);
    return tap;
  }
  return { draw, down, stays, up, owner: () => rest };
}

async function insetFirst(upright: boolean, anonymous: boolean) {
  await widths();
  const f = upright ? 'upright_phone' : 'sideways_phone', size = upright ? 150 : 125;
  const name = upright ? 'phoneUpright' : 'phoneSideways', ref = windowOf(name);
  const win = { ...ref, name: anonymous ? null : name };
  expect(ref).toEqual({ name, deviceScale: 3, touch: true, width: upright ? 1179 : 2556, height: upright ? 2556 : 1179,
    insets: upright ? { top: 59, bottom: 34, left: 0, right: 0 } : { top: 0, bottom: 20, left: 59, right: 59 } });
  const saves = createSaves({ door: memoryDoor(new Map<string, string>()) }), forms = formsOf();
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  const saved = () => saves.account().first_ride.filter(key => lessons.includes(key));
  const c = createCore({ seed: SEED, window: win, saves, forms: forms.state, handMoment: true });
  c.setTextSize(size);
  let asked = 0;
  c.onLandAsk = () => { asked++; };
  const title = composed(c), ride = target(title, 'menu.title.ride'), start = centre(ride);
  expect(under(title, start)).toBe(ride);
  expect(c.pressed(start)).toBe(true);
  c.setRideDevice('touch');
  c.act(ride.id, (start.x - ride.drawn.x) / ride.drawn.width);
  expect([asked, c.asking(), c.state()]).toEqual([1, true, null]);
  await forms.hold(f, size, true);
  c.landAnswer(true);
  const state = c.state()!, layout = c.layout(), { safe, pxPerUnit: k } = layout;
  expect(c.window()).toEqual(win);
  expect([layout.family, k, state.meta.start.firstRun, state.xp.level, hand(c)]).toEqual([f, 3, true, 1, null]);
  expect(layout.insetsPx).toEqual(Object.fromEntries(Object.entries(win.insets).map(([s, v]) => [s, v * k])));
  expect(safe).toEqual(upright ? { x: 48, y: 180, width: 1083, height: 2274 }
    : { x: 177, y: 36, width: 2202, height: 1071 });
  advance(c, () => !!hand(c));
  const h = hand(c)!, app = insetGlass(c, () => forms.state(f, size) === 'held' && !widthsOwed());
  expect(c.ui().handMoment?.name).toBe('entrance');
  expect(state.run.gateTick).toBeLessThan(h.inputFrom);
  app.draw();
  settled(c);
  expect(h).toMatchObject({ handNo: 1, op: 1, level: 2, cost: xpNeed(1) });
  expect(state.xp).toMatchObject({ handsShown: 1, level: 2, handQueue: [] });
  expect(firstHandLesson(state, c.ui())?.keys).toEqual(lessons);
  expect([c.handSubmittedPair(), seen(c), saved()]).toEqual([false, [], []]);
  const faces = captureHandFaces(state), tools = inputs.tools.order;
  const ids = [...faces.map((_, j) => 'card:' + j), ...tools.map(t => 'run.card.tool_' + t)];
  expect([faces.length, tools.length]).toEqual([3, 4]);
  const before = unchanged(c), charges = { ...state.charges }, opening = app.draw();
  const geometry = structuredClone(shapes(opening.page)), due = upright ? [FIRST_CARD] : lessons;
  const say = (l: typeof faces[number]['effect']) => clean(words(l.key, l.vars));
  const home = JSON.stringify(opening.page.items);
  const slots = loadedLayout('hud', 'hud_wave', f, size)!.elements.filter(e => !e.hidden && e.part === 'slot.hud');
  expect(slots).toHaveLength(12);
  const shown = new Set<string>();
  function check({ page, laid, frame }: typeof opening, reading = -1) {
    const row = ids.map(id => target(page, id)), held = row[reading];
    const at = (win.name ?? f) + ': ' + (held?.id ?? 'rest');
    expect(unchanged(c), at).toBe(before);
    expect([seen(c), saved(), c.ui().handFocus ?? null, c.ui().handOpen, c.ui().handMode, c.ui().lesson?.device])
      .toEqual([[], [], null, 0, 'pick', 'touch']);
    expect(c.ui().handDetail ?? null, at).toEqual(!held ? null : faces[reading] ? { card: reading } : { tool: held.name });
    expect(shapes(page), at).toEqual(geometry);
    if (!held) expect(JSON.stringify(page.items) === home, at + ' residual focus or inspection').toBe(true);
    if (!upright) y1468Ink(y1468Native(layout, 125, 1), page, laid, at);
    expect(frame).not.toBeNull();
    expect(row.every(t => t.enabled && under(page, centre(t)) === t && inside(t.drawn, safe) && inside(t.hit, safe)
      && Math.min(t.hit.width, t.hit.height) >= inputs.floors.finger_pt * k
      && row.every(u => u === t || !meets(t.hit, u.hit))), at).toBe(true);
    const paint = page.items.filter((i): i is Exclude<Item, { kind: 'text' }> => i.kind === 'rect' && i.alpha > 0);
    const parts = (s: string) => paint.filter(i => i.piece?.part === s && !i.clip);
    const gear = parts('slot.hud'), xp = parts('bar.xp.track'), plate = parts('plate.lesson');
    expect([gear.length, new Set(gear.map(i => JSON.stringify(i.rect))).size, xp.length, plate.length], at).toEqual([12, 12, 1, 1]);
    const track = xp[0]!, well = wellOf(COMMITTED, track.piece, track.rect);
    const fill = parts('bar.fill.cyan').filter(i => inside(i.rect, track.rect));
    expect(fill.map(i => i.rect), at).toEqual(xpShare(state) ? [{ ...well, width: well.width * xpShare(state) }] : []);
    const shade = page.items.findIndex(i => i.kind === 'rect' && i.fill?.alpha === 1 - settingNumber('level_up_field_light')
      && i.rect.width === win.width && i.rect.height === win.height);
    expect(page.items.indexOf(track) < shade && gear.every(i => page.items.indexOf(i) > shade), at + ' lit gear').toBe(true);
    const art = (b: Rect) => paint.flatMap(i => i.art && !i.clip && inside(i.rect, b) ? [i.art.address] : []);
    const pips = (b: Rect) => parts('pips').filter(i => inside(i.rect, b) && i.piece?.state?.includes('filled')).length;
    for (const e of slots) {
      const [x, y, width, height] = e.box!, b = pinnedRect(layout, { x, y, width, height }, 'top_left');
      const item = (e.name.startsWith('weapon') ? state.build.weapons : state.build.relics)[Number(e.name.split(' ').pop()) - 1];
      expect(gear.map(i => i.rect)).toContainEqual(b);
      expect([art(b), pips(b)], e.name).toEqual([item ? [itemAddress(item.item)] : [], item?.rank ?? 0]);
    }
    badges(c, page);
    const captions = plate[0]!.rect, labels = page.items.filter(ink);
    const obstacles = page.controls.filter(t => !t.unseen).flatMap(t => [t.hit, t.drawn, ...t.over.filter(i => i.alpha > 0).map(i => i.rect)]);
    const hud = [...gear, track, ...parts('button.iconbox.pause'), ...parts('badge.count'), ...parts('badge.count.wide')];
    expect(hud.every(i => inside(i.rect, safe) && !meets(i.rect, captions)) && inside(captions, safe)
      && obstacles.every(b => !meets(b, captions)), at).toBe(true);
    const reads = laid.elements.flatMap(e => {
      if (e.hidden || e.pin || e.role !== 'read' || !e.box || !e.children?.length || e.part === 'plate.lesson') return [];
      const [x, y, width, height] = e.box;
      return [padBlock1079(layout, { x, y, width, height })];
    });
    const inRead = (r: Rect) => reads.some(b => inside(r, b));
    const blocked = [...obstacles, captions, ...hud.map(i => i.rect)];
    expect(reads.every(r => inside(r, safe) && blocked.every(b => !meets(r, b))), at + ' reading clearance').toBe(true);
    const detached = labels.filter(t => inRead(t.rect));
    const cards = row.slice(0, faces.length), badgeKey = 'run.card.badge_new', fresh = clean(words(badgeKey));
    const owns = (a: Control, i: Item) => inside(i.rect, a.drawn) || a.over.includes(i);
    const cross = (r: Rect, b: Rect) => r.x >= b.x && right(r) <= right(b) && r.y < b.y && foot(r) > b.y;
    const cover = (i: Item, r: Rect) => i.kind !== 'text' && i.alpha > 0 && meets(i.rect, r)
      && !!(i.piece || i.art || i.fill?.alpha || i.stroke?.alpha || i.wash || i.glow);
    const strokes: { text: string; rect: Rect }[] = [];
    type RailLine = { text: string; x: number; end: number; top: number; bottom: number; space: number };
    const printed = new Map<typeof labels[number], RailLine[]>();
    for (const t of labels) {
      const rows = t.told ?? [t.text];
      expect([!!t.clip, !!t.fade, !!t.ends, t.fit ?? 1, clean(rows.join(' '))], at + ' ' + t.text)
        .toEqual([false, false, false, 1, clean(t.text)]);
      expect(inside(t.rect, safe) && t.sizePx >= inputs.floors.text_pt * k && rows.length <= t.lines, t.text).toBe(true);
      const owners = cards.filter(a => owns(a, t));
      if (!inRead(t.rect) && !inside(t.rect, captions) && !owners.length) continue;
      const measure = lineMeasure('small', t.weight, t.tracking)!;
      const icon = t.icon ? iconWidth(COMMITTED, t.icon.piece, t.icon.h) + t.icon.gap : 0;
      const widths = rows.map((s, j) => ({ j, raw: measure(s, t.sizePx), told: measure(s, t.sizePx, j + 1 < rows.length) }));
      const why = at + ' ' + JSON.stringify({ reading, index: page.items.indexOf(t), id: owners.map(a => a.id), text: t.text, rect: t.rect, rows,
        sizePx: t.sizePx, weight: t.weight, tracking: t.tracking, widths, icon, beside: t.icon, alpha: t.alpha, color: t.color });
      expect(widths.every(w => Math.max(w.raw, w.told) + icon <= t.rect.width + .001), why).toBe(true);
      expect(labels.some(u => u !== t && meets(u.rect, t.rect)), why + ' collision').toBe(false);
      expect(page.items.slice(page.items.indexOf(t) + 1).some(i => cover(i, t.rect)), why + ' covered').toBe(false);
      // Include ascenders and descenders even where the declared text boxes just miss.
      const { rect, sizePx, weight } = t, n = rows.length, pitch = sizePx * Math.max(1, t.lineHeight);
      const caps = capsOf(sizePx, weight), stems = stemRows(sizePx, weight);
      if (!n || !caps || !stems || rect.width <= 0 || rect.height <= 0) throw Error(why);
      const y = rect.y + (rect.height - n * pitch) * (t.valign === 'top' ? 0 : t.valign === 'bottom' ? 1 : .5);
      for (const [j, text] of rows.entries()) {
        const base = n === 1 && (t.ink || t.caps) ? inkRow(rect, caps, 0, 1)
          : lineBase({ ...t, rect: { ...rect, y: y + j * pitch, height: pitch } }, 1);
        if (base === null) throw Error(why);
        const baseline = base - (t.lift ?? 0), top = baseline - stems;
        const bottom = tailRow(baseline, hangOf(text, sizePx, weight) ?? 0) + 1;
        const band = { ...rect, y: top, height: bottom - top };
        expect(inside(band, safe) && band.height > 0, why).toBe(true);
        expect(strokes.filter(s => meets(s.rect, band)), why + ' ink ' + JSON.stringify(band)).toEqual([]);
        strokes.push({ text, rect: band });
        if (upright && inRead(rect)) {
          // The same painted baseline as the collision test above. Alignment
          // is per returned line, not the extent of its containing column.
          const width = widths[j]!.raw;
          const x = rect.x + (rect.width - width) * (t.align === 'center' ? .5 : t.align === 'right' ? 1 : 0);
          const space = Math.max(measure(' ', sizePx), measure('A A', sizePx) - measure('AA', sizePx));
          const prior = printed.get(t) ?? [];
          prior.push({ text, x, end: x + width, top, bottom, space });
          printed.set(t, prior);
        }
      }
      if (inRead(t.rect)) expect(blocked.some(b => meets(b, t.rect)), at + ' blocked: ' + t.text).toBe(false);
    }
    const taught = lessons.filter(key => lines(page, words(key)).length);
    expect(taught, at).toEqual(due);
    for (const key of taught) {
      const hits = lines(page, words(key));
      expect(hits).toHaveLength(1);
      expect(inside(hits[0]!.rect, captions)).toBe(true);
      shown.add(key);
    }
    expect(lines(page, words('run.card.hint_read_all'))).toHaveLength(0);
    expect(c.handSubmittedPair()).toBe(taught.length === 2);
    // Descriptions can stay with the card or share a named band. Read
    // individual words, not the possibly intersecting parent envelopes.
    const says = (b: Rect, s: string) => lines(page, s).some(t => inside(t.rect, b));
    const extra = (s: string) => detached.filter(t => clean(t.text) === clean(s));
    if (upright) {
      // Recover each printed comparison from its complete copy. Neither the
      // card nor the extra title in a held inspector owns the effect and gain.
      // Read frames can intersect on a step; never sort by those frames, the
      // order in laid.elements, or the painter's order in page.items.
      const deal = faces.map(o => clean(nameOf(o.card.item!)));
      const groups = faces.map((o, pos) => {
        const copy = [deal[pos]!, say(o.effect), ...(o.mount ? [say(o.mount.gains)] : [])];
        const regions = reads.filter(b => copy.every(s => says(b, s)));
        const context = at + ' comparison ' + JSON.stringify({ pos, copy, regions });
        expect(regions, context).toHaveLength(1);
        return copy.map(value => {
          const hits = extra(value).filter(t => inside(t.rect, regions[0]!));
          expect(hits, context + ' unique ' + value).toHaveLength(1);
          const t = hits[0]!, spans = printed.get(t) ?? [];
          expect(!t.icon && spans.length > 0 && spans.every(s => s.space > 0 && s.end > s.x
            && Number.isFinite(s.space)), context + ' unmeasured: ' + value).toBe(true);
          return { value, spans, first: Math.min(...spans.map(s => s.top)),
            last: Math.max(...spans.map(s => s.bottom)), x: spans[0]!.x };
        });
      });
      if (!held) {
        const hitsTop = Math.min(...cards.map(card => card.hit.y));
        for (const [j, group] of groups.entries()) {
          const bottom = Math.max(...group.map(t => t.last)), next = groups[j + 1];
          expect.soft(bottom, at + ' above hits: ' + deal[j]).toBeLessThan(hitsTop);
          if (next) expect.soft(bottom, at + ' before ' + deal[j + 1]).toBeLessThan(Math.min(...next.map(t => t.first)));
        }
      }
      // Independently recover both sequences. A two-line next owner may
      // start beside the preceding effect and finish beside its gain.
      for (const column of [0, 1]) {
        const cells = groups.map(group => group[column]!);
        const visible = [...cells].sort((a, b) => a.first - b.first || a.x - b.x);
        const where = visible.map(({ value, first, x }) => [value, first, x]);
        expect.soft(visible.map(c => c.value), at + (column ? ' effect' : ' owner')
          + ' order: ' + JSON.stringify({ deal, where })).toEqual(cells.map(c => c.value));
      }
      // Check association too: a heading reads before its effect, then
      // its gain, then the following heading. On a step the left field
      // comes first, even when it touches only the lower line on the right.
      const fields = groups.flat();
      for (const [j, a] of fields.entries()) for (const b of fields.slice(j + 1)) {
        if (a.last <= b.first) continue;
        const shared = a.spans.flatMap(l => b.spans.filter(r => l.top < r.bottom && r.top < l.bottom)
          .map(r => [l, r] as const));
        expect.soft(shared.length > 0 && shared.every(([l, r]) => l.end <= r.x),
          at + ' reversed comparison: ' + JSON.stringify({ deal, a, b })).toBe(true);
      }
      // Slice at every ink edge. This handles unequal pitches and a
      // neighbour changing midway down a multiline field. A distant rule
      // or a rule in the inspector cannot stand in for this pair's own.
      const spans = fields.flatMap(field => field.spans.map(s => ({ ...s, field: field.value })));
      const cuts = [...new Set(spans.flatMap(s => [s.top, s.bottom]))].sort((a, b) => a - b);
      const rules = page.items.flatMap((i, index) => i.kind === 'rect' && i.alpha > 0 && !i.clip
        && i.fill && i.fill.alpha > 0 && !i.art && !i.piece && i.rect.width >= 1
        && i.rect.height > i.rect.width && inside(i.rect, safe) ? [{ rect: i.rect, index }] : []);
      for (const [j, top] of cuts.slice(0, -1).entries()) {
        const bottom = cuts[j + 1]!;
        const band = spans.filter(s => s.top < bottom && top < s.bottom).sort((a, b) => a.x - b.x);
        for (const [n, l] of band.slice(0, -1).entries()) {
          const r = band[n + 1]!;
          if (l.field === r.field) continue;
          const bars = rules.filter(({ rect }) => rect.x >= l.end && right(rect) <= r.x
            && rect.y <= top && foot(rect) >= bottom).map(({ rect, index }) => {
            const section = { ...rect, y: top, height: bottom - top };
            const hidden = page.items.slice(index + 1).some(i => cover(i, section));
            return { rect, hidden, left: rect.x - l.end, right: r.x - right(rect) };
          });
          const why = at + ' rail divider (px) ' + JSON.stringify({ top, bottom, l, r, bars });
          expect.soft(bars.length === 1 && !bars[0]!.hidden, why + ' missing or obscured').toBe(true);
          for (const bar of bars) {
            expect.soft(bar.left, why + ' left word space').toBeGreaterThanOrEqual(l.space);
            expect.soft(bar.right, why + ' right word space').toBeGreaterThanOrEqual(r.space);
          }
        }
      }
    }
    // The portrait inspector repeats rank explicitly. Sideways, one rim badge
    // conveys both facts only when the keys really do have identical copy.
    expect([fresh, clean(words('run.card.rank_new'))], at).toEqual(['New', 'New']);
    const marks = lines(page, fresh);
    expect(marks.map(t => t.rect), at + ' all New').toHaveLength(faces.length + Number(upright && !!faces[reading]));
    for (const [j, o] of faces.entries()) {
      const owner = row[j]!, b = owner.drawn, name = nameOf(o.card.item!);
      expect([art(b).sort(), pips(b)], name).toEqual([[o.card.item!, ...o.partners].map(i => itemAddress(i)).sort(), o.card.rank]);
      for (const s of [name, words(o.kindKey), words('run.card.partner_evo'), ...o.badges.map(k => words(k))])
        expect(lines(page, s).filter(t => inside(t.rect, b) || owner.over.some(i => inside(t.rect, i.rect))), name + ': ' + s).toHaveLength(1);
      expect([owner.name, o.card.isNew, o.card.rank, o.rankWord?.key, o.badges.filter(k => k === badgeKey).length], at)
        .toEqual(['card ' + o.card.item, true, 1, 'run.card.rank_new', 1]);
      const local = marks.filter(t => owns(owner, t));
      const why = at + ' ' + owner.id + ' ' + JSON.stringify({ b, name, marks: marks.map(t => t.rect) });
      expect(local, why).toHaveLength(1);
      const mark = local[0]!;
      expect([mark.alpha, mark.color.alpha, cards.filter(a => owns(a, mark)).map(a => a.id)], why)
        .toEqual([1, 1, [owner.id]]);
      if (!upright) {
        const pills = parts('pill.dark.plain').filter(p => inside(mark.rect, p.rect));
        expect(pills, why).toHaveLength(1);
        const pill = pills[0]!, pos = page.items.indexOf(pill);
        expect(owner.over.includes(mark) && owner.over.includes(pill) && pill.alpha === 1 && inside(pill.rect, safe)
          && cross(pill.rect, b) && cross(mark.rect, b) && pos > shade && pos < page.items.indexOf(mark)
          && page.controls.every(a => a === owner || (!a.over.includes(mark) && !a.over.includes(pill)
            && !meets(a.drawn, pill.rect))) && !page.items.slice(pos + 1).some(i => cover(i, pill.rect)), why).toBe(true);
      }
      for (const fact of [o.effect, ...(o.mount ? [o.mount.gains] : [])])
        expect([b, ...reads].some(r => says(r, name) && says(r, say(fact))), name + ': ' + say(fact)).toBe(true);
      const details = [...o.body.slice(1), o.partner!, ...(o.mount ? [o.mount.stageWord, o.mount.benefit] : [])];
      if (j === reading) {
        expect(extra(name).length, at).toBeGreaterThan(0);
        for (const fact of details) expect(extra(say(fact)), at + ': ' + say(fact)).toHaveLength(1);
        const rank = say(o.rankWord!);
        if (upright) expect(extra(rank), why + ' separate rank').toHaveLength(1);
        else expect([rank, clean(mark.text), extra(rank).length], why).toEqual([fresh, fresh, 0]);
        if (o.element) expect(says(b, say(o.element)) || extra(say(o.element)).length === 1,
          at + ': ' + say(o.element)).toBe(true);
        if (o.mount) expect(say(o.mount.gains)).toContain(say(o.mount.name));
      } else {
        for (const fact of [o.partner, o.mount?.benefit, ...o.body.slice(1)]) if (fact) expect(lines(page, say(fact)), at).toHaveLength(0);
      }
    }
    for (const [j, tool] of tools.entries()) {
      const control = row[faces.length + j]!, help = words('run.card.help_' + tool), title = words('menu.remap.' + tool);
      expect(paint.filter(i => i.piece?.part.replace(/\.light$/, '') === 'icon.tool.' + tool && inside(i.rect, control.drawn))).toHaveLength(1);
      expect(lines(page, help), at).toHaveLength(control === held ? 1 : 0);
      expect(lines(page, title), at).toHaveLength(!upright && control === held ? 1 : 0);
      if (control === held) expect(reads.some(b => says(b, help) && (upright || says(b, title))), at + ': ' + help).toBe(true);
    }
  }

  check(opening);
  const delay = settingNumber('level_up_long_press_s');
  for (const [j, id] of ids.entries()) {
    const p = app.down(id), owner = app.owner();
    c.handRested(delay / 2);
    check(app.draw());
    c.handRested(delay);
    check(app.draw(), j);
    expect(app.owner()).toBe(owner);
    expect(app.up(p, delay), id).toBeNull();
    check(app.draw());
  }
  // Crossing another card/tool after the deadline keeps the first read;
  // it cannot turn the lift into either action.
  for (const j of [0, faces.length]) {
    app.down(ids[j]!);
    const owner = app.owner();
    c.handRested(delay);
    const opened = app.draw();
    check(opened, j);
    const end = centre(target(opened.page, ids[j + 1]!));
    expect(app.stays(end)).toBe(false);
    check(app.draw(), j);
    expect(app.owner()).toBe(owner);
    expect(app.up(end, delay)).toBeNull();
    check(app.draw());
  }
  const point = app.down(ids[0]!), tap = app.up(point, 0);
  expect(tap?.id).toBe(ids[0]);
  expect(unchanged(c)).toBe(before);
  expect(c.act(tap!.id, tap!.along)).toBe('input');
  advance(c, () => {
    if (!hand(c)) return true;
    expect([seen(c), saved()]).toEqual([[], []]);
    return false;
  });
  expect(c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : [])).toEqual([0]);
  expect([state.charges, seen(c), saved()]).toEqual([charges, [...shown], [...shown]]);
}

it('H1 upright 150 inset: all seven touch reads leave FIRST pending until a tap closes', () => insetFirst(true, false), RIDES_LOOP_MS);
it('H1 upright 150 unnamed inset: all seven touch reads leave FIRST pending until a tap closes', () => insetFirst(true, true), RIDES_LOOP_MS);
it('H1 sideways 125 inset: all seven touch reads keep both lessons until a tap closes', () => insetFirst(false, false), RIDES_LOOP_MS);
it('H1 sideways 125 unnamed inset: all seven touch reads keep both lessons until a tap closes', () => insetFirst(false, true), RIDES_LOOP_MS);

it('H1 upright 150 inset: a held mutation keeps a measured word space between neighbouring facts before any pick', async () => {
  await widths();
  const f = 'upright_phone', forms = formsOf(), win = { ...windowOf('phoneUpright'), name: null };
  expect(win.insets).toMatchObject({ top: 59, bottom: 34 });
  await forms.hold(f, pct, true);
  const c = createCore({ seed: SEED, window: win, forms: forms.state, handMoment: true });
  c.setTextSize(pct);
  const ride = target(composed(c), 'menu.title.ride');
  expect(c.pressed(centre(ride))).toBe(true);
  c.setRideDevice('touch');
  c.act(ride.id);
  advance(c, () => !!hand(c));
  const app = insetGlass(c, () => forms.state(f, pct) === 'held' && !widthsOwed());
  app.draw();
  settled(c);
  app.draw();
  const faces = captureHandFaces(c.state()!), index = faces.findIndex(o => !!o.mount);
  expect(index).toBeGreaterThanOrEqual(0);
  const face = faces[index]!, mount = face.mount!, before = unchanged(c);
  const point = app.down('card:' + index), delay = settingNumber('level_up_long_press_s');
  c.handRested(delay);
  const { page, laid } = app.draw(), layout = c.layout();
  expect(c.ui().handDetail).toEqual({ card: index });
  expect(unchanged(c)).toBe(before);
  const reads = laid.elements.flatMap(e => {
    if (e.hidden || e.pin || e.role !== 'read' || !e.box || !e.children?.length || e.part === 'plate.lesson') return [];
    const [x, y, width, height] = e.box;
    const area = padBlock1079(layout, { x, y, width, height });
    return [page.items.filter(ink).filter(t => inside(t.rect, area))];
  });
  const say = (l: typeof face.effect) => clean(words(l.key, l.vars));
  function checkRead(expected: string[]) {
    const groups = reads.filter(group => expected.every(s => group.some(t => clean(t.text) === s)));
    expect(groups, expected.join(' / ')).toHaveLength(1);
    const fields = expected.map(s => {
      const matches = groups[0]!.filter(t => clean(t.text) === s);
      expect(matches, s).toHaveLength(1);
      return matches[0]!;
    });
    // Measure the returned lines, not the full width of a centred column.
    // A wrapped title and effect need not have the same line count or pitch.
    const spans = fields.flatMap(t => {
      const { rect, sizePx, weight } = t, rows = t.told ?? [t.text];
      expect([clean(rows.join(' ')), !!t.clip, !!t.fade, !!t.ends, t.fit ?? 1, !!t.icon], t.text)
        .toEqual([clean(t.text), false, false, false, 1, false]);
      expect(inside(rect, layout.safe) && rows.length <= t.lines, t.text).toBe(true);
      const measure = lineMeasure('small', weight, t.tracking)!, space = measure(' ', sizePx);
      expect(space, t.text).toBeGreaterThan(0);
      const pitch = sizePx * Math.max(1, t.lineHeight);
      const y = rect.y + (rect.height - rows.length * pitch) * (t.valign === 'top' ? 0 : t.valign === 'bottom' ? 1 : .5);
      return rows.map((text, j) => {
        const width = measure(text, sizePx);
        expect(Math.max(width, measure(text, sizePx, j + 1 < rows.length)), text).toBeLessThanOrEqual(rect.width + .001);
        const x = rect.x + (rect.width - width) * (t.align === 'center' ? .5 : t.align === 'right' ? 1 : 0);
        const base = rows.length === 1 && (t.ink || t.caps) ? inkRow(rect, capsOf(sizePx, weight)!, 0, 1)
          : lineBase({ ...t, rect: { ...rect, y: y + j * pitch, height: pitch } }, 1);
        const stems = stemRows(sizePx, weight);
        if (base === null || !stems || !(width > 0)) throw Error('Unmeasured read: ' + text);
        const baseline = base - (t.lift ?? 0);
        return { t, text, space, x, end: x + width, top: baseline - stems,
          bottom: tailRow(baseline, hangOf(text, sizePx, weight) ?? 0) + 1 };
      });
    }).sort((a, b) => a.x - b.x);
    for (const [i, a] of spans.entries()) for (const b of spans.slice(i + 1)) {
      if (a.t === b.t || a.bottom <= b.top || b.bottom <= a.top) continue;
      expect.soft(b.x - a.end, a.text + ' / ' + b.text).toBeGreaterThanOrEqual(Math.max(a.space, b.space));
    }
  }
  for (const o of faces) checkRead([clean(nameOf(o.card.item!)), say(o.effect), ...(o.mount ? [say(o.mount.gains)] : [])]);
  checkRead([clean(nameOf(face.card.item!)), say(face.rankWord!), say(mount.stageWord), say(mount.name),
    ...(face.element ? [say(face.element)] : []), ...face.body.slice(1).map(say), say(face.partner!), say(mount.benefit)]);
  expect(app.up(point, delay)).toBeNull();
  app.draw();
  expect(c.ui().handDetail ?? null).toBeNull();
  expect(unchanged(c)).toBe(before);
}, RIDES_LOOP_MS);

// O2673: native plate foot to highest card part, in file units. This is
// NOT 038's pill-to-tag versus strip-to-count balance in painted points.
function y1325NativeRoom(n: 1 | 2) {
  const base = layoutFile('teach_captions', n === 1 ? HAND_MOMENTS.first : HAND_MOMENTS.second, family, 1);
  if (n === 2) {
    expect(platesOf(base.elements)).toHaveLength(0);
    return null;
  }
  type Element = LayoutFile['elements'][number];
  const rows: Element[] = [];
  function visit(e: Element) {
    if (e.hidden) return;
    if (e.role === 'row' && e.name.startsWith('card ')) rows.push(e);
    else e.children?.forEach(visit);
  }
  base.elements.forEach(visit);
  expect(rows).toHaveLength(3);
  const top = Math.min(...rows.map(e => e.box![1]! + Math.min(0,
    ...(e.children ?? []).flatMap(k => k.hidden || !k.box ? [] : [k.box[1]!]))));
  const upper = platesOf(base.elements).filter(p => p.plate.box![1]! < top);
  expect(upper.flatMap(p => p.lines.map(l => l.text_key))).toEqual([FIRST_CARD]);
  const b = upper[0]!.plate.box!, room = top - b[1]! - b[3]!;
  expect(Number.isFinite(room) && room > 0).toBe(true);
  return room;
}

function y1325Clearance(page: Composed, layout: ReturnType<Core['layout']>, keys: string[], room: number | null, at: string) {
  const cards = [0, 1, 2].map(i => target(page, 'card:' + i));
  const tools = inputs.tools.order.map(id => target(page, 'run.card.tool_' + id));
  expect(tools).toHaveLength(4);
  const bounds = (t: Control) => [t.drawn, ...t.over.filter(i => i.alpha > 0).map(i => i.rect)];
  const top = Math.min(...cards.flatMap(bounds).map(r => r.y));
  const unit = layout.pxPerUnit;
  expect(Number.isFinite(top) && Number.isFinite(unit) && unit > 0, at).toBe(true);
  const visible = page.items.filter(i => i.alpha > 0);
  const plates = visible.filter(i => i.kind === 'rect' && i.piece?.part === 'plate.lesson');
  expect(plates, at).toHaveLength(keys.length);
  const extras = visible.filter(i => i.kind !== 'text' && i.piece &&
    ['badge.count', 'badge.count.wide', 'key.square', 'key.wide', 'ribbon.card', 'pill.dark.plain'].includes(i.piece.part)
    && [...tools, ...cards].some(t => meets(i.rect, t.drawn)));
  const taken = [...page.controls.filter(t => !t.unseen).flatMap(bounds), ...extras.map(i => i.rect)];
  const used = new Set<Item>();
  for (const k of lessons) {
    const hits = lines(page, words(k));
    expect(hits, at + ' ' + k).toHaveLength(keys.includes(k) ? 1 : 0);
    if (!hits.length) continue;
    const line = hits[0]!, owners = plates.filter(i => inside(line.rect, i.rect));
    expect(owners, at + ' ' + k).toHaveLength(1);
    const owner = owners[0]!, b = owner.rect;
    used.add(owner);
    expect((line.fit ?? 1) === 1 && inside(b, layout.safe) && (!owner.clip || inside(b, owner.clip))
      && (!line.clip || inside(line.rect, line.clip)) && page.items.indexOf(owner) < page.items.indexOf(line), at).toBe(true);
    expect.soft(page.items.slice(page.items.indexOf(line) + 1).some(i => i.alpha > 0 && meets(i.rect, line.rect)),
      at + ' covered lesson ' + k).toBe(false);
    const gap = (top - foot(b)) / unit;
    const why = at + ' ' + k + ' ' + JSON.stringify({ b, top, unit, gap, room });
    expect.soft(taken.filter(r => meets(b, r)), why).toEqual([]);
    // FIRST may not evade the minimum by dropping below the tags. TOOLS
    // normally stands below the cards; no invented lower-plate minimum.
    if (k === FIRST_CARD || b.y < top) {
      expect.soft(cards.flatMap(t => t.over).some(i => i.alpha > 0 && i.rect.y === top
        && i.kind !== 'text' && !!i.piece && page.items.includes(i)), why + ' highest tag').toBe(true);
      expect.soft(gap, why).toBeGreaterThanOrEqual(room ?? 0);
    }
    expect.soft(plates.some(i => i !== owner && meets(b, i.rect)), why).toBe(false);
  }
  expect(used.size, at).toBe(keys.length);
}

// 038: a cold picture need not paint the reserved strip. Locate its foot
// on this deal's focused return, below any permanent choice captions.
function y1325Gaps(c: Core, rest: Composed, focused: Composed, label: string) {
  const layout = c.layout(), pt = unitsPerPt(family) * layout.pxPerUnit;
  const tolerance = inputs.rule.within_pt * pt, guard = inputs.rule.rows_clear_pt * pt;
  const cards = (p: Composed) => [0, 1, 2].map(i => target(p, 'card:' + i));
  const floor = Math.max(...cards(focused).map(t => foot(t.drawn)));
  const panels = focused.items.filter(i => i.kind === 'rect' && i.alpha > 0 && (i.fill?.alpha || i.piece)
    && i.piece?.part !== 'plate.lesson' && i.rect.y >= floor && inside(i.rect, layout.safe)
    && (!i.clip || inside(i.rect, i.clip)) && !focused.controls.some(t => !t.unseen && meets(t.drawn, i.rect))
    && focused.items.some(t => ink(t) && inside(t.rect, i.rect)
      && !lines(rest, t.text).some(old => inside(old.rect, i.rect))));
  const strip = panels.length ? Math.max(...panels.map(i => foot(i.rect))) : null;
  expect.soft(Number.isFinite(strip), label + ' 038 missing finite focused strip with new ink below cards').toBe(true);
  for (const [stage, page] of [['rest', rest], ['focus', focused]] as const) {
    const at = label + ' ' + stage + ' 038';
    const edges = (items: Item[], ...parts: string[]) => items.flatMap(i => {
      if (i.kind === 'text' || i.alpha <= 0 || !i.piece || !parts.includes(i.piece.part)) return [];
      const art = lay(COMMITTED, i.piece, i.rect);
      const clear = clearOf(COMMITTED, i.piece, i.rect) ?? (art.kind === 'slices'
        ? { kind: 'plate' as const, left: art.cut.left * art.scale, right: art.cut.right * art.scale }
        : { kind: 'piece' as const });
      const trim = paintedClear(art, i.rect, clear)?.paint;
      expect.soft(!!trim && (!i.clip || inside(i.rect, i.clip)), at + ' ' + i.piece.part).toBe(true);
      if (!trim) return [];
      const top = i.rect.y + trim.top, end = foot(i.rect) - trim.foot;
      const ok = Number.isFinite(top) && Number.isFinite(end) && end > top;
      expect.soft(ok, at + ' invalid painted bounds ' + i.piece.part).toBe(true);
      return ok ? [{ rect: i.rect, top, end }] : [];
    });
    const owned = (...parts: string[]) => {
      const pieces = edges(page.items, ...parts);
      return inputs.tools.order.flatMap(id => {
        const tool = target(page, 'run.card.tool_' + id);
        const own = pieces.filter(e => meets(e.rect, tool.drawn));
        expect.soft(own, at + ' ' + id + ' ' + parts.join('/')).toHaveLength(1);
        return own;
      });
    };
    const caps = owned('key.square', 'key.wide'), counts = owned('badge.count', 'badge.count.wide');
    const heading = lines(page, words('run.card.title'));
    expect.soft(heading, at).toHaveLength(1);
    const title = heading[0], letters = title && wordInk(title.text, title.sizePx, title.weight);
    const upper = title && letters ? title.rect.y + (title.rect.height - letters.caps) / 2 : null;
    expect.soft(Number.isFinite(upper), at + ' missing finite title ink').toBe(true);
    if (upper !== null && Number.isFinite(upper) && caps.length) {
      const lower = layout.heightPx - Math.max(...caps.map(e => e.end));
      expect.soft(upper >= 0 && lower >= 0 && Math.abs(upper - lower) <= tolerance,
        at + ' title/caps ' + upper + '/' + lower).toBe(true);
    }
    const tags = cards(page).flatMap(t => {
      const found = edges(t.over, 'pill.dark.plain', 'ribbon.card');
      expect.soft(found.length, at + ' tags ' + t.id).toBeGreaterThan(0);
      return found;
    });
    const tag = tags.length ? Math.min(...tags.map(e => e.top)) : null;
    const slots = edges(page.items, 'slot.hud', 'slot.hud.final');
    expect.soft(slots, at + ' lit rows').toHaveLength(12);
    if (tag !== null && slots.length)
      expect.soft(tag - Math.max(...slots.map(e => e.end)), at + ' build/tag').toBeGreaterThanOrEqual(guard);
    const level = lines(page, words('run.hud.level', { run_level: c.state()!.xp.level }));
    const pills = edges(page.items, 'pill.dark').filter(p => level.some(t => inside(t.rect, p.rect)));
    expect.soft(pills, at + ' earned level pill; visible level lines=' + level.length).toHaveLength(1);
    if (!pills.length || tag === null || !counts.length || strip === null || !Number.isFinite(strip)) continue;
    const above = tag - pills[0]!.end, below = Math.min(...counts.map(e => e.top)) - strip;
    expect.soft(above > 0 && below > 0 && Math.abs(above - below) <= tolerance,
      at + ' pill/tag vs strip/count ' + above + '/' + below + ' px; tolerance ' + tolerance).toBe(true);
  }
}

// Only returned draw commands count. Find the reading by its new ink
// below the choices, not by a binder's element name or the title on a face.
function y1512Read(c: Core, cold: Composed, page: Composed, mixed: Composed | null, slot: number) {
  const state = c.state()!, faces = captureHandFaces(state), face = faces[slot]!;
  const first = hand(c)!.handNo === 1, name = clean(nameOf(face.card.item!));
  const at = 'PC125 H' + hand(c)!.handNo + ' card:' + slot + ' ' + name;
  const cards = faces.map((f, i) => {
    const owner = target(page, 'card:' + i), title = nameOf(f.card.item!);
    expect([owner.enabled, owner.name], at).toEqual([true, 'card ' + f.card.item]);
    expect(lines(page, title).filter(t => inside(t.rect, owner.drawn)), at).toHaveLength(1);
    return owner.drawn;
  });
  expect(shapes(page), at).toEqual(shapes(cold));
  expect(c.ui().handDetail ?? null, at).toBeNull();
  const floor = Math.max(...cards.map(foot)), safe = c.layout().safe;
  const newInk = page.items.filter(ink).filter(t => t.rect.y >= floor &&
    !lines(cold, t.text).some(old => inside(old.rect, t.rect) && inside(t.rect, old.rect)));
  const panels = page.items.filter(i => i.kind === 'rect' && i.alpha > 0 && i.fill?.alpha
    && i.rect.y >= floor && newInk.some(t => inside(t.rect, i.rect)));
  expect(panels, at + ' single reading background').toHaveLength(1);
  const panel = panels[0]!, b = panel.rect;
  expect(inside(b, safe) && (!panel.clip || inside(b, panel.clip)) &&
    !page.controls.some(t => !t.unseen && meets(t.drawn, b)), at).toBe(true);
  const fields = page.items.filter(ink).filter(t => inside(t.rect, b));
  const m = face.mount;
  const facts = first ? [face.rankWord, face.element, ...face.body.slice(1), m?.stageWord, m?.benefit]
    : m ? [m.stageWord, m.gains, m.benefit] : [face.element, face.partner ?? face.effect];
  const expected = [name, ...facts.flatMap(l => l ? [clean(words(l.key, l.vars))] : [])];
  expect.soft(fields.map(t => clean(t.text)), at + ' named detail').toEqual(expected);
  // With a competing pointer the ordinary hand can still show captions,
  // but must not keep the keyboard reading under the cards.
  expect(mixed, at).not.toBeNull();
  const outside = mixed!.items.filter(ink).filter(t => !mixed!.controls.some(k => !k.unseen && inside(t.rect, k.drawn)));
  expect(mixed!.items.some(i => i.kind === 'rect' && i.alpha > 0 && i.fill?.alpha && i.rect.y >= floor
    && expected.every(s => outside.some(t => clean(t.text) === s && inside(t.rect, i.rect)))), at + ' mixed').toBe(false);
  // No stale owner or displaced headers, tips, or persistent captions.
  const stationary = (p: Composed) => p.items.filter(ink).filter(t => !fields.includes(t))
    .map(t => [clean(t.text), t.rect, t.sizePx]);
  expect(stationary(page), at).toEqual(stationary(cold));
  const spans = joinedReading(page, b, cards[slot]!, at);
  expect(Math.max(...fields.map(t => t.rect.y)), at + ' shared line')
    .toBeLessThan(Math.min(...fields.map(t => foot(t.rect))));
  for (const [i, t] of fields.entries()) {
    const label = at + ' ' + t.text;
    expect([clean(t.told?.join(' ') ?? t.text), t.told?.length ?? 1, t.fit ?? 1, !!t.fade, !!t.ends], label)
      .toEqual([clean(t.text), 1, 1, false, false]);
    expect(t.sizePx >= inputs.floors.text_pt * unitsPerPt(family) && (!t.clip || inside(t.rect, t.clip))
      && page.items.indexOf(panel) < page.items.indexOf(t), label).toBe(true);
    const span = spans[i]!, area = { ...t.rect, x: span.left, width: span.end - span.left };
    expect(page.items.slice(page.items.indexOf(t) + 1).some(o => o.alpha > 0 && meets(area, o.rect)
      && (!o.clip || meets(area, o.clip)) && (o.kind === 'text' ? ink(o)
        : !!(o.piece || o.art || o.wash || o.glow || o.fill?.alpha || o.stroke?.alpha))), label).toBe(false);
  }
}

async function y1325Wide(size: 100 | 125 | 150) {
  const win = windowOf('wide'), forms = formsOf();
  await forms.hold(family, size);
  const c = createCore({ window: win, seed: SEED, handMoment: true, forms: forms.state });
  c.setTextSize(size);
  c.setAttached({ keyboard: true, controller: false });
  c.setRideDevice('keys');
  c.act('menu.title.ride');
  expect(c.state()!.meta.start.firstRun).toBe(true);
  expect(c.window()).toEqual(win);
  const focus = new Focus(), lifts = new LiftChoice(), rail = handSconce(true);
  const picks = () => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
  const token = () => handPressKey(c.screen(), c.state()!.run.overlay);
  for (const n of [1, 2] as const) {
    earn(c, n);
    const room100 = y1325NativeRoom(n);
    const old = n === 1 ? [] : size === 150 ? [FIRST_CARD] : lessons;
    const keys = size === 150 ? [n === 1 ? FIRST_CARD : CARD_TOOLS] : n === 1 ? lessons : [];
    expect([seen(c), picks(), c.ui().handFocus ?? null]).toEqual([old, n === 1 ? [] : [0], null]);
    const host: { page: Composed | null; frame: HandFrame | null; owner: boolean; key: string } =
      { page: null, frame: null, owner: false, key: '' };
    let mixed: Composed | null = null;
    function show(stage: 'rest' | 'focus', slot = 0) {
      mixed = null;
      const at = 'wide ' + size + ' H' + n + ' ' + stage + ' ' + slot, before = unchanged(c);
      const screen = c.screen(), state = c.state()!, layout = c.layout(), ui = c.ui(), view = c.view(), flashing = c.flashing();
      expect(screen).toMatchObject(HAND_STANDARD);
      expect([layout.family, c.store.textSizePct(), ui.lesson?.device, ui.handMoment?.name, ui.handFocus ?? null])
        .toEqual([family, size, 'keys', 'rest', stage === 'rest' ? null : { card: slot }]);
      const visible = () => c.state() === state && c.layout() === layout && c.ui() === ui && c.screen().id === screen.id
        && c.screen().moment === screen.moment && !c.fixed() && !c.halted() && !c.holding() && !c.asking()
        && !c.fading() && !c.banner() && !ui.controllerLost && !state.run.pause && !state.run.frozen
        && !state.run.end && forms.state(family, size) === 'held';
      expect(visible(), at).toBe(true);
      const get = (id: string, m: string) => loadedLayout(id, m, family, size);
      const sibling = (m: string) => get(screen.id, m);
      const source = sibling(formMoment(screen.id, screen.moment!, family, size))!;
      const room = roomUnderBanner(screen.id, source, screen.moment, c.banner(), sibling);
      expect(room.file).toBe(source);
      const file = bound(screen.id, room.file, state, ui, !c.fixed(), room.sibling, view, flashing, 'presenter', false);
      const carried = overRide(underBanner(screen.id, c.saveStands(), file, get)!);
      const options: ComposeOptions = { overScene: true, words, nameOf, scroll: {}, shut: c.shut,
        deviceScale: c.window().deviceScale, cut: p => COMMITTED.parts[p] !== undefined,
        well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
      const taps = new TapWatch(), surface = {}, keysThere = true;
      const margin = marginalia(c, () => ({ page: host.page, frame: host.frame, keysThere, surface, losses: 0,
        stale: false, blocked: !visible(), pick: null, mouseAt: null,
        input: { lastDevice: 'keys' as const, fingerLast: false, touch: null, rest: null, taps, mixed: keysThere } }));
      const command = () => ({ page: host.page, frame: host.frame, focus, lifts, codes: lifts.sources(),
        controls: host.page?.controls ?? [], priorScreen: host.page ? screen.id : null, lastDevice: 'keys' as const,
        openingClear: !host.owner && widthsOwed() === null, clear: visible(),
        mixed: taps.other(Number.NaN) || !margin.noOtherPointer() });
      const keyOf = (f: LayoutFile) => JSON.stringify([screen, false, layout, size, options.scroll, c.saveStands(), f.elements]);
      const plans: ReturnType<typeof rail.propose>[] = [];
      let ordinary = carried;
      const base = { core: c, screen, state, layout, room, carried, ui, view, flashing, options, contact: null };
      const live = { ...base, keyboard: command };
      const present = (input: typeof base & { keyboard?: typeof command }) => handPortico(input, (r, fallback) => {
        ordinary = fallback;
        const plan = rail.propose(r.carried, { ...r, facts: r.ui, command }, keyOf);
        plans.push(plan);
        return plan?.laid ?? null;
      });
      if (size === 125 && n === 1 && stage === 'focus') {
        // Competing contact must return the ordinary host, not a keyboard proposal.
        const mouse = { pointerType: 'mouse', pointerId: 1, isPrimary: true, button: 0 };
        margin.down({ ...mouse, type: 'pointerdown', buttons: 1 }, null);
        expect([command().lastDevice, command().mixed], at).toEqual(['keys', true]);
        const held = present(live);
        expect(plans.splice(0), at).toEqual([null]);
        expect(keyOf(held), at).toBe(keyOf(ordinary));
        mixed = compose(held, layout, options);
        margin.up({ ...mouse, type: 'pointerup', buttons: 0 }, true);
        expect([command().mixed, unchanged(c), visible()], at).toEqual([false, before, true]);
      }
      const pair = c.handSubmittedPair(), laid = present(live);
      if (size === 100 || (size === 125 && n === 2)) {
        // game.outside observes a down off canvas without changing the ride device or landing a tap.
        const mouse = { pointerType: 'mouse', pointerId: 1, isPrimary: true, button: 0 };
        const wide = (f: LayoutFile) => f.elements.some(e => e.name === 'head pill');
        const check = () => expect([unchanged(c), c.handSubmittedPair(), ui.handFocus ?? null,
          plans.length, lifts.sources().size, taps.other(Number.NaN), visible()], at)
          .toEqual([before, pair, stage === 'rest' ? null : { card: slot }, 0, 0, false, true]);
        expect([command().mixed, wide(laid)], at).toEqual([false, true]);
        check();
        margin.down({ ...mouse, type: 'pointerdown', buttons: 1 }, null);
        expect([command().lastDevice, command().mixed, margin.noOtherPointer(mouse.pointerId)], at)
          .toEqual(['keys', true, true]);
        const held = present(live);
        expect(wide(held), at + ' outside down').toBe(false);
        // Without keyboard proof the ordinary 125% second caption still belongs to the page.
        const plain = size === 100 ? carried : present(base);
        expect(keyOf(held), at).toBe(keyOf(plain));
        const page = compose(held, layout, options), clean = compose(laid, layout, options);
        expect(page.controls, at).toEqual(compose(plain, layout, options).controls);
        expect(shapes(page), at).toEqual(shapes(clean));
        if (size === 125) {
          mixed = page;
          const caption = words('run.card.badge_new');
          expect(lines(page, caption).length, at).toBeGreaterThan(0);
          expect(lines(page, caption).length, at).toBe(lines(clean, caption).length);
        }
        check();
        margin.up({ ...mouse, type: 'pointerup', buttons: 0 }, true);
        expect(command().mixed, at).toBe(false);
        expect(keyOf(present(live)), at).toBe(keyOf(laid));
        check();
      }
      const plan = plans[0];
      if (!plan) { rail.clear(); host.owner = false; }
      const seal = plan?.seal ?? c.prepareHand(source, laid), key = plan?.key ?? keyOf(laid);
      if (!host.page || key !== host.key || !(seal ? host.frame?.current(source, host.page) : !host.frame)) {
        const page = compose(laid, layout, options), frame = seal?.(page) ?? null;
        if (plan && !frame) {
          rail.clear();
          const fallback = c.prepareHand(source, ordinary), next = compose(ordinary, layout, options);
          Object.assign(host, { page: next, frame: fallback?.(next) ?? null, owner: false, key: keyOf(ordinary) });
        } else Object.assign(host, { page, frame, owner: !!plan && !!frame, key });
      }
      const page = host.page!, frame = host.frame, returned: Composed[] = [];
      focus.sees(screen);
      expect(focus.on(screen, page.controls)).toBe('card:' + slot);
      expect(!!frame, at).toBe(keys.length > 0);
      const render = (picture: Composed) => {
        expect([visible(), seen(c)], at).toEqual([true, old]);
        returned.push(picture);
        return picture;
      };
      if (frame) {
        expect(frame.current(source, page), at).toBe(true);
        frame.submit(page, { visible, render });
      } else render(page);
      expect(returned, at).toHaveLength(1);
      expect(returned[0]).toBe(page);
      expect([visible(), seen(c), unchanged(c)], at).toEqual([true, old, before]);
      y1325Clearance(returned[0]!, layout, keys, room100, at);
      const first = target(page, 'card:' + slot);
      expect(first.enabled).toBe(true);
      return first;
    }
    c.handFocus(show('rest'));
    const cold = host.page!;
    let on = show('focus');
    y1325Gaps(c, cold, host.page!, 'wide ' + size + ' H' + n);
    if (size === 125) {
      const before = unchanged(c);
      y1512Read(c, cold, host.page!, mixed, 0);
      for (const [code, slot] of [['ArrowRight', 1], ['ArrowRight', 2], ['ArrowLeft', 1], ['ArrowLeft', 0]] as const) {
        const controls = host.page!.controls, move = keyIntent(code, 'hand', false, c.bindings())!;
        expect(c.pressed()).toBe(true);
        expect(move.kind).toBe('focus');
        expect(takeIntent(c, focus, controls, move)).toBe('screen');
        expect(focus.peek(c.screen(), controls)).toBe('card:' + slot);
        c.handFocus(target(host.page!, 'card:' + slot));
        on = show('focus', slot);
        y1512Read(c, cold, host.page!, mixed, slot);
        expect(unchanged(c)).toBe(before);
      }
    }
    expect(c.pressed()).toBe(true);
    expect(keyIntent('Enter', 'hand', false, c.bindings())?.kind).toBe('confirm');
    if (host.owner) expect(rail.land('Enter', on.id, host.page, host.frame)).toBe(on.id);
    lifts.press('Enter', on.id, token());
    expect([seen(c), picks().length]).toEqual([old, n - 1]);
    expect(lifts.lift('Enter', token())).toBe(on.id);
    rail.clear(); lifts.clear();
    expect(c.pressed()).toBe(true);
    c.handFocus(on);
    focus.press(c.screen(), on.id);
    expect(c.act(on.id)).toBe('input');
    advance(c, () => {
      if (!hand(c)) return true;
      expect(seen(c)).toEqual(old);
      return false;
    });
    expect([picks(), seen(c)]).toEqual([Array(n).fill(0), [...old, ...keys]]);
    focus.sees(c.screen());
  }
}

it('wide keys Text 100: earned first and second hands clear both lesson plates at rest and focus', () => y1325Wide(100), RIDES_LOOP_MS);
it('wide keys Text 125: earned first and second hands clear both lesson plates at rest and focus', () => y1325Wide(125), RIDES_LOOP_MS);
it('wide keys Text 150: earned first and second hands clear both lesson plates at rest and focus', () => y1325Wide(150), RIDES_LOOP_MS);

// As insetGlass, but choose the actual row rather than assuming a card id
// occurs once (core.ts, ONE OPEN). Never change the installed hit map.
function y1345Glass(c: Core, ready: () => boolean) {
  const state = c.state()!, layout = c.layout(), size = c.store.textSizePct(), taps = new TapWatch();
  const get = (id: string, m: string) => loadedLayout(id, m, layout.family, size);
  const stick = playerStick(k => c.store.setting(k));
  stick.fit(layout.scale * c.window().deviceScale);
  const live: { page: Composed | null; frame: HandFrame | null; key: string; stale: boolean } =
    { page: null, frame: null, key: '', stale: false };
  let rest: { id: string; pointer: number; enabled: boolean; allow?: TabletLift } | null = null;
  let touch: ReturnType<typeof tabletTouch> = null, laid: LayoutFile;
  const input = () => ({ taps, rest, touch, mixed: false, lastDevice: 'pointer' as const, fingerLast: true });
  const route = clerestoryRoute(c, () => ({ ...live, ...input(), onHand: !!live.page }));
  const tablet = tabletRoute(c, () => ({ ...live, input: input() }));
  const pointer = handPointer(c, false, HAND_STANDARD.id, route, refresh, () => live.page?.controls ?? [],
    () => false, BACK, { taken: null, stale: false, get composed() { return live.page; },
      busy: n => !!rest || taps.waits(n) || taps.other(n) });
  const visible = () => ready() && c.state() === state && c.layout() === layout && c.screen().id === HAND_STANDARD.id
    && !c.asking() && !c.fading() && !c.holding() && !c.halted() && !c.fixed() && !c.banner()
    && !state.run.pause && !c.ui().controllerLost && c.review === null;
  function refresh(): void {
    expect(visible()).toBe(true);
    const screen = c.screen(), facts = c.ui(), view = c.view(), flashing = c.flashing();
    const sibling = (m: string) => get(screen.id, m);
    const source = sibling(formMoment(screen.id, screen.moment!, layout.family, size))!;
    const room = roomUnderBanner(screen.id, source, screen.moment, c.banner(), sibling);
    const original = bound(screen.id, room.file, state, facts, true, room.sibling, view, flashing, 'presenter', false);
    const dress = (f: LayoutFile) => overRide(underBanner(screen.id, c.saveStands(), f, get)!);
    const ordinary = dress(original);
    const keyOf = (f: LayoutFile) => JSON.stringify([screen, false, layout, size, {}, c.saveStands(), f === source ? 0 : f.elements]);
    const composePage = (f: LayoutFile) => compose(f, layout, { words, nameOf, overScene: true, scroll: {},
      deviceScale: c.window().deviceScale, shut: c.shut, cut: p => !!COMMITTED.parts[p],
      well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
    const kitHolds = (p: Composed) => p.items.every(i => i.kind === 'text' || !i.piece
      || (i.piece.part.startsWith('plate.lesson') ? lay(COMMITTED, i.piece, i.rect).kind !== 'stand_in'
        : !!COMMITTED.parts[i.piece.part] || codeOf(COMMITTED, i.piece) !== null));
    const offer = route.plan({ state, facts, view, flashing, room, original, ordinary, dress, keyOf,
      composePage, kitHolds, ready: visible(), lackingKey: null });
    if (offer?.kind === 'wait') throw Error('Stale during inset touch: ' + rest?.id);
    if (offer?.kind === 'reuse') return;
    const fit = offer?.kind === 'install' ? offer : null;
    const seal = fit ? null : c.prepareHand(room.file, ordinary);
    laid = fit?.laid ?? ordinary;
    const key = fit?.key ?? keyOf(laid);
    if (!fit && live.page && key === live.key && pointer.reusableOrdinary()
      && (seal ? live.frame?.current(source, live.page) : !live.frame)) return;
    const page = fit?.next ?? composePage(laid), frame = fit?.receipt ?? seal?.(page) ?? null;
    expect(kitHolds(page)).toBe(true);
    if (frame) expect(frame.current(source, page)).toBe(true);
    Object.assign(live, { page, frame, key });
    route.installed(page);
    pointer.installed(page, !!fit);
  }
  function draw() {
    refresh();
    const page = live.page!, frame = live.frame, returned: Composed[] = [], pair = c.handSubmittedPair();
    const render = (p: Composed) => {
      expect(visible() && live.page === p && live.frame === frame).toBe(true);
      expect(c.handSubmittedPair()).toBe(pair);
      returned.push(p);
      return p;
    };
    if (frame || pointer.active()) pointer.present(page, { visible, render }, surface => {
      if (frame) tablet.submit(frame, page, surface);
      else { surface.render(page); tablet.leave(); }
    });
    else { pointer.interrupt(); render(page); tablet.leave(); }
    expect(returned).toHaveLength(1);
    expect(returned[0]).toBe(page);
    return { page: returned[0]!, laid, frame };
  }
  const finger = { pointerId: 2, pointerType: 'touch', isPrimary: true };
  function tapRow(row: Control) {
    const id = row.id, p = centre(row), e = { ...finger, type: 'pointerdown', button: 0, buttons: 1 };
    expect(under(live.page!, p)).toBe(row);
    expect(c.pressed(p)).toBe(true);
    expect(tablet.down(e, p)).toBeUndefined();
    const gate = pointer.phoneDown(e, p);
    if (gate === null) throw Error('Unpainted landing ' + id);
    c.setRideDevice('touch');
    touch = tabletTouch(c, e, live.page, live.frame, p);
    const landed = pointer.landing(gate, pointer.controlAt(p));
    if (!landed || landed.under.id !== id || landed.under.name !== row.name) throw Error('Missed touch ' + id);
    const { under: hit, phoneAllow: allow } = landed;
    expect(hit.hit).toEqual(row.hit);
    taps.begin({ pointer: e.pointerId, id, ...p, screen: c.screen().id + '/' + c.screen().moment,
      along: (p.x - hit.drawn.x) / hit.drawn.width });
    const held = { pointer: e.pointerId, id, enabled: hit.enabled, allow };
    rest = held;
    pointer.hold(held, e);
    const up = { ...finger, type: 'pointerup', button: 0, buttons: 0 };
    rest = null;
    expect(taps.stays(e.pointerId, p.x, p.y, (x, y) => stick.rests(x, y))).toBe(true);
    const tap = releaseHand(c, taps, held, up.pointerId, true, 0, q => {
      const at = pointer.controlAt(q);
      return at && at.name === row.name && pointer.release(held, up, q, at) && (!allow || allow(up, at)) ? at : null;
    }, p);
    expect(taps.waits(e.pointerId)).toBe(false);
    return tap;
  }
  // An attempted picture is not a receipt. Do not feed this page to
  // tapRow or to the successful-surface assertions above.
  function rejected() {
    refresh();
    const page = live.page!, frame = live.frame;
    if (!frame) throw Error('Expected a prepared lesson receipt');
    const attempted: Composed[] = [];
    pointer.present(page, { visible, render(p) { attempted.push(p); return null; } },
      surface => tablet.submit(frame, page, surface));
    expect(attempted).toHaveLength(1);
    expect(attempted[0]).toBe(page);
    return { page, laid };
  }
  function prepareOnly() {
    refresh();
    return { page: live.page!, laid, frame: live.frame };
  }
  return { draw, tapRow, rejected, prepareOnly };
}

// Snapshot the six publications before any ride. Never ask the presenter,
// its placement helper, a due list, or the just-bound copy for expected boxes.
type Y1468Size = 100 | 125 | 150;
const y1468Books = [
  { 100: y1468F100, 125: y1468F125, 150: y1468F150 },
  { 100: y1468S100, 125: y1468S125, 150: y1468S150 },
] as const;
const y1468Original = JSON.stringify(y1468Books);

function y1468Native(layout: ReturnType<Core['layout']>, size: Y1468Size, n: 1 | 2) {
  const f = 'sideways_phone', moment = n === 1 ? HAND_MOMENTS.first : HAND_MOMENTS.second;
  const keys = size === 125 ? (n === 1 ? lessons : []) : [n === 1 ? FIRST_CARD : CARD_TOOLS];
  const at = f + ' ' + size + ' H' + n;
  const { x, y, width, height } = layout.block;
  expect([layout.family, layout.pxPerUnit, layout.insetsPx, { x, y, width, height }]).toEqual(
    [f, 3, { left: 177, right: 177, top: 0, bottom: 60 }, { x: 177, y: 36, width: 2202, height: 1071 }]);
  expect(JSON.stringify(y1468Books) === y1468Original, at + ' publications mutated').toBe(true);
  const published = JSON.parse(y1468Original)[n - 1][size] as Pick<LayoutFile, 'elements'>;
  const old = layoutFile('teach_captions', moment, f, size / 100);
  expect(published, at).toMatchObject({ screen_id: 'teach_captions', screen: old.screen, shape: f,
    text_scale: size / 100, device: 'touch', moment, handNo: n, op: 1, keys });
  const block = ([x, y, width, height]: readonly number[]) =>
    padBlock1079(layout, { x: x!, y: y!, width: width!, height: height! });
  const wave = layoutFile('hud', 'hud_wave', f, size / 100);
  const home = (name: string) => {
    const e = wave.elements.filter(t => !t.hidden && t.name === name);
    expect(e, at + ' ' + name).toHaveLength(1);
    expect(e[0]!.pin).toBe('top_left');
    const [x, y, width, height] = e[0]!.box!;
    return pinnedRect(layout, { x, y, width, height }, 'top_left');
  };
  const health = home('health bar'), weapon = home('weapon slot 1');
  // The superseded rail remains a live, exact negative witness. Independently
  // lock its physical coordinates, overlap and Text 100 clearance on BOTH deals.
  const carried = platesOf(old.elements);
  const h = size === 100 ? 31.5 : size === 125 ? 64 : n === 1 ? 41 : 70;
  const legacy = carried.map(u => block(u.plate.box!));
  expect(legacy, at + ' original rail').toEqual(keys.length ? [{ x: 177, y: 36, width: 1698, height: h * 3 }] : []);
  expect(platesOf(loadedLayout('teach_captions', moment, f, size)!.elements).map(u => block(u.plate.box!)),
    at + ' held rail is not an inset scratchpad').toEqual(legacy);
  expect(carried.flatMap(u => u.lines.map(t => t.text_key)), at).toEqual(keys);
  expect(legacy.filter(b => meets(b, health)), at + ' old health conflict').toEqual(legacy);
  expect(legacy.some(b => meets(b, weapon)), at + ' old gear conflict')
    .toBe((size === 125 && n === 1) || (size === 150 && n === 2));
  const gap = padRoom1079(layoutFile('teach_captions', moment, f, 1));
  expect(gap, at + ' 69 minus 10 badge rise minus 43.5 plate foot').toBe(15.5);
  expect(published.elements, at).toHaveLength(legacy.length);
  // Independent point witnesses for the lit-HUD publication, not values
  // copied out of a bound page. Even a coordinated file + runtime drift fails.
  const locked = n === 1
    ? { 100: [[310.75, 82.5, 230.5, 31.5]], 125: [[246, 89, 508, 50]], 150: [[270.75, 89.5, 310.5, 32]] }
    : { 100: [[246, 82.5, 411.5, 31.5]], 125: [], 150: [[272.5, 92.5, 307, 54]] };
  expect(published.elements.map(e => e.box), at + ' inset publication').toEqual(locked[size]);
  const boxes = published.elements.map(e => {
    expect(e).toMatchObject({ role: 'read', part: 'plate.lesson' });
    expect(e.hidden || e.pin).toBeFalsy();
    const children = e.children!;
    expect(children).toHaveLength(2 + keys.length);
    expect(children.slice(0, 2).map(t => t.part)).toEqual(['plate.lesson.stud', 'plate.lesson.stud']);
    expect(children.slice(2).map(t => t.text_key)).toEqual(keys);
    expect(children.every(t => !t.hidden && !t.text && !!t.box)).toBe(true);
    for (const t of children.slice(2)) expect(t).toMatchObject(n === 2 && size === 150
      ? { style: 'small_bold', size: 16, scales: true, lines: 2, break: 'sentence', line_height: 1 }
      : { style: 'small_bold', size: 16 * size / 100, scales: false, lines: 1, line_height: inputs.picks.line_height });
    const b = block(e.box!);
    expect(inside(b, layout.safe) && b.width > 0 && b.height > 0 && !meets(b, health) && !meets(b, weapon), at).toBe(true);
    return b;
  });
  return { boxes, keys, gap: gap!, elements: published.elements, k: layout.pxPerUnit };
}

function y1468Ink(reference: ReturnType<typeof y1468Native>, page: Composed, laid: LayoutFile, at: string) {
  const { boxes, keys, gap, elements, k } = reference;
  const visible = page.items.filter((i): i is Exclude<Item, { kind: 'text' }> => i.kind === 'rect' && i.alpha > 0);
  const plates = visible.filter(i => i.piece?.part === 'plate.lesson');
  expect(plates.map(i => i.rect), at + ' inset native').toEqual(boxes);
  expect(plates.every(i => !i.clip), at).toBe(true);
  const hosts = platesOf(laid.elements).filter(u => !u.plate.hidden);
  expect(hosts.map(u => u.plate.box), at).toEqual(elements.map(e => e.box));
  expect(hosts.flatMap(u => u.lines.filter(t => !t.hidden).map(t => t.text_key)), at).toEqual(keys);
  const geometry = (e: LayoutFile['elements'][number]) =>
    e.children!.map(t => [t.part, t.text_key, t.box, !!t.hidden]);
  expect(hosts.map(u => geometry(u.plate)), at + ' studs and direct children').toEqual(elements.map(geometry));
  const rows = page.controls.filter(t => !t.unseen && t.id.startsWith('card:'));
  expect(rows.length, at).toBeGreaterThanOrEqual(3);
  const top = Math.min(...rows.flatMap(t => [t.drawn.y, ...t.over.filter(i => i.alpha > 0).map(i => i.rect.y)]));
  const obstacles = page.controls.filter(t => !t.unseen).flatMap(t =>
    [t.hit, t.drawn, ...t.over.filter(i => i.alpha > 0).map(i => i.rect)]);
  const gear = visible.filter(i => i.piece?.part === 'slot.hud' || i.piece?.part === 'slot.hud.final');
  expect(gear, at + ' carried rows').toHaveLength(12);
  const hud = visible.filter(i => i.piece && ['button.iconbox.pause', 'bar.xp.track', 'bar.health.track',
    'plate.level', 'badge.count', 'badge.count.wide'].includes(i.piece.part));
  for (const b of boxes) {
    expect((top - foot(b)) / k, at + ' tag room').toBeGreaterThanOrEqual(gap);
    expect([...obstacles, ...gear.map(i => i.rect), ...hud.map(i => i.rect)].filter(r => meets(r, b)), at).toEqual([]);
  }
  for (const key of keys) {
    const ink = lines(page, words(key));
    expect(ink, at + ' ' + key).toHaveLength(1);
    expect(inside(ink[0]!.rect, boxes[0]!), at).toBe(true);
    expect(ink[0]!.sizePx, at).toBeGreaterThanOrEqual(16 * laid.text_scale * k);
  }
}

// O2673, Screen 15 (2). Read the untouched teaching files independently of
// the presenter. Measure each physical plate once, including a shared pair.
async function y1345Sideways(size: 100 | 125 | 150, rejectFirst = false) {
  await widths();
  const f = 'sideways_phone', win = windowOf('phoneSideways'), forms = formsOf();
  expect(win).toEqual({ name: 'phoneSideways', touch: true, width: 2556, height: 1179, deviceScale: 3,
    insets: { top: 0, bottom: 20, left: 59, right: 59 } });
  const saves = createSaves({ door: memoryDoor(new Map<string, string>()) });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  const c = createCore({ window: win, seed: SEED, saves, forms: forms.state, handMoment: true });
  c.setTextSize(size);
  const saved = () => saves.account().first_ride.filter(k => lessons.includes(k));
  const picks = () => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
  let asked = 0;
  c.onLandAsk = () => { asked++; };
  const title = composed(c), ride = target(title, 'menu.title.ride'), at = centre(ride);
  expect(under(title, at)).toBe(ride);
  expect(c.pressed(at)).toBe(true);
  c.setRideDevice('touch');
  expect(c.act(ride.id, (at.x - ride.drawn.x) / ride.drawn.width)).toBe('screen');
  expect([asked, c.asking(), c.state(), saved()]).toEqual([1, true, null, []]);
  await forms.hold(f, size, true);
  expect([forms.state(f, size), widthsOwed(), COMMITTED_FAULTS]).toEqual(['held', null, []]);
  c.landAnswer(true);
  const state = c.state()!, layout = c.layout(), k = layout.pxPerUnit;
  expect([c.window(), layout.family, k, layout.safe, state.meta.capRow.name, state.meta.start.firstRun])
    .toEqual([win, f, 3, { x: 177, y: 36, width: 2202, height: 1071 }, 'phone', true]);
  const file = (m: string, scale: number) => layoutFile('teach_captions', m, f, scale);
  const pair = size === 125;
  const total = () => xpTotalTo(state.xp.level) + state.xp.current;
  const credited: string[] = [];
  for (const n of [1, 2] as const) {
    const label = 'phoneSideways ' + size + ' H' + n, start = total();
    const moment = n === 1 ? HAND_MOMENTS.first : HAND_MOMENTS.second;
    const keys = pair ? (n === 1 ? lessons : []) : [n === 1 ? FIRST_CARD : CARD_TOOLS];
    const native = platesOf(file(moment, size / 100).elements);
    expect(native.flatMap(p => p.lines.map(l => l.text_key)), label + ' authored').toEqual(keys);
    expect(native, label + ' authored plates').toHaveLength(Number(keys.length > 0));
    const baseline = padRoom1079(file(moment, 1));
    if (n === 1) expect(baseline, label + ' native Text 100').toBeGreaterThan(0);
    expect([hand(c), state.xp.level, state.xp.handsShown, state.xp.handQueue]).toEqual([null, n, n - 1, []]);
    expect.soft([seen(c), saved()], label + ' prior').toEqual([credited, credited]);
    const prior = [...seen(c)];
    const pending = () => expect([seen(c), saved()], label + ' before close').toEqual([prior, prior]);
    advance(c, () => !!hand(c), n === 2);
    const h = hand(c)!;
    expect(total()).toBeGreaterThan(start);
    expect(state.xp).toMatchObject({ level: n + 1, handsShown: n, handQueue: [] });
    expect(h).toMatchObject({ handNo: n, op: 1, level: n + 1, cost: xpNeed(n) });
    expect(h.cards).toHaveLength(3);
    if (n === 2) expect(c.replay()!.inputs.some(i => i.type === 'steer' && (i.x || i.y))).toBe(true);
    pending();
    expect(c.ui().handMoment?.name).toBe('entrance');
    expect(state.run.gateTick).toBeLessThan(h.inputFrom);
    const app = y1345Glass(c, () => forms.state(f, size) === 'held' && !widthsOwed() && hand(c) === h);
    app.draw();
    pending();
    settled(c);
    expect([c.store.textSizePct(), c.ui().lesson?.device, c.ui().handMode, c.handSubmittedPair()])
      .toEqual([size, 'touch', 'pick', false]);
    // H1 proposes both candidates. Only authored and actually submitted
    // keys can be credited; H2 proposes TOOLS until its real close.
    expect.soft(firstHandLesson(state, c.ui()), label + ' candidates').toEqual(
      n === 1 ? { moment, keys: lessons } : prior.includes(CARD_TOOLS) ? null : { moment, keys: [CARD_TOOLS] });
    pending();
    const before = unchanged(c), charges = { ...state.charges };
    const published = y1468Native(layout, size, n);
    if (rejectFirst) {
      expect([n, size]).toEqual([1, 125]);
      const attempt = app.rejected();
      y1468Ink(published, attempt.page, attempt.laid, label + ' rejected');
      expect([c.handSubmittedPair(), unchanged(c)]).toEqual([false, before]);
      pending();
      // Force closure through Core, not a pointer landing on unreturned ink.
      expect(c.act('card:0')).toBe('input');
      advance(c, () => !hand(c));
      expect([picks(), state.charges, seen(c), saved()]).toEqual([[0], charges, [], []]);
      return;
    }
    const { page, laid, frame } = app.draw();
    expect(unchanged(c)).toBe(before);
    pending();
    if (keys.length) {
      expect.soft(!!frame, label + ' submitted receipt').toBe(true);
      expect.soft(lines(page, words('run.card.hint_read_all')), label + ' competing hint').toHaveLength(0);
    }
    expect.soft(c.handSubmittedPair(), label + ' returned pair').toBe(keys.length === 2);
    const hosts = platesOf(laid.elements).filter(p => !p.plate.hidden);
    const declared = hosts.map(p => p.lines.filter(l => !l.hidden).map(l => l.text_key));
    expect.soft(declared, label + ' bound hosts').toEqual(native.map(p => p.lines.map(l => l.text_key)));
    const pieces = (items: Item[], ...parts: string[]) => items.filter(i =>
      i.kind === 'rect' && i.alpha > 0 && !!i.piece && parts.includes(i.piece.part));
    const plates = pieces(page.items, 'plate.lesson'), slots = pieces(page.items, 'slot.hud', 'slot.hud.final');
    const nativeBoxes = published.boxes;
    y1468Ink(published, page, laid, label);
    const rows = page.controls.filter(t => !t.unseen && t.id.startsWith('card:'));
    const panes = rows.filter(t => t.name === PANE);
    expect(panes.length, label + ' open pane').toBeLessThanOrEqual(1);
    if (panes.length) expect(panes[0]!.id, label).toBe('card:' + c.ui().handOpen);
    const cards = h.cards.map((_, i) => {
      const found = rows.filter(t => t.name !== PANE && t.id === 'card:' + i);
      expect(found.map(t => t.name), label + ' row ' + i).toHaveLength(1);
      return found[0]!;
    });
    expect(rows, label).toHaveLength(cards.length + panes.length);
    const tools = inputs.tools.order.map(t => target(page, 'run.card.tool_' + t));
    expect(tools).toHaveLength(4);
    for (const t of [...rows, ...tools]) expect.soft(t.enabled && under(page, centre(t)) === t, label + ' ' + t.id).toBe(true);
    const occupied = page.controls.filter(t => !t.unseen).flatMap(t =>
      [t.hit, t.drawn, ...t.over.filter(i => i.alpha > 0).map(i => i.rect)]);
    const blocked = [...occupied, ...slots.map(i => i.rect),
      ...pieces(page.items, 'button.iconbox.pause', 'badge.count', 'badge.count.wide').map(i => i.rect)];
    const top = Math.min(...rows.flatMap(t => [t.drawn.y, ...t.over.filter(i => i.alpha > 0).map(i => i.rect.y)]));
    // O2673: one physical check per plate, not once per child. Keep this
    // distinct from the generated joint-lane fit in lay-transept125.
    const whyNative = label + ' native plates ' + JSON.stringify({ keys, receipt: !!frame, top, baseline,
      conflicts: nativeBoxes.map(b => blocked.filter(r => meets(r, b))) });
    expect.soft(plates.map(p => p.rect), whyNative).toEqual(nativeBoxes);
    // O2673 is box clearance in family units. No borrowing the H1 gap for
    // an H2 with no overhead Text 100 plate. Overlap is forbidden either way.
    for (const p of plates) {
      const b = p.rect, why = label + ' ' + JSON.stringify(b);
      expect.soft(!p.clip && inside(b, layout.safe) && Math.min(b.width, b.height) > 0, why).toBe(true);
      expect.soft(blocked.filter(r => meets(r, b)), why + ' control, tag or HUD').toEqual([]);
      expect.soft(plates.some(q => q !== p && meets(b, q.rect)), why + ' plates overlap').toBe(false);
      if (b.y < top) expect.soft((top - foot(b)) / k, why + ' to highest card/tag').toBeGreaterThanOrEqual(baseline ?? 0);
    }
    // 038/057: independently measure the build-row guard between drawn
    // edges. A missing row is not an infinite gap.
    const edge = (i: Item, upper: boolean) => {
      if (i.kind !== 'rect' || !i.piece) throw Error(label);
      const art = lay(COMMITTED, i.piece, i.rect);
      const trim = paintedClear(art, i.rect, clearOf(COMMITTED, i.piece, i.rect) ?? (art.kind === 'slices'
        ? { kind: 'plate', left: art.cut.left * art.scale, right: art.cut.right * art.scale } : { kind: 'piece' }))?.paint;
      return !trim ? NaN : upper ? i.rect.y + trim.top : foot(i.rect) - trim.foot;
    };
    // O2750 can hide the legacy strip. It cannot substitute for the lit
    // HUD rows required by 037:6 and 057:1.
    const homes = layoutFile('hud', 'hud_wave', f, size / 100).elements
      .filter(e => !e.hidden && e.part === 'slot.hud').map(e => {
        const [x, y, width, height] = e.box!;
        return pinnedRect(layout, { x, y, width, height }, 'top_left');
      });
    expect.soft(homes, label + ' HUD reference').toHaveLength(12);
    const shade = page.items.findIndex(i => i.kind === 'rect' && i.fill?.alpha === 1 - settingNumber('level_up_field_light')
      && i.rect.width === win.width && i.rect.height === win.height);
    const strip = laid.elements.filter(e => e.name === 'build strip' || e.name === 'build strip panel')
      .map(e => [e.name, e.box, !!e.hidden]);
    const lit = slots.filter(i => !i.clip && shade >= 0 && page.items.indexOf(i) > shade
      && homes.some(r => inside(i.rect, r) && inside(r, i.rect)));
    expect.soft([slots.length, new Set(lit.map(i => JSON.stringify(i.rect))).size],
      label + ' returned / lit at home ' + JSON.stringify({ strip, shade, plateOverHomes: homes.filter(r =>
        plates.some(p => meets(p.rect, r))).length })).toEqual([12, 12]);
    const tags = rows.flatMap(t => pieces(t.over, 'pill.dark.plain', 'ribbon.card'));
    if (slots.length) {
      const start = Math.min(...rows.map(t => t.drawn.y), ...tags.map(t => edge(t, true)));
      const gap = start - Math.max(...slots.map(t => edge(t, false)));
      expect.soft(gap / (k * unitsPerPt(f)), label + ' painted build-to-tag pt').toBeGreaterThanOrEqual(inputs.rule.rows_clear_pt);
    }
    const printed: string[] = [], bands: Rect[] = [];
    for (const key of lessons) {
      const hits = lines(page, words(key)), why = label + ' ' + key;
      expect.soft(hits, why).toHaveLength(keys.includes(key) ? 1 : 0);
      for (const t of hits) {
        const rows = t.told ?? [t.text], measure = lineMeasure('small', t.weight, t.tracking)!;
        const full = clean(rows.join(' ')) === clean(words(key)) && !t.clip && !t.fade && !t.ends && (t.fit ?? 1) === 1
          && t.sizePx >= inputs.floors.text_pt * k * unitsPerPt(f) && t.rect.width > 0 && t.rect.height > 0
          && rows.length > 0 && rows.length <= t.lines && rows.every((s, j) =>
            Math.max(measure(s, t.sizePx), measure(s, t.sizePx, j + 1 < rows.length)) <= t.rect.width + .001);
        expect.soft(full, why + ' full copy').toBe(true);
        const clear = !page.items.filter(ink).some(i => i !== t && meets(t.rect, i.rect))
          && !page.items.slice(page.items.indexOf(t) + 1).some(i => i.alpha > 0 && meets(t.rect, i.rect)
            && (i.kind === 'text' ? !!i.icon : !!(i.piece || i.art || i.fill?.alpha || i.stroke?.alpha || i.wash || i.glow)));
        expect.soft(clear, why + ' overlap or cover').toBe(true);
        const host = plates.filter(p => inside(t.rect, p.rect));
        expect.soft(host, why + ' host').toHaveLength(1);
        if (!host.length) continue;
        const { rect, sizePx, weight } = t, caps = capsOf(sizePx, weight), stems = stemRows(sizePx, weight);
        const pitch = sizePx * Math.max(1, t.lineHeight);
        const y = rect.y + (rect.height - rows.length * pitch) * (t.valign === 'top' ? 0 : t.valign === 'bottom' ? 1 : .5);
        const fits = rows.every((text, j) => {
          if (!caps || !stems) return false;
          const base = rows.length === 1 && (t.ink || t.caps) ? inkRow(rect, caps, 0, 1)
            : lineBase({ ...t, rect: { ...rect, y: y + j * pitch, height: pitch } }, 1);
          if (base === null) return false;
          const baseline = base - (t.lift ?? 0), top = baseline - stems;
          const band = { ...rect, y: top, height: tailRow(baseline, hangOf(text, sizePx, weight) ?? 0) + 1 - top };
          if (band.height <= 0 || !inside(band, host[0]!.rect) || bands.some(b => meets(b, band))) return false;
          bands.push(band);
          return true;
        });
        expect.soft(fits, why + ' ink within plate').toBe(true);
        if (frame && full && clear && fits && !host[0]!.clip && inside(host[0]!.rect, layout.safe)
          && declared.some(group => group.includes(key))) printed.push(key);
        if (key === FIRST_CARD) expect.soft(foot(host[0]!.rect), why + ' above hand').toBeLessThanOrEqual(top);
        expect.soft(page.items.indexOf(host[0]!), why).toBeLessThan(page.items.indexOf(t));
      }
    }
    if (keys.length) {
      // 038:3(b) is about the actual hint replacement's ink, not the
      // legacy plate's top. Compare with the gap to the tool counts.
      const level = lines(page, words('run.hud.level', { run_level: state.xp.level }));
      const pills = pieces(page.items, 'pill.dark').filter(i => level.some(t => inside(t.rect, i.rect)));
      const counts = pieces(page.items, 'badge.count', 'badge.count.wide').filter(i => tools.some(t => meets(i.rect, t.drawn)));
      const bandCount = n === 2 && size === 150 ? 2 : keys.length;
      expect.soft([pills.length, counts.length, bands.length], label + ' lesson lane').toEqual([1, 4, bandCount]);
      if (pills.length && counts.length && bands.length) {
        const upper = Math.min(...bands.map(r => r.y)) - edge(pills[0]!, false);
        const lower = Math.min(...counts.map(t => edge(t, true))) - Math.max(...cards.map(t => foot(t.drawn)));
        expect.soft(Math.min(upper, lower) > 0 && Math.abs(upper - lower) <= inputs.rule.within_pt * k * unitsPerPt(f),
          label + ' 038 ink gaps px ' + JSON.stringify({ upper, lower })).toBe(true);
      }
    }
    const tap = app.tapRow(cards[0]!);
    expect(tap?.id).toBe('card:0');
    expect(unchanged(c)).toBe(before);
    pending();
    expect(c.act(tap!.id, tap!.along)).toBe('input');
    advance(c, () => {
      if (!hand(c)) return true;
      pending();
      return false;
    });
    expect([picks(), state.charges]).toEqual([Array(n).fill(0), charges]);
    const returned = [...new Set([...prior, ...printed])];
    expect.soft([seen(c), saved()], label + ' visible returned copy only').toEqual([returned, returned]);
    credited.push(...keys);
    expect.soft([seen(c), saved()], label + ' only on close').toEqual([credited, credited]);
  }
}

it('O2673 phoneSideways 100 touch: both earned deals keep the native lessons and credit only on close', () => y1345Sideways(100), RIDES_LOOP_MS);
it('O2673 phoneSideways 125 touch: the shared plate teaches both once across two earned deals', () => y1345Sideways(125), RIDES_LOOP_MS);
it('O2673 phoneSideways 150 touch: FIRST then TOOLS on their own earned deals, credited only on close', () => y1345Sideways(150), RIDES_LOOP_MS);

// 037:4,5,10,12,15; 038:3,5; 057:1,2,5. Separate rides: a broken
// first inspection must not prevent the second deal from being exercised.
// The 125 first-hand circuit already lives in insetFirst. Never manufacture
// a second visit, a contact grant, a lesson receipt or an already-open hand.
async function y1454Contacts(size: 100 | 125 | 150, which: 1 | 2, unnamed: boolean,
  inspect?: (page: Composed, c: Core, at: string, full: (t: Extract<Item, { kind: 'text' }>) => boolean, reads: Rect[]) => void) {
  await widths();
  const f = 'sideways_phone', ref = windowOf('phoneSideways'), forms = formsOf();
  expect(ref).toEqual({ name: 'phoneSideways', width: 2556, height: 1179, deviceScale: 3, touch: true,
    insets: { top: 0, bottom: 20, left: 59, right: 59 } });
  const win = { ...ref, name: unnamed ? null : ref.name };
  const saves = createSaves({ door: memoryDoor(new Map<string, string>()) });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  const c = createCore({ seed: SEED, window: win, saves, forms: forms.state, handMoment: true });
  c.setTextSize(size);
  await forms.hold(f, size, true);
  const ready = () => forms.state(f, size) === 'held' && !widthsOwed();
  expect([ready(), COMMITTED_FAULTS]).toEqual([true, []]);
  const saved = () => saves.account().first_ride.filter(k => lessons.includes(k));
  const picks = () => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
  const title = composed(c), ride = target(title, 'menu.title.ride'), start = centre(ride);
  expect(under(title, start)).toBe(ride);
  expect(c.pressed(start)).toBe(true);
  c.setRideDevice('touch');
  c.act(ride.id, (start.x - ride.drawn.x) / ride.drawn.width);
  const state = c.state()!, layout = c.layout(), { safe, pxPerUnit: k } = layout;
  expect([c.window(), layout.family, k, layout.insetsPx, safe, state.meta.capRow.name, state.meta.start.firstRun])
    .toEqual([win, f, 3, { left: 177, right: 177, top: 0, bottom: 60 },
      { x: 177, y: 36, width: 2202, height: 1071 }, 'phone', true]);
  expect([seen(c), saved(), picks()]).toEqual([[], [], []]);
  const total = () => xpTotalTo(state.xp.level) + state.xp.current;
  const delay = settingNumber('level_up_long_press_s');
  expect(delay).toBeGreaterThan(0);
  for (const n of [1, 2] as const) {
    const tag = (win.name ?? 'unnamed inset') + ' ' + size + ' H' + n;
    const first = n === 1, prior = [...seen(c)], xp = total(), pickBefore = first ? [] : [0];
    const keys = size === 125 ? (first ? lessons : []) : [first ? FIRST_CARD : CARD_TOOLS];
    const pending = () => expect([seen(c), saved()], tag + ' still open').toEqual([prior, prior]);
    expect([hand(c), state.xp.level, state.xp.handsShown, state.xp.handQueue, picks()], tag)
      .toEqual([null, n, n - 1, [], pickBefore]);
    advance(c, () => !!hand(c), !first);
    const h = hand(c)!, charges = { ...state.charges };
    expect(total()).toBeGreaterThan(xp);
    expect(state.xp).toMatchObject({ handsShown: n, level: n + 1, handQueue: [] });
    expect(h).toMatchObject({ handNo: n, level: n + 1, op: 1, cost: xpNeed(n) });
    expect(h.cards.map(o => o.item), tag).toEqual(first ? ['knight_lance', 'blight_curse', 'relic_trolls_heart']
      : ['censer', 'iron_bulwark', 'longbow']);
    if (!first) expect(c.replay()!.inputs.some(i => i.type === 'steer' && (i.x || i.y))).toBe(true);
    const app = insetGlass(c, () => ready() && hand(c) === h);
    expect(c.ui().handMoment?.name).toBe('entrance');
    expect(state.run.gateTick).toBeLessThan(h.inputFrom);
    // Submit from the first unpressable picture, including the last entrance
    // at equality if present. A cold settled draw is not H2's entrance.
    let entries = 0;
    advance(c, () => {
      if (c.ui().handMoment?.name === 'rest' && state.run.gateTick >= h.inputFrom) return true;
      const { page } = app.draw();
      if (c.ui().handMoment?.name === 'entrance') entries++;
      expect(page.items.length, tag).toBeGreaterThan(0);
      expect([app.owner(), c.ui().handDetail ?? null, c.handSubmittedPair(), picks(), state.charges], tag)
        .toEqual([null, null, false, pickBefore, charges]);
      pending();
      return false;
    });
    expect(entries, tag).toBeGreaterThan(0);
    expect(c.screen()).toMatchObject(HAND_STANDARD);
    const before = unchanged(c), opening = app.draw(), geometry = structuredClone(shapes(opening.page));
    const home = JSON.stringify(opening.page.items), faces = captureHandFaces(state), tools = inputs.tools.order;
    const ids = [...faces.map((_, i) => 'card:' + i), ...tools.map(t => 'run.card.tool_' + t)];
    const say = (l: typeof faces[number]['effect']) => clean(words(l.key, l.vars));
    const selected = size === 100 ? null : 0;
    const active = n === which;
    expect([faces.length, tools.length, new Set(ids).size]).toEqual([3, 4, 7]);
    expect([c.ui().handOpen, c.ui().lesson?.device, c.store.textSizePct()]).toEqual([selected, 'touch', size]);
    expect.soft(firstHandLesson(state, c.ui()), tag).toEqual(first
      ? { moment: HAND_MOMENTS.first, keys: lessons }
      : size === 125 ? null : { moment: HAND_MOMENTS.second, keys: [CARD_TOOLS] });
    const proof = new Set<string>();
    function check({ page, laid, frame }: typeof opening, at: string, read = -1, open: number | null = selected) {
      const why = tag + ' ' + at, labels = page.items.filter(ink);
      const row = ids.map(id => target(page, id)), held = row[read], face = faces[read];
      expect(unchanged(c), why).toBe(before);
      pending();
      expect([c.ui().handMoment?.name, c.ui().handMode, c.ui().handOpen, c.ui().handFocus ?? null,
        c.ui().lesson?.device, c.ui().handDetail ?? null], why).toEqual(['rest', 'pick', open, null, 'touch',
        !held ? null : face ? { card: read } : { tool: held.name }]);
      expect(shapes(page), why).toEqual(geometry);
      y1468Ink(y1468Native(layout, size, n), page, laid, why);
      const parts = (part: string) => page.items.filter(i => i.kind === 'rect' && i.alpha > 0 && !i.clip
        && i.piece?.part === part);
      const plates = parts('plate.lesson');
      expect.soft(!!frame, why + ' submission receipt').toBe(true);
      expect.soft(c.handSubmittedPair(), why + ' pair').toBe(keys.length === 2);
      const full = (t: typeof labels[number]) => {
        const rows = t.told ?? [t.text], width = lineMeasure('small', t.weight, t.tracking)!;
        const icon = t.icon ? iconWidth(COMMITTED, t.icon.piece, t.icon.h) + t.icon.gap : 0;
        return !t.clip && !t.fade && !t.ends && (t.fit ?? 1) === 1 && inside(t.rect, safe)
          && t.sizePx >= inputs.floors.text_pt * k * unitsPerPt(f) && t.rect.height > 0
          && rows.length > 0 && rows.length <= t.lines && clean(rows.join(' ')) === clean(t.text)
          && rows.every((s, j) => Math.max(width(s, t.sizePx), width(s, t.sizePx, j + 1 < rows.length))
            + icon <= t.rect.width + .001)
          && !labels.some(u => u !== t && meets(t.rect, u.rect))
          && !page.items.slice(page.items.indexOf(t) + 1).some(i => i.kind !== 'text' && i.alpha > 0
            && meets(t.rect, i.rect) && !!(i.piece || i.art || i.fill?.alpha || i.stroke?.alpha || i.wash || i.glow));
      };
      expect.soft(plates.length, why + ' lesson hosts').toBe(Number(keys.length > 0));
      for (const key of lessons) {
        const hits = lines(page, words(key));
        expect.soft(hits.length, why + ' ' + key).toBe(Number(keys.includes(key)));
        if (hits.length !== 1) continue;
        const t = hits[0]!, printed = !!frame && full(t) && plates.some(p => inside(t.rect, p.rect)
          && inside(p.rect, safe) && page.items.indexOf(p) < page.items.indexOf(t));
        expect.soft(printed, why + ' returned whole ' + key).toBe(true);
        if (printed) proof.add(key);
      }
      if (keys.length) expect.soft(lines(page, words('run.card.hint_read_all')).length, why).toBe(0);
      if (!active) return;
      expect.soft(row.every(t => t.enabled && under(page, centre(t)) === t && inside(t.hit, safe) && inside(t.drawn, safe)
        && Math.min(t.hit.width, t.hit.height) >= inputs.floors.finger_pt * k * unitsPerPt(f)
        && row.every(u => t === u || !meets(t.hit, u.hit))), why + ' seven separate landings').toBe(true);
      if (!held && open === selected) expect(JSON.stringify(page.items) === home, why + ' residual inspection').toBe(true);
      const reads = laid.elements.flatMap(e => {
        if (e.hidden || e.pin || e.role !== 'read' || !e.box || !e.children?.length || e.part === 'plate.lesson') return [];
        const [x, y, width, height] = e.box;
        return [padBlock1079(layout, { x, y, width, height })];
      });
      if (!keys.length) inspect?.(page, c, why, full, reads);
      const detached = labels.filter(t => reads.some(r => inside(t.rect, r)));
      const extra = (value: string) => detached.filter(t => clean(t.text) === clean(value));
      for (const [i, tool] of tools.entries()) {
        const help = words('run.card.help_' + tool), current = read === faces.length + i;
        expect.soft(lines(page, help).length, why + ' ' + help).toBe(Number(current));
        if (current) expect.soft(extra(help).length, why + ' on its sheet').toBe(1);
      }
      if (!held) return;
      const slots = [...parts('slot.hud'), ...parts('slot.hud.final')], xpBar = parts('bar.xp.track');
      const dim = page.items.findIndex(i => i.kind === 'rect' && i.fill?.alpha === 1 - settingNumber('level_up_field_light')
        && i.rect.width === win.width && i.rect.height === win.height);
      expect.soft([slots.length, xpBar.length, xpBar.every(i => page.items.indexOf(i) < dim),
        slots.every(i => page.items.indexOf(i) > dim)], why + ' live HUD').toEqual([12, 1, true, true]);
      const blocked = [...page.controls.filter(t => !t.unseen).flatMap(t =>
        [t.hit, t.drawn, ...t.over.filter(i => i.alpha > 0).map(i => i.rect)]),
        ...[...slots, ...xpBar, ...plates, ...parts('button.iconbox.pause'), ...parts('badge.count'),
          ...parts('badge.count.wide')].map(i => i.rect)];
      expect.soft(detached.length, why + ' reading').toBeGreaterThan(0);
      for (const t of detached) expect.soft(full(t) && !blocked.some(b => meets(b, t.rect)),
        why + ' clipped, covered or blocked: ' + t.text).toBe(true);
      // A pre-existing partner or a global label does not identify a hold.
      // The closed row can be read without moving the open selection.
      const wanted = new Set<string>();
      if (face) {
        const card = h.cards[read]!, name = nameOf(card.item!), mount = cardTold(state, card).mount;
        expect(held.name, why).toBe('card ' + card.item);
        const local = (value: string) => lines(page, value).filter(t => inside(t.rect, held.drawn));
        expect.soft(local(name).length, why + ' face').toBe(1);
        expect.soft(extra(name).length, why + ' held name').toBe(1);
        const partner = partnerLine(card.kind, card.item!)!;
        wanted.add(clean(words(partner.key, partner.vars)));
        for (const line of face.body.slice(1)) wanted.add(say(line));
        const one = (value: string) => {
          const found = [...local(value), ...extra(value)];
          expect.soft(found.length === 1 && full(found[0]!), why + ' ' + value).toBe(true);
        };
        expect.soft(local(say(face.effect)).some(full), why + ' first effect').toBe(true);
        if (card.kind === 'weapon' && card.item) one(words('card.element.' + factsOf(card.item)!.element.toLowerCase()));
        else if (face.element) one(say(face.element));
        const rank = say(face.rankWord!);
        expect.soft(lines(page, rank).filter(t => held.over.includes(t) || inside(t.rect, held.drawn)).length,
          why + ' rank on owner').toBe(1);
        if (mount) {
          const prefix = 'card.mutation.' + mount.id;
          wanted.add(clean(words('card.mutation.stage', { n: mount.stage })));
          wanted.add(clean(words(prefix + '.line')));
          one(words('run.card.mutation_line', { stage: words(prefix + '.name') }));
        }
      }
      for (const value of wanted) expect.soft(extra(value).length, why + ' ' + value).toBe(1);
      for (const [i, other] of faces.entries()) if (i !== read) {
        const facts = [nameOf(other.card.item!), say(other.partner!), ...other.body.slice(1).map(say),
          ...(other.mount ? [say(other.mount.benefit), say(other.mount.stageWord)] : [])];
        for (const value of facts) if (!wanted.has(clean(value)))
          expect.soft(extra(value).length, why + ' foreign ' + value).toBe(0);
      }
      // The touch must not spend or silently replace any displayed charge.
      badges(c, page);
    }
    check(opening, 'first playable return');
    if (active) {
      const changes = h.cards.flatMap((card, i) => cardTold(state, card).mount ? [i] : []);
      expect(changes.length, tag + ' genuine mutation').toBeGreaterThan(0);
      if (!first) expect(changes).toEqual([2]);
      for (const [i, id] of ids.entries()) {
        const p = app.down(id), owner = app.owner();
        expect(owner, tag).toMatchObject({ id, enabled: true });
        c.handRested(delay / 2);
        check(app.draw(), id + ' before threshold');
        expect(app.owner()).toBe(owner);
        c.handRested(delay);
        check(app.draw(), id + ' at threshold', i);
        expect(app.owner()).toBe(owner);
        expect(app.up(p, delay), tag + ' lift ' + id).toBeNull();
        expect(app.owner()).toBeNull();
        check(app.draw(), id + ' released');
      }
      for (const i of [changes[0]!, faces.length]) {
        const id = ids[i]!;
        app.down(id);
        const owner = app.owner();
        expect(owner, tag).toMatchObject({ id, enabled: true });
        c.handRested(delay);
        const shown = app.draw();
        check(shown, id + ' before slide', i);
        const end = centre(target(shown.page, ids[i < faces.length ? faces.length : 0]!));
        expect(app.stays(end)).toBe(false);
        check(app.draw(), id + ' across boundary', i);
        expect(app.owner()).toBe(owner);
        expect(app.up(end, delay)).toBeNull();
        expect(app.owner()).toBeNull();
        check(app.draw(), id + ' slide released');
      }
      // Drain a normal page step without a fresh press. A deferred pick or
      // tool action cannot hide behind the next legitimate tap.
      c.step();
      expect(unchanged(c), tag + ' idle step after lift').toBe(before);
      expect(c.ui().handMoment?.name).toBe('rest');
      pending();
      const idle = app.draw();
      expect(shapes(idle.page), tag + ' next landing').toEqual(geometry);
      expect([app.owner(), c.ui().handOpen, c.ui().handDetail ?? null]).toEqual([null, selected, null]);
      if (inspect) check(idle, 'idle after lift');
    }
    const slot = active ? 2 : 0, id = ids[slot]!;
    function fresh() {
      const p = app.down(id);
      expect(app.owner()).toMatchObject({ id, enabled: true });
      const tap = app.up(p, 0);
      expect(tap?.id, tag).toBe(id);
      expect(app.owner()).toBeNull();
      expect(unchanged(c)).toBe(before);
      pending();
      return c.act(tap!.id, tap!.along);
    }
    if (selected !== null && selected !== slot) {
      expect(fresh(), tag + ' open only').toBe('screen');
      check(app.draw(), 'opened without picking', -1, slot);
    }
    expect(fresh(), tag + ' one fresh pick').toBe('input');
    pending();
    c.step();
    const steps = c.ui().handMoment!.steps!;
    expect(steps > 0 && steps <= handLimit()).toBe(true);
    for (let step = 0; step < steps; step++) {
      expect(hand(c)).toBe(h);
      expect(c.ui().handMoment, tag).toMatchObject({ name: 'choice', by: 'pick', chosen: slot, step, steps });
      pending();
      c.step();
    }
    expect([hand(c), picks(), state.charges], tag).toEqual([null, [...pickBefore, slot], charges]);
    const actual = [...new Set([...prior, ...proof])], due = [...prior, ...keys];
    expect.soft([seen(c), saved()], tag + ' returned words only').toEqual([actual, actual]);
    expect.soft([seen(c), saved()], tag + ' close').toEqual([due, due]);
    if (inspect) expect(saves.account().first_ride, tag).not.toContain('run.card.hint_read_all');
    if (active) return;
  }
}

it('phoneSideways 100 inset H1: seven timed reads then a fresh single tap', () => y1454Contacts(100, 1, false), RIDES_LOOP_MS);
it('phoneSideways 100 unnamed inset H1: seven timed reads then a fresh single tap', () => y1454Contacts(100, 1, true), RIDES_LOOP_MS);
it('phoneSideways 100 inset H2: entered second deal keeps its seven read owners through lift', () => y1454Contacts(100, 2, false), RIDES_LOOP_MS);
it('phoneSideways 100 unnamed inset H2: entered second deal keeps its seven read owners through lift', () => y1454Contacts(100, 2, true), RIDES_LOOP_MS);
it('phoneSideways 125 inset H2: seven holds after both lessons were earned, then open and pick', () => y1454Contacts(125, 2, false), RIDES_LOOP_MS);
it('phoneSideways 125 unnamed inset H2: seven holds after both lessons were earned, then open and pick', () => y1454Contacts(125, 2, true), RIDES_LOOP_MS);
it('phoneSideways 150 inset H1: seven holds leave selection and FIRST pending', () => y1454Contacts(150, 1, false), RIDES_LOOP_MS);
it('phoneSideways 150 unnamed inset H1: seven holds leave selection and FIRST pending', () => y1454Contacts(150, 1, true), RIDES_LOOP_MS);
it('phoneSideways 150 inset H2: seven holds disclose Longbow before the fresh open and pick', () => y1454Contacts(150, 2, false), RIDES_LOOP_MS);
it('phoneSideways 150 unnamed inset H2: seven holds disclose Longbow before the fresh open and pick', () => y1454Contacts(150, 2, true), RIDES_LOOP_MS);

it('phoneSideways 125: an attempted inset pair with a null return earns neither lesson on close',
  () => y1345Sideways(125, true), RIDES_LOOP_MS);

// A matching picture alone cannot show the client consulted its publication.
// Fresh ride per counterfactual: both ordinary fallback and H2/100 retirement
// can stick for the visit. Never poison an entrance or an earned prior pick.
async function y1478Probe(size: Y1468Size, deal: 1 | 2, stale: 1 | 2) {
  await widths();
  const f = 'sideways_phone', win = windowOf('phoneSideways'), forms = formsOf();
  const saves = createSaves({ door: memoryDoor(new Map<string, string>()) });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  const c = createCore({ window: win, seed: SEED, saves, forms: forms.state, handMoment: true });
  c.setTextSize(size);
  const saved = () => saves.account().first_ride.filter(k => lessons.includes(k));
  const title = composed(c), ride = target(title, 'menu.title.ride'), at = centre(ride);
  expect(under(title, at)).toBe(ride);
  expect(c.pressed(at)).toBe(true);
  c.setRideDevice('touch');
  expect(c.act(ride.id, (at.x - ride.drawn.x) / ride.drawn.width)).toBe('screen');
  await forms.hold(f, size, true);
  const ready = () => forms.state(f, size) === 'held' && !widthsOwed();
  expect(ready()).toBe(true);
  c.landAnswer(true);
  const state = c.state()!;
  for (const n of [1, 2] as const) {
    advance(c, () => !!hand(c), n === 2);
    const h = hand(c)!;
    expect(h).toMatchObject({ handNo: n, op: 1, level: n + 1 });
    expect(c.ui().handMoment?.name).toBe('entrance');
    expect(state.run.gateTick).toBeLessThan(h.inputFrom);
    const app = y1345Glass(c, () => ready() && hand(c) === h);
    app.draw();
    settled(c);
    const prior = n === 1 ? [] : size === 125 ? lessons : [FIRST_CARD];
    expect([seen(c), saved(), c.handSubmittedPair()]).toEqual([prior, prior, false]);
    const reference = y1468Native(c.layout(), size, n);
    if (n !== deal) {
      const { page, laid, frame } = app.draw();
      expect(frame).not.toBeNull();
      y1468Ink(reference, page, laid, 'earned predecessor');
      const first = page.controls.filter(t => !t.unseen && t.name !== PANE && t.id === 'card:0');
      expect(first).toHaveLength(1);
      const tap = app.tapRow(first[0]!);
      expect(tap?.id).toBe('card:0');
      expect(c.act(tap!.id, tap!.along)).toBe('input');
      advance(c, () => !hand(c));
      continue;
    }
    const held = () => [HAND_MOMENTS.first, HAND_MOMENTS.second].map(m => loadedLayout('teach_captions', m, f, size));
    const stamp = JSON.stringify(held()), before = unchanged(c);
    const book = y1468Books[stale - 1]![size], original = book.op;
    expect(original).toBe(1);
    // Synchronous, no user input or submission. No publication oracle runs
    // while stale. Restore even if binding, preparation or an assertion throws.
    const probe = () => {
      try {
        book.op = 2;
        expect(book.op).toBe(2);
        return app.prepareOnly();
      } finally {
        book.op = original;
        expect(JSON.stringify(y1468Books) === y1468Original).toBe(true);
      }
    };
    const { page, laid, frame } = probe();
    expect(JSON.stringify(held()) === stamp).toBe(true);
    expect([unchanged(c), saved(), c.handSubmittedPair()]).toEqual([before, prior, false]);
    const rows = [0, 1, 2].map(i => {
      const found = page.controls.filter(t => !t.unseen && t.name !== PANE && t.id === 'card:' + i);
      expect(found).toHaveLength(1);
      return found[0]!.drawn;
    });
    const [a, b, d] = [rows[0]!, rows[1]!, rows[2]!] as const;
    expect(rows.every(r => r.width > 0 && r.height > 0)).toBe(true);
    if (stale === n) {
      // Require actual ordinary rows, not just an exception or missing text.
      // H2/125 has NO plate in the good picture either.
      expect(a.x === b.x && b.x === d.x && foot(a) <= b.y && foot(b) <= d.y).toBe(true);
    } else {
      expect(a.y === b.y && b.y === d.y && right(a) <= b.x && right(b) <= d.x).toBe(true);
      expect(frame).not.toBeNull();
      expect(laid.text_scale).toBe(size / 100);
      y1468Ink(reference, page, laid, 'unrelated publication stale');
      for (const { plate } of platesOf(laid.elements).filter(p => !p.plate.hidden)) {
        expect(plate.role).toBe('read');
        for (const item of [plate, ...plate.children!]) {
          expect([item.control, item.pin, item.clip, item.text]).toEqual([undefined, undefined, undefined, undefined]);
        }
      }
      for (const key of reference.keys) {
        expect(lines(page, words(key))[0]!.sizePx).toBeGreaterThanOrEqual(16 * size / 100 * 3);
      }
    }
    return;
  }
  throw Error('Target hand not reached');
}

it('inset publication 100 H1 with stale H1',
  () => y1478Probe(100, 1, 1), RIDES_LOOP_MS);
it('inset publication 100 H1 with stale H2',
  () => y1478Probe(100, 1, 2), RIDES_LOOP_MS);
it('inset publication 100 H2 with stale H1',
  () => y1478Probe(100, 2, 1), RIDES_LOOP_MS);
it('inset publication 100 H2 with stale H2',
  () => y1478Probe(100, 2, 2), RIDES_LOOP_MS);
it('inset publication 125 H1 with stale H1',
  () => y1478Probe(125, 1, 1), RIDES_LOOP_MS);
it('inset publication 125 H1 with stale H2',
  () => y1478Probe(125, 1, 2), RIDES_LOOP_MS);
it('inset publication 125 H2 with stale H1',
  () => y1478Probe(125, 2, 1), RIDES_LOOP_MS);
it('inset publication 125 H2 with stale H2',
  () => y1478Probe(125, 2, 2), RIDES_LOOP_MS);
it('inset publication 150 H1 with stale H1',
  () => y1478Probe(150, 1, 1), RIDES_LOOP_MS);
it('inset publication 150 H1 with stale H2',
  () => y1478Probe(150, 1, 2), RIDES_LOOP_MS);
it('inset publication 150 H2 with stale H1',
  () => y1478Probe(150, 2, 1), RIDES_LOOP_MS);
it('inset publication 150 H2 with stale H2',
  () => y1478Probe(150, 2, 2), RIDES_LOOP_MS);

// 037:15, 038:3/5. A returned detail may replace the ordinary hint, never a due lesson.
it('phoneSideways 125 inset H2: after both lessons the shaded touch hint returns on every lift with or without a window name', async () => {
  const rested = new Set<boolean>();
  for (const unnamed of [false, true]) await y1454Contacts(125, 2, unnamed, (page, c, at, full, reads) => {
    const key = 'run.card.hint_read_all', hits = lines(page, words(key));
    expect(seen(c), at).toEqual(lessons);
    expect(c.ui().lessonsSeen, at).not.toContain(key);
    if (!c.ui().handDetail) rested.add(unnamed);
    const { safe, pxPerUnit, family } = c.layout();
    const pt = pxPerUnit * unitsPerPt(family), tol = inputs.rule.within_pt * pt;
    const mid = (r: Rect) => r.x + r.width / 2;
    const parts = (items: Item[], ...ids: string[]) => items.filter(i =>
      i.kind === 'rect' && i.alpha > 0 && !i.clip && i.piece && ids.includes(i.piece.part));
    const edge = (i: Item, top: boolean) => {
      if (i.kind !== 'rect' || !i.piece) throw Error(at);
      const art = lay(COMMITTED, i.piece, i.rect);
      const trim = paintedClear(art, i.rect, clearOf(COMMITTED, i.piece, i.rect) ?? (art.kind === 'slices'
        ? { kind: 'plate', left: art.cut.left * art.scale, right: art.cut.right * art.scale } : { kind: 'piece' }))?.paint;
      return !trim ? NaN : top ? i.rect.y + trim.top : foot(i.rect) - trim.foot;
    };
    const title = lines(page, words('run.card.title'));
    const level = lines(page, words('run.hud.level', { run_level: c.state()!.xp.level }));
    const pills = parts(page.items, 'pill.dark').filter(i => level.some(t => inside(t.rect, i.rect)));
    const counts = parts(page.items, 'badge.count', 'badge.count.wide');
    const gear = parts(page.items, 'slot.hud', 'slot.hud.final');
    const cards = [0, 1, 2].map(i => target(page, 'card:' + i));
    const tags = cards.flatMap(t => parts(t.over, 'pill.dark.plain', 'ribbon.card'));
    const win = c.window(), pos = (i: Item) => page.items.indexOf(i);
    const dims = page.items.filter(i => i.kind === 'rect' && i.fill?.alpha === 1 - settingNumber('level_up_field_light')
      && i.rect.width === win.width && i.rect.height === win.height);
    const xp = parts(page.items, 'bar.xp.track');
    expect([title.length, level.length, pills.length, counts.length, gear.length, dims.length, xp.length], at)
      .toEqual([1, 2, 1, 4, 12, 1, 1]);
    // The same words belong to the carried HUD and to the earned heading, on opposite sides of the dim.
    const dim = pos(dims[0]!), pill = pills[0]!, hud = level[0]!, earned = level[1]!;
    expect(pos(xp[0]!) < dim && gear.every(i => pos(i) > dim) && pos(hud) < dim && dim < pos(title[0]!)
      && pos(title[0]!) < pos(pill) && pos(pill) < pos(earned), at + ' level layers').toBe(true);
    const homes = layoutFile('hud', 'hud_wave', family, c.store.textSizePct() / 100).elements
      .filter(e => !e.hidden && e.pin && e.text_key === 'run.hud.level');
    expect(homes, at + ' pinned HUD level').toHaveLength(1);
    const [x, hudTop, width, height] = homes[0]!.box!;
    const home = pinnedRect(c.layout(), { x, y: hudTop, width, height }, homes[0]!.pin as Parameters<typeof pinnedRect>[2]);
    expect(meets(hud.rect, home) && !meets(home, pill.rect) && !meets(hud.rect, pill.rect)
      && inside(earned.rect, pill.rect) && !meets(earned.rect, hud.rect), at + ' distinct level owners').toBe(true);
    if (c.ui().handDetail && !hits.length) return;
    expect.soft(hits.length, at + ' ' + key).toBe(1);
    if (hits.length !== 1) return;
    const hint = hits[0]!, { rect, sizePx, weight } = hint;
    expect(tags.length, at).toBeGreaterThan(0);
    expect(full(hint) && hint.align === 'center' && !hint.icon && hint.alpha * hint.color.alpha === 1, at).toBe(true);
    const [r, g, b, alpha] = inputs.picks.shade_fill.slice(5, -1).split(',').map(Number);
    const shades = page.items.slice(0, page.items.indexOf(hint)).filter(i => i.kind === 'rect' && !i.clip
      && !i.piece && !i.art && i.fill?.color === r! * 65536 + g! * 256 + b! && i.fill.alpha * i.alpha === alpha
      && inside(rect, i.rect) && inside(i.rect, safe));
    expect(shades.length, at + ' own shade').toBe(1);
    const shade = shades[0]!.rect, floor = edge(pills[0]!, false);
    expect(reads.some(box => meets(box, shade)), at + ' shared with detail').toBe(false);
    const crown = Math.min(...tags.map(i => edge(i, true)), ...cards.map(t => t.drawn.y));
    const guard = inputs.rule.rows_clear_pt * pt;
    expect(crown - Math.max(...gear.map(i => edge(i, false))), at).toBeGreaterThanOrEqual(guard);
    const left = Math.max(mid(safe) - shade.width / 2, ...gear.filter(i => i.rect.y < foot(shade)
      && foot(i.rect) > shade.y).map(i => right(i.rect) + guard));
    expect(Math.abs(shade.x - left) <= tol && Math.abs(mid(rect) - mid(shade)) <= tol, at + ' centred').toBe(true);
    expect(floor < shade.y && foot(shade) < crown && !page.items.filter(ink).some(i =>
      i !== hint && meets(i.rect, shade)) && !gear.some(i => meets(i.rect, shade)), at + ' separate lane').toBe(true);
    const caps = capsOf(sizePx, weight), stems = stemRows(sizePx, weight), rows = hint.told ?? [hint.text];
    if (!caps || !stems) throw Error(at);
    const pitch = sizePx * Math.max(1, hint.lineHeight);
    const y = rect.y + (rect.height - rows.length * pitch) * (hint.valign === 'top' ? 0 : hint.valign === 'bottom' ? 1 : .5);
    const tops = rows.map((s, j) => {
      const base = rows.length === 1 && (hint.ink || hint.caps) ? inkRow(rect, caps, 0, 1)
        : lineBase({ ...hint, rect: { ...rect, y: y + j * pitch, height: pitch } }, 1);
      if (base === null) throw Error(at);
      const baseline = base - (hint.lift ?? 0), top = baseline - stems;
      expect(top >= shade.y && tailRow(baseline, hangOf(s, sizePx, weight) ?? 0) + 1 <= foot(shade), at).toBe(true);
      return top;
    });
    const upper = Math.min(...tops) - floor;
    const lower = Math.min(...counts.map(i => edge(i, true))) - Math.max(...cards.map(t => foot(t.drawn)));
    expect(Math.min(upper, lower) > 0 && Math.abs(upper - lower) <= tol,
      at + ' ink gaps ' + JSON.stringify({ upper, lower })).toBe(true);
  });
  expect(rested.size).toBe(2);
}, RIDES_LOOP_MS);

// 037 §§6,12. A quick pick takes its art from the submitted card, not the
// passive ring. Follow Portico through release; never call a flight binder.
async function pc125QuickDeparture(calm: boolean, probe?: 'rapid' | 'relic') {
  const relic = probe === 'relic', chosen = relic ? 2 : 1;
  const size = 125, code = relic ? 'Digit3' : 'Digit2', forms = formsOf();
  const item = relic ? 'relic_trolls_heart' : 'blight_curse';
  await forms.hold(family, size);
  const c = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true, forms: forms.state });
  c.setTextSize(size);
  if (calm) c.setReduceMotion('on');
  c.setAttached({ keyboard: true, controller: false });
  c.setRideDevice('keys');
  c.act('menu.title.ride');
  const focus = new Focus(), lifts = new LiftChoice(), rail = handSconce(true);
  const picks = () => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
  const deal = () => handPressKey(c.screen(), c.state()!.run.overlay);
  earn(c, 1);
  const state = c.state()!, h = hand(c)!, layout = c.layout(), tick = state.clock.tick;
  const charges = structuredClone(state.charges), original = unchanged(c);
  expect(h.cards.map(k => k.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  const prior = structuredClone(c.replay()!.inputs);
  expect(h.cards[chosen]).toMatchObject({ kind: relic ? 'relic' : 'weapon', item, isNew: true, rank: 1 });
  expect(state.build.relics).toHaveLength(0);
  expect(state.build.weapons.map(w => w.item)).toEqual(['greatsword']);
  expect([picks(), seen(c), c.handSubmittedPair(), c.ui().handFocus ?? null]).toEqual([[], [], false, null]);
  expect(layout).toMatchObject({ family, widthPx: 1920, heightPx: 1080, pxPerUnit: 1 });
  const host: { page: Composed | null; frame: HandFrame | null; key: string; owner: boolean } =
    { page: null, frame: null, key: '', owner: false };

  function install() {
    const screen = c.screen(), ui = c.ui(), view = c.view(), flashing = c.flashing();
    expect(screen).toMatchObject(HAND_STANDARD);
    const get = (id: string, m: string) => loadedLayout(id, m, family, size);
    const sibling = (m: string) => get(screen.id, m);
    const source = sibling(formMoment(screen.id, screen.moment!, family, size))!;
    const room = roomUnderBanner(screen.id, source, screen.moment, c.banner(), sibling);
    expect(room.file).toBe(source);
    const file = bound(screen.id, source, state, ui, !c.fixed(), room.sibling, view, flashing);
    const carried = overRide(underBanner(screen.id, c.saveStands(), file, get)!);
    const options: ComposeOptions = { overScene: true, words, nameOf, deviceScale: c.window().deviceScale,
      scroll: {}, shut: c.shut, cut: p => COMMITTED.parts[p] !== undefined,
      well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, a) => iconWidth(COMMITTED, p, a) };
    // Like game.ts, clear tests live ownership, not whether the hand is at rest.
    const clear = () => c.state() === state && c.ui() === ui && c.layout() === layout && hand(c) === h
      && c.screen().id === screen.id && c.screen().moment === screen.moment && !c.fixed() && !c.halted()
      && !c.holding() && !c.asking() && !c.banner() && !c.fading() && !state.run.pause && !state.run.frozen
      && !state.run.end && !ui.controllerLost && c.store.textSizePct() === size && forms.state(family, size) === 'held';
    expect(clear() && ui.lesson?.device === 'keys').toBe(true);
    const command = () => ({ page: host.page, frame: host.frame, focus, lifts, codes: lifts.sources(),
      controls: host.page?.controls ?? [], priorScreen: host.page ? screen.id : null,
      openingClear: !host.owner && widthsOwed() === null, clear: clear(), mixed: false, lastDevice: 'keys' as const });
    const keyOf = (f: LayoutFile) => JSON.stringify([screen, false, layout, size, options.scroll, c.saveStands(), f.elements]);
    const offers: ReturnType<typeof rail.propose>[] = [];
    const laid = handPortico({ core: c, screen, layout, room, carried, state, ui, view, flashing,
      options, contact: null, keyboard: () => ({ lastDevice: 'keys', mixed: false }) }, r => {
      const plan = rail.propose(r.carried, { ...r, facts: r.ui, command }, keyOf);
      offers.push(plan);
      return plan?.laid ?? null;
    });
    const leaving = ui.handMoment?.name === 'choice', plan = offers[0];
    expect(offers).toHaveLength(leaving ? 0 : 1);
    expect(!!plan).toBe(!leaving);
    expect(laid).not.toBe(carried);
    if (!plan) { rail.clear(); host.owner = false; }
    const key = plan?.key ?? keyOf(laid), seal = plan?.seal ?? c.prepareHand(source, laid);
    if (!host.page || host.key !== key || !(seal ? host.frame?.current(source, host.page) : !host.frame)) {
      const page = compose(laid, layout, options), frame = seal?.(page) ?? null;
      Object.assign(host, { page, frame, key, owner: !!plan && !!frame });
    }
    expect(host.owner).toBe(!leaving);
    return { page: host.page!, frame: host.frame, source, laid, clear, leaving };
  }

  function show() {
    const { page, frame, source, laid, clear, leaving } = install();
    focus.sees(c.screen());
    const ring = focus.on(c.screen(), page.controls);
    const drawn: Composed[] = [];
    const render = (p: Composed) => { drawn.push(p); return p; };
    if (!leaving) expect(ring).toBe('card:0');
    expect(frame?.current(source, page) ?? false).toBe(!leaving);
    if (frame) frame.submit(page, { visible: clear, render });
    else render(page);
    expect(frame?.current(source, page) ?? false).toBe(!leaving);
    if (!leaving) expect(c.handSubmittedPair()).toBe(true);
    expect(drawn).toHaveLength(1);
    expect(drawn[0]).toBe(page);
    expect(unchanged(c)).toBe(original);
    expect(state.clock.tick).toBe(tick);
    const plates = platesOf(laid.elements);
    expect(plates.flatMap(p => p.lines.map(l => l.text_key))).toEqual(lessons);
    expect(c.handSubmittedPair()).toBe(true);
    const capsules = page.items.filter(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part === 'plate.lesson');
    expect(capsules).toHaveLength(2);
    if (leaving) {
      expect(plates.every(p => p.lines.every(l => l.depth === undefined))).toBe(true);
      expect(laid.elements.some(k => k.name === 'detail strip')).toBe(false);
      expect(laid.elements.some(k => k.name === 'head plate')).toBe(true);
    }
    const labels = lessons.map(k => {
      const visible = lines(page, words(k));
      expect(visible).toHaveLength(1);
      return visible[0]!.rect;
    });
    const pictures = page.items.filter((i): i is Exclude<Item, { kind: 'text' }> => i.kind !== 'text');
    const hud = pictures.filter(i => i.piece && ['slot.hud', 'slot.hud.final', 'bar.xp.track'].includes(i.piece.part));
    const gear = laid.elements.filter(k => /^(weapon|relic) slot \d+$/.test(k.name));
    const rows = laid.elements.filter(k => k.role === 'row' && k.name.startsWith('card '));
    const cues = laid.elements.filter(k => / (in flight|slot lit)$/.test(k.name));
    if (!leaving) {
      expect(cues).toHaveLength(0);
      expect(pictures.filter(i => i.art && i.fill?.alpha === 0)).toHaveLength(0);
    }
    return { page, frame, source, labels, pictures, hud, gear, rows, cues, capsules };
  }

  const cold = show();
  c.handFocus(target(cold.page, 'card:0'));
  c.step();
  expect(c.ui().handFocus).toEqual({ card: 0 });
  const passive = show();
  expect(c.pressed()).toBe(true);
  c.setRideDevice('keys');
  const intent = keyIntent(code, 'hand', false, c.bindings());
  if (intent?.kind !== 'quick' || intent.position !== chosen) throw new Error('Missing quick pick ' + code);
  const down = install();
  expect(down.page).toBe(passive.page);
  expect(down.frame).toBe(passive.frame);
  const card = target(down.page, 'card:' + intent.position);
  expect([card.enabled, card.name]).toEqual([true, 'card ' + item]);
  c.handFocus(card);
  c.handFocus(target(down.page, 'card:0'));
  expect(rail.land(code, card.id, down.page, down.frame)).toBe(card.id);
  lifts.press(code, card.id, deal());
  // liftOf refreshes before lift. No show/submit between rapid down and up:
  // take the oracle from the last visibly returned page, not the new seal.
  const held = probe === 'rapid' ? passive : show(), up = install();
  if (probe === 'rapid') {
    expect(up.frame).not.toBe(passive.frame);
    expect(up.frame?.current(up.source, up.page)).toBe(true);
    expect(shapes(up.page)).toEqual(shapes(passive.page));
    expect(unchanged(c)).toBe(original);
  } else {
    expect(up.page).toBe(held.page);
    expect(up.frame).toBe(held.frame);
  }
  expect(c.ui().handFocus).toEqual({ card: 0 });
  const address = itemAddress(item);
  const primary = h.cards.map(k => itemAddress(k.item!));
  expect(held.gear).toHaveLength(12);
  expect(held.rows.map(r => r.name)).toEqual(h.cards.map(k => 'card ' + k.item));
  const art = held.pictures.filter(i => i.art?.address === address);
  expect(art).toHaveLength(1);
  const start = art[0]!.rect;
  expect(art[0]!.alpha > 0 && inside(start, target(held.page, card.id).drawn)).toBe(true);
  const slots = held.source.elements.filter(e => e.name === (relic ? 'relic slot 1' : 'weapon slot 2'));
  expect(slots).toHaveLength(1);
  const [x, y, width, height] = slots[0]!.box! as [number, number, number, number];
  const end = pinnedRect(layout, { x, y, width, height }, 'top_left');
  expect(held.hud.filter(i => i.piece?.part === 'slot.hud')).toHaveLength(12);
  expect(held.hud.filter(i => i.piece?.part === 'bar.xp.track')).toHaveLength(1);
  expect(held.hud.filter(i => i.piece?.part === 'slot.hud' && i.alpha > 0).map(i => i.rect)).toContainEqual(end);
  expect(held.pictures.some(i => i.art && inside(i.rect, end))).toBe(false);
  // The two files supply boxes, never the sample item's identity.
  const field = layoutFile('hud', 'hud_wave', family, size / 100);
  expect(field).toMatchObject({ shape: family, text_scale: 1.25 });
  const slot = slots[0]!, home = field.elements.filter(e => e.name === slot.name);
  expect(home).toHaveLength(1);
  for (const base of [slot, home[0]!]) {
    expect(base).toMatchObject({ part: 'slot.hud', pin: 'top_left', box: relic ? [20, 207, 72, 72] : [98, 126, 72, 72] });
    const inset = base.children!.filter(e => e.name === slot.name + ' art');
    expect(inset.map(e => [e.fit, e.box])).toEqual([['contain', [6, 6, 60, 60]]]);
  }
  // The plate owns the rim and light. Only its field art child receives the flight.
  const child = home[0]!.children!.find(e => e.name === slot.name + ' art')!;
  const [dx, dy, artW, artH] = child.box! as [number, number, number, number];
  const native = pinnedRect(layout, { x: x + dx, y: y + dy, width: artW, height: artH }, 'top_left');
  const whole = (i: Item) => i.alpha === 1 && inside(i.rect, layout.safe) && (!i.clip || inside(i.rect, i.clip));
  const inSlot = (pictures: typeof held.pictures) => pictures.filter(i => i.art && meets(i.rect, end));
  function arrived(pictures: typeof held.pictures, at: string) {
    const plates = pictures.filter(i => i.piece?.part === 'slot.hud' && meets(i.rect, end));
    expect(plates.map(i => [i.rect, whole(i)]), at).toEqual([[end, true]]);
    // Inspect every overlapping picture, not just matches for the chosen address.
    const all = inSlot(pictures);
    expect(all, at).toHaveLength(1);
    const icon = all[0]!;
    expect(pictures.indexOf(icon), at).toBeGreaterThan(pictures.indexOf(plates[0]!));
    expect([icon.art, icon.rect, whole(icon)], at).toEqual([{ address, fit: 'contain', darken: 0 }, native, true]);
    return icon;
  }
  expect(lifts.lift(code, deal())).toBe(card.id);
  rail.clear();
  host.owner = false;
  expect(c.pressed()).toBe(true);
  const on = target(up.page, card.id);
  expect(on.enabled).toBe(true);
  c.handFocus(on);
  lifts.clear();
  focus.press(c.screen(), on.id);
  expect(c.act(on.id)).toBe('input');
  c.step();

  // P18: round the combined endpoint, not a separate duration.
  const hz = settingNumber('sim_step_hz'), ticks = (s: number) => Math.ceil(Math.round(s * 1000) * hz / 1000);
  const steps = ticks(settingNumber('level_up_choice_s')), pulse = ticks(settingNumber('level_up_choice_pulse_s'));
  const wait = settingNumber('level_up_choice_fly_from_s'), first = ticks(wait);
  const stop = ticks(wait + settingNumber('level_up_choice_fly_s'));
  expect(0 < first && first < stop && stop < steps && steps <= handLimit()).toBe(true);
  expect([first, stop, steps]).toEqual([8, 23, 24]);
  const gold = detailStyles.focus_ring, frames: number[] = [], rings: number[] = [];
  const expected: number[] = [], actual: unknown[] = [], wanted: unknown[] = [];
  const tail: Rect[] = [];
  const round = (r: Rect) => [r.x, r.y, r.width, r.height].map(v => Math.round(v * 10000));
  for (let step = 0; step < steps; step++) {
    const m = c.ui().handMoment!, at = 'PC125 ' + code + ' choice ' + step;
    expect(m, at).toMatchObject({ name: 'choice', step, steps, by: 'pick', chosen });
    const t = !calm && step >= first && step < stop ? (step - first) / (stop - first) : null;
    const beat = !calm && step < pulse ? step / pulse : null;
    expect([m.parts.flight, m.parts.slotLit, m.parts.cards.map(k => k.pulse)], at)
      .toEqual([t, calm, relic ? [null, null, beat] : [null, beat, null]]);
    const f = show();
    expect(f.source).toBe(held.source);
    expect(f.labels, at).toEqual(held.labels);
    expect(f.capsules, at).toEqual(held.capsules);
    expect(f.hud, at).toEqual(held.hud);
    expect(f.gear, at).toEqual(held.gear);
    expect(f.rows.map(r => r.name), at).toEqual(held.rows.map(r => r.name));
    const w = f.rows[chosen]!.box![2]!, base = held.rows[chosen]!.box![2]!;
    if (beat !== null && beat > 0) expect(w, at).toBeGreaterThan(base);
    else if (beat === null) expect(w, at).toBe(base);

    // A child picture has a backing plate; a free picture does not. Count
    // both, including the coincident first flight and any extra wrong art.
    // Only the final normal interval may carry an independent still. Validate
    // it before separating that one object from flight and card inventories.
    const settled = !calm && step === stop ? arrived(f.pictures, at) : null;
    expect(f.pictures.filter(i => i.piece?.part.startsWith('pips') && meets(i.rect, end)), at).toEqual([]);
    const free = f.pictures.filter(i => i !== settled && i.art && i.fill?.alpha === 0);
    if (!settled) expect(inSlot(f.pictures), at).toEqual(t === null ? [] : inSlot(free));
    const stroke = f.pictures.filter(i => !i.piece && i.stroke?.color === parseInt(gold.gold.slice(1), 16)
      && i.strokeW === gold.gold_w && held.hud.some(k => inside(i.rect, k.rect)));
    frames.push(...free.map(() => step));
    rings.push(...stroke.map(() => step));
    const cues = f.cues.map(k => k.name.endsWith(' in flight') ? 'flight' : 'lit');
    const onCards = f.pictures.filter(i => i !== settled && i.art && i.alpha > 0 && !free.includes(i));
    const light = 1 - (calm ? Math.min(step / 9, 1) : Math.max(0, step - 12) / 12);
    expect(m.parts.cards[chosen]!.light, at).toBe(light);
    expect(onCards.filter(i => i.art?.address === address).map(i => i.alpha), at).toEqual(light > 0 ? [light] : []);
    expect(onCards.filter(i => i.art?.address === address).map(i => round(i.rect)), at)
      .toEqual(m.parts.cards[chosen]!.light > 0 ? [round(start)] : []);
    const copies = m.parts.cards.map((p, i) => Number(p.light > 0) + Number(i === chosen && (t !== null || (!calm && step === stop))));
    actual.push({ step, cues,
      copies: primary.map(a => f.pictures.filter(i => i.art?.address === a && i.alpha > 0).length),
      fly: free.map(i => [i.art!.address, whole(i), round(i.rect)]),
      lit: stroke.map(i => [i.stroke!.alpha, whole(i), i.rect]) });
    const k = t === null ? 0 : t * t * (3 - 2 * t);
    const mix = (a: number, b: number) => a + k * (b - a);
    const box = { x: mix(start.x, native.x), y: mix(start.y, native.y),
      width: mix(start.width, native.width), height: mix(start.height, native.height) };
    if (t !== null) {
      expected.push(step);
      expect(free, at).toHaveLength(1);
      const moving = free[0]!.rect;
      expect(free[0]!.art?.fit, at).toBe('contain');
      if (step === first) expect(moving, at).toEqual(start);
      // Shrink the picture, not the path: its centre still targets the plate centre.
      expect(moving.x + moving.width / 2, at).toBeCloseTo(mix(start.x + start.width / 2, end.x + end.width / 2), 4);
      expect(moving.y + moving.height / 2, at).toBeCloseTo(mix(start.y + start.height / 2, end.y + end.height / 2), 4);
      if (step >= stop - 2) tail.push({ ...moving });
    }
    if (settled) tail.push({ ...settled.rect });
    wanted.push({ step, cues: calm ? ['lit'] : t === null ? [] : ['flight'], copies,
      fly: t === null ? [] : [[address, true, round(box)]], lit: calm ? [[1, true, end]] : [] });
    c.step();
  }
  expect(hand(c)).toBeNull();
  const spent = () => [picks(), seen(c), state.charges, state.build.weapons.map(w => [w.item, w.rank]),
    state.build.relics.map(r => [r.item, r.rank]), c.replay()!.inputs.filter(i => i.type !== 'pick')];
  const once = [[chosen], lessons, charges, relic ? [['greatsword', 1]] : [['greatsword', 1], [item, 1]],
    relic ? [[item, 1]] : [], prior];
  expect(spent()).toEqual(once);
  // First committed field page, before even one more tick, including calm.
  const screen = c.screen();
  expect(screen).toMatchObject({ id: 'hud', moment: 'hud_wave' });
  expect(c.state()).toBe(state);
  expect(c.layout()).toEqual(layout);
  expect(c.store.textSizePct()).toBe(size);
  const boundField = bound(screen.id, field, state, c.ui(), !c.fixed(), undefined, c.view(), c.flashing());
  const page = compose(boundField, c.layout(), { overScene: true, words, nameOf, deviceScale: c.window().deviceScale,
    scroll: {}, shut: c.shut, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, a) => iconWidth(COMMITTED, p, a) });
  const pictures = page.items.filter((i): i is Exclude<Item, { kind: 'text' }> => i.kind !== 'text');
  const equipped = arrived(pictures, 'PC125 ' + code + ' first field HUD');
  expect(pictures.filter(i => i.art?.address === address)).toEqual([equipped]);
  c.step();
  expect(spent()).toEqual(once);
  expect(frames, 'one composed flight per scheduled choice step').toEqual(expected);
  expect(rings, 'only Reduce Motion lights the slot').toEqual(calm ? Array.from({ length: steps }, (_, i) => i) : []);
  if (!calm) {
    // Independent of the interpolation oracle: the final size change must
    // decelerate into the still, never jump as the moving layer disappears.
    expect(tail).toHaveLength(3);
    expect(tail[2]).toEqual(equipped.rect);
    for (const axis of ['width', 'height'] as const) {
      const delta = Math.abs(tail[2]![axis] - tail[1]![axis]);
      expect(delta, code + ' final flight → still ' + axis).toBeLessThanOrEqual(Math.abs(tail[1]![axis] - tail[0]![axis]));
    }
  }
  expect(actual).toEqual(wanted);
}

it('PC125 Digit2: Blight Curse pulses then flies once to weapon slot 2, not the passive Lance',
  () => pc125QuickDeparture(false), RIDES_LOOP_MS);
it('PC125 Digit2 Reduce Motion: only the second weapon slot lights throughout choice',
  () => pc125QuickDeparture(true), RIDES_LOOP_MS);

it('PC125 rapid Digit2: Blight Curse flies from the submitted passive page without a held paint',
  () => pc125QuickDeparture(false, 'rapid'), RIDES_LOOP_MS);
it('PC125 Digit3: Troll’s Heart flies to relic slot 1 and commits one pick at close',
  () => pc125QuickDeparture(false, 'relic'), RIDES_LOOP_MS);

// Mouse Face does not set a RideDevice: 'keys' is the lesson vocabulary,
// NOT the last input. Use the presenter binding, not the reference page or
// pcSurface.install (which supplies keyboard ownership). This synchronous
// test exercises the PC projection boundary, not game.ts's outer dispatch,
// DOM event delivery, texture readiness or a GPU.
import { faceBearing, faceTold } from '../../src/app/inputs/face';
import { mouseRamp } from '../../src/app/inputs/mouse';
import { PointerVoice } from '../../src/app/inputs/pointer-voice';
import { reachTold } from '../../src/app/inputs/pointer-column';
import { handBalcony } from '../../src/ui/binders/g2/hand-balcony';
import { guildHand } from '../../src/ui/binders/g2/hand-guild';

async function mouseDesk(width: number, height: number, parked: boolean, inset = 0, deviceScale = 1, hidden = 0) {
  await widths();
  expect(COMMITTED_FAULTS).toEqual([]);
  const win = { name: null, width, height, deviceScale, touch: false,
    insets: { top: 0, right: 0, bottom: 0, left: inset } };
  const saves = createSaves({ door: memoryDoor(new Map<string, string>()) }), forms = formsOf();
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  const saved = () => saves.account().first_ride.filter(k => lessons.includes(k));
  const c = createCore({ window: win, seed: SEED, saves, forms: forms.state, handMoment: true });
  c.setTextSize(pct);
  expect(c.store.setting('mouse_control_mode')).toBe('face');
  const focus = new Focus(), lifts = new LiftChoice(), rail = handSconce(true), taps = new TapWatch();
  const mouse = { pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0 };
  const down = { ...mouse, type: 'pointerdown', buttons: 1 }, up = { ...mouse, type: 'pointerup', buttons: 0 };
  const title = composed(c), ride = target(title, 'menu.title.ride'), start = centre(ride);
  expect([c.screen().id, ride.enabled, under(title, start)]).toEqual(['title', true, ride]);
  let asked = 0;
  c.onLandAsk = () => { asked++; };
  expect(c.pressed()).toBe(true);
  focus.press(c.screen(), ride.id);
  c.act(ride.id, (start.x - ride.drawn.x) / ride.drawn.width);
  expect([asked, c.asking(), c.state(), saved()]).toEqual([1, true, null, []]);
  await forms.hold(family, pct, true);
  c.landAnswer(true);
  const state = c.state()!, layout = c.layout();
  expect(c.window()).toEqual(win);
  expect(layout).toMatchObject({ family, widthPx: width, heightPx: height, insetsPx: win.insets,
    safe: { x: inset, y: 0, width: width - inset, height } });
  expect([state.meta.start.firstRun, state.xp.level, hand(c), c.store.textSizePct()]).toEqual([true, 1, null, pct]);
  const field = { x: 173 * width / 960, y: 320 * height / 540 };
  const voice = new PointerVoice();
  const deadL = mouseRamp(c.data).deadzoneL;
  const tell = (at: typeof start) => voice.step({ live: true, at, out: false, touched: false, padUsed: false,
    deadPx: deadL * width / state.view.w });
  if (parked) {
    expect(tell(start)).toBeNull();
    c.step();
    expect(tell(field)).toEqual(field);
  }
  function earnAtRest() {
    // One stationary reach on the field. No steering, injected XP or synthetic hand.
    if (parked) {
      const mount = state.rider.pos;
      const reach = reachTold(voice, field, win, state.view, mount, deadL)!;
      const facts = { stickOn: false, aim: null, mouseOn: true, mount,
        pointer: { x: mount.x + reach.x, y: mount.y + reach.y } };
      const bearing = faceBearing(facts)!;
      c.face(faceTold(facts), bearing.x, bearing.y);
    }
    advance(c, () => !!hand(c));
    return hand(c)!;
  }
  let h = earnAtRest();
  expect(h).toMatchObject({ handNo: 1, op: 1, level: 2, cost: xpNeed(1) });
  expect(state.xp).toMatchObject({ handsShown: 1, level: 2, handQueue: [] });
  expect(state.build.weapons.map(w => [w.item, w.rank])).toEqual([['greatsword', 1]]);
  expect(state.build.relics).toEqual([]);
  if (!parked) expect(c.replay()!.inputs).toEqual([]);
  let faces = captureHandFaces(state);
  expect(faces.map(f => f.card.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  const live: { page: Composed | null; frame: HandFrame | null; key: string; owner: boolean; stale: boolean } =
    { page: null, frame: null, key: '', owner: false, stale: false };
  let at = parked ? field : start, pick: { pointer: number; id: string; deal: string; along: number } | null = null;
  const visible = () => c.state() === state && hand(c) === h && c.layout() === layout
    && c.screen().id === HAND_STANDARD.id && c.screen().moment === HAND_STANDARD.moment
    && forms.state(family, pct) === 'held' && !widthsOwed() && !c.banner() && !c.fixed()
    && !c.holding() && !c.halted() && !c.asking() && !c.fading() && !c.ui().controllerLost
    && !state.run.pause && !state.run.frozen && !state.run.end;
  const input = () => ({ lastDevice: 'pointer' as const, fingerLast: false, taps, touch: null,
    rest: null, mixed: at !== null || !!pick });
  const margin = marginalia(c, () => ({ ...live, input: input(), keysThere: false, mouseAt: at, pick,
    surface: live, losses: 0, blocked: !visible() }));
  const tablet = tabletRoute(c, () => ({ ...live, input: input() }));
  const route = clerestoryRoute(c, () => ({ ...live, ...input(), onHand: !!live.page }));
  const pointer = handPointer(c, false, HAND_STANDARD.id, route, refresh, () => live.page?.controls ?? [],
    () => false, BACK, { taken: null, stale: false, get composed() { return live.page; },
      busy: n => !!pick || taps.waits(n) || taps.other(n) });
  const get = (id: string, m: string) => loadedLayout(id, m, family, pct);
  const source = get(HAND_STANDARD.id, HAND_STANDARD.moment)!;
  const options: ComposeOptions = { overScene: true, words, nameOf, scroll: {}, deviceScale: win.deviceScale,
    shut: c.shut, cut: p => COMMITTED.parts[p] !== undefined, well: (p, r) => wellOf(COMMITTED, p, r),
    iconWidth: (p, height) => iconWidth(COMMITTED, p, height) };

  // Lookups may rebind but cannot submit. Inspect only the installation,
  // including a failed proposal's ordinary fallback and same-key reuse.
  function refresh() {
    expect(visible()).toBe(true);
    const screen = c.screen(), ui = c.ui(), view = c.view(), flashing = c.flashing();
    const room = roomUnderBanner(screen.id, source, screen.moment, c.banner(), m => get(screen.id, m));
    const file = bound(screen.id, room.file, state, ui, !c.fixed(), room.sibling, view, flashing, 'presenter', false);
    const carried = overRide(underBanner(screen.id, c.saveStands(), file, get)!);
    const keyOf = (f: LayoutFile) => JSON.stringify([screen, false, layout, pct, options.scroll, c.saveStands(), f.elements]);
    const command = () => ({ lastDevice: input().lastDevice, focus, lifts, codes: lifts.sources(),
      page: live.page, frame: live.frame, priorScreen: live.page ? screen.id : null,
      openingClear: false, controls: live.page?.controls ?? [], clear: visible(),
      mixed: !!pick || taps.other(Number.NaN) || !margin.noOtherPointer() || pointer.ordinaryRequested() });
    const proposals: ReturnType<typeof rail.propose>[] = [];
    let ordinary = carried;
    const request = { core: c, screen, room, carried, state, ui, layout, view, flashing, options,
      contact: null, keyboard: command, mouse: () => ({
        lastDevice: input().lastDevice, fingerLast: input().fingerLast,
        clear: visible() && !lifts.sources().size && !taps.other(Number.NaN) && !pointer.ordinaryRequested()
          && (margin.noOtherPointer() || margin.noOtherPointer(mouse.pointerId)),
        held: pick && { id: pick.id, page: live.page },
      }) };
    const laid = h.handNo !== 1 ? carried : handPortico(request, (r, fallback) => {
      ordinary = fallback;
      const plan = rail.propose(r.carried, { ...r, facts: r.ui, command }, keyOf);
      proposals.push(plan);
      return plan?.laid ?? null;
    });
    const plan = proposals[0];
    if (!plan && live.owner) { rail.clear(); live.owner = false; }
    const seal = plan?.seal ?? c.prepareHand(source, laid), key = plan?.key ?? keyOf(laid);
    if (live.page && key === live.key && pointer.reusableOrdinary()
      && (seal ? live.frame?.current(source, live.page) : !live.frame)) return;
    let page = compose(laid, layout, options), frame = seal?.(page) ?? null;
    if (plan && !frame) {
      rail.clear();
      const fallback = c.prepareHand(source, ordinary);
      page = compose(ordinary, layout, options);
      frame = fallback?.(page) ?? null;
      live.key = keyOf(ordinary);
      live.owner = false;
    } else {
      live.key = key;
      live.owner = !!plan && !!frame;
    }
    live.page = page;
    live.frame = frame;
    pointer.installed(page, false);
  }

  function draw(label: string) {
    const before = unchanged(c), prior = seen(c);
    refresh();
    const page = live.page!, frame = live.frame, returned: Composed[] = [];
    const render = (picture: Composed) => {
      expect(visible() && picture === live.page && frame === live.frame, label).toBe(true);
      returned.push(picture);
      return picture;
    };
    if (frame && h.handNo === hidden) {
      frame.submit(page, { visible: () => false, render });
      expect([seen(c), saved()], label).toEqual([prior, prior]);
      return { page, frame, label };
    }
    if (frame || pointer.active()) {
      if (frame) expect(frame.current(source, page), label).toBe(true);
      pointer.present(page, { visible, render }, surface => {
        if (frame) tablet.submit(frame, page, surface);
        else { surface.render(page); tablet.leave(); }
      });
    } else { pointer.interrupt(); render(page); tablet.leave(); }
    expect(returned, label).toHaveLength(1);
    expect(returned[0], label).toBe(live.page);
    expect([unchanged(c), seen(c), saved(), c.handSubmittedPair(), lifts.sources().size], label)
      .toEqual([before, prior, prior, false, 0]);
    return { page: returned[0]!, frame, label };
  }
  function enter() {
    expect(c.ui().handMoment?.name).toBe('entrance');
    const entrance = draw('entrance');
    expect(entrance.frame).toBeNull();
    settled(c);
    expect([c.ui().lesson?.device, c.ui().handFocus ?? null, c.ui().handDetail ?? null]).toEqual(['keys', null, null]);
    return draw('first rest');
  }
  const still = () => JSON.stringify([unchanged(c), state.clock.tick, state.rider.pos, c.ui().handMode,
    c.ui().handOpen, c.ui().handDetail, c.ui().handMoment?.chosen]);
  const opening = enter();
  let before = still(), geometry = structuredClone(shapes(opening.page));
  function hover(point: typeof start, slot: number | null, label: string, move = true) {
    at = point;
    if (move) margin.move({ ...mouse, type: 'pointermove', button: -1, buttons: 0 }, at);
    c.handFocus(under(live.page!, at));
    c.step();
    expect([c.ui().handFocus ?? null, c.ui().handMoment?.name, still()], label)
      .toEqual([slot === null ? null : { card: slot }, 'rest', before]);
    return draw(label);
  }
  function inspect({ page, frame, label }: typeof opening) {
    expect.soft(shapes(page), label + ' stable Hit/Draw').toEqual(geometry);
    expect.soft(!!frame, label + ' installed receipt').toBe(true);
    const n = h.handNo === 1 ? 1 : 2, key = n === 1 ? FIRST_CARD : CARD_TOOLS;
    const due = lines(page, words(key));
    expect.soft(due, label + ' ' + key).toHaveLength(1);
    expect.soft(page.items.filter(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part === 'plate.lesson'
      && rowOf(COMMITTED, i.piece) && due.some(t => !t.ends && !t.fade && inside(t.rect, i.rect))),
      label + ' installed lesson plate').toHaveLength(1);
    expect.soft(lines(page, words(n === 1 ? CARD_TOOLS : FIRST_CARD)), label + ' wrong hand').toHaveLength(0);
    const whole = (i: Item) => i.alpha > 0 && i.rect.width > 0 && i.rect.height > 0
      && inside(i.rect, layout.safe) && (!i.clip || inside(i.rect, i.clip));
    const cards = faces.map((_, i) => target(page, 'card:' + i));
    const tools = inputs.tools.order.map(id => target(page, 'run.card.tool_' + id));
    expect(tools).toHaveLength(4);
    const row = [...cards, ...tools];
    for (const t of row) {
      const mid = { x: t.drawn.x + t.drawn.width / 2, y: t.drawn.y + t.drawn.height / 2 };
      expect(t.enabled && inside(t.hit, layout.safe) && inside(t.drawn, layout.safe)
        && under(page, mid) === t && under(page, centre(t)) === t
        && row.every(u => u === t || (!meets(t.hit, u.hit) && !meets(t.drawn, u.drawn))), label + ' ' + t.id).toBe(true);
    }
    badges(c, page, parked ? Number.EPSILON * layout.widthPx : 0);
    const pictures = page.items.filter((i): i is Exclude<Item, { kind: 'text' }> => i.kind !== 'text' && whole(i));
    // The focused detail can name the rank separately. Count only each
    // card's own face and its overhanging rim, including any body repeat.
    const fresh = lines(page, words('run.card.badge_new'));
    for (const [i, f] of faces.entries()) {
      const t = cards[i]!, box = t.drawn, item = f.card.item!, why = label + ' ' + item;
      expect(f.card.isNew && !f.card.held && !f.loan && f.badges.includes('run.card.badge_new'), why).toBe(true);
      expect(t.name).toBe('card ' + item);
      const tags = t.over.filter(k => k.kind !== 'text' && whole(k)
        && (k.piece?.part === 'pill.dark.plain' || k.piece?.part === 'ribbon.card'));
      const own = fresh.filter(k => meets(k.rect, box) || t.over.includes(k) || tags.some(b => inside(k.rect, b.rect)));
      expect.soft(own, why + ' one New, not tag plus rank').toHaveLength(1);
      expect.soft(own.filter(k => whole(k) && !k.ends && !k.fade && (k.fit ?? 1) === 1
        && tags.some(b => inside(k.rect, b.rect)) && !page.items.slice(page.items.indexOf(k) + 1)
          .some(b => b.alpha > 0 && meets(b.rect, k.rect) && (!b.clip || meets(b.clip, k.rect)))), why + ' visible tag').toHaveLength(1);
      expect(lines(page, nameOf(item)).filter(k => whole(k) && inside(k.rect, box)), why).toHaveLength(1);
      const local = pictures.filter(k => inside(k.rect, box));
      expect(local.filter(k => k.art?.address === itemAddress(item)), why).toHaveLength(1);
      expect(local.filter(k => k.piece?.part === 'pips').sort((a, b) => a.rect.x - b.rect.x)
        .map(k => k.piece?.state?.includes('filled')), why)
        .toEqual(Array.from({ length: settingNumber('rank_cap') }, (_, j) => j < f.card.rank));
    }
    const slots = source.elements.filter(e => /^(weapon|relic) slot \d+$/.test(e.name));
    expect(slots).toHaveLength(12);
    for (const slot of slots) {
      const [x, y, width, height] = slot.box! as [number, number, number, number];
      const box = pinnedRect(layout, { x, y, width, height }, 'top_left');
      const gear = (slot.name.startsWith('weapon') ? state.build.weapons : state.build.relics)[Number(slot.name.split(' ').pop()) - 1];
      const local = pictures.filter(k => inside(k.rect, box));
      expect([local.filter(k => k.piece?.part === 'slot.hud').length, local.flatMap(k => k.art ? [k.art.address] : []),
        local.filter(k => k.piece?.part === 'pips' && k.piece.state?.includes('filled')).length], label + ' ' + slot.name)
        .toEqual([1, gear ? [itemAddress(gear.item)] : [], gear?.rank ?? 0]);
    }
    y1325Clearance(page, layout, [key], y1325NativeRoom(n), label);
  }

  function click(slot: number, point: typeof start) {
    const prior = seen(c), n = h.handNo;
    const focused = hover(point, slot, 'choice hover');
    const observed = margin.down(down, point);
    expect(c.pressed()).toBe(true);
    expect(tablet.down(down, point)).toBeUndefined();
    const gate = pointer.phoneDown(down, point);
    if (gate === null) throw Error('Mouse landing refused');
    const hit = pointer.controlAt(point);
    expect(pointer.landing(gate, null)).toBeUndefined();
    if (!hit || hit.id !== 'card:' + slot || !pointer.onHandCard(hit)) throw Error('Mouse missed card');
    const deal = () => handPressKey(c.screen(), c.state()!.run.overlay);
    pick = { pointer: down.pointerId, id: hit.id, deal: deal(), along: (point.x - hit.drawn.x) / hit.drawn.width };
    pointer.hold(pick, down);
    observed?.(pick);
    const held = draw('mouse down');
    expect([shapes(focused.page), shapes(held.page), still()]).toEqual([geometry, geometry, before]);
    margin.up(up, true);
    const was = pick;
    pick = null;
    expect([was.pointer, was.deal, c.pressed()]).toEqual([up.pointerId, deal(), true]);
    const end = pointer.controlAt(point);
    if (!end || end.id !== was.id || !pointer.release(was, up, point, end)) throw Error('Mouse release missed its own card');
    expect(still()).toBe(before);
    const charges = { ...state.charges };
    focus.press(c.screen(), end.id);
    expect(c.act(end.id, was.along)).toBe('input');
    c.step();
    expect(c.ui().handMoment).toMatchObject({ name: 'choice', by: 'pick', chosen: slot });
    expect([seen(c), saved()]).toEqual([prior, prior]);
    if (!parked) expect(c.replay()!.inputs).toEqual([]);
    advance(c, () => !hand(c));
    expect(c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : [])).toEqual(n === 1 ? [slot] : [0, slot]);
    expect(state.charges).toEqual(charges);
    expect(saved()).toEqual(seen(c));
  }
  function secondHand() {
    expect(state.build.weapons.map(w => [w.item, w.rank])).toEqual([['greatsword', 1], ['knight_lance', 1]]);
    live.page = null;
    live.frame = null;
    h = earnAtRest();
    expect(h).toMatchObject({ handNo: 2, op: 1, level: 3, cost: xpNeed(2) });
    faces = captureHandFaces(state);
    expect(faces.map(f => f.card.item)).toEqual(['censer', 'iron_bulwark', 'longbow']);
    expect(faces[2]!.mount?.element).toBe('Frost');
    const next = enter();
    before = still();
    geometry = structuredClone(shapes(next.page));
    return next;
  }
  return { c, opening, field, ride, start, faces, hover, inspect, click, secondHand };
}

async function y1788Mouse() {
  const { c, opening, ride, start, faces, hover, inspect, click } = await mouseDesk(1920, 1080, false);
  const geometry = structuredClone(shapes(opening.page));
  // The same parked mouse is above the fitted card. The rim tag is
  // paint, not a hit extension: computer hitRects uses the drawn row.
  expect([ride.hit, start]).toEqual([{ x: 48, y: 339, width: 796, height: 162 }, { x: 446, y: 420 }]);
  const lance = target(opening.page, 'card:0'), box = lance.drawn;
  expect([lance.enabled, lance.hit, box.x, box.width]).toEqual([true, box, 48, 594.5]);
  const stock = box.y === 306.5;
  if (stock) expect(box.height).toBe(624.5);
  else {
    // Native FIRST ends at 337. The carried gap is to the TAG, not to
    // the row: 337 + 60.5 + 27 = 424.5, below the RIDE centre.
    const plates = opening.page.items.filter(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part === 'plate.lesson');
    expect(plates.map(i => i.rect)).toEqual([{ x: 655, y: 266, width: 610, height: 71 }]);
    expect(y1325NativeRoom(1)).toBe(60.5);
    const tags = lance.over.filter(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part === 'pill.dark.plain');
    expect(Math.min(...tags.map(i => i.rect.y))).toBe(box.y - 27);
    expect(box.y).toBeGreaterThanOrEqual(337 + y1325NativeRoom(1)! + 27);
  }
  const hits = (page: Composed, p: typeof start) => page.controls.filter(t => !t.unseen
    && t.hit.x <= p.x && p.x < right(t.hit) && t.hit.y <= p.y && p.y < foot(t.hit)).map(t => t.id);
  expect(hits(opening.page, start)).toEqual(stock ? ['card:0'] : []);
  const origin = hover(start, stock ? 0 : null, 'still at RIDE');
  expect(shapes(origin.page)).toEqual(geometry);
  const middle = centre(target(origin.page, 'card:0'));
  expect(hits(origin.page, middle)).toEqual(['card:0']);
  const hovered = hover(middle, 0, 'Lance centre');
  expect(shapes(hovered.page)).toEqual(geometry);
  expect(hits(hovered.page, { x: 12, y: 12 })).toEqual([]);
  const neutral = hover({ x: 12, y: 12 }, null, 'neutral after RIDE');
  expect(shapes(neutral.page)).toEqual(geometry);

  // 038: price the reserved space from the actual visible centre read.
  // Neither a lingering panel nor its rank word is a neutral reading.
  if (!stock) {
    const toolsY = Math.min(...inputs.tools.order.map(id => target(hovered.page, 'run.card.tool_' + id).drawn.y));
    const lane = (i: Item) => i.alpha > 0 && i.rect.y >= foot(box) && foot(i.rect) <= toolsY;
    const panels = (page: Composed) => page.items.filter(i => lane(i) && i.kind === 'rect' && i.fill?.alpha
      && i.rect.width >= box.width && i.rect.height > detailStyles.focus_ring.gold_w);
    for (const shot of [opening, origin, neutral]) {
      expect(panels(shot.page), shot.label).toHaveLength(0);
      expect(shot.page.items.filter(ink).filter(lane), shot.label).toHaveLength(0);
    }
    const strips = panels(hovered.page);
    expect(strips).toHaveLength(1);
    const strip = strips[0]!.rect, face = faces[0]!;
    const facts = [face.rankWord, face.element, ...face.body.slice(1), face.mount?.stageWord, face.partner];
    expect(hovered.page.items.filter(ink).filter(i => inside(i.rect, strip)).map(i => clean(i.text)))
      .toEqual(facts.flatMap(l => l ? [clean(words(l.key, l.vars))] : []));
    const { offset, dark_w, gold_w } = detailStyles.focus_ring;
    const gap = inputs.rule.rows_clear_pt * unitsPerPt(family), rim = offset + dark_w + gold_w;
    const pillFoot = 337 + gap + 59, stack = 27 + box.height + rim + gap + strip.height;
    expect(box.y).toBeCloseTo(pillFoot + (toolsY - pillFoot - stack) / 2 + 27, 6);
  }

  function clickSecond() {
    click(1, centre(target(neutral.page, 'card:1')));
    expect(c.state()!.build.weapons.map(w => [w.item, w.rank])).toEqual([['greatsword', 1], ['blight_curse', 1]]);
    expect(seen(c)).toEqual([FIRST_CARD]);
  }
  return { c, opening, origin, hovered, neutral, inspect, clickSecond };
}

it('PC150 unnamed Face mouse: FIRST and one New per earned card survive RIDE hover and neutral', async () => {
  const { c, opening, origin, hovered, neutral, inspect } = await y1788Mouse();
  for (const shot of [neutral, hovered, origin, opening]) inspect(shot);
  y1325Gaps(c, neutral.page, hovered.page, 'PC150 Face mouse');
}, RIDES_LOOP_MS);

it('PC150 unnamed Face mouse: only same-deal release picks Blight Curse and close credits FIRST', async () => {
  const { clickSecond } = await y1788Mouse();
  clickSecond();
}, RIDES_LOOP_MS);

// The field move precedes the hand. Re-hit the installed controls before
// a step, as tellHandFocus does, without sending another pointermove.
async function parkedMouse(width: number, height: number, n: 1 | 2, inset = 0, deviceScale = 1) {
  const desk = await mouseDesk(width, height, true, inset, deviceScale);
  const { opening, field, hover, click, secondHand } = desk;
  let rest = opening;
  if (n === 2) {
    hover(field, 0, 'H1 parked', false);
    click(0, field);
    rest = secondHand();
  }
  // H2's lower caption can put the lower edge of the choice above the
  // parked point. Never move the pointer merely to manufacture focus.
  const hit = under(rest.page, field);
  if (n === 1 || hit) expect(hit?.id).toBe('card:0');
  const passive = hover(field, hit ? 0 : null, 'H' + n + ' parked', false);
  return { ...desk, rest, passive };
}

for (const n of [1, 2] as const) {
  it('PC150 parked mouse 960: H' + n + ' shows one New per choice, not another at rank', async () => {
    const { passive: { page } } = await parkedMouse(960, 540, n);
    const fresh = lines(page, words('run.card.badge_new'));
    expect([0, 1, 2].map(i => {
      const card = target(page, 'card:' + i);
      return fresh.filter(t => meets(t.rect, card.drawn) || card.over.includes(t)).length;
    })).toEqual([1, 1, 1]);
  }, RIDES_LOOP_MS);
  it('PC150 parked mouse H' + n + ': scaled geometry grants neither a key landing nor a controller opening', async () => {
    for (const [width, height] of [[1920, 1080], [960, 540]] as const) {
      const { c, passive } = await parkedMouse(width, height, n);
      const screen = c.screen(), state = c.state()!, layout = c.layout();
      const sibling = (m: string) => loadedLayout(screen.id, m, family, pct);
      const source = sibling(screen.moment!)!;
      const lesson = (m: string, size = pct) => loadedLayout('teach_captions', m, family, size);
      const bind = () => bound(screen.id, source, state, c.ui(), true, sibling, c.view(), c.flashing());
      c.setAttached({ keyboard: true, controller: false });
      c.setRideDevice('keys');
      const ring = new Focus().on(screen, passive.page.controls);
      c.handFocus(target(passive.page, ring!));
      const ui = c.ui(), handNow = hand(c), carried = bind();
      const current = () => c.ui() === ui && c.state() === state && c.layout() === layout && hand(c) === handNow
        && ui.lesson?.device === 'keys' && ui.handMoment?.name === 'rest' && !c.halted() && !c.fading();
      const request = { state, layout, source, carried, ui, current, bindings: c.bindings(), capCode, ownKeys };
      const second = lesson(HAND_MOMENTS.second);
      const staged = n === 1 ? handBalcony({ ...request, screen, sibling, first: lesson(HAND_MOMENTS.first),
        second, base: lesson(HAND_MOMENTS.first, handRoomPct()), view: c.view(), flashing: c.flashing(),
        owner: 'keys', ring, clear: current(), pressed: false }) : guildHand({ ...request, lesson: second });
      expect(!!staged, 'keys ' + width).toBe(layout.scale === 1);
      c.handFocus(null);
      c.setAttached({ controller: true, pad: 'Xbox 360' });
      c.setRideDevice('controller');
      expect(c.ui().lesson?.device).toBe('controller');
      expect(platesOf(bind().elements), 'pad ' + width).toHaveLength(layout.scale === 1 ? 1 : 0);
    }
  }, RIDES_LOOP_MS);
  for (const [width, height] of [[960, 540], [1280, 720], [1920, 1080]] as const) {
    it('PC150 parked mouse ' + width + ': H' + n + ' teaches ' + (n === 1 ? FIRST_CARD : CARD_TOOLS), async () => {
      const { c, rest, passive, hover, inspect, click, field } = await parkedMouse(width, height, n);
      const key = n === 1 ? FIRST_CARD : CARD_TOOLS;
      expect(lines(passive.page, words(key))).toHaveLength(1);
      expect(seen(c)).toEqual(n === 1 ? [] : [FIRST_CARD]);
      const neutral = hover({ x: 12, y: 12 }, null, 'off');
      const fresh = hover(centre(target(neutral.page, 'card:2')), 2, 'third card');
      for (const shot of [rest, passive, neutral, fresh]) inspect(shot);
      if (under(rest.page, field)) y1325Gaps(c, rest.page, passive.page, passive.label);
      if (n === 2) {
        const bow = captureHandFaces(c.state()!)[2]!;
        for (const fact of [bow.mount!.gains, bow.mount!.benefit, bow.partner!])
          expect(lines(fresh.page, words(fact.key, fact.vars))).toHaveLength(1);
      }
      y1325Gaps(c, neutral.page, fresh.page, fresh.label);
      expect(rest.frame!.current(loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, pct)!, rest.page)).toBe(false);
      click(0, centre(target(fresh.page, 'card:0')));
      expect(seen(c)).toEqual(n === 1 ? [FIRST_CARD] : lessons);
    }, RIDES_LOOP_MS);
  }
  it('PC150 parked mouse H' + n + ': only full safe, proportional DPR1 windows can borrow the fit', async () => {
    for (const [width, height, inset, dpr] of [[962, 540, 0, 1], [960, 542, 0, 1], [960, 540, 1, 1],
      [1920, 1080, 0, 2], [944, 531, 0, 1]] as const) {
      const { c, rest, passive, click, field } = await parkedMouse(width, height, n, inset, dpr);
      for (const shot of [rest, passive]) {
        expect(shot.frame).toBeNull();
        expect(lessons.flatMap(key => lines(shot.page, words(key)))).toEqual([]);
      }
      click(0, field);
      expect(seen(c)).toEqual([]);
    }
  }, RIDES_LOOP_MS);
  it('PC150 parked mouse 960: an invisible H' + n + ' has no credit even after close', async () => {
    const { c, opening, field, click, secondHand } = await mouseDesk(960, 540, true, 0, 1, n);
    expect(opening.frame).not.toBeNull();
    click(0, field);
    const prior = n === 1 ? [] : [FIRST_CARD];
    expect(seen(c)).toEqual(prior);
    const second = secondHand();
    expect(lines(second.page, words(CARD_TOOLS))).toHaveLength(1);
    click(0, centre(target(second.page, 'card:0')));
    expect(seen(c)).toEqual(n === 2 ? prior : [CARD_TOOLS]);
  }, RIDES_LOOP_MS);
}

it('phoneSideways 150 H1: cancelling Hold restores the fitted first lesson and the same seven targets', async () => {
  await widths();
  const f = 'sideways_phone', forms = formsOf(), saves = createSaves({ door: memoryDoor(new Map<string, string>()) });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  const c = createCore({ seed: SEED, window: windowOf('phoneSideways'), saves, forms: forms.state, handMoment: true });
  c.setTextSize(150);
  await forms.hold(f, 150, true);
  const title = composed(c), ride = target(title, 'menu.title.ride'), start = centre(ride);
  expect(under(title, start)).toBe(ride);
  expect(c.pressed(start)).toBe(true);
  c.setRideDevice('touch');
  c.act(ride.id, (start.x - ride.drawn.x) / ride.drawn.width);
  advance(c, () => !!hand(c));
  const h = hand(c)!, state = c.state()!, charges = { ...state.charges };
  expect(h).toMatchObject({ handNo: 1, op: 1, level: 2 });
  const app = insetGlass(c, () => forms.state(f, 150) === 'held' && !widthsOwed() && hand(c) === h);
  expect(c.ui().handMoment?.name).toBe('entrance');
  expect(state.run.gateTick).toBeLessThan(h.inputFrom);
  app.draw();
  settled(c);
  const saved = () => saves.account().first_ride.filter(k => lessons.includes(k));
  const picks = () => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
  const before = unchanged(c), reference = y1468Native(c.layout(), 150, 1);
  const opening = app.draw(), geometry = structuredClone(shapes(opening.page));
  const hold = 'run.card.tool_hold';
  function pending(mode: 'pick' | 'hold') {
    expect(hand(c)).toBe(h);
    expect(unchanged(c)).toBe(before);
    expect([app.owner(), c.ui().handMode, c.ui().handMoment?.name, c.ui().handDetail ?? null])
      .toEqual([null, mode, 'rest', null]);
    expect([state.charges, picks(), seen(c), saved(), c.handSubmittedPair()]).toEqual([charges, [], [], [], false]);
  }
  function fitted({ page, laid, frame }: typeof opening, at: string) {
    pending('pick');
    expect(c.screen()).toMatchObject(HAND_STANDARD);
    expect(c.ui().handOpen).toBe(0);
    y1468Ink(reference, page, laid, at);
    expect(frame, at).not.toBeNull();
    expect(lines(page, words(CARD_TOOLS)), at).toHaveLength(0);
    expect(shapes(page), at).toEqual(geometry);
    expect(page.controls.filter(t => !t.unseen && t.enabled), at).toHaveLength(7);
    for (const id of ['card:0', 'card:1', 'card:2', ...inputs.tools.order.map(t => 'run.card.tool_' + t)]) {
      const hit = target(page, id);
      expect(hit.enabled, id).toBe(true);
      expect(hit.hit, id).toEqual(hit.drawn);
      expect(under(page, centre(hit)), id).toBe(hit);
    }
  }
  function tap(id: string) {
    const p = app.down(id);
    expect(app.owner()).toMatchObject({ id, enabled: true });
    const press = app.up(p, 0);
    expect(press?.id).toBe(id);
    expect(app.owner()).toBeNull();
    return c.act(press!.id, press!.along);
  }
  fitted(opening, 'before Hold');
  expect(tap(hold)).toBe('screen');
  const targeting = app.draw();
  expect(targeting.page).not.toBe(opening.page);
  pending('hold');
  const cancel = target(targeting.page, hold);
  expect(under(targeting.page, centre(cancel))).toBe(cancel);
  expect(tap(hold)).toBe('screen');
  fitted(app.draw(), 'after Hold cancel');
  c.step();
  fitted(app.draw(), 'idle after cancel');
  expect(tap('card:0')).toBe('input');
  advance(c, () => !hand(c));
  expect([picks(), state.charges, seen(c), saved()]).toEqual([[0], charges, [FIRST_CARD], [FIRST_CARD]]);
}, RIDES_LOOP_MS);

// Driven game.ts: no hand animation clock, no PC live projection or lesson
// submission. Exercise the ordinary presenter and compose, not a fitted rail.
it('PC100 driven H1: one New tag and lit HUD gear through Reroll and Resume', async () => {
  await widths();
  const win = windowOf('wide'), size = 100, forms = formsOf();
  await forms.hold(family, size);
  expect(forms.state(family, size)).toBe('held');
  const store = new Map<string, string>(), saves = createSaves({ door: memoryDoor(store) });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  const start = (owner: typeof saves, seed: number) =>
    createCore({ window: win, seed, saves: owner, forms: forms.state, handMoment: false });
  const press = (c: Core, id: string) => {
    expect(c.pressed(), id).toBe(true);
    return c.act(id);
  };
  const c = start(saves, SEED);
  expect(press(c, 'menu.title.ride')).toBe('screen');
  expect(c.state()!.meta.start.firstRun).toBe(true);
  const initial = { ...c.state()!.charges };
  expect(initial.reroll).toBe(1);
  const ready = (app: Core, op: number) => advance(app, () => {
    const h = hand(app);
    return !!h && h.op === op && app.state()!.run.gateTick >= h.inputFrom;
  });
  advance(c, () => !!hand(c));
  const gate = hand(c)!.inputFrom, now = () => c.state()!.run.gateTick;
  expect(gate - now()).toBe(20);
  const tick = c.state()!.clock.tick;
  const get = (id: string, m: string) => loadedLayout(id, m, family, size);
  const homes = get('hud', 'hud_wave')!.elements.filter(e => !e.hidden && e.part === 'slot.hud');
  expect(homes).toHaveLength(12);

  function check(app: Core, stage: 'earned' | 'paid' | 'resumed', hovered = false) {
    const fresh = stage === 'earned', screen = app.screen(), state = app.state()!, ui = app.ui();
    const layout = app.layout(), h = hand(app)!;
    expect(screen).toMatchObject(HAND_STANDARD);
    expect(layout).toMatchObject({ family, widthPx: 1920, heightPx: 1080, pxPerUnit: 1 });
    expect([app.store.textSizePct(), app.fixed(), app.banner(), ui.handMoment ?? null, ui.lesson?.device,
      ui.handMode, seen(app), state.clock.tick, state.stats.cards]).toEqual([100, false, null, null, 'keys', 'pick', [], tick, 0]);
    expect(h).toMatchObject({ handNo: 1, level: 2, op: fresh ? 1 : 2, cost: xpNeed(1), banishAsk: null });
    expect(h.cards.map(k => k.item)).toEqual(fresh ? ['knight_lance', 'blight_curse', 'relic_trolls_heart']
      : ['iron_bulwark', 'longbow', 'spiked_flail']);
    expect(state.charges).toEqual({ ...initial, reroll: fresh ? 1 : 0 });
    expect(toolTold(state, h).reroll).toBe(fresh ? 'ready' : 'used');
    expect(state.build.weapons.map(w => [w.item, w.rank])).toEqual([['greatsword', 1]]);
    expect(state.build.relics).toHaveLength(0);
    const snapshot = () => JSON.stringify([hand(app), state.build, state.charges, state.xp, state.draws,
      seen(app), app.replay()?.inputs]);
    const before = snapshot();
    const source = get(screen.id, formMoment(screen.id, screen.moment!, family, size))!;
    const room = roomUnderBanner(screen.id, source, screen.moment, app.banner(), m => get(screen.id, m));
    expect(room.file).toBe(source);
    const file = bound(screen.id, room.file, state, ui, !app.fixed(), room.sibling, app.view(), app.flashing(), 'presenter', false);
    const carried = overRide(underBanner(screen.id, app.saveStands(), file, get)!);
    const page = compose(carried, layout, { overScene: true, words, nameOf, scroll: {}, shut: app.shut,
      deviceScale: app.window().deviceScale, cut: p => COMMITTED.parts[p] !== undefined,
      well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, height) => iconWidth(COMMITTED, p, height) });
    expect(snapshot()).toBe(before);
    expect(hand(app)).toBe(h);
    for (const key of lessons) expect(lines(page, words(key)), stage + ' ' + key).toHaveLength(1);
    badges(app, page);
    for (const id of inputs.tools.order) expect(target(page, 'run.card.tool_' + id).enabled).toBe(id !== 'reroll' || fresh);
    const tool = target(page, reroll);
    expect(ui.handFocus ?? null).toEqual(hovered ? { tool: tool.name } : null);
    for (const key of ['run.card.help_reroll', 'run.card.tool_dim_used']) {
      const shown = lines(page, words(key)), why = stage + ' gateTick ' + state.run.gateTick + ' ' + key;
      expect.soft(shown.length, why).toBe(hovered ? 1 : 0);
      for (const t of shown) {
        expect.soft(inside(t.rect, layout.safe) && (!t.clip || inside(t.rect, t.clip))
          && !t.ends && !t.fade && (t.fit ?? 1) === 1, why).toBe(true);
        expect.soft(page.items.some(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part.startsWith('badge.count')
          && meets(i.rect, t.rect)), why + ' clears counts').toBe(false);
      }
    }

    // Count only this face and its rim. A separate detail may say the rank.
    const news = lines(page, words('run.card.badge_new'));
    expect.soft(news, stage + ' gateTick ' + state.run.gateTick).toHaveLength(3);
    for (const [i, card] of h.cards.entries()) {
      const t = target(page, 'card:' + i), why = stage + ' ' + card.item;
      expect([card.isNew, card.held, t.name, t.enabled]).toEqual([true, false, 'card ' + card.item, true]);
      const tags = t.over.filter(k => k.kind !== 'text' && k.alpha > 0 &&
        (k.piece?.part === 'pill.dark.plain' || k.piece?.part === 'ribbon.card'));
      const own = news.filter(k => meets(k.rect, t.drawn) || t.over.includes(k) || tags.some(b => inside(k.rect, b.rect)));
      expect.soft(own.length, why + ' one New, not tag plus rank').toBe(1);
      expect.soft(own.filter(k => !k.ends && !k.fade && (!k.clip || inside(k.rect, k.clip))
        && inside(k.rect, layout.safe) && tags.some(b => inside(k.rect, b.rect))
        && !page.items.slice(page.items.indexOf(k) + 1).some(b => b.alpha > 0 && meets(b.rect, k.rect)
          && (!b.clip || meets(b.clip, k.rect)))).length, why + ' visible New tag').toBe(1);
      expect(lines(page, nameOf(card.item!)).filter(k => inside(k.rect, t.drawn)), why).toHaveLength(1);
    }

    // 037:6. Compare with ordinary play, not a relocated strip of twelve.
    const shade = page.items.findIndex(k => k.kind === 'rect' && k.fill?.alpha === 1 - settingNumber('level_up_field_light')
      && k.rect.width === layout.widthPx && k.rect.height === layout.heightPx);
    expect(shade).toBeGreaterThanOrEqual(0);
    const pictures = page.items.filter((k): k is Exclude<Item, { kind: 'text' }> => k.kind !== 'text' && k.alpha > 0);
    const slots = pictures.filter(k => k.piece?.part === 'slot.hud' || k.piece?.part === 'slot.hud.final' || k.piece?.part === 'slot');
    const lit = pictures.filter(k => page.items.indexOf(k) > shade && (!k.clip || inside(k.rect, k.clip)));
    const correct = homes.filter(home => {
      const [x, y, width, height] = home.box! as [number, number, number, number];
      const r = pinnedRect(layout, { x, y, width, height }, 'top_left');
      return slots.some(k => k.piece?.part === 'slot.hud' && lit.includes(k) && inside(k.rect, r) && inside(r, k.rect))
        && !lit.some(k => k.piece?.part === 'plate.lesson' && meets(k.rect, r));
    });
    expect.soft([slots.length, correct.length], stage + ' total / lit in normal HUD positions').toEqual([12, 12]);
    const starter = homes.find(e => e.name === 'weapon slot 1')!;
    const [x, y, width, height] = starter.box! as [number, number, number, number];
    const home = pinnedRect(layout, { x, y, width, height }, 'top_left');
    const local = lit.filter(k => inside(k.rect, home));
    expect.soft([local.flatMap(k => k.art ? [k.art.address] : []),
      local.filter(k => k.piece?.part === 'pips' && k.piece.state?.includes('filled')).length],
    stage + ' starter art and rank').toEqual([[itemAddress('greatsword')], 1]);
    const seats = ['card:0', 'card:1', 'card:2', ...inputs.tools.order.map(k => 'run.card.tool_' + k)].map(id => {
      const t = target(page, id);
      expect(under(page, centre(t)), id).toBe(t);
      return { id, hit: t.hit, drawn: t.drawn };
    });
    expect(seats).toHaveLength(7);
    return { tool, seats };
  }

  check(c, 'earned');
  advance(c, () => now() >= gate - 1);
  expect(now()).toBe(gate - 1);
  check(c, 'earned');
  ready(c, 1);
  expect(now()).toBe(gate);
  const { tool: offer, seats } = check(c, 'earned');
  const prior = handPressKey(c.screen(), c.state()!.run.overlay);
  expect(press(c, offer.id)).toBe('input');
  // Driven stepOnce reports the last composed mouse target before consuming the queued press.
  c.handFocus(offer);
  expect(c.step()).toBe(true);
  expect(hand(c)?.op).toBe(2);
  advance(c, () => hand(c)?.op === 2);
  const paidGate = hand(c)!.inputFrom;
  expect(paidGate - now()).toBe(20);
  function paid(left: number) {
    expect(hand(c)!.inputFrom - now()).toBe(left);
    const before = unchanged(c);
    const focused = check(c, 'paid', true);
    expect(focused.seats).toEqual(seats);
    expect(focused.tool.enabled).toBe(false);
    expect(c.act(focused.tool.id)).toBe('none');
    if (left > 0) expect(c.act('card:0')).toBe('none');
    // Compare the same guarded deal with the mouse off, then leave it over the dim tool.
    c.handFocus(null);
    const neutral = check(c, 'paid');
    expect(neutral.seats).toEqual(seats);
    c.handFocus(neutral.tool);
    expect(hand(c)!.inputFrom - now()).toBe(left);
    expect(unchanged(c)).toBe(before);
    expect(c.replay()!.inputs.filter(i => i.type === 'reroll')).toHaveLength(1);
  }
  paid(20);
  advance(c, () => now() >= paidGate - 1);
  expect(now()).toBe(paidGate - 1);
  paid(1);
  ready(c, 2);
  expect(now()).toBe(paidGate);
  expect(handPressKey(c.screen(), c.state()!.run.overlay)).not.toBe(prior);
  paid(0);
  expect(c.replay()!.inputs.filter(i => i.type === 'reroll')).toHaveLength(1);
  const { status, run } = await saves.takeOver();
  expect(status).toBe('saved');
  expect(run).toMatchObject({ kind: 'ready', why: 'afterTool' });
  const reopened = createSaves({ door: memoryDoor(new Map(store)) });
  expect(await reopened.open()).toMatchObject({ status: 'saved', local: 'loaded' });
  expect(reopened.run()).toEqual(run);
  const next = start(reopened, SEED + 1);
  for (const id of ['menu.title.main_menu', 'resume_card', 'menu.resume.resume']) expect(press(next, id)).toBe('screen');
  ready(next, 2);
  expect(next.state()!.meta.seed).toBe(SEED);
  expect(hand(next)!.cards).toEqual(hand(c)!.cards);
  expect(next.state()!.draws.levelUp).toEqual(c.state()!.draws.levelUp);
  check(next, 'resumed');
}, RIDES_LOOP_MS);

import { handQuay } from '../../src/app/hand-quay';
import { optionNumber, ticksOf } from '../../src/sim/contract/index';

// Face mouse on an unnamed PC. The device vocabulary is keys, not the
// last input. PC100 pointer rest bypasses the keys-only Portico route.
// Synchronous hand surface: exercise real receipts, not a browser or GPU.
it('PC100 live Face mouse H1: one New tag and lit HUD gear across Reroll and cold Resume', async () => {
  await widths();
  const win = { name: null, width: 1920, height: 1080, deviceScale: 1, touch: false,
    insets: { top: 0, right: 0, bottom: 0, left: 0 } };
  const size = 100, store = new Map<string, string>(), saves = createSaves({ door: memoryDoor(store) });
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  const mouse = { pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0 };
  const down = { ...mouse, type: 'pointerdown', buttons: 1 }, up = { ...mouse, type: 'pointerup', buttons: 0 };
  const neutral = { x: 12, y: 12 };
  const get = (id: string, m: string) => loadedLayout(id, m, family, size);
  const ids = ['card:0', 'card:1', 'card:2', ...inputs.tools.order.map(k => 'run.card.tool_' + k)];
  const winBox = { x: 0, y: 0, width: win.width, height: win.height };
  const seats = (page: Composed) => ids.map(id => {
    const t = target(page, id);
    expect(inside(t.drawn, winBox) && inside(t.hit, winBox) && under(page, centre(t)) === t, id).toBe(true);
    return { id, hit: t.hit, drawn: t.drawn };
  });
  const game = async (owner: typeof saves, seed: number) => {
    const forms = formsOf();
    await forms.hold(family, size, true);
    expect(forms.state(family, size)).toBe('held');
    const c = createCore({ window: win, seed, saves: owner, forms: forms.state, handMoment: true });
    expect([c.store.textSizePct(), c.store.setting('mouse_control_mode')]).toEqual([size, 'face']);
    const focus = new Focus(), taps = new TapWatch();
    const saved = () => owner.account().first_ride.filter(k => lessons.includes(k));
    const live: { page: Composed | null; frame: HandFrame | null; key: string; owner: boolean; stale: boolean } =
      { page: null, frame: null, key: '', owner: false, stale: false };
    let at = neutral;
    const visible = () => c.screen().id === HAND_STANDARD.id && c.screen().moment === HAND_STANDARD.moment
      && forms.state(family, size) === 'held' && !widthsOwed() && !c.banner() && !c.fixed()
      && !c.holding() && !c.halted() && !c.asking() && !c.fading() && !c.ui().controllerLost
      && !!hand(c) && !c.state()!.run.pause && !c.state()!.run.frozen && !c.state()!.run.end;
    const input = () => ({ lastDevice: 'pointer' as const, fingerLast: false, taps, touch: null, rest: null, mixed: true });
    const margin = marginalia(c, () => ({ ...live, input: input(), keysThere: false, mouseAt: at, pick: null,
      surface: live, losses: 0, blocked: !visible() }));
    const tablet = tabletRoute(c, () => ({ ...live, input: input() }));
    const route = clerestoryRoute(c, () => ({ ...live, ...input(), onHand: !!live.page }));
    const pointer = handPointer(c, false, HAND_STANDARD.id, route, refresh, () => live.page?.controls ?? [],
      () => false, BACK, { taken: null, stale: false, get composed() { return live.page; },
        busy: n => taps.waits(n) || taps.other(n) });
    const source = get(HAND_STANDARD.id, HAND_STANDARD.moment)!;
    const options: ComposeOptions = { overScene: true, words, nameOf, scroll: {}, deviceScale: win.deviceScale,
      shut: c.shut, cut: p => COMMITTED.parts[p] !== undefined, well: (p, r) => wellOf(COMMITTED, p, r),
      iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
    type Phase = 'swap' | 'settle' | 'rest';
    function refresh(entering = false, phase: Phase = 'rest') {
      expect(visible()).toBe(true);
      const screen = c.screen(), state = c.state()!, layout = c.layout(), ui = c.ui();
      expect([ui.handMoment?.name, ui.handDetail ?? null]).toEqual([entering ? 'entrance' : phase, null]);
      const room = roomUnderBanner(screen.id, source, screen.moment, c.banner(), m => get(screen.id, m));
      expect(room.file).toBe(source);
      const file = bound(screen.id, room.file, state, ui, !c.fixed(), room.sibling, c.view(), c.flashing(), 'presenter', false);
      const carried = overRide(underBanner(screen.id, c.saveStands(), file, get)!);
      const demand = ui.handDetail ?? ui.handFocus;
      const laid = demand && 'tool' in demand ? handQuay({ core: c, screen, layout, room, carried, state, ui,
        view: c.view(), flashing: c.flashing(), held: forms.state(family, size) === 'held', contact: null, options }) : carried;
      const key = JSON.stringify([screen, false, layout, size, options.scroll, c.saveStands(), laid.elements]);
      const seal = c.prepareHand(source, laid);
      if (live.page && key === live.key && pointer.reusableOrdinary()
        && (seal ? live.frame?.current(source, live.page) : !live.frame)) return;
      const page = compose(laid, layout, options);
      live.page = page;
      live.frame = seal?.(page) ?? null;
      live.key = key;
      pointer.installed(page, false);
    }
    function move(point: typeof neutral) {
      at = point;
      margin.move({ ...mouse, type: 'pointermove', button: -1, buttons: 0 }, point);
    }
    function show(label: string, entering = false, phase: Phase = 'rest', outgoing = false) {
      const state = c.state()!, h = hand(c)!;
      const snapshot = () => JSON.stringify([hand(c), state.xp, state.build, state.charges, state.draws,
        state.clock.tick, seen(c), saved(), c.replay()?.inputs]);
      const before = snapshot(), credited = c.handSubmittedPair();
      refresh(entering, phase);
      const page = live.page!, frame = live.frame, returned: Composed[] = [];
      const render = (picture: Composed) => {
        expect(visible() && picture === live.page && frame === live.frame && hand(c) === h, label).toBe(true);
        expect(c.handSubmittedPair()).toBe(credited);
        returned.push(picture);
        return picture;
      };
      if (frame) expect(frame.current(source, page), label).toBe(true);
      if (frame || pointer.active()) pointer.present(page, { visible, render }, surface => {
        if (frame) tablet.submit(frame, page, surface);
        else { surface.render(page); tablet.leave(); }
      });
      else { pointer.interrupt(); render(page); tablet.leave(); }
      expect(returned, label).toHaveLength(1);
      expect(returned[0]).toBe(page);
      expect(snapshot()).toBe(before);
      // The old cards go without lesson plates. Their earned pair survives;
      // the returning cards and every ordinary shot need a current receipt.
      if (outgoing) {
        expect(frame, label).toBeNull();
        expect([credited, c.handSubmittedPair()], label).toEqual([true, true]);
      } else expect.soft([!!frame, c.handSubmittedPair()], label + ' live lesson submission').toEqual([true, true]);
      expect([seen(c), saved()]).toEqual([[], []]);
      return { page: returned[0]!, frame, source };
    }
    // tellHandFocus reads disabled targets too. Hovering must neither spend
    // another charge nor move the seven seats, and leaving closes the tip.
    function readTool(page: Composed, label: string) {
      const tool = target(page, reroll), state = c.state()!;
      const kept = () => JSON.stringify([hand(c), state.charges, state.draws.levelUp, state.clock.tick,
        state.stats.cards, seen(c), saved(), c.replay()?.inputs]);
      const before = kept();
      move(centre(tool));
      expect(under(page, at)).toBe(tool);
      c.handFocus(under(page, at));
      c.step();
      expect(c.ui().handFocus).toEqual({ tool: tool.name });
      const tip = show(label + ' hover').page;
      expect(shapes(tip)).toEqual(shapes(page));
      badges(c, tip);
      for (const key of ['run.card.help_reroll', 'run.card.tool_dim_used']) {
        const shown = lines(tip, words(key));
        expect.soft(shown.length, label + ' hover ' + key).toBe(key === 'run.card.help_reroll' || !tool.enabled ? 1 : 0);
        for (const t of shown) {
          expect.soft(inside(t.rect, winBox) && (!t.clip || inside(t.rect, t.clip))
            && !t.ends && !t.fade && (t.fit ?? 1) === 1, label + ' whole ' + key).toBe(true);
          expect.soft(tip.items.some(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part.startsWith('badge.count')
            && meets(i.rect, t.rect)), label + ' tip clears counts').toBe(false);
        }
      }
      move(neutral);
      expect(under(tip, at)).toBeNull();
      c.handFocus(under(tip, at));
      c.step();
      expect(c.ui().handFocus ?? null).toBeNull();
      const off = show(label + ' off');
      expect(shapes(off.page)).toEqual(shapes(page));
      for (const key of ['run.card.help_reroll', 'run.card.tool_dim_used'])
        expect(lines(off.page, words(key)), label + ' tip closes').toHaveLength(0);
      expect(kept()).toBe(before);
      return off;
    }
    function spend(page: Composed) {
      // A mouse tool acts on down. Move and press within the same step;
      // there is no intervening tool-hover frame on this path.
      const tool = target(page, reroll), point = centre(tool);
      move(point);
      margin.down(down, point);
      expect(c.pressed()).toBe(true);
      expect(tablet.down(down, point)).toBeUndefined();
      const gate = pointer.phoneDown(down, point);
      if (gate === null) throw Error('Mouse landing refused');
      const hit = pointer.controlAt(point);
      expect(pointer.landing(gate, null)).toBeUndefined();
      if (!hit || !hit.enabled || hit.id !== reroll || pointer.onHandCard(hit)) throw Error('Missing live Reroll');
      expect([hit.name, hit.hit, hit.drawn]).toEqual([tool.name, tool.hit, tool.drawn]);
      expect(shapes(live.page!)).toEqual(shapes(page));
      focus.press(c.screen(), hit.id);
      expect(c.act(hit.id, (point.x - hit.drawn.x) / hit.drawn.width)).toBe('input');
      margin.up(up, true);
      move(neutral);
      expect(under(live.page!, neutral)).toBeNull();
      c.handFocus(under(live.page!, neutral));
    }
    return { c, focus, show, spend, move, readTool };
  };

  const first = await game(saves, SEED), c = first.c;
  const title = composed(c), ride = target(title, 'menu.title.ride'), start = centre(ride);
  expect(ride.enabled && under(title, start) === ride && c.pressed()).toBe(true);
  first.focus.press(c.screen(), ride.id);
  expect(c.act(ride.id, (start.x - ride.drawn.x) / ride.drawn.width)).toBe('screen');
  expect(c.state()!.meta.start.firstRun).toBe(true);
  advance(c, () => !!hand(c));
  expect(c.ui().handMoment?.name).toBe('entrance');
  settled(c);
  first.move(neutral);
  const initial = { ...c.state()!.charges }, tick = c.state()!.clock.tick;
  expect(initial.reroll).toBe(1);
  const homes = get('hud', 'hud_wave')!.elements.filter(e => !e.hidden && e.part === 'slot.hud');
  expect(homes).toHaveLength(12);
  function inspect(app: typeof first, label: 'earned' | 'paid' | 'resumed') {
    const core = app.c, state = core.state()!, layout = core.layout(), fresh = label === 'earned';
    expect(layout).toMatchObject({ family, widthPx: 1920, heightPx: 1080, safe: winBox });
    expect([core.ui().lesson?.device, core.ui().handMode, core.ui().handFocus ?? null, state.clock.tick, state.stats.cards])
      .toEqual(['keys', 'pick', null, tick, 0]);
    expect(hand(core)).toMatchObject({ handNo: 1, level: 2, op: fresh ? 1 : 2, cost: xpNeed(1), banishAsk: null });
    expect(state.charges).toEqual({ ...initial, reroll: fresh ? 1 : 0 });
    expect(toolTold(state, hand(core)!).reroll).toBe(fresh ? 'ready' : 'used');
    expect(state.build.weapons.map(w => [w.item, w.rank])).toEqual([['greatsword', 1]]);
    expect(state.build.relics).toEqual([]);
    const faces = captureHandFaces(state);
    expect(faces.map(f => f.card.item)).toEqual(fresh ? ['knight_lance', 'blight_curse', 'relic_trolls_heart']
      : ['iron_bulwark', 'longbow', 'spiked_flail']);
    const shot = app.show(label), page = shot.page;
    expect(under(page, neutral)).toBeNull();
    expect(seats(page)).toHaveLength(7);
    for (const key of lessons) expect(lines(page, words(key)), label + ' ' + key).toHaveLength(1);
    for (const key of ['run.card.help_reroll', 'run.card.tool_dim_used'])
      expect(lines(page, words(key)), label + ' no tool tip at rest').toHaveLength(0);
    badges(core, page);
    for (const id of ids) expect(target(page, id).enabled, id).toBe(fresh || id !== reroll);
    picture(core, page, label);
    return app.readTool(page, label);
  }
  function picture(core: Core, page: Composed, label: string,
    exchange?: { faces: ReturnType<typeof captureHandFaces>; light: number }) {
    const layout = core.layout(), faces = exchange?.faces ?? captureHandFaces(core.state()!), m = core.ui().handMoment!;
    const entering = m.name === 'entrance';
    expect(faces).toHaveLength(3);
    expect(m.parts.cards).toHaveLength(3);
    const whole = (k: Item) => k.alpha > 0 && k.rect.width > 0 && k.rect.height > 0
      && inside(k.rect, layout.safe) && (!k.clip || inside(k.rect, k.clip));
    const pictures = page.items.filter((k): k is Exclude<Item, { kind: 'text' }> => k.kind !== 'text' && k.alpha > 0);
    const news = lines(page, words('run.card.badge_new'));
    let count = 0;
    for (const [i, f] of faces.entries()) {
      const part = m.parts.cards[i]!;
      if (entering && !(part.light > 0 && part.rise > 0)) continue;
      if (exchange?.light === 0) continue;
      count++;
      const t = target(page, 'card:' + i), item = f.card.item!, why = label + ' ' + item;
      expect(f.card.isNew && !f.card.held && !f.loan && f.badges.includes('run.card.badge_new'), why).toBe(true);
      expect(t.name).toBe('card ' + item);
      const tags = t.over.filter(k => k.kind !== 'text' && whole(k)
        && (k.piece?.part === 'pill.dark.plain' || k.piece?.part === 'ribbon.card'));
      const own = news.filter(k => meets(k.rect, t.drawn) || t.over.includes(k) || tags.some(b => inside(k.rect, b.rect)));
      expect.soft(own.length, why + ' one New, not tag plus rank').toBe(1);
      if (exchange) {
        for (const k of own) expect.soft(k.alpha, why + ' tag light').toBeCloseTo(exchange.light, 8);
        for (const k of lines(page, nameOf(item)).filter(k => inside(k.rect, t.drawn)))
          expect(k.alpha, why + ' name light').toBeCloseTo(exchange.light, 8);
      }
      expect.soft(own.filter(k => whole(k) && !k.ends && !k.fade && (k.fit ?? 1) === 1
        && tags.some(b => inside(k.rect, b.rect)) && !page.items.slice(page.items.indexOf(k) + 1)
          .some(b => b.alpha > 0 && meets(b.rect, k.rect) && (!b.clip || meets(b.clip, k.rect)))).length,
      why + ' visible rim tag').toBe(1);
      expect(lines(page, nameOf(item)).filter(k => whole(k) && inside(k.rect, t.drawn)), why).toHaveLength(1);
      expect(pictures.filter(k => whole(k) && inside(k.rect, t.drawn) && k.art?.address === itemAddress(item)), why).toHaveLength(1);
    }
    expect.soft(news.length, label + ' New total').toBe(count);
    expect(page.controls.filter(t => !t.unseen && t.id.startsWith('card:')), label).toHaveLength(count);
    const field = entering ? m.parts.field : settingNumber('level_up_field_light');
    const shade = page.items.findIndex(k => k.kind === 'rect' && k.fill?.alpha === 1 - field
      && k.rect.width === win.width && k.rect.height === win.height);
    if (field < 1 || !entering) expect(shade).toBeGreaterThanOrEqual(0);
    else expect(page.items.some(k => k.kind === 'rect' && k.alpha > 0 && (k.fill?.alpha ?? 0) > 0
      && k.rect.width === win.width && k.rect.height === win.height)).toBe(false);
    const slots = pictures.filter(k => k.piece?.part === 'slot.hud' || k.piece?.part === 'slot.hud.final' || k.piece?.part === 'slot');
    const lit = pictures.filter(k => whole(k) && page.items.indexOf(k) > shade);
    const correct = homes.filter(home => {
      const [x, y, width, height] = home.box! as [number, number, number, number];
      const r = pinnedRect(layout, { x, y, width, height }, 'top_left');
      const local = lit.filter(k => inside(k.rect, r)), equipped = home.name === 'weapon slot 1';
      const art = local.flatMap(k => k.art ? [k.art.address] : []);
      const rank = local.filter(k => k.piece?.part === 'pips' && k.piece.state?.includes('filled')).length;
      return slots.some(k => k.piece?.part === 'slot.hud' && local.includes(k) && inside(r, k.rect))
        && !lit.some(k => k.piece?.part === 'plate.lesson' && meets(k.rect, r))
        && (equipped ? art.length === 1 && art[0] === itemAddress('greatsword') && rank === 1 : !art.length && !rank);
    });
    expect.soft([slots.length, correct.length], label + ' total / lit normal homes with starter').toEqual([12, 12]);
  }

  // Submit every entrance frame on its own fresh ride: keep the original
  // cold first receipt at rest independent of any earlier lesson credit.
  {
    const memory = createSaves({ door: memoryDoor(new Map<string, string>()) });
    expect(await memory.open()).toMatchObject({ status: 'saved', local: 'new' });
    const trace = await game(memory, SEED), app = trace.c;
    const ride = target(composed(app), 'menu.title.ride');
    expect(app.pressed()).toBe(true);
    trace.focus.press(app.screen(), ride.id);
    expect(app.act(ride.id, (centre(ride).x - ride.drawn.x) / ride.drawn.width)).toBe('screen');
    advance(app, () => !!hand(app));
    expect(app.handSubmittedPair()).toBe(false);
    const h = hand(app)!, state = app.state()!;
    expect(h.inputFrom - state.run.gateTick).toBe(20);
    for (let step = 0; step <= 48; step++) {
      const entering = step < 48, label = 'opening ' + step;
      expect(app.ui().handMoment, label).toMatchObject(entering
        ? { name: 'entrance', step, steps: 48 } : { name: 'rest', step: null, steps: null });
      expect(hand(app)).toBe(h);
      expect([state.clock.tick, state.charges, state.stats.cards]).toEqual([tick, initial, 0]);
      const { page } = trace.show(label, entering);
      picture(app, page, label);
      if (entering) {
        // Even a lit control waits for the app, including entrance at gate equality.
        expect(app.act('card:0'), label).toBe('none');
        expect(app.step()).toBe(true);
      }
    }
    expect(state.run.gateTick).toBeGreaterThanOrEqual(h.inputFrom);

    // Follow the real mouse press on this separate ride. Keep the cold receipt
    // and save/Resume path below independent of submissions during the swap.
    trace.move(neutral);
    const opening = inspect(trace, 'earned'), offered = structuredClone(captureHandFaces(state));
    const oldCards = structuredClone(hand(app)!.cards), beforeDown = unchanged(app);
    const rolls = () => app.replay()!.inputs.filter(i => i.type === 'reroll');
    expect(rolls()).toHaveLength(0);
    trace.spend(opening.page);
    expect(unchanged(app)).toBe(beforeDown);
    expect(app.step()).toBe(true);
    const paidHand = hand(app)!, gate = paidHand.inputFrom, start = state.run.gateTick;
    expect(paidHand).toMatchObject({ handNo: 1, level: 2, op: 2, banishAsk: null });
    expect(gate - start).toBe(20);
    expect(rolls()).toHaveLength(1);
    expect(opening.frame?.current(opening.source, opening.page)).toBe(false);
    const bought = captureHandFaces(state), keep = unchanged(app), draws = structuredClone(state.draws.levelUp);
    expect(offered.map(f => f.card.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
    expect(bought.map(f => f.card.item)).toEqual(['iron_bulwark', 'longbow', 'spiked_flail']);
    const swap = ticksOf(settingNumber('level_up_chain_swap_s'));
    const settle = ticksOf(settingNumber('level_up_chain_input_opens_s'));
    // The guard's full duration sets the hold. Only the ticks still owed
    // AFTER the spend determine when the rules (not the animation) open.
    const span = swap + settle, delay = ticksOf(optionNumber(state, app.data, 'cardInputDelayS'));
    const held = Math.max(0, span - delay), unlock = Math.max(span, held + gate - start);
    expect(swap).toBeGreaterThan(2);
    expect(settle).toBeGreaterThan(0);
    for (let n = 0; n <= unlock; n++) {
      const phase = n < swap ? 'swap' : n < span ? 'settle' : 'rest';
      const label = 'paid ' + phase + ' ' + n, moment = app.ui().handMoment!;
      const old = 2 * n < swap, light = n < swap ? Math.abs(1 - 2 * n / swap) : 1;
      expect([moment.name, moment.step, moment.steps, moment.by, moment.chosen, moment.parts.swap], label)
        .toEqual(n < swap ? ['swap', n, swap, 'reroll', null, n / swap]
          : n < span ? ['settle', n - swap, settle, null, null, null] : ['rest', null, null, null, null, null]);
      expect(moment.before, label).toEqual(n < swap ? oldCards : null);
      expect(state.run.gateTick, label).toBe(start + Math.max(0, n - held));
      expect(hand(app)!.inputFrom).toBe(gate);
      expect([state.clock.tick, state.stats.cards, state.charges, state.draws.levelUp], label)
        .toEqual([tick, 0, { ...initial, reroll: 0 }, draws]);
      expect([app.ui().handMode, app.ui().handFocus ?? null, toolTold(state, hand(app)!).reroll])
        .toEqual(['pick', null, 'used']);
      expect(unchanged(app), label).toBe(keep);
      const { page } = trace.show(label, false, phase, old);
      for (const key of lessons) expect(lines(page, words(key)), label + ' ' + key).toHaveLength(old ? 0 : 1);
      for (const key of ['run.card.help_reroll', 'run.card.tool_dim_used'])
        expect(lines(page, words(key)), label + ' no tooltip').toHaveLength(0);
      badges(app, page);
      expect(target(page, reroll).enabled, label).toBe(false);
      const faces = old ? offered : bought;
      for (const f of [...offered, ...bought]) {
        const item = f.card.item!;
        expect(lines(page, nameOf(item)), label + ' ' + item).toHaveLength(light > 0 && faces.includes(f) ? 1 : 0);
      }
      picture(app, page, label, { faces, light });
      expect(phase === 'rest' && state.run.gateTick >= gate, label).toBe(n === unlock);
      if (n < unlock) {
        for (const id of ids) expect(app.act(id), label + ' locked ' + id).toBe('none');
        expect(unchanged(app), label).toBe(keep);
        expect(app.step()).toBe(true);
      } else {
        expect(state.run.gateTick).toBeGreaterThanOrEqual(gate);
        expect(seats(page)).toEqual(seats(opening.page));
        expect(target(page, 'card:0').enabled).toBe(true);
        expect(app.act('card:0'), label + ' first unlocked press').toBe('input');
        expect(rolls()).toHaveLength(1);
      }
    }
  }

  expect(c.handSubmittedPair()).toBe(false);
  const earned = inspect(first, 'earned'), before = handPressKey(c.screen(), c.state()!.run.overlay);
  first.spend(earned.page);
  advance(c, () => hand(c)?.op === 2);
  settled(c);
  expect(handPressKey(c.screen(), c.state()!.run.overlay)).not.toBe(before);
  expect(earned.frame?.current(earned.source, earned.page)).toBe(false);
  const paid = inspect(first, 'paid');
  expect(seats(paid.page)).toEqual(seats(earned.page));
  expect(c.replay()!.inputs.filter(i => i.type === 'reroll')).toHaveLength(1);
  const { status, run } = await saves.takeOver();
  expect(status).toBe('saved');
  expect(run).toMatchObject({ kind: 'ready', why: 'afterTool' });
  const reopened = createSaves({ door: memoryDoor(new Map(store)) });
  expect(await reopened.open()).toMatchObject({ status: 'saved', local: 'loaded' });
  expect(reopened.run()).toEqual(run);
  const second = await game(reopened, SEED + 1), next = second.c;
  for (const id of ['menu.title.main_menu', 'resume_card', 'menu.resume.resume']) {
    expect(next.pressed()).toBe(true);
    second.focus.press(next.screen(), id);
    expect(next.act(id)).toBe('screen');
  }
  settled(next);
  second.move(neutral);
  expect(next.handSubmittedPair()).toBe(false);
  expect(next.state()!.meta.seed).toBe(SEED);
  expect(hand(next)!.cards).toEqual(hand(c)!.cards);
  expect(next.state()!.draws.levelUp).toEqual(c.state()!.draws.levelUp);
  const resumed = inspect(second, 'resumed');
  expect(shapes(resumed.page)).toEqual(shapes(paid.page));
  expect(resumed.page).not.toBe(paid.page);
}, RIDES_LOOP_MS);

import { reasonPress } from '../../src/app/paused-reason';

// 037:6, 038, 056. Same H1 on the named driven page and a live Face
// mouse. Observe the composed surface, not a screenshot or GPU readback.
for (const driven of [true, false]) it('PC100 ' + (driven ? 'driven' : 'live')
  + ' H1: Banish asks over the same two HUD rows and Cancel returns the deal', async () => {
  await widths();
  const size = 100, forms = formsOf(), saves = createSaves({ door: memoryDoor() });
  await forms.hold(family, size);
  expect(forms.state(family, size)).toBe('held');
  expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
  const win = driven ? windowOf('wide') : { name: null, width: 1920, height: 1080, deviceScale: 1,
    touch: false, insets: { top: 0, right: 0, bottom: 0, left: 0 } };
  const c = createCore({ window: win, seed: SEED, saves, forms: forms.state, handMoment: !driven });
  expect([win.name, win.touch, win.deviceScale, c.store.setting('mouse_control_mode')])
    .toEqual([driven ? 'wide' : null, false, 1, 'face']);
  expect(c.pressed()).toBe(true);
  expect(c.act('menu.title.ride')).toBe('screen');
  if (driven) advance(c, () => !!hand(c) && c.state()!.run.gateTick >= hand(c)!.inputFrom);
  else settled(c);
  const layout = c.layout(), state = c.state()!, h = hand(c)!;
  expect(layout).toMatchObject({ family, widthPx: 1920, heightPx: 1080, pxPerUnit: 1 });
  expect(h).toMatchObject({ handNo: 1, op: 1, banishAsk: null });
  expect(h.cards[1]).toMatchObject({ item: 'blight_curse', isNew: true });
  expect(state.build.weapons.map(w => [w.item, w.rank])).toEqual([['greatsword', 1]]);
  const kept = () => JSON.stringify([hand(c)!.cards, c.state()!.charges, c.state()!.build,
    c.state()!.clock.tick, c.state()!.draws.levelUp, c.state()!.stats.cards]);
  const before = kept(), start = c.replay()!.inputs.length;
  const get = (id: string, m: string) => loadedLayout(id, m, family, size);
  const options: ComposeOptions = { overScene: true, words, nameOf, scroll: {},
    deviceScale: win.deviceScale, shut: c.shut, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, height) => iconWidth(COMMITTED, p, height) };
  const paint = (file: LayoutFile) => compose(file, layout, options);
  const painted = (v: Item) => v.alpha > 0 && v.rect.width > 0 && v.rect.height > 0
    && (v.kind === 'text' ? v.color.alpha > 0 && v.text.length > 0
      : !!(v.piece || v.art || v.fill?.alpha || v.stroke?.alpha || v.wash || v.glow));
  const whole = (v: Item) => painted(v) && v.alpha === 1 && !v.fade && !v.ends
    && (!v.clip || inside(v.rect, v.clip)) && inside(v.rect, layout.safe);

  // Bind ordinary play separately. Include empty sockets and unfilled pips;
  // neither twelve pieces anywhere nor a copied sample rank is enough.
  const hud = layoutFile('hud', 'hud_wave', family, size / 100);
  expect(hud).not.toBe(get('hud', 'hud_wave'));
  const wave = paint(bound('hud', hud, state, c.ui(), true, undefined, c.view(), c.flashing()));
  type Picture = Exclude<Item, { kind: 'text' }>;
  const pictures = (p: Composed) => p.items.filter((k): k is Picture => k.kind !== 'text' && k.alpha > 0);
  const slots = (p: Composed) => pictures(p).filter(k => k.piece?.part === 'slot.hud' || k.piece?.part === 'slot.hud.final');
  const homes = slots(wave).map(k => k.rect).sort((a, b) => a.y - b.y || a.x - b.x);
  expect(homes).toHaveLength(12);
  expect(homes.map(r => [r.x, r.y])).toEqual(homes.map((_, i) => [20 + 78 * (i % 6), i < 6 ? 126 : 207]));
  const gear = (p: Composed) => {
    const plates = slots(p);
    return pictures(p).filter(k => plates.includes(k) || ((k.art || k.piece?.part === 'pips')
      && plates.some(s => inside(k.rect, s.rect))));
  };
  const signature = (parts: Picture[]) => parts.map(k => [k.rect, k.piece?.part, k.piece?.state, k.art?.address, k.alpha]);
  const native = gear(wave);
  expect(native.filter(k => k.piece?.part === 'slot.hud')).toHaveLength(12);
  expect(native.flatMap(k => k.art ? [k.art.address] : [])).toEqual([itemAddress('greatsword')]);
  expect(native.filter(k => k.piece?.part === 'pips').map(k => k.piece?.state))
    .toEqual(['diamond filled', 'diamond empty', 'diamond empty', 'diamond empty', 'diamond empty']);
  expect(native.every(whole)).toBe(true);
  expect(native.filter(k => k.art || k.piece?.part === 'pips').every(k => inside(k.rect, homes[0]!))).toBe(true);

  const tool = 'run.card.tool_banish', cancel = 'run.card.cancel', yes = 'run.card.banish_confirm';
  const cards = h.cards.map((_, i) => 'card:' + i);
  const seats = [...cards, ...inputs.tools.order.map(t => 'run.card.tool_' + t)];
  const focus = new Focus(), taps = new TapWatch();
  const live: { page: Composed | null; frame: HandFrame | null; key: string; stale: boolean } =
    { page: null, frame: null, key: '', stale: false };
  const input = () => ({ lastDevice: 'pointer' as const, fingerLast: false, taps, touch: null, rest: null, mixed: true });
  const route = clerestoryRoute(c, () => ({ ...live, ...input(), onHand: c.screen().id === HAND_STANDARD.id }));
  const tablet = tabletRoute(c, () => ({ ...live, input: input() }));
  const pointer = handPointer(c, driven, HAND_STANDARD.id, route, refresh, () => live.page?.controls ?? [],
    () => false, BACK, { taken: null, stale: false, get composed() { return live.page; },
      busy: n => taps.waits(n) || taps.other(n) });
  const deal = () => handPressKey(c.screen(), c.state()!.run.overlay);
  const identity = () => JSON.stringify([deal(), c.ui().handFocus, c.ui().handMode, hand(c)?.banishAsk, c.ui().handMoment]);
  function refresh() {
    const screen = c.screen(), moment = screen.moment!, asking = screen.id === 'banish_confirm';
    if (live.page && live.key === identity() && pointer.reusableOrdinary()) return;
    expect(c.state()!.run.overlay).toBe(h);
    expect([c.layout() === layout, forms.state(family, size), c.holding(), c.halted(), c.asking(), c.review])
      .toEqual([true, 'held', false, false, false, null]);
    c.promptCaps(asking ? { by: 'keys', on: null } : null);
    const ui = c.ui();
    expect([c.fixed(), c.store.textSizePct(), c.banner(), c.fading(), ui.handMoment?.name ?? null, ui.lesson?.device,
      ui.handDetail ?? null, kept()]).toEqual([false, size, null, null, driven ? null : 'rest', 'keys', null, before]);
    expect(ui.handChain).toEqual({ from: 1, to: 1 });
    const source = get(screen.id, formMoment(screen.id, moment, family, size))!;
    const room = roomUnderBanner(screen.id, source, moment, c.banner(), m => get(screen.id, m));
    expect(room.file).toBe(source);
    const prior = JSON.stringify(source);
    const file = bound(screen.id, room.file, state, ui, !c.fixed(), room.sibling, c.view(), c.flashing(), 'presenter', false,
      driven ? 'driven' : () => { throw Error('PC borrowed a portrait receipt'); });
    const laid = overRide(underBanner(screen.id, c.saveStands(), file, get)!);
    const seal = !driven && !asking ? c.prepareHand(source, laid) : null;
    const page = paint(laid), frame = seal?.(page) ?? null;
    expect(JSON.stringify(source)).toBe(prior);
    if (asking) {
      // Neither the non-presenter nor a lookalike form owns this projection.
      const stock = bound(screen.id, source, state, ui, true, room.sibling, c.view(), c.flashing());
      const copy = bound(screen.id, structuredClone(source), state, ui, true, room.sibling, c.view(), c.flashing(), 'presenter', false);
      for (const other of [stock, copy]) {
        expect(other.elements.some(e => e.name === 'build strip panel' && !e.hidden)).toBe(true);
        expect(other.elements.some(e => !e.hidden && e.part === 'slot.hud')).toBe(false);
      }
      const original = paint(overRide(underBanner(screen.id, c.saveStands(), stock, get)!));
      expect(shapes(page)).toEqual(shapes(original));
      const overlay = (p: Composed) => {
        const grounds = p.items.filter(k => k.kind === 'rect' && !!k.fill?.alpha && !k.piece
          && k.rect.width === layout.widthPx && k.rect.height === layout.heightPx);
        expect(grounds).toHaveLength(2);
        return p.items.slice(p.items.indexOf(grounds[1]!));
      };
      expect(overlay(page)).toEqual(overlay(original));
    }
    live.page = page;
    live.frame = frame;
    live.key = identity();
    pointer.installed(page, false);
    const visible = () => live.page === page && live.key === identity() && !c.halted() && !c.holding()
      && !c.fading() && !c.banner() && c.layout() === layout && hand(c) === h;
    const returned: Composed[] = [];
    const render = (picture: Composed) => {
      expect(visible() && picture === page).toBe(true);
      returned.push(picture);
      return picture;
    };
    expect(!!frame).toBe(!driven && moment === HAND_STANDARD.moment);
    if (frame) {
      expect(frame.current(source, page)).toBe(true);
      pointer.present(page, { visible, render }, surface => tablet.submit(frame, page, surface));
      expect(c.handSubmittedPair()).toBe(true);
    } else { pointer.interrupt(); render(page); tablet.leave(); }
    expect(returned).toHaveLength(1);
    expect(returned[0]).toBe(page);
    expect(kept()).toBe(before);
  }
  // game.ts uses a second lookup for a disabled Settings reason. Neither
  // that route nor a covered card is a fallback for a miss on the question.
  function hitAt(point: { x: number; y: number }) {
    const hit = pointer.controlAt(point);
    if (hit) return hit;
    const dim = pointer.controlAt(point, true);
    return dim && !dim.enabled && reasonPress(c.screen(), family, dim.id) ? dim : null;
  }
  function draw(moment: string) {
    const asking = moment === 'banish_new', screen = c.screen();
    expect(screen).toMatchObject({ id: asking ? 'banish_confirm' : 'level_up', moment });
    expect(h.banishAsk).toBe(asking ? 1 : null);
    refresh();
    const page = live.page!;
    const dims = page.items.filter(k => k.kind === 'rect' && painted(k) && !k.piece && !k.art && !k.stroke?.alpha
      && !k.glow && !k.wash && k.rect.x === 0 && k.rect.y === 0
      && k.rect.width === layout.widthPx && k.rect.height === layout.heightPx);
    expect(dims.every(whole)).toBe(true);
    const playAlpha = 1 - settingNumber('level_up_field_light');
    expect(dims.map(k => k.kind === 'rect' && k.fill)).toEqual(asking
      ? [{ color: 0, alpha: playAlpha }, { color: 0, alpha: 0.45 }] : [{ color: 0, alpha: playAlpha }]);
    const play = page.items.indexOf(dims[0]!), end = asking ? page.items.indexOf(dims[1]!) : page.items.length;
    const parts = gear(page);
    expect.soft(parts.every(k => play < page.items.indexOf(k) && page.items.indexOf(k) < end
      && (!k.clip || inside(k.rect, k.clip))), moment + ' between grounds').toBe(true);
    expect.soft(signature(parts), moment + ' native gear').toEqual(signature(native));
    // All paint intersecting any combat home must be native, apart from
    // the translucent grounds. The prompt's own frame is a separate slot.
    const touching = page.items.filter(k => painted(k) && !dims.includes(k) && homes.some(b => meets(b, k.rect)));
    expect.soft(touching, moment + ' uncovered combat marks').toEqual(native);
    const bare = pictures(page).filter(k => k.piece?.part === 'slot');
    expect(bare.map(k => page.items.indexOf(k) > end)).toEqual(asking ? [true] : []);
    const rows = cards.map(id => target(page, id));
    const tops = rows.flatMap(t => [t.drawn.y, ...t.over.filter(k => k.alpha > 0 && k.kind !== 'text'
      && (k.piece?.part === 'pill.dark.plain' || k.piece?.part === 'ribbon.card')).map(k => k.rect.y)]);
    expect.soft(Math.min(...tops) - Math.max(...homes.map(foot)), moment + ' card clearance')
      .toBeGreaterThanOrEqual(inputs.rule.rows_clear_pt * unitsPerPt(family) * layout.pxPerUnit);
    const active = asking ? [cancel, yes] : moment === 'hand_pick_banish' ? [...cards, tool] : seats;
    expect(page.controls.filter(t => t.enabled).map(t => t.id).sort()).toEqual([...active].sort());
    for (const id of active) {
      const t = target(page, id);
      expect(under(page, centre(t)), id).toBe(t);
      expect(hitAt(centre(t)), id).toBe(t);
      expect(t.hit).toEqual(t.drawn);
      expect(inside(t.hit, layout.safe)).toBe(true);
    }
    if (asking) {
      const front = page.items.slice(end + 1).filter(painted);
      const panel = front.filter(k => k.kind === 'rect' && k.piece?.part === 'panel.frame');
      expect(panel).toHaveLength(1);
      const box = panel[0]!.rect;
      expect(whole(panel[0]!) && whole(bare[0]!) && inside(bare[0]!.rect, box)).toBe(true);
      const art = front.filter(k => k.kind !== 'text' && k.art?.address === itemAddress('blight_curse'));
      expect(art).toHaveLength(1);
      expect(whole(art[0]!) && inside(art[0]!.rect, bare[0]!.rect)).toBe(true);
      expect(front.slice(front.indexOf(art[0]!) + 1).some(k => meets(k.rect, art[0]!.rect))).toBe(false);
      const message = lines(page, words('run.card.banish_new', { item: nameOf('blight_curse') }));
      expect(message).toHaveLength(1);
      expect(front.includes(message[0]!) && whole(message[0]!)).toBe(true);
      const left = target(page, cancel), rightButton = target(page, yes);
      expect(right(left.hit)).toBeLessThanOrEqual(rightButton.hit.x);
      for (const t of [left, rightButton]) {
        expect(inside(t.hit, box)).toBe(true);
        expect(front.some(k => k.kind === 'rect' && k.piece?.part === (t === left ? 'button.iron' : 'button.gold')
          && whole(k) && inside(t.drawn, k.rect) && inside(k.rect, t.drawn))).toBe(true);
        expect(lines(page, words(t.id)).some(k => front.includes(k) && whole(k) && meets(k.rect, t.drawn))).toBe(true);
      }
      for (const id of seats) {
        const covered = target(page, id);
        expect(covered.enabled).toBe(false);
        expect(hitAt(centre(covered))).toBeNull();
      }
      for (const point of [{ x: 1, y: 1 }, { x: box.x - 1, y: centre(left).y },
        { x: right(left.hit), y: centre(left).y }, { x: right(rightButton.hit), y: centre(rightButton).y },
        ...homes.map(b => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 }))]) expect(hitAt(point)).toBeNull();
    }
    return page;
  }
  function press(page: Composed, id: string, taken: 'screen' | 'input') {
    const t = target(page, id), p = centre(t);
    const down = { pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, buttons: 1, type: 'pointerdown' };
    expect(t.enabled && c.pressed()).toBe(true);
    const gate = pointer.phoneDown(down, p);
    if (!gate) throw Error('Mouse landing refused');
    const hit = hitAt(p);
    expect(pointer.landing(gate, null)).toBeUndefined();
    if (!hit || hit !== t) throw Error('Target changed before landing: ' + id);
    const along = (p.x - hit.drawn.x) / hit.drawn.width;
    const card = pointer.onHandCard(hit);
    expect(card).toBe(id === 'card:1');
    if (card) {
      const held = { pointer: down.pointerId, id: hit.id, deal: deal(), along };
      pointer.hold(held, down);
      expect(c.pressed() && held.deal === deal()).toBe(true);
      const lift = { ...down, type: 'pointerup', buttons: 0 }, up = hitAt(p);
      if (!up || up.id !== held.id || !pointer.release(held, lift, p, up)) throw Error('Card lift missed its deal');
    }
    focus.press(c.screen(), hit.id);
    expect(c.act(hit.id, along)).toBe(taken);
    c.handFocus(null);
    expect(c.step()).toBe(true);
  }
  const first = draw(HAND_STANDARD.moment);
  press(first, tool, 'screen');
  press(draw('hand_pick_banish'), 'card:1', 'input');
  press(draw('banish_new'), cancel, 'input');
  expect(shapes(draw(HAND_STANDARD.moment))).toEqual(shapes(first));
  expect(c.ui().handMode).toBe('pick');
  const sent = c.replay()!.inputs.slice(start);
  expect(sent.map(i => i.type)).toEqual(['banish', 'cancel']);
  expect(sent[0]).toMatchObject({ position: 1 });
}, RIDES_LOOP_MS);
