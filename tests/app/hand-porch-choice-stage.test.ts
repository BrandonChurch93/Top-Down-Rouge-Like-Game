// PC125: first frame out of a submitted keyboard hand. This exercises the
// production projection and moment player in memory, not DOM event dispatch.
import '../ui/fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { formsOf } from '../../src/app/forms';
import { handPressKey } from '../../src/app/hand-baton';
import { handPortico } from '../../src/app/hand-portico';
import { handSconce } from '../../src/app/hand-sconce';
import type { HandFrame } from '../../src/app/hand-submit';
import { Focus } from '../../src/app/inputs/intents';
import { keyIntent, ownKeys, QUICKS } from '../../src/app/inputs/keyboard';
import { underBanner } from '../../src/app/leave-banner';
import { LiftChoice } from '../../src/app/lift-choice';
import { overRide } from '../../src/app/title-art';
import { settingNumber } from '../../src/data/index';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import { xpShare } from '../../src/ui/bind';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { handCards } from '../../src/ui/binders/hand-parts';
import { itemOf } from '../../src/ui/item-art';
import type { Rect } from '../../src/ui/window-rule';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { CARD_TOOLS, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions, type Item } from '../../src/ui/compose';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLayout } from '../../src/ui/layouts';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, toHand, windowOf } from './helpers';

const forms = formsOf(), code = 'Digit2';
beforeAll(async () => {
  await forms.hold('computer', 125);
  expect(forms.state('computer', 125)).toBe('held');
});

function until(c: Core, ready: () => boolean) {
  const limit = handLimit();
  for (let i = 0; i < limit && !ready(); i++) c.step();
  expect(ready()).toBe(true);
}

function binding(core: Core) {
  const screen = core.screen(), state = core.state()!, ui = core.ui(), layout = core.layout();
  const view = core.view(), flashing = core.flashing();
  const get = (id: string, m: string) => loadedLayout(id, m, layout.family, core.store.textSizePct());
  const sibling = (m: string) => get(screen.id, m);
  const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, core.banner(), sibling);
  const file = bound(screen.id, room.file, state, ui, !core.fixed(), room.sibling, view, flashing);
  const carried = overRide(underBanner(screen.id, core.saveStands(), file, get)!);
  const options: ComposeOptions = { overScene: true, words, nameOf, deviceScale: core.window().deviceScale,
    scroll: {}, shut: core.shut, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
  return { core, screen, state, ui, layout, view, flashing, room, carried, options, contact: null };
}

