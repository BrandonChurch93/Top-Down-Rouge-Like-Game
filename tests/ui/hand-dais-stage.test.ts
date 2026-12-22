// The second, earned hand. No injected XP, queued level, account flags or
// lesson facts. Only the return from the visible surface is modelled here.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { TapWatch } from '../../src/app/inputs/tap';
import { settingNumber } from '../../src/data/index';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import { cardTold } from '../../src/sim/cards/told';
import { factsOf } from '../../src/sim/weapons/recipes';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import type { HandCard, State } from '../../src/sim/contract/types';
import { iconWidth } from '../../src/ui/beside';
import { bound } from '../../src/ui/bound';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { prepareDais } from '../../src/ui/binders/g2/hand-dais';
import { PANE } from '../../src/ui/binders/hand-detail';
import { handCards } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { bodyLines, partnerItems, partnerLine } from '../../src/ui/card-lines';
import { pctOf } from '../../src/ui/chest-extras';
import { compose, type Composed, type ComposeOptions, type Item } from '../../src/ui/compose';
import { itemOf } from '../../src/ui/item-art';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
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

function read(f: ReturnType<typeof frame>, draw: ReturnType<typeof prepareDais>) {
  return draw?.(f) ?? f.laid;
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
  const draw = prepareDais(start);
  const samples = rows.map((target, at) => {
    expect(c.handRest(target)).toBe(true);
    c.handRested(long());
    expect(c.ui().handDetail).toEqual({ card: at });
    const f = frame(c);
    const snapshot = () => JSON.stringify([f.state, f.source, f.ui, f.laid, f.lay]);
    const before = snapshot();
    const held = read(f, draw);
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

type Frame = ReturnType<typeof frame>;
type Reader = NonNullable<ReturnType<typeof prepareDais>>;
function ready(f: Frame): Reader {
  const snapshot = () => JSON.stringify([f.source, f.laid, f.state, f.ui, f.lay]);
  const before = snapshot(), draw = prepareDais(f);
  expect(snapshot()).toBe(before);
  expect(draw).not.toBeNull();
  return draw!;
}
const center = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
function hold(c: Core, draw: Reader, at: number) {
  const rest = frame(c), original = rest.paint(rest.laid);
  const row = selectors(original)[at]!;
  expect(c.handRest(row)).toBe(true);
  c.handRested(long());
  const fresh = frame(c), file = draw(fresh);
  expect(file).not.toBeNull();
  return { rest, original, row, fresh, file: file! };
}
function click(c: Core, id: string) {
  const f = frame(c);
  const target = selectors(f.paint(f.laid)).find(t => t.id === id)!;
  expect(c.handRest(target)).toBe(true);
  expect(c.handLift()).toBe('tap');
  c.act(target.id);
  expect(c.step()).toBe(true);
}
const places = (c: Core) => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
function until(c: Core, done: () => boolean) {
  for (let n = 0; n < handLimit() && !done(); n++) if (!c.step()) break;
  expect(done()).toBe(true);
}
function finish(c: Core, chosen = 0) {
  const before = places(c), h = c.state()!.run.overlay!;
  expect(seen(c)).toEqual([FIRST_CARD]);
  expect(c.ui().handOpen).toBe(chosen);
  click(c, 'card:' + chosen);
  until(c, () => c.state()!.run.overlay !== h);
  expect(c.state()!.run.end).toBeNull();
  expect(places(c)).toEqual([...before, chosen]);
  return seen(c);
}

it('uses every real opening for every hold while preserving the control rims, tool balances and full benefits', () => {
  const { c, hand } = second(), initial = frame(c);
  const record = () => JSON.stringify([hand, initial.state.charges, places(c), seen(c)]);
  const unchanged = record();
  const measured: unknown[] = [];
  for (const [opened] of hand.cards.entries()) {
    if (opened) click(c, 'card:' + opened);
    expect(c.ui().handOpen).toBe(opened);
    const f = frame(c), draw = ready(f);
    const baseline = f.paint(f.laid);
    expect(baseline.controls.find(t => t.name === PANE)?.id).toBe('card:' + opened);
    for (const [at, card] of hand.cards.entries()) {
      const { file, fresh, original } = hold(c, draw, at);
      const page = fresh.paint(file);
      expect(targets(page)).toEqual(targets(original));
      expect(selectors(page)).toEqual(selectors(baseline));
      expect(file.elements.filter(e => e.name !== PANE)).toEqual(f.laid.elements.filter(e => e.name !== PANE));
      expect(page.controls.filter(t => t.name.startsWith('tool '))).toEqual(baseline.controls.filter(t => t.name.startsWith('tool ')));
      inspect(page, file, f.state, card, at);
      const pane = page.controls.find(t => t.name === PANE)!, visible = page.items.filter(ink);
      const labels = visible.filter(t => t.rect.x >= pane.drawn.x && t.rect.y >= pane.drawn.y && t.rect.y < foot(pane.drawn));
      const unit = f.lay.pxPerUnit;
      const tagged = handCards(file.elements)[at]!.children!.filter(e => !e.hidden && e.name.startsWith('badge '));
      expect(file.elements.find(e => e.name === PANE)!.children!.filter(e => e.name.startsWith('badge '))).toEqual(tagged);
      const element = words('card.element.' + factsOf(card.item!)!.element.toLowerCase());
      expect(labels.map(i => clean(i.text))).toContain(clean(element));
      for (const word of labels) {
        expect(word.sizePx).toBeGreaterThanOrEqual(inputs.floors.text_pt * scale * unit);
        expect((word.told ?? [word.text]).length).toBeLessThanOrEqual(word.lines);
        expect(word.rect.x - right(selectors(page)[at]!.hit)).toBeGreaterThanOrEqual(inputs.floors.finger_pt * unit / 2);
      }
      const plate = page.items.find(i => i.kind === 'rect' && i.piece?.part === 'plate.lesson')!.rect;
      const rest = fresh.paint({ ...file, elements: file.elements.filter(e => e.part !== 'plate.lesson') });
      expect(rest.items.filter(i => i.alpha > 0 && meets(i.rect, plate) && !(i.kind === 'rect' && !i.piece &&
        i.rect.width === f.lay.widthPx && i.rect.height === f.lay.heightPx))).toEqual([]);
      const cells = (t: typeof pane) => [t.hit, t.drawn, ...t.over.filter(i => i.alpha > 0).map(i => i.rect)];
      const rows = selectors(page);
      for (const [i, row] of rows.entries()) for (const rect of cells(row)) {
        expect([...rows.slice(i + 1), pane].flatMap(cells).some(r => meets(rect, r))).toBe(false);
      }
      const tools = page.controls.filter(t => t.name.startsWith('tool '));
      const xp = Math.max(SKIP_FLOOR_XP, Math.floor(hand.cost * settingNumber('skip_xp_share')));
      for (const key of ['reroll', 'hold', 'banish', 'skip'] as const) {
        const tool = tools.find(t => t.name === 'tool ' + key)!;
        const label = key === 'skip' ? words('run.card.tool_skip_xp', { xp }) : String(f.state.charges[key]);
        expect(visible.filter(i => meets(i.rect, tool.drawn)).map(i => clean(i.text))).toContain(clean(label));
      }
      measured.push({ opened, at, item: card.item,
        mount: cardTold(f.state, card).mount, shown: labels.map(i => [i.text, i.sizePx / unit, i.told?.length ?? 1]),
        above: (plate.y - Math.max(...[...rows, pane].flatMap(cells).map(foot))) / unit,
        below: (Math.min(...tools.flatMap(cells).map(r => r.y)) - foot(plate)) / unit });
      c.handCancel();
      expect(c.handLift()).toBe('none');
      expect(record()).toBe(unchanged);
      expect(draw(frame(c))).toBeNull();
    }
  }
  console.log('open and held', JSON.stringify(measured));
  expect(finish(c, hand.cards.length - 1)).toEqual([FIRST_CARD]);
});

it('cancels slides and long lifts without spending, then opens and takes only on fresh taps', () => {
  const { c, hand } = second(), f = frame(c), draw = ready(f);
  const page = f.paint(f.laid), rows = selectors(page);
  const row = rows[1]!, pointer = rows.indexOf(row);
  const taps = new TapWatch(), hit = (p: ReturnType<typeof center>) => rows.find(t =>
    p.x >= t.hit.x && p.x < right(t.hit) && p.y >= t.hit.y && p.y < foot(t.hit)) ?? null;
  const snapshot = () => JSON.stringify([hand, f.state.charges, c.ui().handOpen, c.replay()!.inputs, seen(c)]);
  const before = snapshot();
  for (const action of ['slide', 'cancel', 'long'] as const) {
    taps.begin({ ...center(row.hit), pointer, id: row.id, screen: c.screen().id + '/' + c.screen().moment, along: undefined });
    expect(c.handRest(row)).toBe(true);
    const time = action === 'slide' ? long() / 2 : long();
    c.handRested(time);
    const fresh = frame(c);
    if (action !== 'slide') expect(draw(fresh)).not.toBeNull();
    else expect(draw(fresh)).toBeNull();
    expect(releaseHand(c, taps, { pointer, id: row.id, enabled: row.enabled }, pointer, action !== 'cancel',
      time, hit, center(action === 'slide' ? rows[0]!.hit : row.hit))).toBeNull();
    expect(c.ui().handDetail ?? null).toBeNull();
    expect(snapshot()).toBe(before);
  }
  click(c, row.id);
  expect(c.ui().handOpen).toBe(pointer);
  const next = frame(c);
  const other = hold(c, ready(next), 0);
  expect(draw(other.fresh)).toBeNull();
  expect(c.handLift()).toBe('read');
  expect(finish(c, pointer)).toEqual([FIRST_CARD]);
});

it('returns the independent stock picture for missing or ambiguous parts and for mixed focus', () => {
  const { c } = second(), start = frame(c), draw = ready(start);
  const copy = () => structuredClone(start.laid);
  const narrow = copy(), duplicate = copy(), forged = copy(), used = copy(), covered = copy();
  narrow.elements.find(e => e.name === PANE)!.box![2] = 0;
  duplicate.elements.push(structuredClone(platesOf(duplicate.elements)[0]!.plate));
  forged.elements.find(e => e.name === 'tool hold')!.children!.find(e => e.part === 'badge.count')!.text = '';
  platesOf(used.elements)[0]!.lines[0]!.depth = CARD_TOOLS;
  covered.elements.find(e => e.name === 'title banner plate')!.box = [...platesOf(covered.elements)[0]!.plate.box!];
  for (const laid of [narrow, duplicate, forged, used, covered]) {
    const before = JSON.stringify(laid);
    expect(prepareDais({ ...start, laid })).toBeNull();
    expect(JSON.stringify(laid)).toBe(before);
  }
  expect(prepareDais({ ...start, source: structuredClone(start.source) })).toBeNull();
  expect(prepareDais({ ...start, ui: { ...start.ui, lessonsSeen: [] } })).toBeNull();
  expect(prepareDais({ ...start, lay: { ...start.lay, family: 'computer' } })).toBeNull();
  const { fresh, original } = hold(c, draw, 1);
  expect(prepareDais(fresh)).toBeNull();
  expect(draw({ ...fresh, lay: { ...fresh.lay } })).toBeNull();
  expect(draw({ ...fresh, ui: { ...fresh.ui } })).toBeNull();
  expect(draw({ ...fresh, state: { ...fresh.state } })).toBeNull();
  expect(draw({ ...fresh, options: { ...fresh.options, iconWidth: undefined } })).toBeNull();
  const wrong = structuredClone(fresh.laid);
  wrong.elements.at(-1)!.hidden = true;
  expect(read({ ...fresh, laid: wrong }, draw)).toBe(wrong);
  c.handFocus(selectors(original)[2]!);
  expect(c.ui().handOpen).toBe(2);
  expect(draw(fresh)).toBeNull();
  c.handCancel();
  expect(places(c)).toHaveLength(1);
  expect(prepareDais(frame(c))).toBeNull();
});

it('leaves tool holds and a real Banish question to the original input and never spends on cancel', () => {
  const { c, hand } = second(), f = frame(c), draw = ready(f);
  const page = f.paint(f.laid);
  const before = structuredClone([hand.cards, f.state.charges, places(c)]);
  for (const tool of page.controls.filter(t => t.name.startsWith('tool '))) {
    expect(c.handRest(tool)).toBe(true);
    c.handRested(long());
    const current = frame(c);
    expect(read(current, draw)).toBe(current.laid);
    expect(c.handLift()).toBe('read');
  }
  const { fresh } = hold(c, draw, 1);
  expect(c.handLift()).toBe('read');
  c.act('run.card.tool_banish');
  expect(c.ui().handMode).toBe('banish');
  expect(draw(fresh)).toBeNull();
  c.act('card:0');
  c.step();
  expect(c.screen().id).toBe('banish_confirm');
  expect(c.prepareHand(fresh.source, fresh.laid)).toBeNull();
  c.act('run.card.cancel');
  c.step();
  expect(c.ui().handMode).toBe('pick');
  expect([hand.cards, f.state.charges, places(c)]).toEqual(before);
  expect(seen(c)).toEqual([FIRST_CARD]);
});

// Model only the synchronous return of the surface and availability of
// the committed kit. Neither a browser nor a loaded GPU kit is claimed.
function pending(c: Core, available = true) {
  const start = frame(c), draw = ready(start);
  const { fresh, file } = hold(c, draw, 1);
  const key = JSON.stringify([c.screen(), false, fresh.lay, pct, fresh.options.scroll, c.saveStands(), file.elements]);
  const seal = c.prepareHand(fresh.source, file)!;
  const page = fresh.paint(file);
  const kitHolds = (p: Composed, content: string) => available && p === page && content === key;
  const receipt = kitHolds(page, key) ? seal(page) : null;
  const line = page.items.filter(ink).find(i => clean(i.text) === words(CARD_TOOLS))!;
  expect(line.alpha).toBeGreaterThan(0);
  return { receipt, page, fresh, file, line, draw };
}

it('credits the full second lesson once only on close after returning the visible sealed picture', () => {
  const { c } = second();
  const { receipt, page, fresh } = pending(c);
  expect(receipt!.current(fresh.source, page)).toBe(true);
  const returned: Composed[] = [];
  const surface = { visible: () => true, render(p: Composed) { returned.push(p); return p; } };
  receipt!.submit(page, surface);
  receipt!.submit(page, surface);
  expect(returned).toHaveLength(2);
  expect(returned.every(p => p === page)).toBe(true);
  expect(c.handLift()).toBe('read');
  expect(finish(c)).toEqual([FIRST_CARD, CARD_TOOLS]);
});

it('never earns the lesson from a covered, hidden, copied or unavailable held frame', () => {
  const { c } = second();
  expect(pending(c, false).receipt).toBeNull();
  c.handCancel();
  const { receipt, page, line } = pending(c);
  receipt!.submit(page, { visible: () => false, render: p => p });
  receipt!.submit(page, { visible: () => true, render: p => structuredClone(p) });
  page.items.push({ kind: 'rect', rect: { ...line.rect }, fill: { ...line.color, alpha: 1 },
    stroke: null, strokeW: 0, radius: 0, alpha: 1 });
  receipt!.submit(page, { visible: () => true, render: p => p });
  expect(c.handLift()).toBe('read');
  expect(finish(c)).toEqual([FIRST_CARD]);
});

it('refuses a held receipt across a window epoch even when the same tablet size returns', () => {
  const { c } = second(), { fresh, page, receipt, draw } = pending(c);
  c.handCancel();
  c.setWindow(windowOf(family));
  const surface = { visible: () => true, render: (p: Composed) => p };
  expect(receipt!.current(fresh.source, page)).toBe(false);
  receipt!.submit(page, surface);
  until(c, () => c.layout() !== fresh.lay && !c.state()!.run.frozen && c.ui().handMoment?.name === 'rest');
  open(c, FIRST + 1);
  receipt!.submit(page, surface);
  const next = frame(c), row = selectors(next.paint(next.laid))[1]!;
  expect(c.handRest(row)).toBe(true);
  c.handRested(long());
  expect(draw(frame(c))).toBeNull();
  c.handCancel();
  expect(finish(c)).toEqual([FIRST_CARD]);
});

it('denies a disrupted presentation through controller loss, pause and resume', () => {
  const { c } = second(), { receipt, page, fresh, draw } = pending(c);
  receipt!.submit(page, { visible: () => true, render(p) {
    c.setControllerLost(true);
    expect(draw(fresh)).toBeNull();
    return p;
  } });
  c.handCancel();
  expect(c.act('run.ctrl.lost_resume')).toBe('screen');
  expect(c.act('pause')).not.toBe('none');
  c.step();
  expect(c.state()!.run.pause).not.toBeNull();
  receipt!.submit(page, { visible: () => true, render: p => p });
  expect(c.act('run.pause.resume')).toBe('input');
  c.step();
  open(c, FIRST + 1);
  expect(finish(c)).toEqual([FIRST_CARD]);
});

it('rejects the previous reader and receipt after a real reroll and shows the spent count', () => {
  const { c, hand } = second(), { fresh, page, receipt, draw } = pending(c);
  const { op, handNo } = hand, before = structuredClone(fresh.state.charges);
  expect(c.handLift()).toBe('read');
  expect(c.act('run.card.tool_reroll')).toBe('input');
  until(c, () => hand.op !== op && c.ui().handMoment?.name === 'rest' && fresh.state.run.gateTick >= hand.inputFrom);
  expect(hand.handNo).toBe(handNo);
  expect(fresh.state.charges).toEqual({ ...before, reroll: before.reroll - 1 });
  const now = frame(c), next = now.paint(now.laid);
  const reroll = next.controls.find(t => t.name === 'tool reroll')!;
  expect(next.items.filter(ink).filter(i => meets(i.rect, reroll.drawn)).map(i => i.text)).toContain(String(before.reroll - 1));
  expect(c.handRest(selectors(next)[1]!)).toBe(true);
  c.handRested(long());
  const replacement = frame(c);
  expect(read(replacement, draw)).toBe(replacement.laid);
  expect(receipt!.current(fresh.source, page)).toBe(false);
  receipt!.submit(page, { visible: () => true, render: p => p });
  c.handCancel();
  expect(finish(c)).toEqual([FIRST_CARD]);
});
