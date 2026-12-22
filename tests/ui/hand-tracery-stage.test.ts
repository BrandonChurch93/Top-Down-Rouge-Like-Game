// Screen 15 (2): where the player saw each line, not just its key in a
// lesson plan. Synchronous surface and kit-ready boundary, not browser paint.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { tracery, traceryTouch } from '../../src/ui/binders/g2/hand-tracery';
import styles from '../../src/data/ui/styles.json';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { capsOf } from '../../src/ui/strip-words';
import { itemOf } from '../../src/ui/item-art';
import { partnerItems } from '../../src/ui/card-lines';
import { TapWatch } from '../../src/app/inputs/tap';
import { settingNumber } from '../../src/data/index';
import { cardTold, toolTold, type ToolTold } from '../../src/sim/cards/told';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson, handRoom } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { REASON } from '../../src/ui/binders/hand-detail';
import { handCards, handTools } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { bodyLines, partnerLine } from '../../src/ui/card-lines';
import { compose, type Composed } from '../../src/ui/compose';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutElement, type LayoutFile } from '../../src/ui/layouts';
import { needOf, saidBy, widths, wordWidth } from '../../src/ui/own-words';
import { inkAir, kitInset } from '../../src/ui/sheet-inset';
import { sizeAt } from '../../src/ui/text-size';
import { blockRect, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, toHand, windowOf } from '../app/helpers';

const keys = [FIRST_CARD, CARD_TOOLS];
const teacher = (pct: number) => loadedLayout('teach_captions', HAND_MOMENTS.first, 'ipad', pct)!;
const finger = { pointerId: 1, pointerType: 'touch', isPrimary: true };
const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const visible = (e: LayoutElement) => !!e.box && !e.hidden && e.opacity !== 0;
const coords = (r: Rect) => [r.x, r.y, r.width, r.height];
const overlap = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width
  && a.y < b.y + b.height && b.y < a.y + a.height;
const observed = (c: Core) => c.ui().lessonsSeen?.filter(k => keys.includes(k));

beforeAll(async () => {
  await widths();
  for (const pct of [100, 125]) {
    await loadLayout('level_up', 'hand_standard', 'ipad', pct);
    await loadLayout('teach_captions', HAND_MOMENTS.first, 'ipad', pct);
  }
});

function advance(c: Core, done: () => boolean) {
  for (let i = 0; !done() && i < handLimit(); ++i) c.step();
  expect(done()).toBe(true);
}

type Input = ReturnType<Parameters<typeof tracery>[1]['command']>;
type Prior = Pick<Parameters<typeof tracery>[1], 'page' | 'frame'>;
function ride(pct: number) {
  const core = createCore({ seed: SEED, window: windowOf('ipad'), handMoment: true });
  core.setTextSize(pct);
  core.setRideDevice('touch');
  const input: Input = { lastDevice: 'pointer', fingerLast: true, taps: new TapWatch(), mixed: false,
    rest: null, touch: traceryTouch(core, finger, null, null, core.layout().safe) };
  toHand(core);
  advance(core, () => core.ui().handMoment?.name === 'rest');
  expect(firstHandLesson(core.state()!, core.ui())?.keys).toEqual(keys);
  function frame(prior: Prior = { page: null, frame: null }, ready = true) {
    const lay = core.layout(), state = core.state()!, screen = core.screen(), facts = core.ui();
    const view = core.view(), flashing = core.flashing();
    const sibling = (m: string) => loadedLayout(screen.id, m, lay.family, pct);
    const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, core.banner(), sibling);
    const carried = bound(screen.id, room.file, state, facts, !core.fixed(), room.sibling, view, flashing);
    const stamp = () => JSON.stringify([state, facts, lay, view, room.file, teacher(100), teacher(pct), carried, prior.page]);
    const initial = stamp();
    const keyOf = (host: LayoutFile) => JSON.stringify([screen, false, lay, pct, {}, core.saveStands(), host.elements]);
    const draw = { ...prior, core, state, room, facts, view, flashing, command: () => input };
    const choice = tracery(carried, draw, keyOf);
    const laid = choice?.laid ?? carried;
    const key = choice?.key ?? keyOf(laid);
    const prepare = choice?.seal ?? core.prepareHand(room.file, laid);
    const page = compose(laid, lay, { overScene: true, nameOf, words, scroll: {}, shut: core.shut,
      deviceScale: core.window().deviceScale, cut: id => COMMITTED.parts[id] !== undefined,
      iconWidth: (id, h) => iconWidth(COMMITTED, id, h), well: (id, r) => wellOf(COMMITTED, id, r) });
    const frame = ready && prepare ? prepare(page) : null;
    if (choice) expect(stamp() === initial).toBe(true);
    return { frame, page, laid, carried, key, lay, file: room.file };
  }
  return { core, input, frame };
}