function earned() {
  const c = createCore({ seed: SEED, window: windowOf('wide'), handMoment: true, forms: forms.state });
  c.setTextSize(125);
  c.setAttached({ keyboard: true });
  c.setRideDevice('keys');
  toHand(c);
  until(c, () => c.ui().handMoment?.name === 'rest' && !!c.state()!.run.overlay
    && c.state()!.run.gateTick >= c.state()!.run.overlay!.inputFrom);
  expect([c.layout().family, c.store.textSizePct(), c.ui().lesson?.device]).toEqual(['computer', 125, 'keys']);
  const focus = new Focus(), lifts = new LiftChoice(), rail = handSconce(true);
  const first = binding(c);
  let page = compose(handPortico(first), first.layout, first.options);
  let frame: HandFrame | null = null;
  const opening = () => handPressKey(c.screen(), c.state()!.run.overlay);
  expect(focus.on(c.screen(), page.controls)).toBe('card:0');
  c.handFocus(page.controls.find(k => k.id === 'card:0' && k.enabled && !k.unseen)!);

  function picture() {
    const f = binding(c);
    const command = () => ({ lastDevice: 'keys' as const, page, frame, focus, lifts, codes: lifts.sources(),
      controls: page.controls, mixed: false, clear: forms.state('computer', 125) === 'held' });
    const offered: ReturnType<typeof rail.propose>[] = [];
    const laid = handPortico(f, reading => {
      const plan = rail.propose(reading.carried, { ...reading, facts: reading.ui, command }, l => JSON.stringify(l.elements));
      offered.push(plan);
      return plan?.laid ?? null;
    });
    return { f, laid, plan: offered[0], next: compose(laid, f.layout, f.options) };
  }

  function show() {
    const { f, laid, plan, next } = picture();
    expect(plan?.laid).toBe(laid);
    const receipt = plan!.seal(next);
    if (!receipt) throw new Error('No protected PC125 frame');
    page = next;
    frame = receipt;
    expect(receipt.current(f.room.file, page)).toBe(true);
    const displayed: Composed[] = [];
    receipt.submit(page, { visible: () => receipt.current(f.room.file, page), render(p) {
      expect(p).toBe(next);
      displayed.push(p);
      return p;
    } });
    expect(displayed).toHaveLength(1);
    expect(receipt.current(f.room.file, page)).toBe(true);
    return { page, frame: receipt, laid };
  }
  function down() {
    const intent = keyIntent(code, 'hand', false, c.bindings());
    if (intent?.kind !== 'quick') throw new Error('Default second quick missing');
    expect(intent.position).toBe(1);
    const card = page.controls.find(p => p.enabled && !p.unseen && p.id === 'card:' + intent.position)!;
    expect(c.pressed()).toBe(true);
    expect(c.ui().handFocus).toEqual({ card: 0 });
    const landed = rail.land(code, card.id, page, frame);
    expect(landed).toBe(card.id);
    lifts.press(code, landed!, opening());
    expect([...lifts.sources()]).toEqual([code]);
    expect(keyIntent(code, 'hand', false, c.bindings(), true)).toBeNull();
  }
  return { c, rail, lifts, opening, show, down, picture };
}

const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const middle = (r: Rect) => [r.x + r.width / 2, r.y + r.height / 2] as const;
function within(r: Rect, cell: Rect) {
  const [x, y] = middle(r);
  return x >= cell.x && x < cell.x + cell.width && y >= cell.y && y < cell.y + cell.height;
}
const ink = (items: Item[]) => items.filter((i): i is Extract<Item, { kind: 'text' }> =>
  i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 && i.sizePx > 0);
const parts = (items: Item[], ...names: string[]) => items.flatMap(i =>
  i.kind !== 'text' && i.alpha > 0 && i.piece && names.includes(i.piece.part)
    ? [{ part: i.piece.part, state: i.piece.state, rect: i.rect }] : []);
const textIn = (items: Item[], box: Rect) => ink(items).filter(i => within(i.rect, box)).map(i => clean(i.text));
function deal(c: Core) {
  const h = c.state()!.run.overlay;
  if (h?.kind !== 'hand') throw new Error('No open hand');
  return h;
}
const picks = (c: Core) => c.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position);
const bindingOf = (c: Core, id: string) => (c.bindings().keyboard?.[id] ?? ownKeys()[id])!.find(Boolean)!;

