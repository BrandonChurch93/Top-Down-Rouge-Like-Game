// The second, earned hand. No injected XP, queued level, account flags or
// lesson facts. Only the return from the visible surface is modelled here.
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { settingNumber } from '../../src/data/index';
import { cardTold } from '../../src/sim/cards/told';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import type { HandCard, State } from '../../src/sim/contract/types';
import { iconWidth } from '../../src/ui/beside';
import { bound } from '../../src/ui/bound';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { PANE } from '../../src/ui/binders/hand-detail';
import { handCards } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { bodyLines, partnerItems, partnerLine } from '../../src/ui/card-lines';
import { pctOf } from '../../src/ui/chest-extras';
import { compose, type Composed, type ComposeOptions, type Item } from '../../src/ui/compose';
import { itemOf } from '../../src/ui/item-art';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadLayout, loadedLayout, type LayoutFile } from '../../src/ui/layouts';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { textScales, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo, windowOf } from '../app/helpers';

const family = 'ipad';
const scale = Math.max(...textScales());
const pct = pctOf(scale);
const long = () => settingNumber('level_up_long_press_s');
const seen = (c: Core) => (c.ui().lessonsSeen ?? []).filter(k => k === FIRST_CARD || k === CARD_TOOLS);
const right = (r: Rect) => r.x + r.width;
const foot = (r: Rect) => r.y + r.height;
const meets = (a: Rect, b: Rect) => a.x < right(b) && b.x < right(a) && a.y < foot(b) && b.y < foot(a);
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const ink = (i: Item): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;
const selectors = (p: Composed) => p.controls.filter(t => t.id.startsWith('card:') && t.name !== PANE);
const targets = (p: Composed) => p.controls.map(({ id, name, hit, drawn, enabled }) => ({ id, name, hit, drawn, enabled }));
beforeAll(async () => {
  await widths();
  for (const moment of Object.values(HAND_MOMENTS)) {
    for (const size of [textScales()[0]!, scale]) await loadLayout(screens[0], moment, family, pctOf(size));
  }
  await loadLayout('level_up', 'hand_standard', family, pct);
});

function open(c: Core, number: number) {
  const state = c.state()!;
  for (let n = 0; n < handLimit(); n++) {
    const h = state.run.overlay;
    if (h?.kind === 'hand' && h.handNo === number && state.run.gateTick >= h.inputFrom &&
        c.ui().handMoment?.name === 'rest') return h;
    // A gatherer after the first pick (bed.ts gemWay), on this first
    // wave's open ground. Ride for the nearest gem; no edits to the field.
    if (number > FIRST && !h && state.run.pause === null) {
      const p = state.rider.pos;
      let length = Infinity, x = 0, y = 0;
      for (const { pos } of state.field.gems) {
        const dx = pos.x - p.x, dy = pos.y - p.y, d = Math.hypot(dx, dy);
        if (d > 0 && d < length) {
          length = d;
          x = Math.round(dx / d * STEER_GRID) + 0;
          y = Math.round(dy / d * STEER_GRID) + 0;
        }
      }
      c.steer(x, y);
    }
    if (!c.step()) break;
  }
  throw new Error('No ready hand: ' + JSON.stringify([c.screen(), state.clock.tick, state.run.end]));
}

function frame(c: Core) {
  const screen = c.screen(), ui = c.ui(), state = c.state()!;
  const sibling = (moment: string) => loadedLayout(screen.id, moment, family, pct);
  const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, c.banner(), sibling);
  const options: ComposeOptions = {
    overScene: true, words, nameOf, deviceScale: c.window().deviceScale, scroll: {}, shut: c.shut,
    cut: part => !!COMMITTED.parts[part], well: (piece, rect) => wellOf(COMMITTED, piece, rect),
    iconWidth: (piece, h) => iconWidth(COMMITTED, piece, h),
  };
  const source = room.file, lay = c.layout();
  const laid = bound(screen.id, source, state, ui, !c.fixed(), room.sibling, c.view(), c.flashing());
  const paint = (f: LayoutFile) => compose(f, lay, options);
  return { source, laid, state, ui, lay, paint, options };
}

function second() {
  const c = createCore({ window: windowOf(family), seed: SEED, handMoment: true });
  c.setTextSize(pct);
  c.act('menu.title.ride');
  stepTo(c, 'level_up');
  open(c, FIRST);
  const { source, laid, paint } = frame(c);
  const seal = c.prepareHand(source, laid)!;
  const page = paint(laid);
  expect(page.items.filter(ink).filter(i => clean(i.text) === words(FIRST_CARD))).toHaveLength(1);
  seal(page).submit(page, { visible: () => true, render: p => p });
  expect(seen(c)).toEqual([]);
  expect(c.act(selectors(page)[0]!.id)).toBe('input');
  const hand = open(c, FIRST + 1);
  c.steer(0, 0);
  expect(c.replay()!.inputs.some(i => i.type === 'steer' && (i.x !== 0 || i.y !== 0))).toBe(true);
  console.log('moving rider', SEED, c.state()!.xp.level, c.state()!.clock.tick, hand.cards.map(i => i.item));
  expect(seen(c)).toEqual([FIRST_CARD]);
  expect(hand.cards).toHaveLength(settingNumber('hand_size'));
  return { c, hand };
}

function read(f: ReturnType<typeof frame>) {
  return f.laid;
}