type Picture = ReturnType<ReturnType<typeof ride>['frame']>;
function submit(p: Picture) {
  let rendered: Composed | null = null;
  p.frame!.submit(p.page, { visible: () => true, render(page) { rendered = page; return page; } });
  expect(rendered === p.page).toBe(true);
}

function rectangle(p: Picture, e: LayoutElement) {
  const [x, y, width, height] = e.box!;
  return blockRect(p.lay, { x, y, width, height });
}

function lessons(p: Picture) {
  const found = platesOf(p.laid.elements);
  expect(found.map(v => v.lines[0]!.text_key)).toEqual(keys);
  return found.map(({ plate, lines }) => {
    const line = lines[0]!, r = rectangle(p, plate);
    const faces = p.page.items.filter(i => i.kind === 'rect' && i.alpha > 0
      && i.piece?.part === plate.part && overlap(i.rect, r));
    expect(faces).toHaveLength(1);
    expect(needOf(line, p.laid)?.lines).toBe(1);
    expect(p.page.items.some(i => i.kind === 'text' && i.sizePx > 0 && i.alpha * i.color.alpha > 0
      && clean(i.text) === clean(words(line.text_key!)) && overlap(r, i.rect))).toBe(true);
    for (const c of p.page.controls) for (const box of [c.hit, c.drawn, ...c.over.map(i => i.rect)]) {
      expect(overlap(box, r)).toBe(false);
    }
    return coords(faces[0]!.rect);
  });
}

const targets = (p: Picture) => p.page.controls.map(t => [t.id, t.enabled, coords(t.hit), coords(t.drawn), t.over.map(i => coords(i.rect))]);

// Preserve the actual limiting rows in a failure, including badges outside
// the frame and measured wrapped lines rather than assumed character counts.
function measure(e: LayoutElement, f: LayoutFile) {
  return [e.name, e.box, kitInset(e, f), e.children?.filter(visible).map(k => {
    const text = saidBy(k);
    return text ? [text, k.box, sizeAt(k, f), wordWidth(k, f), needOf(k, f)?.height, inkAir(k, f)]
      : [k.part ?? k.name, k.box];
  })];
}

