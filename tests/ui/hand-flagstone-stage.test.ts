// A carried tablet hand and its first closed frame, not a generated strip.
// The synchronous surface below checks the composed picture and register;
// it cannot say that a browser has fetched a texture or put it on glass.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { drawCistern, type CisternDraw } from '../../src/app/hand-cistern';
import { secondFinger } from '../../src/app/inputs/lists';
import { TapWatch } from '../../src/app/inputs/tap';
import { settingNumber } from '../../src/data/index';
import styles from '../../src/data/ui/styles.json';
import { views } from '../../src/data/views';
import { cardTold } from '../../src/sim/cards/told';
import { iconWidth } from '../../src/ui/beside';
import { rankPlaces, xpShare } from '../../src/ui/bind';
import { handRoom, handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureCarriedFlight } from '../../src/ui/binders/g2/hand-flight';
import { bindCarriedXp } from '../../src/ui/binders/g2/hand-hud';
import { bindCarriedTitle } from '../../src/ui/binders/g2/hand-title';
import { PANE } from '../../src/ui/binders/hand-detail';
import { handCards } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { bodyLines, partnerItems } from '../../src/ui/card-lines';
import { pctOf } from '../../src/ui/chest-extras';
import { compose, type Composed, type Control, type Item } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
import { itemAddress, itemOf } from '../../src/ui/item-art';
import { sizeOf } from '../../src/ui/item-shapes';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { pinnedRect, textScales, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo, windowOf } from '../app/helpers';

const pct = pctOf(Math.max(...textScales()));
const lesson = (size: number) => loadedLayout(screens[0], HAND_MOMENTS.first, 'ipad', size)!;
const long = () => settingNumber('level_up_long_press_s');
const ink = (i: Item): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const rows = (p: Composed) => p.controls.filter(t => t.name !== PANE && t.id.startsWith('card:'));
const picks = (c: Core) => c.replay()!.inputs.filter(i => i.type === 'pick');
const credit = (c: Core) => (c.ui().lessonsSeen ?? []).filter(k => k === FIRST_CARD || k === CARD_TOOLS);
const effects = (f: LayoutFile) => f.elements.filter(e => / (in flight|slot lit)$/.test(e.name));
const art = (p: Composed, address: string) =>
  p.items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.art?.address === address ? [i.rect] : []);
const regions = (t: Control) => [t.hit, t.drawn, ...t.over.map(i => i.rect)];
const bottom = (r: Rect) => r.y + r.height;
const overlap = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < bottom(b) && b.y < bottom(a);
const geometry = (p: Composed) => p.controls.map(t => [t.id, t.name, t.hit, t.drawn, t.enabled, t.unseen]);

beforeAll(async () => {
  await widths();
  for (const n of [handRoomPct(), pct]) await loadLayout(screens[0], HAND_MOMENTS.first, 'ipad', n);
  await loadLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'ipad', pct);
  await loadLayout('hud', 'hud_wave', 'ipad', pct);
  expect(COMMITTED_FAULTS).toEqual([]);
});

function earn(calm: boolean) {
  const c = createCore({ window: windowOf('ipad'), seed: SEED, handMoment: true, deviceReduceMotion: calm });
  c.setTextSize(pct);
  c.act('menu.title.ride');
  stepTo(c, HAND_STANDARD.id);
  const state = c.state()!, hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('The first deal did not open');
  expect(hand.handNo).toBe(FIRST);
  expect(hand.cards).toHaveLength(settingNumber('hand_size'));
  expect(c.options().reduceMotion).toBe(calm);
  return { c, state, hand };
}