// Use the actual submitted hand for the geometry oracle. A badge belongs to a
// ribbon on one control, not to the card's rank line or a reading under it.
function groups(c: Core, page: Composed, faces: ReturnType<typeof captureHandFaces>) {
  const { items, controls } = page;
  expect(controls.filter(k => k.id.startsWith('card:') && !k.unseen)).toHaveLength(3);
  return faces.map((face, index) => {
    const id = 'card:' + index, matches = controls.filter(k => k.id === id && !k.unseen);
    expect(matches, id).toHaveLength(1);
    const card = matches[0]!, cell = card.drawn;
    expect(card.name).toBe('card ' + face.card.item);
    const ribbons = parts(card.over, 'ribbon.card');
    const badges = ribbons.flatMap(r => textIn(items, r.rect));
    expect.soft(badges, id + ' badge words').toEqual(face.badges.map(k => words(k)));
    expect.soft(badges.filter(s => s === words('run.card.badge_new')), id).toHaveLength(1);
    const labels = textIn(items, cell);
    const cap = bindingOf(c, QUICKS[index]!);
    const keys = parts(items, 'key.square', 'key.wide').filter(p => within(p.rect, cell));
    expect.soft(keys.flatMap(p => textIn(items, p.rect)), id + ' quick').toEqual([cap]);
    expect.soft(labels, id + ' face').toEqual(expect.arrayContaining([clean(nameOf(face.card.item!)),
      words(face.kindKey), words('run.card.partner_evo'), clean(words(face.effect.key, face.effect.vars))]));
    // The newest pip paints last at its own depth. Rank reads left to right.
    const pips = parts(items, 'pips').filter(p => within(p.rect, cell))
      .sort((a, b) => middle(a.rect)[0] - middle(b.rect)[0]);
    expect.soft(pips.every(({ rect }) => rect.width > 0 && rect.height > 0), id + ' pip sizes').toBe(true);
    expect.soft(new Set(pips.map(p => middle(p.rect)[1])).size, id + ' pip row').toBe(1);
    expect.soft(new Set(pips.map(p => middle(p.rect)[0])).size, id + ' pip centres').toBe(settingNumber('rank_cap'));
    expect.soft(pips.map(p => p.state), id + ' pips').toEqual(Array.from({ length: settingNumber('rank_cap') },
      (_, n) => n + 1 === face.card.rank ? 'star filled' : n + 1 < face.card.rank ? 'diamond filled' : 'diamond empty'));
    const art = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.art && within(i.rect, cell)
      ? [[i.art.address, i.rect]] : []);
    const notes = [face.mount?.gains, face.partner].flatMap(line => {
      if (!line) return [];
      const expected = clean(words(line.key, line.vars));
      const found = ink(items).filter(i => clean(i.text) === expected && middle(i.rect)[0] >= cell.x
        && middle(i.rect)[0] < cell.x + cell.width);
      expect.soft(found, id + ': ' + expected).toHaveLength(1);
      return found.map(i => [expected, i.rect]);
    });
    // A pulse can grow the outer frame about its centre. It cannot move
    // the art or any child (hand-parts.ts, drawn).
    const copy = ink(items).filter(i => within(i.rect, cell)).map(i => [clean(i.text), i.rect]);
    return { id, centre: middle(cell), ribbons, badges, keys, art, pips, copy, notes };
  });
}

function hud(c: Core, page: Composed) {
  const { items } = page, s = c.state()!;
  const track = parts(items, 'bar.xp.track');
  expect(track).toHaveLength(1);
  const fill = parts(items, 'bar.fill.cyan').filter(p => within(p.rect, track[0]!.rect));
  expect(s.xp.handQueue).toHaveLength(0);
  expect(fill).toHaveLength(xpShare(s) > 0 ? 1 : 0);
  const bar = items.find(i => i.kind !== 'text' && i.piece?.part === 'bar.xp.track' && i.alpha > 0);
  if (!bar || bar.kind === 'text' || !bar.piece) throw new Error('Missing experience track');
  const well = wellOf(COMMITTED, bar.piece, bar.rect);
  expect(fill[0]?.rect.width ?? 0).toBeCloseTo(xpShare(s) * well.width);
  const slots = parts(items, 'slot.hud', 'slot.hud.final');
  expect(slots).toHaveLength(12);
  expect(new Set(slots.map(k => middle(k.rect).join(','))).size).toBe(12);
  const gear = slots.map(slot => ({ slot, inside: items.flatMap(i =>
    i.kind !== 'text' && i.alpha > 0 && within(i.rect, slot.rect) && (i.art || i.piece?.part === 'pips')
      ? [[i.art?.address, i.piece?.state, i.rect]] : []) }));
  expect(gear.filter(g => g.inside.length)).toHaveLength(s.build.weapons.length + s.build.relics.length);
  const skip = parts(items, 'badge.count.wide');
  expect(skip).toHaveLength(1);
  const xp = Math.max(SKIP_FLOOR_XP, Math.floor(deal(c).cost * settingNumber('skip_xp_share')));
  expect(textIn(items, skip[0]!.rect)).toContain(clean(words('run.card.tool_skip_xp', { xp })));
  return { track, fill, gear };
}

