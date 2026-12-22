// Only the unaltered earned frames go to the synchronous surface. Malformed
// bound copies below are refusal probes, never installed as held layouts.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { drawCistern, type CisternDraw } from '../../src/app/hand-cistern';
import { TapWatch } from '../../src/app/inputs/tap';
import { settingNumber } from '../../src/data/index';
import { cardTold } from '../../src/sim/cards/told';
import { iconWidth } from '../../src/ui/beside';
import { handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { preparePillarBay } from '../../src/ui/binders/g2/hand-pillarbay';
import { PANE } from '../../src/ui/binders/hand-detail';
import { handCards, handWhole } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { partnerItems } from '../../src/ui/card-lines';
import { pctOf } from '../../src/ui/chest-extras';
import { compose, type Composed, type Item } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
import { itemOf } from '../../src/ui/item-art';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutElement, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { textScales } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo, windowOf } from '../app/helpers';

const pct = pctOf(Math.max(...textScales()));
const long = () => settingNumber('level_up_long_press_s');
const stage = (e: LayoutElement) => e.text_key === 'run.card.mutation_line';
const pane = (f: LayoutFile) => f.elements.find(e => e.name === PANE)!;
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const ink = (i: Item): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;
const picks = (c: Core) => c.replay()!.inputs.filter(i => i.type === 'pick');
const seen = (c: Core) => (c.ui().lessonsSeen ?? []).filter(k => k === FIRST_CARD || k === CARD_TOOLS);
const controls = (p: Composed) => p.controls.map(({ over: _paint, ...binding }) => binding);

beforeAll(async () => {
  await widths();
  for (const n of [handRoomPct(), pct]) await loadLayout(screens[0], HAND_MOMENTS.first, 'ipad', n);
  await loadLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'ipad', pct);
  expect(COMMITTED_FAULTS).toEqual([]);
});