function check(pct: number) {
  const { core, input, frame } = ride(pct);
  const initial = frame(), state = core.state()!, hand = state.run.overlay!;
  if (hand.kind !== 'hand') throw new Error('Expected the earned deal');
  expect(hand.cards).toHaveLength(3);
  const proof = () => JSON.stringify([state.charges, hand, core.ui().handMode]);
  const untouched = proof();
  const required = platesOf(teacher(pct).elements).map(p => coords(rectangle(initial, p.plate)));
  const room = handRoom(teacher(100))!;
  const [a, b] = platesOf(teacher(pct).elements).map(p => p.plate.box!);
  const originals = handCards(initial.file.elements);
  const begin = Math.min(...originals.map(e => e.box![1]! + Math.min(0, ...e.children!.filter(visible).map(k => k.box![1]!))));
  const end = Math.max(...originals.map(e => e.box![1]! + e.box![3]!));
  const capacity = b![1]! - a![1]! - a![3]! - room;
  const search = { begin, end, capacity, short: end - begin - capacity, room, k: initial.lay.pxPerUnit };
  submit(initial);
  const actual = lessons(initial);
  const sheets = [];
  const ids = [...hand.cards.map((_, i) => 'card:' + i), ...handTools(initial.laid.elements).map(t =>
    'run.card.tool_' + t.name.slice('tool '.length))];
  expect(ids).toHaveLength(7);
  const hold = settingNumber('level_up_long_press_s');
  for (const id of ids) {
    const landing = frame();
    submit(landing);
    const target = landing.page.controls.find(c => c.id === id)!;
    const at = { x: target.hit.x + target.hit.width / 2, y: target.hit.y + target.hit.height / 2 };
    input.touch = traceryTouch(core, finger, landing.page, landing.frame, at);
    expect(input.touch?.on?.id).toBe(id);
    expect(core.handRest(target)).toBe(true);
    const rest = { pointer: finger.pointerId, id, enabled: target.enabled };
    input.rest = rest;
    input.taps.begin({ ...at, pointer: rest.pointer, id, along: undefined, screen: core.screen().id + '/' + core.screen().moment });
    core.handRested(hold);
    const reading = frame(landing);
    submit(reading);
    expect(reading.key).not.toBe(landing.key);
    expect(targets(reading)).toEqual(targets(initial));
    expect(lessons(reading)).toEqual(actual);
    const sheet = reading.laid.elements.find(e => visible(e) && e.role === 'read' && e.name.startsWith('detail '))!;
    sheets.push(measure(sheet, reading.laid));
    const area = rectangle(reading, sheet);
    const ink = reading.page.items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
      && i.sizePx > 0 ? [{ text: clean(i.text), rect: i.rect }] : []);
    const on = (box: Rect) => ink.filter(i => overlap(box, i.rect)).map(i => i.text);
    for (const [i, card] of hand.cards.entries()) {
      const targetId = 'card:' + i;
      const owner = reading.page.controls.find(c => c.id === targetId)!;
      if (id !== targetId) expect(overlap(area, owner.drawn)).toBe(false);
      const text = on(id === targetId ? area : owner.drawn);
      if (card.item) expect(text).toContain(clean(nameOf(card.item)));
      const partner = partnerLine(card.kind, card.item);
      for (const line of [...bodyLines(card.kind, card.item, card.rank, state.meta.level.land), ...(partner ? [partner] : [])]) {
        expect(text).toContain(clean(words(line.key, line.vars)));
      }
      const mount = cardTold(state, card).mount;
      if (mount && id === targetId) for (const k of ['name', 'line']) {
        expect(text).toContain(clean(words('card.mutation.' + mount.id + '.' + k)));
      }
    }
    if (id.startsWith('run.card.tool_')) {
      const tool = id.slice('run.card.tool_'.length) as keyof ToolTold;
      expect(on(area)).toContain(clean(words('run.card.help_' + tool)));
      const reason = REASON[toolTold(state, hand)[tool]](tool);
      if (reason) expect(on(area)).toContain(clean(words(reason)));
    }
    input.rest = null;
    expect(releaseHand(core, input.taps, rest, rest.pointer, true, hold, () => target, at)).toBeNull();
    expect(core.ui().handDetail).toBeNull();
    expect(proof()).toBe(untouched);
  }
  expect(observed(core)).toEqual([]);
  expect(core.act('card:0')).toBe('input');
  advance(core, () => core.state()!.run.overlay?.kind !== 'hand');
  expect(observed(core)).toEqual(keys);
  const layout = initial.laid;
  const facts = { search, actual, required, controls: targets(initial), sheets,
    rows: layout.elements.filter(visible).map(e => [e.name, e.box]),
    choices: handCards(layout.elements).map(e => measure(e, layout)),
    tools: handTools(layout.elements).map(e => measure(e, layout)) };
  expect(actual, 'Original lesson positions ' + JSON.stringify(facts)).toEqual(required);
}

it('keeps both lessons in their original tablet positions at normal text through all seven reads', () => {
  check(100);
});

it('keeps both lessons in their original tablet positions at larger text through all seven reads', () => {
  check(125);
});