it('PC125: first Choice keeps all three submitted groups, XP bar and twelve gear slots at their resting places', () => {
  const t = earned(), { c, lifts } = t;
  const faces = captureHandFaces(c.state()!);
  expect(faces).toHaveLength(3);
  expect(faces.every(f => f.card.isNew && !f.loan)).toBe(true);
  const first = t.show();
  t.down();
  const held = t.show();
  const resting = handCards(held.laid.elements);
  expect(resting).toHaveLength(faces.length);
  for (const [i, face] of faces.entries()) {
    const ids = resting[i]!.children!.flatMap(k => !k.hidden && k.picture ? [itemOf(k.picture)] : []);
    expect(ids).toEqual([face.card.item, ...face.partners]);
  }
  const baseline = structuredClone(groups(c, held.page, faces));
  expect(groups(c, first.page, faces)).toEqual(baseline);
  const panel = structuredClone(hud(c, held.page));
  const state = c.state()!, before = structuredClone([state.build, state.xp, state.charges]);
  const token = t.opening(), id = lifts.lift(code, token);
  expect(id).toBe('card:1');
  t.rail.clear();
  expect(c.pressed()).toBe(true);
  const choice = held.page.controls.find(k => k.id === id && k.enabled && !k.unseen)!;
  c.handFocus(choice);
  expect(c.act(choice.id)).toBe('input');
  c.step();
  const m = c.ui().handMoment!;
  expect(m).toMatchObject({ name: 'choice', step: 0, by: 'pick', chosen: 1, before: faces.map(f => f.card) });
  expect(m.parts.cards.map(k => [k.light, k.rise, k.fall])).toEqual(faces.map(() => [1, 1, 0]));
  expect(m.parts.tools).toBe(1);
  expect(picks(c)).toEqual([]);
  expect([c.state()!.build, c.state()!.xp, c.state()!.charges]).toEqual(before);
  const { next, laid } = t.picture();
  expect.soft(hud(c, next)).toEqual(panel);
  const now = groups(c, next, faces);
  const leaving = handCards(laid.elements);
  expect(leaving).toHaveLength(faces.length);
  for (const [i, group] of now.entries()) {
    expect.soft(group, group.id).toEqual(baseline[i]);
    const a = resting[i]!.box!, b = leaving[i]!.box!;
    const ids = leaving[i]!.children!.flatMap(k => !k.hidden && k.picture ? [itemOf(k.picture)] : []);
    expect.soft(ids, group.id + ' portraits').toEqual([faces[i]!.card.item, ...faces[i]!.partners]);
    if (m.parts.cards[i]!.pulse === null) expect.soft(b, group.id + ' resting box').toEqual(a);
    else {
      expect.soft(b[2]! - a[2]!).toBeCloseTo(b[3]! - a[3]!);
      expect.soft(b[2]!).toBeGreaterThanOrEqual(a[2]!);
    }
  }
  // On departure no extra focused rank or extra stock rank rows are owed.
  expect.soft(ink(next.items).filter(i => clean(i.text) === words('run.card.badge_new'))).toHaveLength(3);
  expect(lifts.lift(code, token)).toBeNull();
  expect(c.act('card:0')).toBe('none');
  until(c, () => c.state()!.run.overlay?.kind !== 'hand');
  expect(picks(c)).toEqual([1]);
  expect(c.state()!.charges).toEqual(before[2]);
  expect(c.ui().lessonsSeen?.filter(k => k === FIRST_CARD || k === CARD_TOOLS)).toEqual([FIRST_CARD, CARD_TOOLS]);
});