function bind(c: Core, contact: CisternDraw['contact'] = null) {
  const screen = c.screen(), state = c.state()!, facts = c.ui(), layout = c.layout();
  const sibling = (m: string) => loadedLayout(screen.id, m, layout.family, c.store.textSizePct());
  const source = sibling(formMoment(screen.id, screen.moment ?? screen.id, layout.family, c.store.textSizePct()))!;
  expect(source).toBeTruthy();
  const room = roomUnderBanner(screen.id, source, screen.moment, c.banner(), sibling);
  const view = c.view(), flashing = c.flashing();
  const draw = { core: c, state, facts, room, view, flashing, contact, layout, moment: facts.handMoment };
  const original = bound(screen.id, room.file, state, facts, !c.fixed(), room.sibling, view, flashing);
  const snapshot = () => JSON.stringify([room.file, lesson(pct), lesson(handRoomPct()), original, state, facts, layout, c.replay()!.inputs]);
  const before = snapshot();
  const fitted = drawCistern(original, draw);
  const titled = bindCarriedTitle(fitted, draw);
  const file = bindCarriedXp(titled, room.file, state, facts, flashing);
  expect(snapshot() === before).toBe(true);
  return { original, draw, file, fitted, titled };
}

function composeFile(c: Core, file: LayoutFile) {
  return compose(file, c.layout(), { overScene: true, words, nameOf, deviceScale: c.window().deviceScale,
    scroll: {}, shut: c.shut, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
}

function picture(v: ReturnType<typeof bind>, file = v.file) {
  const { core: c, room, state, moment, flashing } = v.draw;
  const key = JSON.stringify([c.screen(), false, c.layout(), pct, {}, c.saveStands(), file.elements]);
  const seal = c.screen().id === HAND_STANDARD.id ? c.prepareHand(room.file, file) : null;
  const page = composeFile(c, file);
  const pieces = page.items.flatMap(i => i.kind !== 'text' && i.piece ? [i.piece] : []);
  for (const p of pieces.filter(p => ['slot.hud', 'plate.lesson', 'pill.dark', 'badge.count'].includes(p.part)))
    expect(rowOf(COMMITTED, p)).not.toBeNull();
  const frame = seal?.(page);
  const track = file.elements.filter(e => e.part === 'bar.xp.track');
  expect(track).toHaveLength(1);
  expect(track[0]!.children!.filter(e => e.part === 'bar.fill.cyan').map(e => e.amount)).toEqual([xpShare(state)]);
  expect(pieces.filter(p => p.part === 'bar.xp.track')).toHaveLength(1);
  const gold = page.items.flatMap(i => i.kind === 'rect' && i.well?.piece.part === 'bar.xp.track' &&
    i.piece?.part === 'bar.fill.gold' ? [i.alpha] : []);
  const pulse = moment?.parts.xpPulse ?? null;
  const light = pulse === null ? 0 : flashing === views.hitFlashMostPerS.order[0] ? Math.sin(Math.PI * pulse) : 1;
  expect(gold).toEqual(light > 0 ? [light] : []);
  // The HUD stays at the earned level even when the independent title is rolling.
  const level = (n: number) => words('run.hud.level', { run_level: n });
  const current = state.xp.level;
  const figures = page.items.filter(ink).filter(i => [level(current), level(current - 1)].includes(i.text));
  const expected = [level(current)];
  if (v.titled !== v.fitted && moment?.stage.words) expected.push(level(moment.parts.roll < 0.5 ? current - 1 : current));
  expect(figures.map(i => i.text)).toEqual(expected);
  return { page, frame, key, gold, figures: figures.map(i => [i.text, i.rect]) };
}

function settle(ride: ReturnType<typeof earn>) {
  const { c, hand, state } = ride;
  const flashes: number[] = [], roll = new Set<string>();
  for (let n = 0; n < handLimit(); n++) {
    const m = c.ui().handMoment!;
    if (m.name === 'rest' && !state.run.frozen && state.run.gateTick >= hand.inputFrom) break;
    if (m.name === 'entrance') {
      const v = bind(c);
      expect(v.fitted).toBe(v.original);
      expect(v.titled).not.toBe(v.fitted);
      const shot = picture(v);
      flashes.push(...shot.gold);
      if (m.stage.words) roll.add(String(shot.figures[1]![0]));
    }
    c.step();
  }
  expect(flashes.length).toBeGreaterThan(0);
  expect(roll.size).toBe(c.options().reduceMotion ? 1 : 2);
  expect(c.ui().handMoment?.name).toBe('rest');
  expect(c.screen()).toMatchObject(HAND_STANDARD);
  return { flashes, roll: [...roll] };
}

function opening(c: Core, contact: CisternDraw['contact'] = null) {
  const v = bind(c, contact);
  expect(v.fitted).not.toBe(v.original);
  const { page, frame, key, figures } = picture(v);
  const source = v.draw.room.file;
  expect(frame!.current(source, page)).toBe(true);
  expect(geometry(page)).toEqual(geometry(composeFile(c, v.original)));
  const plates = page.items.filter(i => i.kind === 'rect' && i.piece?.part === 'plate.lesson' && i.alpha > 0);
  expect(plates).toHaveLength(1);
  const plate = plates[0]!.rect;
  const label = page.items.filter(ink).filter(i => clean(i.text) === words(FIRST_CARD));
  expect(label).toHaveLength(1);
  expect(label[0]!.told).toHaveLength(2);
  expect(clean(label[0]!.told!.join(' '))).toBe(words(FIRST_CARD));
  expect(label[0]!.fit ?? 1).toBeGreaterThanOrEqual(1);
  expect(label[0]!.clip).toBeUndefined();
  const other = composeFile(c, { ...v.file, elements: v.file.elements.filter(e => e.part !== 'plate.lesson') });
  expect(other.items.filter(i => i.alpha > 0 && overlap(i.rect, plate) &&
    !(i.rect.width === c.layout().widthPx && i.rect.height === c.layout().heightPx))).toEqual([]);
  expect(page.controls.flatMap(regions).some(r => overlap(r, plate))).toBe(false);
  const top = Math.min(...page.controls.filter(t => t.id.startsWith('card:')).flatMap(regions).map(r => r.y));
  const gap = (top - bottom(plate)) / c.layout().pxPerUnit;
  expect(gap).toBeGreaterThanOrEqual(handRoom(lesson(handRoomPct()))!);
  expect(rows(page)).toHaveLength(settingNumber('hand_size'));
  expect(page.controls.filter(t => t.name.startsWith('tool '))).toHaveLength(4);
  return { ...v, page, frame: frame!, source, key, figures, plate, gap };
}

type Opening = ReturnType<typeof opening>;
function press(c: Core, v: Opening, row: Control) {
  const { hit, id, enabled } = row, pointer = v.page.controls.indexOf(row), taps = new TapWatch();
  const point = { x: hit.x + hit.width / 2, y: hit.y + hit.height / 2 };
  const at = (page: Composed, q: typeof point) => [...page.controls].reverse().find(t => t.enabled && !t.unseen &&
    q.x >= t.hit.x && q.x < t.hit.x + t.hit.width && q.y >= t.hit.y && q.y < bottom(t.hit)) ?? null;
  expect(at(v.page, point)).toBe(row);
  expect(c.pressed(point)).toBe(true);
  expect(c.handRest(row)).toBe(true);
  taps.begin({ pointer, id, screen: c.screen().id + '/' + c.screen().moment, ...point,
    along: (point.x - row.drawn.x) / row.drawn.width });
  const rest = { pointer, id, enabled };
  const up = (page: Composed, time: number) =>
    releaseHand(c, taps, rest, pointer, true, time, q => at(page, q), point);
  const cancel = () => releaseHand(c, taps, rest, pointer, false, long(), q => at(v.page, q), null);
  return { up, cancel, contact: { rest, taps, page: v.page, frame: v.frame } };
}

function submit(v: Opening) {
  const submitted: Composed[] = [];
  v.frame.submit(v.page, { visible: () => v.frame.current(v.source, v.page),
    render(p) { submitted.push(p); return p; } });
  expect(submitted).toHaveLength(1);
  expect(submitted[0]).toBe(v.page);
}

function select(c: Core, v: Opening, at: number) {
  const row = rows(v.page)[at]!;
  const tap = press(c, v, row).up(v.page, long() / 2)!;
  expect(tap.id).toBe(row.id);
  return c.act(tap.id, tap.along);
}

function travel(calm: boolean, other: boolean) {
  const ride = earn(calm), { c, state, hand } = ride;
  const flashes = settle(ride);
  const inputs = structuredClone(c.replay()!.inputs), charges = structuredClone(state.charges);
  const old = structuredClone(hand.cards), first = opening(c);
  const at = other ? hand.cards.findIndex(k => k.kind === 'relic') : c.ui().handOpen!;
  const card = hand.cards[at]!, address = itemAddress(card.item!);
  expect(card.isNew).toBe(true);
  expect(sizeOf(card.item!)).not.toBeNull();
  const inventory = () => card.kind === 'weapon' ? state.build.weapons : state.build.relics;
  const place = inventory().length, name = card.kind + ' slot ' + (place + 1);
  const destination = (f: LayoutFile) => {
    const slots = f.elements.filter(e => e.name === name);
    expect(slots).toHaveLength(1);
    expect(slots[0]).toMatchObject({ part: 'slot.hud', pin: 'top_left' });
    return slots[0]!;
  };
  const box = destination(first.original).box!;
  const [x, y, width, height] = box;
  const end = pinnedRect(c.layout(), { x, y, width, height }, 'top_left');
  function check(f: LayoutFile, page: Composed, closed: boolean) {
    const slot = destination(f);
    expect(slot.box).toEqual(box);
    const slots = page.items.flatMap(i => i.kind !== 'text' && i.piece?.part === 'slot.hud' &&
      i.alpha > 0 && overlap(i.rect, end) ? [i.rect] : []);
    expect(slots).toEqual([end]);
    expect(inventory().length).toBe(place + Number(closed));
    const owner = inventory()[place];
    expect(owner?.item ?? null).toBe(closed ? card.item : null);
    expect(owner?.rank ?? 0).toBe(closed ? card.rank : 0);
    const pips = rankPlaces(slot);
    expect(pips.filter(e => e.state?.includes('filled'))).toHaveLength(closed ? card.rank : 0);
    const shown = page.items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'pips' &&
      overlap(i.rect, end) ? [i.piece.state] : []);
    expect(shown).toEqual(pips.map(e => e.state));
    const icons = slot.children?.flatMap(e => e.picture ? [itemOf(e.picture)] : []) ?? [];
    expect(icons).toEqual(closed ? [card.item] : []);
    if (!closed) expect(slot.children).toBeUndefined();
    return { icons, pips: pips.map(p => p.state), rank: owner?.rank ?? 0 };
  }
  const before = check(first.original, composeFile(c, first.original), false);
  const ordinary = bindCarriedTitle(first.original, first.draw);
  expect(ordinary).not.toBe(first.original);
  const pill = ordinary.elements.find(e => e.name === 'head pill')!.box!;
  console.log('rest comparison', JSON.stringify({ at, calm, name, box, before, end, flashes, pill,
    fittedTitle: first.fitted !== first.titled, plate: first.plate, gap: first.gap, figures: first.figures,
    controls: geometry(first.page), offers: old, charges, layout: c.layout() }));
  const read = press(c, first, rows(first.page)[at]!);
  c.handRested(long());
  const held = opening(c, read.contact);
  expect(c.ui().handDetail).toEqual({ card: at });
  expect(geometry(held.page)).toEqual(geometry(first.page));
  expect(captureCarriedFlight(held.file, held.draw)).toBeNull();
  const details = held.page.items.filter(ink).map(i => clean(i.text));
  expect(details).toContain(clean(nameOf(card.item!)));
  expect(details).toContain(words('run.card.rank_new'));
  for (const line of bodyLines(card.kind, card.item, card.rank, state.meta.level.land))
    expect(details).toContain(clean(words(line.key, line.vars)));
  const pane = held.file.elements.find(e => e.name === PANE)!;
  const images = pane.children!.flatMap(e => !e.hidden && (e.opacity ?? 1) > 0 && e.picture ? [itemOf(e.picture)] : []);
  expect(images.sort()).toEqual([card.item, ...partnerItems(card.kind, card.item)].sort());
  if (partnerItems(card.kind, card.item).length) expect(details).toContain(words('run.card.partner_evo'));
  const mount = cardTold(state, card).mount;
  if (mount) {
    expect(details).toContain(clean(words('card.mutation.stage', { n: mount.stage })));
    expect(details).toContain(clean(words('card.mutation.' + mount.id + '.name')));
    expect(details).toContain(clean(words('card.mutation.' + mount.id + '.line')));
  }
  expect(read.up(held.page, long())).toBeNull();
  expect(c.replay()!.inputs).toEqual(inputs);
  const released = opening(c);
  expect(released.key).toBe(first.key);
  if (other) {
    expect(select(c, released, at)).toBe('screen');
    expect(picks(c)).toEqual([]);
    expect(c.ui().handOpen).toBe(at);
  }
  const fresh = opening(c);
  expect(check(fresh.file, fresh.page, false)).toEqual(before);
  const row = handCards(fresh.file.elements)[at]!;
  const source = art(composeFile(c, { ...fresh.file, elements: [row] }), address);
  expect(source).toHaveLength(1);
  expect(art(fresh.page, address)).toContainEqual(source[0]);
  const saved = () => JSON.stringify([fresh.source, fresh.file, fresh.draw.facts, state, c.layout(), c.replay()!.inputs]);
  const start = saved();
  const carry = captureCarriedFlight(fresh.file, fresh.draw)!;
  expect(carry).not.toBeNull();
  console.log('launch origin', JSON.stringify({ at, details, images, address, size: sizeOf(card.item!), source }));
  expect(saved() === start).toBe(true);
  submit(fresh);
  expect(credit(c)).toEqual([]);
  expect(select(c, fresh, at)).toBe('input');
  const trace: unknown[] = [];
  let frames = 0, launches = 0, last = -1;
  for (let n = 0; n < handLimit(); n++) {
    c.step();
    const m = c.ui().handMoment;
    if (m?.name !== 'choice') break;
    frames++;
    expect(m.chosen).toBe(at);
    expect(m.before).toEqual(old);
    expect(fresh.frame.current(fresh.source, fresh.page)).toBe(false);
    expect(credit(c)).toEqual([]);
    const v = bind(c);
    expect(v.fitted).toBe(v.original);
    const snapshot = () => JSON.stringify([fresh.source, v.file, state, m, c.replay()!.inputs]);
    const previous = snapshot();
    const next = carry(v.file, v.draw, m);
    expect(snapshot() === previous).toBe(true);
    const effect = effects(next), t = m.parts.flight;
    expect(m.parts.slotLit).toBe(calm);
    expect(effect).toHaveLength(Number(calm || t !== null));
    expect(carry(next, v.draw, m)).toBe(next);
    expect(carry(v.file, { ...v.draw, contact: 'mixed' }, m)).toBe(v.file);
    const { page, gold, figures } = picture(v, next);
    expect(gold).toEqual([]);
    expect(check(next, page, false)).toEqual(before);
    if (!effect.length) continue;
    const cue = composeFile(c, { ...next, elements: effect });
    const pictures = art(page, address);
    // F3 keeps the card's own picture as it fades. Count only the extra
    // moving picture over the actual base page, not the pane or the row.
    const base = art(composeFile(c, v.file), address);
    if (!launches) console.log('first cue', JSON.stringify({ at, t, name, figures, base, pictures, end }));
    if (calm) {
      expect(t).toBeNull();
      expect(effect[0]).toMatchObject({ box, pin: 'top_left', stroke: styles.focus_ring.gold,
        stroke_w: styles.focus_ring.gold_w });
      expect(cue.items[0]!.rect).toEqual(end);
      expect(cue.items.some(i => i.kind !== 'text' && i.art)).toBe(false);
      expect(pictures).toEqual(base);
    } else {
      expect(t!).toBeGreaterThan(last);
      if (!launches) expect(t).toBe(0);
      last = t!;
      const flying = art(cue, address);
      expect(flying).toHaveLength(1);
      expect(pictures).toEqual([...base, flying[0]]);
      const k = t! * t! * (3 - 2 * t!);
      for (const axis of ['x', 'y', 'width', 'height'] as const)
        expect(flying[0]![axis]).toBeCloseTo(source[0]![axis] * (1 - k) + end[axis] * k, 6);
    }
    launches++;
    trace.push({ step: m.step, t, base: base.length, cue: cue.items[0]!.rect, figures });
  }
  expect(launches).toBeGreaterThan(0);
  if (calm) expect(launches).toBe(frames);
  expect(state.run.overlay).toBeNull();
  expect(c.screen().id).toBe('hud');
  const close = bind(c), final = picture(close);
  const after = check(close.file, final.page, true);
  expect(carry(close.file, close.draw, fresh.draw.moment!)).toBe(close.file);
  expect(effects(close.file)).toEqual([]);
  const landed = art(final.page, address);
  expect(landed).toHaveLength(1);
  expect(landed[0]!.x + landed[0]!.width / 2).toBeCloseTo(end.x + end.width / 2);
  expect(landed[0]!.y + landed[0]!.height / 2).toBeCloseTo(end.y + end.height / 2);
  expect(final.gold).toEqual([]);
  expect(state.charges).toEqual(charges);
  expect(picks(c)).toMatchObject([{ position: at }]);
  expect(credit(c)).toEqual([FIRST_CARD]);
  console.log('paired tablet', JSON.stringify({ calm, pct, layout: c.layout(), old, charges, at, name, address, source,
    end, landed, before, after, flashes, frames, launches, start: trace[0], last: trace.at(-1), level: final.figures,
    rest: fresh.figures, plate: fresh.plate, gap: fresh.gap, controls: geometry(fresh.page), details, picks: picks(c) }));
}

it('The earned tablet weapon travels from its own fresh row to the slot the ride actually fills', () => {
  travel(false, false);
});

it('A closed tablet relic needs a separate opening tap before its flight to the relic row', () => {
  travel(false, true);
});

it('Reduce Motion lights the same empty weapon socket without adding any moving picture', () => {
  travel(true, false);
});

it('A resized hand cannot use the old tablet presentation to acknowledge a lesson or arm a flight', () => {
  const ride = earn(false), { c } = ride;
  settle(ride);
  const v = opening(c);
  expect(captureCarriedFlight(v.file, { ...v.draw, contact: 'mixed' })).toBeNull();
  const held = press(c, v, rows(v.page)[0]!);
  c.handRested(long());
  const other = v.page.controls.indexOf(rows(v.page)[1]!);
  expect(secondFinger(held.contact.rest, held.contact.taps, other, false)).toBe(true);
  const interrupted = bind(c, 'mixed');
  expect(interrupted.fitted).toBe(interrupted.original);
  expect(captureCarriedFlight(interrupted.file, interrupted.draw)).toBeNull();
  expect(held.cancel()).toBeNull();
  c.setWindow(windowOf('wide'));
  expect(v.frame.current(v.source, v.page)).toBe(false);
  submit(v);
  c.step();
  expect(c.state()!.run.frozen).toBe(true);
  expect(captureCarriedFlight(v.file, v.draw)).toBeNull();
  expect(drawCistern(v.original, v.draw)).toBe(v.original);
  expect(picks(c)).toEqual([]);
  expect(credit(c)).toEqual([]);
  console.log('resize and mixed contact', JSON.stringify({ frozen: c.state()!.run.frozen, picks: picks(c) }));
});