function live(c: Core, contact: CisternDraw['contact'] = null) {
  const s = c.screen(), state = c.state()!, facts = c.ui(), layout = c.layout();
  const sibling = (m: string) => loadedLayout(s.id, m, layout.family, c.store.textSizePct());
  const source = sibling(formMoment(s.id, s.moment!, layout.family, c.store.textSizePct()))!;
  const room = roomUnderBanner(s.id, source, s.moment, c.banner(), sibling);
  expect(room.file).toBe(source);
  const view = c.view(), flashing = c.flashing();
  const draw = { core: c, state, facts, room, view, flashing, contact };
  const original = bound(s.id, source, state, facts, !c.fixed(), room.sibling, view, flashing);
  const immutable = () => JSON.stringify([source, original, state, facts, layout, c.replay()!.inputs]);
  const saved = immutable();
  const file = drawCistern(original, draw);
  expect(file).not.toBe(original);
  const key = JSON.stringify([s, false, layout, c.store.textSizePct(), {}, c.saveStands(), file.elements]);
  const seal = c.prepareHand(source, file)!;
  const page = compose(file, layout, { overScene: true, words, nameOf, deviceScale: c.window().deviceScale,
    scroll: {}, shut: c.shut, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
  const pieces = page.items.flatMap(i => i.kind !== 'text' && i.piece ? [i.piece] : []);
  expect(pieces.filter(p => p.part === 'plate.lesson')).toHaveLength(1);
  for (const p of pieces.filter(p => ['plate.lesson', 'slot.hud', 'badge.count', 'pill.dark'].includes(p.part)))
    expect(rowOf(COMMITTED, p)).not.toBeNull();
  const frame = seal(page);
  expect(frame.current(source, page)).toBe(true);
  expect(immutable() === saved).toBe(true);
  const label = page.items.filter(ink).filter(i => clean(i.text) === words(FIRST_CARD));
  expect(label).toHaveLength(1);
  expect(clean(label[0]!.told!.join(' '))).toBe(words(FIRST_CARD));
  return { draw, original, source, file, key, page, frame };
}
type Shot = ReturnType<typeof live>;

function submit(v: Shot, visible: boolean) {
  const rendered: Composed[] = [];
  v.frame.submit(v.page, { visible: () => visible, render(p) { rendered.push(p); return p; } });
  expect(rendered).toHaveLength(1);
  expect(rendered[0]).toBe(v.page);
}

function press(c: Core, v: Shot, at: number) {
  const row = v.page.controls.find(t => t.id === 'card:' + at && t.name !== PANE)!;
  const { hit, id, enabled } = row, pointer = v.page.controls.indexOf(row), taps = new TapWatch();
  const point = { x: hit.x + hit.width / 2, y: hit.y + hit.height / 2 };
  const find = (p: Composed, q: typeof point) => [...p.controls].reverse().find(t => t.enabled && !t.unseen &&
    q.x >= t.hit.x && q.x < t.hit.x + t.hit.width && q.y >= t.hit.y && q.y < t.hit.y + t.hit.height) ?? null;
  expect(find(v.page, point)).toBe(row);
  expect(c.pressed(point)).toBe(true);
  expect(c.handRest(row)).toBe(true);
  taps.begin({ pointer, id, screen: c.screen().id + '/' + c.screen().moment, ...point,
    along: (point.x - row.drawn.x) / row.drawn.width });
  const rest = { pointer, id, enabled };
  const up = (page: Composed, time: number) =>
    releaseHand(c, taps, rest, pointer, true, time, q => find(page, q), point);
  return { up, contact: { rest, taps, page: v.page, frame: v.frame } };
}

function tap(c: Core, v: Shot, at: number) {
  const action = press(c, v, at).up(v.page, long() / 2)!;
  expect(action.id).toBe('card:' + at);
  return c.act(action.id, action.along);
}

function opened() {
  const c = createCore({ window: windowOf('ipad'), seed: SEED, handMoment: true });
  c.setTextSize(pct);
  c.act('menu.title.ride');
  stepTo(c, HAND_STANDARD.id);
  const state = c.state()!, hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('No earned hand');
  for (let n = 0; n < handLimit() && (c.ui().handMoment?.name !== 'rest' ||
    state.run.frozen || state.run.gateTick < hand.inputFrom); n++) c.step();
  expect(hand.handNo).toBe(FIRST);
  expect(c.screen()).toMatchObject(HAND_STANDARD);
  expect(c.ui().handMoment?.name).toBe('rest');
  const first = live(c), at = hand.cards.findIndex(k => k.kind === 'relic');
  const weapon = c.ui().handOpen!, before = preparePillarBay(first.original, state, c.ui())!;
  expect(hand.cards[weapon]?.kind).toBe('weapon');
  expect(cardTold(state, hand.cards[at]!).mount).toBeNull();
  expect(before(first.original, state, c.ui())).toBe(first.original);
  const charges = structuredClone(state.charges);
  expect(tap(c, first, at)).toBe('screen');
  expect(c.ui().handOpen).toBe(at);
  expect(before(first.original, state, c.ui())).toBeNull();
  expect(drawCistern(first.original, first.draw)).toBe(first.original);
  const now = live(c);
  expect(pane(now.file).control).toBe('card:' + at);
  const foot = pane(now.original).children!.filter(stage);
  expect(foot).toHaveLength(1);
  expect(foot[0]!.hidden).toBe(true);
  expect(picks(c)).toEqual([]);
  expect(seen(c)).toEqual([]);
  return { c, state, hand, at, weapon, now, charges };
}
type Ride = ReturnType<typeof opened>;

function finish({ c, at, state, charges, hand }: Ride, credited: boolean) {
  expect(c.ui().handOpen).toBe(at);
  expect(seen(c)).toEqual([]);
  expect(picks(c)).toEqual([]);
  const fresh = live(c);
  expect(tap(c, fresh, at)).toBe('input');
  c.step();
  expect(c.ui().handMoment?.name).toBe('choice');
  expect(fresh.frame.current(fresh.source, fresh.page)).toBe(false);
  submit(fresh, true);
  for (let n = 0; n < handLimit() && state.run.overlay === hand; n++) c.step();
  expect(c.screen().id).toBe('hud');
  expect(seen(c)).toEqual(credited ? [FIRST_CARD] : []);
  expect(picks(c)).toMatchObject([{ position: at }]);
  expect(state.charges).toEqual(charges);
  expect(state.build.relics.at(-1)).toMatchObject({ item: hand.cards[at]!.item, rank: hand.cards[at]!.rank });
  console.log('closed after real tap', JSON.stringify({ credited, seen: seen(c), picks: picks(c) }));
}

it('A relic stays open while a held weapon shows only the earned stage and gives credit on visible submit', () => {
  const ride = opened(), { c, now, at, weapon, hand, state } = ride;
  const card = hand.cards[weapon]!, mount = cardTold(state, card).mount!;
  const pattern = handWhole(now.source.elements)!.whole.children!.find(stage)!;
  const sample = String(pattern.vars!.stage);
  const down = press(c, now, weapon);
  c.handRested(long());
  expect(c.ui().handDetail).toEqual({ card: weapon });
  expect(c.ui().handOpen).toBe(at);
  const reading = live(c, down.contact);
  expect(controls(reading.page)).toEqual(controls(now.page));
  const contents = pane(reading.file).children!;
  const line = contents.find(e => e.text_key === 'card.mutation.stage')!;
  expect([line.icon, line.icon_h, line.gap]).toEqual([pattern.icon, pattern.icon_h, pattern.gap]);
  expect(line.vars).toEqual({ n: mount.stage });
  expect(contents.some(stage)).toBe(false);
  expect(JSON.stringify(contents)).not.toContain(sample);
  expect(contents.flatMap(e => e.picture ? [itemOf(e.picture)] : []).sort())
    .toEqual([card.item, ...partnerItems(card.kind, card.item)].sort());
  const actual = reading.page.items.filter(ink);
  const said = actual.map(i => clean(i.text));
  expect(said.join(' ')).not.toContain(sample);
  const stageWords = [words('card.mutation.stage', { n: mount.stage }),
    words('card.mutation.' + mount.id + '.name'), words('card.mutation.' + mount.id + '.line')];
  for (const word of stageWords) {
    const matches = actual.filter(i => clean(i.text) === clean(word));
    expect(matches).toHaveLength(1);
    expect(matches[0]!.fit ?? 1).toBeGreaterThanOrEqual(1);
    expect(matches[0]!.clip).toBeUndefined();
  }
  submit(reading, true);
  expect(down.up(reading.page, long())).toBeNull();
  expect(live(c).key).toBe(now.key);
  console.log('held stage on relic', JSON.stringify({ at, weapon, stageWords, icon: line.icon }));
  finish(ride, true);
});

it('Detached sources and ambiguous or mismatched hidden style copies cannot replace a live relic pane', () => {
  const ride = opened(), { c, state, now } = ride;
  const { original, source, draw } = now;
  const receipt = () => JSON.stringify([original, source, c.ui(), state, c.replay()!.inputs]);
  const before = receipt();
  expect(drawCistern(original, { ...draw, room: { ...draw.room, file: structuredClone(source) } })).toBe(original);
  expect(drawCistern(original, { ...draw, facts: { ...draw.facts } })).toBe(original);
  expect(preparePillarBay(original, state, c.ui())).not.toBeNull();
  // Negative fixtures edit a bound copy, never a held source or game facts.
  const edits: ((e: LayoutElement, p: LayoutElement) => void)[] = [
    (e, p) => { p.children = p.children!.filter(child => child !== e); },
    (e, p) => { p.children!.push(structuredClone(e)); },
    e => { delete e.icon; },
    e => { e.icon = 'slot.hud'; },
    e => { e.icon_h = e.box![3]!; },
    e => { e.gap = -1; },
    e => { e.box![0] = 0; },
    e => { e.control = pane(original).control; },
  ];
  for (const edit of edits) {
    const copy = structuredClone(original), host = pane(copy);
    edit(host.children!.find(stage)!, host);
    const saved = JSON.stringify(copy);
    expect(saved === JSON.stringify(original)).toBe(false);
    expect(preparePillarBay(copy, state, c.ui())).toBeNull();
    expect(drawCistern(copy, draw)).toBe(copy);
    expect(JSON.stringify(copy) === saved).toBe(true);
  }
  expect(receipt() === before).toBe(true);
  submit(now, false);
  finish(ride, false);
});

it('Disabled selectors and broken geometry refuse the bay and a covered live submission earns no lesson', () => {
  const ride = opened(), { now, c, state, at } = ride;
  const { original, draw } = now;
  const edits: ((p: LayoutElement, row: LayoutElement) => void)[] = [
    p => { p.off = true; },
    (_, row) => { row.off = true; },
    p => { p.clip = true; },
    p => { p.box![2] = 0; },
    (p, row) => { p.box![0] = row.box![0]!; },
    (_, row) => { row.box![3] = 0; },
    p => { p.control = handCards(original.elements)[ride.weapon]!.name; },
  ];
  for (const edit of edits) {
    const copy = structuredClone(original);
    edit(pane(copy), handCards(copy.elements)[at]!);
    const saved = JSON.stringify(copy);
    expect(preparePillarBay(copy, state, c.ui())).toBeNull();
    expect(drawCistern(copy, draw)).toBe(copy);
    expect(JSON.stringify(copy) === saved).toBe(true);
  }
  expect(live(c).key).toBe(now.key);
  submit(now, false);
  finish(ride, false);
});

it('Controller loss invalidates the prepared relic reader and its submitted frame before any choice', () => {
  const { now, c, state, charges } = opened();
  const reader = preparePillarBay(now.original, state, c.ui())!;
  expect(reader(now.original, state, c.ui())).toBe(now.original);
  c.setControllerLost(true);
  expect(c.screen().id).toBe('controller_lost');
  expect(reader(now.original, state, c.ui())).toBeNull();
  expect(drawCistern(now.original, now.draw)).toBe(now.original);
  expect(now.frame.current(now.source, now.page)).toBe(false);
  submit(now, true);
  expect(picks(c)).toEqual([]);
  expect(seen(c)).toEqual([]);
  expect(state.charges).toEqual(charges);
  console.log('stale submit rejected', c.screen().id);
});