it('PC125: an ordinary unfocused Skip still uses the carried Choice and sends no pick', () => {
  const t = earned(), { c } = t;
  c.handFocus(null);
  const opening = structuredClone(deal(c).cards);
  expect(c.act('run.card.tool_skip')).toBe('input');
  c.step();
  expect(c.ui().handMoment).toMatchObject({ name: 'choice', step: 0, by: 'skip', chosen: null, before: opening });
  const { f, next } = t.picture();
  expect(next).toEqual(compose(f.carried, f.layout, f.options));
  until(c, () => c.ui().handMoment?.name !== 'choice');
  expect(picks(c)).toEqual([]);
  expect(c.replay()!.inputs.filter(i => i.type === 'skip')).toHaveLength(1);
});

it('PC125: a real reroll replaces the opening and a stale Digit2 release cannot spend on its replacement', () => {
  const t = earned(), { c, lifts } = t;
  t.show();
  t.down();
  const held = t.show(), old = t.opening(), op = deal(c).op, charges = structuredClone(c.state()!.charges);
  expect(c.act('run.card.tool_reroll')).toBe('input');
  c.step();
  expect(c.ui().handMoment).toMatchObject({ name: 'swap', by: 'reroll' });
  until(c, () => c.ui().handMoment?.name === 'rest' && deal(c).op !== op);
  expect(t.opening()).not.toBe(old);
  expect(c.state()!.charges.reroll).toBe(charges.reroll - 1);
  expect(lifts.holds(code)).toBe(true);
  const before = structuredClone([deal(c), c.state()!.build, c.state()!.xp, c.state()!.charges, c.replay()!.inputs]);
  expect(t.picture().plan ?? null).toBeNull();
  expect(t.rail.land(code, 'card:1', held.page, held.frame)).toBeNull();
  expect(lifts.lift(code, t.opening())).toBeNull();
  expect(lifts.lift(code, t.opening())).toBeNull();
  expect([deal(c), c.state()!.build, c.state()!.xp, c.state()!.charges, c.replay()!.inputs]).toEqual(before);
  expect(picks(c)).toEqual([]);
  expect(c.replay()!.inputs.filter(i => i.type === 'reroll')).toHaveLength(1);
});