const focus = styles.focus_ring;
const reserve = focus.gold_w + focus.dark_w + focus.offset + inputs.rule.rows_clear_pt;
const bottom = (e: LayoutElement) => e.box![1]! + e.box![3]!;
function inspectRest(p: Picture, core: Core) {
  const k = p.lay.pxPerUnit;
  const roots = p.laid.elements.filter(visible);
  const [first, second] = platesOf(roots);
  const cards = handCards(roots), tools = handTools(roots);
  const heading = roots.find(e => e.text_key === 'run.card.title')!;
  const pill = roots.find(e => e.name === 'head pill')!;
  const ink = (e: LayoutElement, weight: number) => e.box![1]! + (e.box![3]! - capsOf(sizeAt(e, p.laid), weight)!) / 2;
  const toolTop = Math.min(...tools.map(t => t.box![1]!));
  const toolFoot = Math.max(...tools.map(bottom));
  const top = ink(heading, styles.styles.title.weight);
  expect(Math.abs(top - (p.lay.heightPx / k - toolFoot))).toBeLessThanOrEqual(inputs.rule.within_pt);
  expect(top).toBeGreaterThanOrEqual(p.lay.insetsPx.bottom / k + inputs.rule.inset_plus_pt);
  const hint = first!.plate.box![1]! + ink(first!.lines[0]!, styles.styles.small_bold.weight);
  const air = toolTop - Math.max(...cards.map(bottom));
  expect(Math.abs(hint - bottom(pill) - air)).toBeLessThanOrEqual(inputs.rule.within_pt);
  const edges = cards.map(e => e.box![1]! + Math.min(...e.children!.filter(visible).map(v => v.box![1]!)));
  expect(Math.min(...edges) - bottom(first!.plate)).toBeGreaterThanOrEqual(handRoom(teacher(100))!);
  expect(second!.plate.box![1]! - Math.max(...cards.map(bottom))).toBeGreaterThanOrEqual(reserve);
  const hud = (f: LayoutFile) => f.elements.filter(e => visible(e) && (!!e.pin || e.role === 'pause'))
    .map(e => [e.name, e.box]);
  expect(hud(p.laid)).toEqual(hud(p.carried));
  const counts = (f: LayoutFile) => handTools(f.elements).map(t => t.children!.map(e => [e.part, e.icon, e.box, saidBy(e)]));
  expect(counts(p.laid)).toEqual(counts(p.carried));
  const hand = core.state()!.run.overlay!;
  if (hand.kind !== 'hand') throw new Error('Missing first deal');
  for (const [i, c] of hand.cards.entries()) {
    const row = cards[i]!, parts = row.children!.filter(visible);
    const visibleWords = parts.map(saidBy).map(clean);
    expect(visibleWords).toContain(clean(nameOf(c.item!)));
    expect(visibleWords).toContain(words('run.card.partner_evo'));
    expect(parts.filter(e => e.picture).map(e => itemOf(e.picture!))).toEqual([c.item, ...partnerItems(c.kind, c.item)]);
    const pips = parts.find(e => e.name.endsWith(' rank'))!.children!;
    expect(pips).toHaveLength(settingNumber('rank_cap'));
    expect(pips[c.rank - 1]!.state).toBe('star filled');
    const partner = partnerLine(c.kind, c.item)!;
    expect(visibleWords).not.toContain(clean(words(partner.key, partner.vars)));
    const [effect, ...more] = bodyLines(c.kind, c.item, c.rank, core.state()!.meta.level.land);
    expect(visibleWords).toContain(clean(words(effect!.key, effect!.vars)));
    for (const line of more) expect(visibleWords).not.toContain(clean(words(line.key, line.vars)));
    for (const e of parts) if (!e.name.startsWith('badge ')) {
      expect(e.box![0]!).toBeGreaterThanOrEqual(kitInset(row, p.laid));
      expect(bottom(e)).toBeLessThanOrEqual(row.box![3]! - kitInset(row, p.laid));
    }
    const t = p.page.controls.find(v => v.id === 'card:' + i)!;
    expect(coords(t.drawn)).toEqual(coords(rectangle(p, row)));
  }
  return cards.map(e => e.box![2]);
}