function inspect(page: Composed, held: LayoutFile, state: State, card: HandCard, at: number) {
  const pane = page.controls.find(t => t.name === PANE)!.drawn;
  const wordsIn = page.items.filter(ink).filter(i => meets(i.rect, pane));
  const children = held.elements.find(e => e.name === PANE)!.children!.filter(e => !e.hidden && (e.opacity ?? 1) > 0);
  const names = (els: typeof children) => els.filter(e => !e.hidden && e.name.startsWith('badge ')).map(e => e.text_key);
  expect(names(children)).toEqual(names(handCards(held.elements)[at]!.children!));
  const { kind, item, rank, isNew } = card;
  const facts = [nameOf(item!), isNew ? words('run.card.rank_new') : words('run.card.rank_change', { from: rank - 1, to: rank })];
  for (const line of bodyLines(kind, item, rank, state.meta.level.land)) facts.push(words(line.key, line.vars));
  const m = cardTold(state, card).mount;
  if (m) facts.push(words('card.mutation.stage', { n: m.stage }), words('card.mutation.' + m.id + '.name'),
    words('card.mutation.' + m.id + '.line'));
  const partner = partnerLine(kind, item);
  if (partner) facts.push(words('run.card.partner_evo'), words(partner.key, partner.vars));
  for (const fact of facts) expect(wordsIn.map(i => clean(i.text))).toContain(clean(fact));
  const pictures = children.flatMap(e => e.picture ? [itemOf(e.picture)] : []);
  expect(pictures.sort()).toEqual([item, ...partnerItems(kind, item)].sort());
  const pips = children.flatMap(e => e.children ?? []).filter(e => e.part === 'pips');
  expect(pips.filter(e => e.state?.includes('filled'))).toHaveLength(rank);
  const interior = wordsIn.filter(i => i.rect.y >= pane.y);
  for (const [n, word] of interior.entries()) {
    expect(word.clip).toBeUndefined();
    expect(word.fit ?? 1).toBeGreaterThanOrEqual(1);
    expect(clean((word.told ?? [word.text]).join(' '))).toBe(clean(word.text));
    const measure = lineMeasure('ink_text', word.weight, word.tracking)!;
    for (const row of word.told ?? [word.text]) expect(measure(row, word.sizePx)).toBeLessThanOrEqual(word.rect.width + 0.02);
    expect(interior.slice(n + 1).some(o => meets(o.rect, word.rect))).toBe(false);
    expect(right(word.rect)).toBeLessThanOrEqual(right(pane));
    expect(foot(word.rect)).toBeLessThanOrEqual(foot(pane));
  }
}

it('keeps three identifiable selectors and the full tools lesson while each earned second offer is read in the side pane', () => {
  const { c, hand } = second();
  const start = frame(c), prior = start.paint(start.laid), rows = selectors(prior);
  expect(rows).toHaveLength(hand.cards.length);
  const stable = () => JSON.stringify([hand, start.state.charges, c.replay()!.inputs, c.ui().handOpen, seen(c)]);
  const initial = stable();
  const samples = rows.map((target, at) => {
    expect(c.handRest(target)).toBe(true);
    c.handRested(long());
    expect(c.ui().handDetail).toEqual({ card: at });
    const f = frame(c);
    const snapshot = () => JSON.stringify([f.state, f.source, f.ui, f.laid, f.lay]);
    const before = snapshot();
    const held = read(f);
    const page = f.paint(held);
    expect(snapshot()).toBe(before);
    expect(c.handLift()).toBe('read');
    expect(stable()).toBe(initial);
    return { held, page, at };
  });
  console.log('earned second', JSON.stringify({ tick: start.state.clock.tick, hand, charges: start.state.charges,
    slots: start.laid.elements.filter(e => !e.hidden).map(e => [e.name, e.box]),
    cards: handCards(start.laid.elements).map(e => e.children?.filter(k => !k.hidden).map(k => [k.name, k.box, k.size, k.text_key])),
    sheets: samples.map(({ held }) => held.elements.filter(e => e.name.startsWith('detail ')).map(e => [e.name, e.box])),
    pane: start.laid.elements.find(e => e.name === PANE)?.children?.map(e => [e.name, e.hidden, e.text_key, e.box, e.size]) }));
  for (const { page, held, at } of [...samples.slice(1), samples[0]!]) {
    const bay = page.controls.find(t => t.name === PANE)!.drawn;
    const title = nameOf(hand.cards[at]!.item!);
    expect(page.items.filter(ink).filter(i => meets(i.rect, bay) && clean(i.text) === clean(title)),
      'The held offer must be named once inside the side pane').toHaveLength(1);
    expect(targets(page)).toEqual(targets(prior));
    expect(selectors(page)).toEqual(rows);
    expect(held.elements.filter(e => e.name === PANE)).toHaveLength(1);
    expect(held.elements.some(e => !e.hidden && e.name.startsWith('detail '))).toBe(false);
    for (const [i, row] of rows.entries()) {
      const name = nameOf(hand.cards[i]!.item!);
      expect(page.items.filter(ink).filter(t => meets(t.rect, row.drawn) && clean(t.text) === clean(name))).toHaveLength(1);
    }
    const plates = platesOf(held.elements);
    expect(plates.flatMap(p => p.lines.map(l => l.text_key))).toEqual([CARD_TOOLS]);
    const plate = page.items.filter(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part === plates[0]!.plate.part);
    expect(plate).toHaveLength(1);
    const label = page.items.filter(ink).filter(i => clean(i.text) === words(CARD_TOOLS));
    expect(label).toHaveLength(1);
    expect(label[0]!.clip).toBeUndefined();
    expect(label[0]!.fit ?? 1).toBeGreaterThanOrEqual(1);
    for (const t of page.controls) for (const r of [t.hit, t.drawn, ...t.over.map(i => i.rect)]) expect(meets(r, plate[0]!.rect)).toBe(false);
    inspect(page, held, start.state, hand.cards[at]!, at);
  }
});