import { layoutFile } from './helpers';
import { HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { blockRect } from '../../src/ui/window-rule';
import { RIDES_LOOP_MS } from '../ui/fit/patience';

// SCREENS-run 899,907: both lessons stay on the returned picture until close, not on a departing card.
it('PC125: Digit2 and Enter keep both authored lessons visible and still on every first Choice frame until close', () => {
  const keys = [FIRST_CARD, CARD_TOOLS];
  const native = platesOf(layoutFile('teach_captions', HAND_MOMENTS.first, 'computer', 1.25).elements);
  expect(native.map(p => p.lines.map(l => l.text_key))).toEqual(keys.map(k => [k]));
  const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y
    && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
  const meets = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width
    && a.y < b.y + b.height && b.y < a.y + a.height;
  const faults: string[] = [];
  for (const [key, chosen] of [[code, 1], ['Enter', 0]] as const) {
    const t = earned(), { c, lifts, rail } = t;
    expect(deal(c)).toMatchObject({ handNo: 1, op: 1 });
    const id = 'card:' + chosen, card = deal(c).cards[chosen]!, charges = structuredClone(c.state()!.charges);
    const seen = () => (c.ui().lessonsSeen ?? []).filter(k => k === FIRST_CARD || k === CARD_TOOLS);
    const baseline = new Map<string, string>();
    function check(page: Composed, stage: string) {
      expect([c.handSubmittedPair(), seen(), picks(c), c.state()!.charges]).toEqual([true, [], [], charges]);
      const at = key + ' ' + card.item + ' ' + stage;
      const plates = page.items.filter(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part === 'plate.lesson');
      const cards = parts(page.items, 'card.frame.default', 'card.frame.gold');
      if (plates.length !== 2) faults.push(at + ' plates=' + plates.length);
      for (const [i, k] of keys.entries()) {
        const [x, y, width, height] = native[i]!.plate.box!;
        const want = blockRect(c.layout(), { x: x!, y: y!, width: width!, height: height! });
        const near = plates.filter(p => Math.max(...(['x', 'y', 'width', 'height'] as const)
          .map(n => Math.abs(p.rect[n] - want[n]))) < 0.5 * c.layout().pxPerUnit);
        const hits = ink(page.items).filter(l => clean(l.text) === clean(words(k)));
        const tag = at + ' ' + k;
        if (near.length !== 1 || hits.length !== 1) {
          faults.push(tag + ' native plates=' + near.length + ' words=' + hits.length);
          continue;
        }
        const p = near[0]!, l = hits[0]!, box = p.rect;
        const geometry = JSON.stringify([box, p.alpha, l.rect, l.alpha, l.color, l.sizePx]);
        if (stage === 'focus') baseline.set(k, geometry);
        if (geometry !== baseline.get(k)) faults.push(tag + ' moved or faded: ' + geometry);
        if (!inside(box, c.layout().safe) || !inside(l.rect, box) || (l.fit ?? 1) !== 1
          || l.rect.width <= 0 || l.rect.height <= 0 || (l.clip && !inside(l.rect, l.clip))
          || (p.clip && !inside(box, p.clip)) || cards.some(a => meets(a.rect, box))
          || page.items.slice(page.items.indexOf(l) + 1).some(a => a.alpha > 0 && meets(a.rect, l.rect)))
          faults.push(tag + ' clipped, covered or crossing a card');
      }
    }
    const first = t.show();
    check(first.page, 'focus');
    if (key === code) t.down();
    else {
      expect(keyIntent(key, 'hand', false, c.bindings())?.kind).toBe('confirm');
      expect(c.ui().handFocus).toEqual({ card: chosen });
      expect(c.pressed()).toBe(true);
      expect(rail.land(key, id, first.page, first.frame)).toBe(id);
      lifts.press(key, id, t.opening());
    }
    const held = t.show(), token = t.opening();
    check(held.page, 'held');
    const target = held.page.controls.find(k => k.id === id && k.enabled && !k.unseen)!;
    expect(target.name).toBe('card ' + card.item);
    expect(lifts.lift(key, token)).toBe(id);
    rail.clear();
    expect(c.pressed()).toBe(true);
    c.handFocus(target);
    expect(c.act(target.id)).toBe('input');
    c.step();
    const steps = c.ui().handMoment!.steps!;
    expect(steps).toBeGreaterThan(0);
    expect(steps).toBeLessThanOrEqual(handLimit());
    for (let step = 0; step < steps; step++) {
      expect(c.ui().handMoment).toMatchObject({ name: 'choice', step, steps, by: 'pick', chosen });
      const { f, laid, plan } = t.picture();
      expect(plan ?? null).toBeNull();
      const seal = c.prepareHand(f.room.file, laid);
      const page = compose(laid, f.layout, f.options), frame = seal?.(page);
      expect(frame?.current(f.room.file, page) ?? false).toBe(false);
      expect(platesOf(laid.elements).some(p => p.lines.some(l => l.depth !== undefined))).toBe(false);
      const returned: Composed[] = [];
      const render = (p: Composed) => { returned.push(p); return p; };
      if (frame) frame.submit(page, { visible: () => true, render });
      else render(page);
      expect(returned).toHaveLength(1);
      expect(returned[0]).toBe(page);
      check(returned[0]!, 'choice ' + step + '/' + steps);
      c.step();
    }
    expect(c.state()!.run.overlay?.kind).not.toBe('hand');
    expect([seen(), picks(c), c.state()!.charges]).toEqual([keys, [chosen], charges]);
  }
  expect(faults).toEqual([]);
}, RIDES_LOOP_MS);