it('balances measured ink against the four rims and keeps one width for each column', () => {
  const small = ride(100), big = ride(125);
  const a = small.frame(), b = big.frame();
  expect(inspectRest(a, small.core)).toEqual(inspectRest(b, big.core));
});

it('restores the same landing after a cancelled or sliding hold before accepting a fresh tap', () => {
  const { core, input, frame } = ride(125);
  const initial = frame(), charges = structuredClone(core.state()!.charges);
  const hold = settingNumber('level_up_long_press_s');
  for (const how of ['slide', 'cancel', 'tap']) {
    const landing = frame();
    submit(landing);
    const node = landing.page.controls.find(t => t.id === 'card:1')!;
    const at = { x: node.hit.x + node.hit.width / 2, y: node.hit.y + node.hit.height / 2 };
    input.touch = traceryTouch(core, finger, landing.page, landing.frame, at);
    expect(core.handRest(node)).toBe(true);
    const rest = { pointer: finger.pointerId, id: node.id, enabled: node.enabled };
    input.rest = rest;
    input.taps.begin({ ...at, pointer: rest.pointer, id: rest.id, along: undefined, screen: core.screen().id + '/' + core.screen().moment });
    const pressed = frame(landing);
    expect(targets(pressed)).toEqual(targets(initial));
    submit(pressed);
    if (how === 'tap') {
      input.rest = null;
      const action = releaseHand(core, input.taps, rest, rest.pointer, true, 0, () => node, at)!;
      expect(action.id).toBe(node.id);
      expect(core.act(action.id, action.along)).toBe('input');
      break;
    }
    core.handRested(hold);
    const read = frame(pressed);
    submit(read);
    expect(targets(read)).toEqual(targets(initial));
    if (how === 'slide') input.taps.drop();
    const again = frame(read);
    expect(targets(again)).toEqual(targets(initial));
    expect(again.key).toBe(read.key);
    input.rest = null;
    expect(releaseHand(core, input.taps, rest, rest.pointer, how === 'slide', hold, () => node, at)).toBeNull();
    expect(core.state()!.charges).toEqual(charges);
    expect(frame().key).toBe(initial.key);
  }
  advance(core, () => core.state()!.run.overlay?.kind !== 'hand');
  expect(observed(core)).toEqual(keys);
});

it('rejects missing kit mixed and unsubmitted landing evidence and stale pictures after resize', () => {
  const { core, input, frame } = ride(100);
  const noKit = frame(undefined, false);
  expect(noKit.frame).toBeNull();
  const first = frame(), point = first.page.controls.find(t => t.id === 'card:1')!.hit;
  expect(traceryTouch(core, finger, first.page, first.frame, point)).toBeNull();
  input.mixed = true;
  const other = frame();
  expect(other.laid).toBe(other.carried);
  input.mixed = false;
  submit(first);
  expect(traceryTouch(core, finger, structuredClone(first.page), first.frame, point)).toBeNull();
  const win = core.window();
  core.setWindow({ ...win, name: null, width: win.width * 2, height: win.height * 2 });
  expect(first.frame!.current(first.file, first.page)).toBe(false);
  expect(traceryTouch(core, finger, first.page, first.frame, point)).toBeNull();
});

it('requires a whole visible pair through the same submit and never retries credit after interference', () => {
  const { core, input, frame } = ride(125);
  for (const fault of ['hidden', 'mixed', 'covered', 'replaced']) {
    const p = frame();
    p.frame!.submit(p.page, { visible: () => fault !== 'hidden', render(page) {
      if (fault === 'mixed') input.mixed = true;
      if (fault === 'covered') page.items.find(i => i.kind === 'text' && clean(i.text) === clean(words(CARD_TOOLS)))!.alpha = 0;
      return fault === 'replaced' ? structuredClone(page) : page;
    } });
    input.mixed = false;
    submit(p);
    expect(p.frame!.current(p.file, p.page)).toBe(false);
  }
  expect(core.act('card:0')).toBe('input');
  advance(core, () => core.state()!.run.overlay?.kind !== 'hand');
  expect(observed(core)).toEqual([]);
});
