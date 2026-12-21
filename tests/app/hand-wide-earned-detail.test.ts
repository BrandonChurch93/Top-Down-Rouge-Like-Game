// Fixed Text 150, fresh account, actual first pick and earned second deal.
// Headless consumer of the ordinary game.ts binding / compose / submission seam.
// The synchronous surface below witnesses page identity, not a browser, GPU,
// texture residency, or installation by game.refresh. No alternate fitter.
import { expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { formsOf } from '../../src/app/forms';
import { handPressKey } from '../../src/app/hand-baton';
import { handPortico } from '../../src/app/hand-portico';
import { handSconce } from '../../src/app/hand-sconce';
import type { HandFrame } from '../../src/app/hand-submit';
import type { ComposeOptions } from '../../src/ui/compose';
import type { LayoutFile } from '../../src/ui/layouts';
import { thinUnder } from '../../src/ui/slots-thin';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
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

function badges(c: Core, page: Composed) {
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
    expect(lines(page, value).filter(t => inside(t.rect, box)), id + ': ' + value).toHaveLength(1);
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
