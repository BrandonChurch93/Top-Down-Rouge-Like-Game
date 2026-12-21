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
      expect(text.map(t => clean(t.text))).toEqual(read.flatMap(l => l ? [clean(words(l.key, l.vars))] : []));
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
      const original = bound(screen.id, source, state, facts, !c.fixed(), room.sibling, view, flashing, 'presenter', false);
      const dress = (f: LayoutFile) => overRide(underBanner(screen.id, c.saveStands(), f, get)!);
      const ordinary = dress(original);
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
