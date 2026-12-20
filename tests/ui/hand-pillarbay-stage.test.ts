// Stage only. Stock V appends a sheet over the selectors. A right-bay
// reader must displace the old pane content, not paint a fourth choice.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { TapWatch } from '../../src/app/inputs/tap';
import { settingNumber } from '../../src/data/index';
import { cardTold } from '../../src/sim/cards/told';
import type { HandCard, State } from '../../src/sim/contract/types';
import { factsOf } from '../../src/sim/weapons/recipes';
import { bound } from '../../src/ui/bound';
import { handRoom } from '../../src/ui/binders/first-hand-lesson';
import { preparePillarBay } from '../../src/ui/binders/g2/hand-pillarbay';
import { PANE } from '../../src/ui/binders/hand-detail';
import { handCards } from '../../src/ui/binders/hand-parts';
import { FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { bodyLines, partnerItems, partnerLine } from '../../src/ui/card-lines';
import { pctOf } from '../../src/ui/chest-extras';
import { compose, type Control, type Item } from '../../src/ui/compose';
import { itemOf } from '../../src/ui/item-art';
import inputs from '../../src/ui/lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { lineMeasure, saidBy, widths } from '../../src/ui/own-words';
import type { RunUiFacts } from '../../src/ui/run-moments';
import { designBox, textScales, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { composed, handLimit, layoutFile, SEED, stepTo, windowOf } from '../app/helpers';

beforeAll(widths);
const family = 'ipad';
const scale = Math.max(...textScales());
const long = () => settingNumber('level_up_long_press_s');
const plain = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const seen = (el: LayoutElement) => !el.hidden && (el.opacity ?? 1) > 0;
const kids = (el: LayoutElement) => (el.children ?? []).filter(seen);
const pane = (f: LayoutFile) => f.elements.find(e => e.name === PANE && seen(e))!;
const ink = (i: Item): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;
const right = (r: Rect) => r.x + r.width;
const bottom = (r: Rect) => r.y + r.height;
const overlap = (a: Rect, b: Rect) => a.x < right(b) && b.x < right(a) && a.y < bottom(b) && b.y < bottom(a);
const selectors = (cs: Control[]) => cs.filter(c => c.id.startsWith('card:') && c.name !== PANE);
const hands = (state: State) => {
  if (state.run.overlay?.kind !== 'hand') throw new Error('Expected an open hand');
  return state.run.overlay;
};

function deal() {
  const c = createCore({ window: windowOf(family), seed: SEED, handMoment: true });
  c.setTextSize(pctOf(scale));
  c.act('menu.title.ride');
  stepTo(c, 'level_up');
  const state = c.state()!;
  for (let n = 0; n < handLimit() && (state.run.gateTick < hands(state).inputFrom || c.ui().handMoment?.name !== 'rest'); ++n) c.step();
  expect(c.ui().handMoment?.name).toBe('rest');
  const screen = c.screen();
  const sibling = (moment: string) => layoutFile(screen.id, moment, family, scale);
  const file = sibling(screen.moment!);
  const bind = (ui: RunUiFacts) => bound(screen.id, file, state, ui, true, sibling, c.view());
  const rest = bind(c.ui());
  return { c, state, bind, rest, file };
}

type Draw = (frame: LayoutFile, state: State, ui: RunUiFacts) => LayoutFile | null;
function prepare(d: ReturnType<typeof deal>): Draw {
  const prepared = preparePillarBay(d.rest, d.state, d.c.ui());
  expect(prepared).toBeTypeOf('function');
  return prepared!;
}

function picture(c: Core, file: LayoutFile) {
  return compose(file, c.layout(), { overScene: true, words, nameOf, deviceScale: c.window().deviceScale, shut: c.shut });
}

function facts(state: State, card: HandCard) {
  const { kind, item, rank, isNew } = card;
  const expected = [nameOf(item!), isNew ? words('run.card.rank_new') : words('run.card.rank_change', { from: rank - 1, to: rank })];
  if (kind === 'weapon') expected.push(words('card.element.' + factsOf(item!)!.element.toLowerCase()));
  for (const line of bodyLines(kind, item, rank, state.meta.level.land)) expected.push(words(line.key, line.vars));
  const m = cardTold(state, card).mount;
  if (m) expected.push(words('card.mutation.stage', { n: m.stage }), words('card.mutation.' + m.id + '.name'), words('card.mutation.' + m.id + '.line'));
  const partner = partnerLine(kind, item);
  if (partner) expected.push(words('run.card.partner_evo'), words(partner.key, partner.vars));
  return expected.map(plain);
}

function debt(c: Core, file: LayoutFile) {
  const lay = c.layout();
  const page = picture(c, file);
  const plate = platesOf(file.elements).find(p => p.lines.some(l => l.text_key === FIRST_CARD))!.plate;
  const base = layoutFile(screens[0], HAND_MOMENTS.first, family);
  const foot = plate.box![1]! + plate.box![3]!;
  const cards = page.controls.filter(k => k.id.startsWith('card:'));
  const top = Math.min(...cards.flatMap(k => [k.drawn.y, ...k.over.map(i => i.rect.y)]));
  const gap = (top - lay.block.y) / lay.pxPerUnit + designBox(family).y - foot;
  expect(page.items.filter(ink).filter(i => plain(i.text) === plain(words(FIRST_CARD)))).toHaveLength(1);
  return { gap, owed: handRoom(base)! };
}

function checkPicture(c: Core, rest: LayoutFile, frame: LayoutFile, at: number, card: HandCard, expected: string[]) {
  const old = picture(c, rest), page = picture(c, frame);
  const host = pane(frame);
  expect(frame.elements.filter(e => e.name === PANE)).toHaveLength(1);
  expect(frame.elements.map(e => e === host ? { ...e, children: pane(rest).children } : e)).toEqual(rest.elements);
  const bindings = (cs: Control[]) => cs.map(({ over: _paint, ...binding }) => binding);
  expect(bindings(page.controls)).toEqual(bindings(old.controls));
  expect(selectors(page.controls)).toEqual(selectors(old.controls));
  const bay = page.controls.find(e => e.name === PANE)!.drawn;
  const left = selectors(page.controls);
  const rows = handCards(frame.elements);
  expect(rows).toHaveLength(hands(c.state()!).cards.length);
  for (const [i, offer] of hands(c.state()!).cards.entries()) {
    const title = nameOf(offer.item!);
    const shown = page.items.filter(ink).filter(t => overlap(t.rect, left[i]!.drawn) && plain(t.text) === plain(title));
    expect(shown, title).toHaveLength(1);
    expect(right(left[i]!.hit)).toBeLessThanOrEqual(bay.x);
  }
  const tags = (el: LayoutElement) => kids(el).filter(e => e.name.startsWith('badge '));
  expect(tags(host).map(e => [e.text_key, e.box])).toEqual(tags(rows[at]!).map(e => [e.text_key, e.box]));
  const pips = kids(host).flatMap(kids).filter(e => e.part === 'pips');
  expect(pips).toHaveLength(settingNumber('rank_cap'));
  expect(pips.filter(e => e.state?.includes('filled'))).toHaveLength(card.rank);
  const art = kids(host).flatMap(e => e.picture ? [itemOf(e.picture)] : []);
  expect(art.sort()).toEqual([card.item, ...partnerItems(card.kind, card.item)].sort());
  const labels = kids(host).filter(e => !tags(host).includes(e) && saidBy(e));
  expect(labels.map(e => plain(saidBy(e))).sort()).toEqual([...expected].sort());
  const inside = page.items.filter(ink).filter(i => i.rect.x >= bay.x && i.rect.y >= bay.y && i.rect.y < bottom(bay));
  const texts = inside.filter(i => !tags(host).some(tag => plain(saidBy(tag)) === plain(i.text) && i.rect.y < bay.y + tag.box![3]! / 2));
  expect(texts.map(i => plain(i.text)).sort()).toEqual([...expected].sort());
  for (const [i, word] of texts.entries()) {
    expect(word.clip).toBeUndefined();
    expect(word.fit ?? 1).toBeGreaterThanOrEqual(1);
    expect(word.sizePx).toBeGreaterThanOrEqual(inputs.floors.text_pt * scale * c.layout().pxPerUnit);
    const lines = word.told ?? [word.text];
    expect(plain(lines.join(' '))).toBe(plain(word.text));
    expect(lines.length).toBeLessThanOrEqual(word.lines);
    const measure = lineMeasure('ink_text', word.weight, word.tracking)!;
    for (const line of lines) expect(measure(line, word.sizePx)).toBeLessThanOrEqual(word.rect.width + 0.02);
    expect(right(word.rect)).toBeLessThanOrEqual(right(bay));
    expect(bottom(word.rect)).toBeLessThanOrEqual(bottom(bay));
    expect(word.rect.x - right(left[at]!.hit)).toBeGreaterThanOrEqual(inputs.floors.finger_pt / 2 * c.layout().pxPerUnit);
    expect(texts.slice(i + 1).some(other => overlap(other.rect, word.rect)), word.text).toBe(false);
  }
  expect(debt(c, frame)).toEqual(debt(c, rest));
}

it('reads each held iPad offer once in the existing right bay without covering either alternative', () => {
  const d = deal(), { c, state, rest, file, bind } = d;
  const baseline = composed(c), rows = selectors(baseline.controls);
  const current = () => JSON.stringify({ state, ui: c.ui(), rest, file });
  const start = current();
  const draw = prepare(d);
  expect(current()).toBe(start);
  expect(rows).toHaveLength(3);
  const before = debt(c, rest);
  expect(before.gap).toBeLessThan(before.owed);
  const record = () => structuredClone([hands(state), state.charges, c.replay()!.inputs, c.ui().lessonsSeen, c.ui().handOpen]);
  const initial = record();
  const samples = rows.map((target, at) => {
    const card = hands(state).cards[at]!;
    const expected = facts(state, card);
    expect(c.handRest(target)).toBe(true);
    c.handRested(long() / 2);
    expect(c.ui().handDetail ?? null).toBeNull();
    expect(composed(c).items).toEqual(baseline.items);
    c.handRested(long());
    expect(c.ui().handDetail).toEqual({ card: at });
    const bare = bind({ ...c.ui(), handDetail: null });
    const keep = current(), immutable = JSON.stringify(bare);
    const frame = draw(bare, state, c.ui())!;
    expect(current()).toBe(keep);
    expect(JSON.stringify(bare)).toBe(immutable);
    expect(c.handLift()).toBe('read');
    expect(c.ui().handDetail ?? null).toBeNull();
    expect(composed(c).items).toEqual(baseline.items);
    expect(record()).toEqual(initial);
    const extra = frame.elements.filter(e => !rest.elements.some(k => k.name === e.name)).map(e => [e.name, e.box]);
    const rightWords = kids(pane(frame)).map(e => plain(saidBy(e))).filter(Boolean);
    const missing = expected.filter(t => !rightWords.includes(t));
    console.log('bay', JSON.stringify({ at, before, extra, expected, missing, rightWords, box: pane(frame).box,
      row: kids(handCards(rest.elements)[at]!).map(e => [e.name, e.box, e.size, e.text_key, e.part]) }));
    return { at, card, frame, extra, missing, expected };
  });
  expect(samples.map(s => [s.extra, s.missing]), 'replace the right contents with the held offer and leave all selectors clear')
    .toEqual(rows.map(() => [[], []]));
  for (const sample of samples) checkPicture(c, rest, sample.frame, sample.at, sample.card, sample.expected);
  const whole = baseline.controls.find(k => k.name === PANE)!;
  expect(c.handRest(whole)).toBe(true);
  c.handRested(long());
  expect(c.ui().handDetail ?? null).toBeNull();
  expect(c.handLift()).toBe('read');
  const target = rows[0]!;
  expect(c.handRest(target)).toBe(true);
  c.handRested(long());
  c.handCancel();
  expect(c.handLift()).toBe('none');
  expect(composed(c).items).toEqual(baseline.items);
  const pointer = rows.indexOf(target);
  const taps = new TapWatch();
  const landing = { x: target.hit.x + target.hit.width / 2, y: target.hit.y + target.hit.height / 2 };
  expect(c.handRest(target)).toBe(true);
  taps.begin({ ...landing, pointer, id: target.id, screen: c.screen().id + '/' + c.screen().moment, along: undefined });
  const other = rows[1]!.hit;
  const hit = (p: typeof landing) => rows.find(k => p.x >= k.hit.x && p.x < right(k.hit) && p.y >= k.hit.y && p.y < bottom(k.hit)) ?? null;
  expect(releaseHand(c, taps, { pointer, id: target.id, enabled: target.enabled }, pointer, true, long() / 2,
    hit, { x: other.x + other.width / 2, y: other.y + other.height / 2 })).toBeNull();
  expect(record()).toEqual(initial);
  expect(composed(c).items).toEqual(baseline.items);
});

it('declines a stale hand or competing sheet and returns the original frame on cancel', () => {
  const d = deal(), { c, state, rest, file } = d;
  const draw = prepare(d);
  const prepareAt = (f: LayoutFile | null) => preparePillarBay(f, state, c.ui());
  expect(prepareAt(null)).toBeNull();
  expect(prepareAt(file)).toBeNull();
  expect(prepareAt({ ...rest, shape: 'computer' })).toBeNull();
  expect(prepareAt({ ...rest, text_scale: textScales()[0]! })).toBeNull();
  expect(prepareAt({ ...rest, elements: [...rest.elements, structuredClone(pane(rest))] })).toBeNull();
  const short = structuredClone(rest);
  pane(short).box![3] = inputs.floors.finger_pt;
  expect(prepareAt(short)).toBeNull();
  const overlap = structuredClone(rest);
  pane(overlap).box![0] = handCards(overlap.elements)[0]!.box![0]!;
  expect(prepareAt(overlap)).toBeNull();
  const noIcon = structuredClone(rest);
  delete kids(handCards(noIcon.elements)[1]!).find(k => k.picture)!.picture;
  expect(prepareAt(noIcon)).toBeNull();
  const wrong = structuredClone(rest);
  pane(wrong).control = selectors(composed(c).controls)[1]!.id;
  expect(prepareAt(wrong)).toBeNull();
  expect(draw(rest, state, c.ui())).toBe(rest);
  const target = selectors(composed(c).controls)[1]!;
  expect(c.handRest(target)).toBe(true);
  c.handRested(long() / 2);
  expect(draw(rest, state, c.ui())).toBe(rest);
  c.handRested(long());
  const ui = c.ui();
  expect(prepareAt(rest)).toBeNull();
  const old = d.bind(ui);
  expect(draw(old, state, ui)).toBeNull();
  expect(preparePillarBay(old, state, { ...ui, handDetail: null })).toBeNull();
  expect(draw(wrong, state, ui)).toBeNull();
  expect(draw(rest, state, { ...ui, handOpen: 1 })).toBeNull();
  expect(draw(rest, state, { ...ui, controllerLost: true })).toBeNull();
  expect(draw(rest, state, { ...ui, handMode: 'hold' })).toBeNull();
  expect(draw(rest, state, { ...ui, handMode: 'banish' })).toBeNull();
  expect(draw(rest, state, { ...ui, handFocus: { card: 1 } })).toBeNull();
  expect(draw(rest, state, { ...ui, handDetail: { tool: inputs.tools.order[0]! } })).toBeNull();
  expect(draw(rest, state, { ...ui, handDetail: { card: hands(state).cards.length } })).toBeNull();
  expect(draw(rest, state, { ...ui, handMoment: null })).toBeNull();
  const hand = hands(state);
  for (const overlay of [null, { ...hand, op: hand.op + 1 }, { ...hand, banishAsk: 0 },
    { ...hand, cards: [...hand.cards].reverse() }, { ...hand, inputFrom: state.run.gateTick + 1 }]) {
    expect(draw(rest, { ...state, run: { ...state.run, overlay } }, ui)).toBeNull();
  }
  const shown = draw(rest, state, ui)!;
  expect(shown).not.toBe(rest);
  pane(shown).children = [];
  expect(kids(pane(draw(rest, state, ui)!)).length).toBeGreaterThan(0);
  c.handCancel();
  expect(draw(rest, state, c.ui())).toBe(rest);
  expect(c.handLift()).toBe('none');
  console.log('declines and cancel', target.name, pane(rest).control);
});

it('keeps badges and every interior part clear and marks the gained pip only inside the bay', () => {
  const d = deal(), { c, state, rest } = d;
  const draw = prepare(d);
  const base = picture(c, rest);
  const controls = selectors(base.controls);
  const bounds = (part: LayoutElement): Rect => {
    const b = part.box!;
    return { x: b[0]!, y: b[1]!, width: b[2]!, height: b[3]! };
  };
  for (const [i, target] of controls.entries()) {
    expect(c.handRest(target)).toBe(true);
    c.handRested(long());
    const frame = draw(rest, state, c.ui())!;
    const picked = hands(state).cards[i]!;
    const panel = pane(frame);
    const all = kids(panel);
    const badges = all.filter(k => k.name.startsWith('badge '));
    const body = all.filter(k => !badges.includes(k));
    const well = all.find(k => k.name.endsWith(' well'))!;
    const art = all.find(k => k.name.endsWith(' art'))!;
    expect(bounds(well).x).toBeLessThanOrEqual(bounds(art).x);
    expect(bounds(well).y).toBeLessThanOrEqual(bounds(art).y);
    expect(right(bounds(well))).toBeGreaterThanOrEqual(right(bounds(art)));
    expect(bottom(bounds(well))).toBeGreaterThanOrEqual(bottom(bounds(art)));
    const separate = all.filter(k => k !== art);
    for (const [j, item] of separate.entries()) {
      expect(separate.slice(j + 1).filter(k => overlap(bounds(k), bounds(item))), item.name).toEqual([]);
    }
    const high = Math.min(...body.map(p => bounds(p).y)), low = Math.max(...body.map(p => bottom(bounds(p))));
    expect(high).toBeGreaterThan(Math.max(...badges.map(b => bottom(bounds(b)))));
    expect(low).toBeLessThan(bounds(panel).height);
    const marks = body.flatMap(kids).filter(k => k.part === 'pips');
    expect(marks.filter(k => k.state === 'star filled')).toEqual([marks[picked.rank - 1]]);
    expect(marks.some(k => k.depth || k.at_depth)).toBe(false);
    const mount = cardTold(state, picked).mount;
    if (mount) {
      const prefix = 'card.mutation.' + mount.id;
      const word = body.find(k => k.text_key === 'card.mutation.stage')!;
      const name = body.find(k => k.text_key === prefix + '.name')!;
      const gain = body.find(k => k.text_key === prefix + '.line')!;
      expect(word.icon).toBeTruthy();
      expect(bottom(bounds(word))).toBeLessThan(bounds(name).y);
      expect(bottom(bounds(name))).toBeLessThan(bounds(gain).y);
    }
    const page = picture(c, frame);
    const box = page.controls.find(k => k.name === PANE)!.drawn;
    for (const other of controls) {
      const onSelector = (item: Item) => item.alpha > 0 && overlap(item.rect, other.drawn);
      expect(page.items.filter(onSelector)).toEqual(base.items.filter(onSelector));
    }
    const rightWords = page.items.filter(ink).filter(w => overlap(w.rect, box));
    const texts = all.map(k => plain(saidBy(k))).filter(Boolean);
    expect(rightWords.map(w => plain(w.text)).sort()).toEqual(texts.sort());
    for (const word of rightWords) {
      expect(word.fit ?? 1, word.text).toBeGreaterThanOrEqual(1);
      expect(word.clip).toBeUndefined();
      const after = page.items.slice(page.items.indexOf(word) + 1);
      expect(after.some(k => k.alpha > 0 && overlap(k.rect, word.rect)), word.text).toBe(false);
      expect(controls.some(k => overlap(k.drawn, word.rect))).toBe(false);
    }
    console.log('interior', JSON.stringify({ offer: picked.item, high, low, tags: badges.length,
      words: rightWords.map(w => [w.text, w.told?.length ?? 1, w.sizePx / c.layout().pxPerUnit, w.rect]) }));
    expect(c.handLift()).toBe('read');
    expect(draw(rest, state, c.ui())).toBe(rest);
  }
});
