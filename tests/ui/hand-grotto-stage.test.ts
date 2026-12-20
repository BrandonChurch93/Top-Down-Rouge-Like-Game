// The tablet's carried first hand. Only the page surface is outside this test.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand } from '../../src/app/core';
import { TapWatch } from '../../src/app/inputs/tap';
import { settingNumber } from '../../src/data/index';
import { bound } from '../../src/ui/bound';
import { handRoom } from '../../src/ui/binders/first-hand-lesson';
import { preparePillarBay } from '../../src/ui/binders/g2/hand-pillarbay';
import { prepareGrotto } from '../../src/ui/binders/g2/hand-grotto';
import { PANE } from '../../src/ui/binders/hand-detail';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { pctOf } from '../../src/ui/chest-extras';
import { compose, type Composed } from '../../src/ui/compose';
import { loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { kitInset } from '../../src/ui/sheet-inset';
import { sizeAt } from '../../src/ui/text-size';
import { textScales, type Rect as PageRect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, layoutFile, SEED, stepTo, windowOf } from '../app/helpers';

beforeAll(widths);
const scale = Math.max(...textScales());
const family = 'ipad';
const long = () => settingNumber('level_up_long_press_s');
const foot = (r: PageRect) => r.y + r.height;
const edge = (r: PageRect) => r.x + r.width;
const meets = (a: PageRect, b: PageRect) => a.x < edge(b) && b.x < edge(a) && a.y < foot(b) && b.y < foot(a);
const targets = (page: Composed) => page.controls.map(({ id, name, drawn, hit }) => ({ id, name, drawn, hit }));
const selectors = (page: Composed) => page.controls.filter(t => t.id.startsWith('card:') && t.name !== PANE);
const base = () => layoutFile(screens[0], HAND_MOMENTS.first, family);
beforeAll(async () => {
  for (const s of [textScales()[0]!, scale]) await loadLayout(screens[0], HAND_MOMENTS.first, family, pctOf(s));
});

function start() {
  const c = createCore({ window: windowOf(family), seed: SEED, handMoment: true });
  c.setTextSize(pctOf(scale));
  c.act('menu.title.ride');
  stepTo(c, 'level_up');
  const state = c.state()!;
  for (let n = 0; n < handLimit() && (state.run.gateTick < state.run.overlay!.inputFrom || c.ui().handMoment?.name !== 'rest'); n++) c.step();
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('The ride did not deal a hand');
  expect(hand.handNo).toBe(FIRST);
  const screen = c.screen();
  const sibling = (moment: string) => layoutFile(screen.id, moment, family, scale);
  const source = sibling(screen.moment!);
  const bind = () => bound(screen.id, source, state, c.ui(), true, sibling, c.view());
  const paint = (file: LayoutFile) => compose(file, c.layout(), {
    overScene: true, words, nameOf, deviceScale: c.window().deviceScale, shut: c.shut,
  });
  return { c, state, hand, source, bind, paint };
}

function prepare(d: ReturnType<typeof start>, rest: LayoutFile) {
  const draw = prepareGrotto(rest, d.state, d.c.ui(), d.c.layout(), d.c.window().deviceScale);
  return draw && ((frame: LayoutFile, state: typeof d.state, ui: ReturnType<typeof d.c.ui>) =>
    draw(frame, state, ui, d.c.layout()));
}

it('keeps the first lesson clear by its full reference room through every tablet hold and release', () => {
  const d = start(), { c, state, hand, source, bind, paint } = d;
  const rest = bind(), before = paint(rest), rows = selectors(before);
  expect(rows).toHaveLength(3);
  const snap = () => JSON.stringify([source, rest, state, c.ui(), c.replay()!.inputs]);
  const saved = snap();
  const draw = prepare(d, rest)!;
  expect(snap()).toBe(saved);
  const owed = handRoom(base())!;
  expect(owed).toBeGreaterThan(0);
  const gaps: number[] = [];
  const part = platesOf(rest.elements)[0]!.plate.part;
  function sample() {
    const prior = snap();
    const frame = draw(rest, state, c.ui())!;
    expect(snap()).toBe(prior);
    const page = paint(frame);
    expect(targets(page)).toEqual(targets(before));
    const plates = page.items.flatMap(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part === part ? [i.rect] : []);
    expect(plates).toHaveLength(1);
    const plate = plates[0]!;
    const labels = page.items.filter(i => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 &&
      i.text.replace(/\s+/g, ' ').trim() === words(FIRST_CARD));
    expect(labels).toHaveLength(1);
    expect(meets(labels[0]!.rect, plate)).toBe(true);
    const cards = page.controls.filter(t => t.id.startsWith('card:'));
    expect(cards).toHaveLength(rows.length + 1);
    const top = Math.min(...cards.flatMap(t => [t.drawn.y, t.hit.y, ...t.over.map(i => i.rect.y)]));
    gaps.push((top - foot(plate)) / c.layout().pxPerUnit);
    return page;
  }
  const record = () => structuredClone([hand, state.charges, c.replay()!.inputs, c.ui().lessonsSeen, c.ui().handOpen]);
  const initial = record();
  const first = sample();
  console.log('tablet', JSON.stringify({ unit: c.layout().pxPerUnit, controls: targets(first),
    slots: rest.elements.filter(e => !e.hidden).map(e => [e.name, e.box, e.opacity]),
    offers: hand.cards.map(k => k.item) }));
  for (const [at, target] of rows.entries()) {
    expect(c.handRest(target)).toBe(true);
    c.handRested(long() / 2);
    expect(c.ui().handDetail ?? null).toBeNull();
    expect(sample().items).toEqual(first.items);
    c.handRested(long());
    expect(c.ui().handDetail).toEqual({ card: at });
    const read = sample();
    const pane = read.controls.find(t => t.name === PANE)!.drawn;
    expect(read.items.some(i => i.kind === 'text' && i.alpha > 0 && meets(i.rect, pane) &&
      i.text.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim() === nameOf(hand.cards[at]!.item!))).toBe(true);
    expect(c.handLift()).toBe('read');
    expect(sample().items).toEqual(first.items);
    expect(record()).toEqual(initial);
  }
  console.log('clearances', JSON.stringify({ gaps, owed }));
  expect(Math.min(...gaps), 'clearance from the lesson frame to the first badge or target').toBeGreaterThanOrEqual(owed);
});

function inspect(d: ReturnType<typeof start>, frame: LayoutFile, original: LayoutFile) {
  const { c, paint } = d;
  const page = paint(frame), unit = c.layout().pxPerUnit;
  const old = platesOf(original.elements)[0]!, { plate, lines } = platesOf(frame.elements)[0]!;
  expect(lines.map(e => e.text_key)).toEqual([FIRST_CARD]);
  const label = lines[0]!;
  expect(sizeAt(label, frame)).toBe(sizeAt(old.lines[0]!, original));
  const inset = kitInset(plate, frame);
  const box = page.items.find(i => i.kind === 'rect' && i.piece?.part === old.plate.part)!.rect;
  const middle = page.items.filter(i => i.alpha > 0 && meets(i.rect, box) &&
    !(i.rect.width === c.layout().widthPx && i.rect.height === c.layout().heightPx));
  const studs = middle.filter(i => i.kind === 'rect' && i.piece?.part === old.plate.children![0]!.part);
  expect(studs).toHaveLength(2);
  const word = middle.find(i => i.kind === 'text');
  if (word?.kind !== 'text') throw new Error('The lesson has no visible words');
  expect(word.told).toHaveLength(2);
  expect(word.told!.join(' ').replace(/\s+/g, ' ')).toBe(words(FIRST_CARD));
  expect(word.clip).toBeUndefined();
  expect(word.fit ?? 1).toBeGreaterThanOrEqual(1);
  expect(word.sizePx).toBe(sizeAt(old.lines[0]!, original) * unit);
  const measure = lineMeasure(label.style, undefined, label.tracking_em)!;
  for (const row of word.told!) expect(measure(row, word.sizePx)).toBeLessThanOrEqual(word.rect.width);
  expect(word.rect.height).toBeGreaterThanOrEqual(word.lineHeight * word.sizePx * word.told!.length);
  expect(Math.min(word.rect.x - box.x, word.rect.y - box.y, edge(box) - edge(word.rect),
    foot(box) - foot(word.rect))).toBeGreaterThanOrEqual(inset * unit);
  for (const stud of studs) expect(meets(stud.rect, word.rect)).toBe(false);
  const without = paint({ ...frame, elements: frame.elements.filter(e => e !== plate) });
  const foreign = without.items.filter(i => i.alpha > 0 && meets(i.rect, box) &&
    !(i.rect.width === c.layout().widthPx && i.rect.height === c.layout().heightPx));
  expect(foreign).toEqual([]);
  expect(targets(page)).toEqual(targets(paint(original)));
  for (const t of page.controls) {
    for (const r of [t.drawn, t.hit, ...t.over.map(i => i.rect)]) {
      expect(meets(r, box)).toBe(false);
      if (t.id.startsWith('card:')) expect((r.y - foot(box)) / unit).toBeGreaterThanOrEqual(handRoom(base())!);
    }
  }
  return { box, lines: word.told, inset };
}

function boundary(page: Composed) {
  const cards = page.controls.filter(t => t.id.startsWith('card:'));
  const tools = page.controls.filter(t => t.name.startsWith('tool '));
  expect(cards).toHaveLength(4);
  expect(tools).toHaveLength(4);
  const pieces = (t: typeof cards[number]) => [t.hit, t.drawn, ...t.over.filter(i => i.alpha > 0).map(i => i.rect)];
  const lower = tools.flatMap(pieces), upper = cards.flatMap(pieces);
  for (const a of upper) expect(lower.some(b => meets(a, b))).toBe(false);
  const rows = selectors(page);
  const pane = cards.find(t => t.name === PANE)!;
  const gaps = rows.slice(1).map((t, i) => Math.min(...pieces(t).map(r => r.y)) - Math.max(...pieces(rows[i]!).map(foot)));
  expect(Math.min(...gaps)).toBeGreaterThanOrEqual(0);
  expect(rows.some(row => pieces(row).some(r => pieces(pane).some(b => meets(r, b))))).toBe(false);
  return { gaps, toolGap: Math.min(...lower.map(r => r.y)) - Math.max(...upper.map(foot)), pane: pane.id };
}

it('protects the entire plate and both studs from the HUD and every other visible item', () => {
  const d = start(), { c, state, paint } = d, rest = d.bind();
  const draw = prepare(d, rest)!, reader = preparePillarBay(rest, state, c.ui())!;
  const first = inspect(d, draw(rest, state, c.ui())!, rest);
  console.log('bay', JSON.stringify({ first, rest: boundary(paint(rest)) }));
  for (const t of selectors(paint(rest))) {
    expect(c.handRest(t)).toBe(true);
    c.handRested(long());
    const frame = draw(rest, state, c.ui())!, reference = reader(rest, state, c.ui())!;
    const peers = (f: LayoutFile) => f.elements.filter(e => e !== platesOf(f.elements)[0]!.plate);
    expect(peers(frame)).toEqual(peers(reference));
    expect(inspect(d, frame, rest)).toEqual(first);
    boundary(paint(frame));
    c.handCancel();
    expect(c.handLift()).toBe('none');
    expect(inspect(d, draw(rest, state, c.ui())!, rest)).toEqual(first);
  }
});

it('checks badge and tool boundaries again when a real tap changes the open choice', () => {
  const d = start(), { c, state, paint, bind } = d;
  const before = structuredClone([d.hand.cards, state.charges, c.replay()!.inputs]);
  const rest = bind(), initial = prepare(d, rest)!;
  for (const target of selectors(paint(rest)).slice(1)) {
    expect(c.handRest(target)).toBe(true);
    expect(c.handLift()).toBe('tap');
    c.act(target.id);
    expect(c.step()).toBe(true);
    expect(initial(rest, state, c.ui())).toBeNull();
    const changed = bind(), page = paint(changed), edges = boundary(page);
    expect(edges.pane).toBe(target.id);
    expect([d.hand.cards, state.charges, c.replay()!.inputs]).toEqual(before);
    const reader = preparePillarBay(changed, state, c.ui()), ready = prepare(d, changed);
    console.log('open', JSON.stringify({ edges, reader: !!reader }));
    // A newly open card may lack the mount or partner template required
    // by PillarBay. Never borrow a pattern from a previous open choice.
    expect(!!ready).toBe(!!reader);
    if (!ready) continue;
    const box = inspect(d, ready(changed, state, c.ui())!, changed);
    for (const row of selectors(page)) {
      expect(c.handRest(row)).toBe(true);
      c.handRested(long());
      const held = ready(changed, state, c.ui())!;
      expect(inspect(d, held, changed)).toEqual(box);
      boundary(paint(held));
      expect(c.handLift()).toBe('read');
    }
  }
});

it('rejects mismatched or restored hosts and never consumes a slide off as a choice', () => {
  const d = start(), { c, state, source, paint } = d, rest = d.bind();
  const ask = (f: LayoutFile | null) => prepareGrotto(f, state, c.ui(), c.layout(), c.window().deviceScale);
  const draw = ask(rest)!;
  expect(ask(null)).toBeNull();
  expect(ask(source)).toBeNull();
  expect(ask({ ...rest, shape: 'computer' })).toBeNull();
  expect(ask({ ...rest, text_scale: textScales()[0]! })).toBeNull();
  const wrong = structuredClone(rest);
  platesOf(wrong.elements)[0]!.lines[0]!.hidden = true;
  expect(ask(wrong)).toBeNull();
  const duplicate = platesOf(rest.elements)[0]!.plate;
  expect(ask({ ...rest, elements: [...rest.elements, structuredClone(duplicate)] })).toBeNull();
  const covered = structuredClone(rest);
  const banner = covered.elements.find(e => e.name === 'title banner plate')!;
  banner.box![2] = c.layout().block.width / c.layout().pxPerUnit;
  expect(ask(covered)).toBeNull();
  const ui = c.ui(), lay = c.layout();
  expect(draw(structuredClone(rest), state, ui, lay)).toBeNull();
  expect(draw(rest, { ...state }, ui, lay)).toBeNull();
  expect(draw(rest, state, { ...ui }, lay)).toBeNull();
  expect(draw(rest, state, ui, { ...lay })).toBeNull();
  const snapshot = JSON.stringify([rest, source, d.hand, state.charges, c.replay()!.inputs]);
  const rows = selectors(paint(rest)), target = rows[0]!, other = rows[1]!;
  const taps = new TapWatch(), pointer = rows.indexOf(target);
  const centre = (r: PageRect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
  expect(c.handRest(target)).toBe(true);
  taps.begin({ ...centre(target.hit), pointer, id: target.id, screen: c.screen().id + '/' + c.screen().moment, along: undefined });
  const hit = (p: ReturnType<typeof centre>) => rows.find(t => p.x >= t.hit.x && p.x < edge(t.hit) &&
    p.y >= t.hit.y && p.y < foot(t.hit)) ?? null;
  expect(releaseHand(c, taps, { pointer, id: target.id, enabled: target.enabled }, pointer, true,
    long() / 2, hit, centre(other.hit))).toBeNull();
  expect(draw(rest, state, ui, lay)).not.toBeNull();
  expect(JSON.stringify([rest, source, d.hand, state.charges, c.replay()!.inputs])).toBe(snapshot);
  expect(c.handRest(target)).toBe(true);
  c.handRested(long());
  expect(ask(rest)).toBeNull();
  expect(draw(d.bind(), state, ui, lay)).toBeNull();
  c.handCancel();
  c.setControllerLost(true);
  expect(draw(rest, state, c.ui(), lay)).toBeNull();
  expect(ask(rest)).toBeNull();
});

function submit(mode: 'visible' | 'hidden' | 'copy') {
  const d = start(), { c, state, source, paint } = d, rest = d.bind();
  const snapshot = JSON.stringify([rest, source]);
  const draw = prepare(d, rest)!;
  expect(c.handRest(selectors(paint(rest))[1]!)).toBe(true);
  c.handRested(long());
  const held = draw(rest, state, c.ui())!;
  const seal = c.prepareHand(source, held)!;
  const page = paint(held), frame = seal(page);
  expect(frame.current(source, page)).toBe(true);
  const shown: Composed[] = [];
  frame.submit(page, { visible: () => mode !== 'hidden', render(p) {
    shown.push(p);
    return mode === 'copy' ? structuredClone(p) : p;
  } });
  expect(shown[0]).toBe(page);
  expect(c.handLift()).toBe('read');
  expect(JSON.stringify([rest, source])).toBe(snapshot);
  const seen = () => (c.ui().lessonsSeen ?? []).filter(k => k === FIRST_CARD || k === CARD_TOOLS);
  expect(seen()).toEqual([]);
  expect(c.act('card:0')).toBe('input');
  for (let n = 0; n < handLimit() && state.run.overlay?.kind === 'hand' && state.run.overlay.handNo === FIRST; n++) c.step();
  expect(state.run.overlay?.kind === 'hand' && state.run.overlay.handNo === FIRST).toBe(false);
  expect(state.run.end).toBeNull();
  return seen();
}

it('credits only the first instruction after the visibly submitted held page closes', () => {
  expect(submit('visible')).toEqual([FIRST_CARD]);
});

it('gives neither instruction credit for a hidden page or a copied return', () => {
  expect(submit('hidden')).toEqual([]);
  expect(submit('copy')).toEqual([]);
});
