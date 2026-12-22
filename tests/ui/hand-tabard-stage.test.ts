// 037:4,8; 038:2–4. The upright trial width, NOT a claim that the carried
// stacked rows have this width. Only the tag is composed in isolation.
import './fit/limit-loop';
import { readFileSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { composed, layoutFile, makeCore, stepTo, toHand } from '../app/helpers';
import { itemCard, place, withFallbacks } from '../../src/sim/cards/hand';
import { REVEAL_SCHEDULE } from '../../src/sim/cards/pool';
import type { State } from '../../src/sim/contract/types';
import { bindGeneratedFace, captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { handTabard as trial } from '../../src/ui/binders/g2/hand-tabard';
import { handCards } from '../../src/ui/binders/hand-parts';
import { MUTATION_TAG, READY_TAG } from '../../src/ui/binders/level_up';
import { iconWidth } from '../../src/ui/beside';
import { compose } from '../../src/ui/compose';
import { freshRunUi, HAND_STANDARD, runScreen } from '../../src/ui/flow';
import { COMMITTED, lay } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { saidBy, widths, wordWidth } from '../../src/ui/own-words';
import { faceEnds, faceRows, hangOf, wordInk } from '../../src/ui/strip-words';
import { sizeAt } from '../../src/ui/text-size';
import { textScales } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

beforeAll(async () => { await widths(); });

const upright = 113; // 038 line 36, unchanged at 150%.
const generated = (moment: string, scale: number): LayoutFile => JSON.parse(readFileSync(
  'src/ui/laid/level_up/' + moment + '_sideways_phone' + (scale === 1 ? '' : '_t' + scale * 100) + '.json', 'utf8'));

function open(scale: number) {
  const core = makeCore('phoneUpright');
  core.setTextSize(scale * 100);
  toHand(core);
  const state = core.state()!, ui = core.ui();
  const source = generated(HAND_STANDARD.moment, scale);
  const file = layoutFile(HAND_STANDARD.id, HAND_STANDARD.moment, core.layout().family, scale);
  const fresh = structuredClone(source.elements);
  bindGeneratedLesson(fresh, source, state, ui);
  const faces = bindGeneratedFace(fresh, source, state, ui);
  return { core, state, ui, source, file, faces };
}

const frame = (core: ReturnType<typeof makeCore>) => ({ view: core.layout(), textPct: core.store.textSizePct() });

it('Mutation keeps its scaled horseshoe and full words inside the upright choice', () => {
  const { state, ui, source, file, core, faces } = open(1.5);
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('No open choice');
  const i = faces.findIndex(f => f.facts.mount && f.facts.badges.includes(MUTATION_TAG));
  const dealt = faces[i]!.tags.find(t => t.text_key === MUTATION_TAG)!;
  const sample = handCards(source.elements).flatMap(row => row.children ?? []).find(t => t.text_key === MUTATION_TAG)!;
  expect(dealt.icon).toBe(sample.icon);
  expect(dealt.icon_h).toBe(sample.icon_h);
  const a = { state, ui, source, file, card: hand.cards[i]!, width: upright, height: handCards(source.elements)[i]!.box![3]!, ...frame(core) };
  const before = JSON.stringify(a);
  const tag = trial(a)!.find(t => t.text_key === MUTATION_TAG)!;
  expect(JSON.stringify(a)).toBe(before);
  expect(tag.box![2], 'whole Mutation plate in the upright lane').toBeLessThanOrEqual(a.width);
  const [x, , w, h] = tag.box!;
  expect(x).toBeGreaterThanOrEqual(0);
  expect(x + w).toBeLessThanOrEqual(a.width);
  expect(h).toBeGreaterThanOrEqual(sample.box![3]!);
  expect(tag).toMatchObject({ part: sample.part, style: dealt.style, icon: dealt.icon, icon_h: dealt.icon_h, gap: dealt.gap });
  expect(saidBy(tag)).toBe(words(MUTATION_TAG));
  expect(sizeAt(tag, file)).toBe(sizeAt(dealt, source));
  const page = compose({ ...file, elements: [tag] }, core.layout(),
    { words, nameOf, overScene: true, deviceScale: core.window().deviceScale });
  const text = page.items.find(p => p.kind === 'text' && p.text === saidBy(dealt));
  if (text?.kind !== 'text' || !text.icon) throw new Error('Missing composed tag or ornament');
  expect(text.icon.piece.part).toBe(dealt.icon);
  expect(text.icon.h).toBeCloseTo(dealt.icon_h! * text.unit!);
  expect(text.sizePx).toBeCloseTo(sizeAt(dealt, source) * text.unit!);
  expect(text.clip).toBeUndefined();
  expect(text.fit ?? 1).toBe(1);
  expect(text.alpha).toBeGreaterThan(0);
  const ink = wordInk(text.text, text.sizePx, text.weight)!;
  const group = wordWidth(tag, file)! * text.unit! + text.icon.gap + iconWidth(COMMITTED, text.icon.piece, text.icon.h);
  const spare = (text.rect.width - group) / 2, shift = text.across ?? 0;
  const pad = inputs.picks.tag_pad_pt * file.text_scale * text.unit!;
  expect(spare + shift).toBeGreaterThanOrEqual(pad);
  expect(spare - shift + ink.right).toBeGreaterThanOrEqual(pad);
  expect(shift).toBeCloseTo(ink.right / 2, 8);
  expect(text.icon.gap + ink.left).toBeGreaterThanOrEqual(inputs.picks.tag_gap_pt * text.unit!);
  expect(text.caps).toBe(true);
  expect(page.controls).toEqual([]);
  expect(page.depths).toBeUndefined();
});

function hand(s: State) {
  const overlay = s.run.overlay;
  if (overlay?.kind !== 'hand') throw new Error('Need standing choices');
  return overlay;
}

type Ride = ReturnType<typeof open>;
function reservation(r: Ride) {
  const { core, state, ui, source, file, faces } = r;
  const i = faces.findIndex(f => f.facts.mount && f.facts.badges.includes(MUTATION_TAG));
  return { state, ui, source, file, card: hand(state).cards[i]!, width: upright,
    height: handCards(source.elements)[i]!.box![3]!, ...frame(core) };
}
const foot = (tag: LayoutElement) => tag.box![1] + tag.box![3];

it('holds the actual painted boundary on both sides at every upright text setting', () => {
  for (const scale of textScales()) {
    const r = open(scale), a = reservation(r);
    const { source, file } = a;
    const host = handCards(source.elements).flatMap(row => row.children ?? []).find(t => t.text_key === MUTATION_TAG)!;
    const size = sizeAt(host, file);
    const shoe = { part: host.icon!, pt: 1 };
    const row = COMMITTED.parts[shoe.part]!;
    const natural = host.icon_h! * row.size[0] / row.size[1];
    const tags = trial(a)!;
    const tag = tags.find(t => t.text_key === MUTATION_TAG)!;
    expect(tag.icon_h).toBe(host.icon_h);
    expect(tag.icon_h).toBeGreaterThanOrEqual(size);
    const page = compose({ ...file, elements: tags }, a.view, { words, nameOf, overScene: true,
      deviceScale: r.core.window().deviceScale, iconWidth: (piece, high) => iconWidth(COMMITTED, piece, high) });
    const item = page.items.find(p => p.kind === 'text' && p.text === saidBy(host));
    if (item?.kind !== 'text' || !item.icon) throw new Error('Missing live ornament');
    const ink = wordInk(saidBy(host), size, item.weight)!;
    const advance = wordWidth(host, file)!;
    const need = advance + natural + host.gap! + 2 * inputs.picks.tag_pad_pt * scale - ink.right;
    expect(tag.box![2]).toBeGreaterThanOrEqual(need);
    expect(tag.box![2]).toBeLessThanOrEqual(upright);
    expect(item.across).toBeCloseTo(ink.right * item.unit! / 2, 8);
    expect(item.fit ?? 1).toBe(1);
    expect(item.icon.h).toBeCloseTo(host.icon_h! * item.unit!, 8);
    const picture = lay(COMMITTED, shoe, { x: 0, y: 0, width: natural, height: tag.icon_h! });
    if (picture.kind !== 'whole') throw new Error('Not the whole kit ornament');
    expect(picture.width).toBeCloseTo(natural, 8);
    expect(picture.height).toBeCloseTo(host.icon_h!, 8);
    expect(trial({ ...a, width: need - 0.001 })).toBeNull();
    const just = trial({ ...a, width: need + 0.001 })!;
    expect(just.find(t => t.text_key === MUTATION_TAG)!.box![2]).toBeGreaterThanOrEqual(need);
    const high = foot(tags.at(-1)!);
    expect(trial({ ...a, height: high })).toEqual(tags);
    expect(trial({ ...a, height: high - 0.001 })).toBeNull();
    if (scale === 1.5) {
      expect(need).toBeCloseTo(112.987971, 5);
      expect(need + ink.right).toBeGreaterThan(upright);
      expect(tag.box![3]).toBe(25.7);
    }
  }
});

// Static adversaries, NOT earned routes. Reuse the stock card constructors
// and both current hand moments rather than assigning tags or lesson flags.
function build(r: Ride, ids: string[], owned: [string, number][], held: boolean, loan: string | null) {
  const state = structuredClone(r.state);
  state.build.weapons = [];
  state.build.relics = [];
  state.build.mutation = {};
  state.meta.start.loan = loan;
  for (const [id, rank] of owned) for (let n = 0; n < rank; ++n) place(state, id);
  const cards = withFallbacks(ids.map((id, i) => itemCard(state, id, held && i === 0, false)));
  hand(state).cards = cards;
  const ui = freshRunUi(), screen = runScreen(state, ui);
  const source = generated(screen.moment!, r.file.text_scale);
  const file = layoutFile(screen.id, screen.moment!, r.file.shape, r.file.text_scale);
  return { source, file, state, ui, card: cards[0]!, width: upright, height: handCards(source.elements)[0]!.box![3]!, ...frame(r.core) };
}

it('keeps every legal status on its own uncut kit face including two full readiness lines', () => {
  const r = open(1.5), loan = REVEAL_SCHEDULE[0]!.weapon;
  const sword = 'greatsword', whet = 'relic_whetstone';
  const cases: [ReturnType<typeof build>, string[]][] = [
    [build(r, [loan, whet, sword], [], false, loan), ['found', 'mutation']],
    [build(r, [loan, whet, sword], [[loan, 1]], false, loan), []],
    [build(r, [whet, sword, loan], [], true, null), ['held']],
    [build(r, [sword, whet, 'frost_horn'], [[sword, 4], [whet, 1]], false, null), ['evolve_ready']],
    [build(r, [whet, 'knight_lance', 'frost_horn'], [[sword, 5]], true, null), ['evolve_ready', 'held']],
    [build(r, [whet, sword, loan], [], false, null), ['new']],
    [build(r, [sword, whet, loan], [], true, null), ['mutation', 'held']],
    [build(r, [whet, loan, 'frost_horn'], [[sword, 5]], false, null), ['new', 'evolve_ready']],
  ];
  for (const [a, expected] of cases) {
    const saved = JSON.stringify(a);
    const tags = trial(a)!;
    expect(tags.map(t => t.text_key)).toEqual(expected.map(k => 'run.card.badge_' + k));
    expect(tags.map(t => t.text_key)).toEqual(captureHandFaces(a.state)[0]!.badges);
    const page = compose({ ...a.file, elements: tags }, a.view, { words, nameOf, overScene: true,
      deviceScale: r.core.window().deviceScale, iconWidth: (piece, high) => iconWidth(COMMITTED, piece, high) });
    expect(page.controls).toEqual([]);
    expect(page.items.flatMap(i => i.kind === 'text' ? [i.text] : [])).toEqual(tags.map(t => words(t.text_key!)));
    for (const [i, tag] of tags.entries()) {
      const [x, y, width, height] = tag.box!;
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x + width).toBeLessThanOrEqual(a.width);
      expect(y).toBeGreaterThanOrEqual(i ? foot(tags[i - 1]!) + inputs.rule.rows_clear_pt : 0);
      expect(y + height).toBeLessThanOrEqual(a.height);
      const box = { x: 0, y: 0, width, height };
      const drawn = lay(COMMITTED, { part: tag.part!, pt: 1 }, box);
      if (drawn.kind !== 'slices') throw new Error('No real caps');
      const stock = COMMITTED.parts[tag.part!]!;
      expect([drawn.cut.left, drawn.cut.right]).toEqual(stock.caps);
      expect(drawn.scale).toBe(height / stock.size[1]);
      expect(drawn.width).toBeGreaterThan(drawn.cut.left + drawn.cut.right);
      const rows = faceRows(drawn, box)!, ends = faceEnds(drawn, box)!;
      const item = page.items.find(p => p.kind === 'text' && p.text === saidBy(tag));
      if (item?.kind !== 'text') throw new Error('Not composed');
      expect(item.fit ?? 1).toBe(1);
      expect(item.clip).toBeUndefined();
      expect(item.alpha).toBeGreaterThan(0);
      const size = sizeAt(tag, a.file);
      expect(item.sizePx).toBeCloseTo(size * item.unit!, 8);
      const lines = item.told ?? [item.text];
      expect(lines.join(' ').replaceAll('\u00a0', ' ')).toBe(words(tag.text_key!));
      expect(lines.length).toBe(tag.text_key === READY_TAG ? 2 : 1);
      expect(item.lines).toBe(lines.length);
      const pitch = (lines.length - 1) * size * item.lineHeight;
      for (const line of lines) {
        const ink = wordInk(line, size, item.weight)!;
        const advance = wordWidth(tag, a.file, line)!;
        const taken = item.icon ? (item.icon.gap + iconWidth(COMMITTED, item.icon.piece, item.icon.h)) / item.unit! : 0;
        const room = (width - advance - taken) / 2;
        const shift = (item.across ?? 0) / item.unit!;
        expect(room + shift + (item.icon ? 0 : ink.left)).toBeGreaterThanOrEqual(ends.left);
        expect(room - shift + ink.right).toBeGreaterThanOrEqual(width - ends.right);
        expect((advance + taken) * item.unit!).toBeLessThanOrEqual(item.rect.width);
        expect((height - pitch - ink.caps) / 2).toBeGreaterThanOrEqual(rows.top);
        expect((height + pitch + ink.caps) / 2 + (hangOf(line, size, item.weight) ?? 0)).toBeLessThanOrEqual(rows.foot);
        if (item.icon) expect(item.icon.h / item.unit!).toBeLessThanOrEqual(rows.foot - rows.top);
      }
    }
    if (tags.length > 1) expect(trial({ ...a, height: foot(tags[0]!) })).toBeNull();
    expect(JSON.stringify(a)).toBe(saved);
  }
});

it('keeps the live kind label rank and element clear without moving adjacent choices', () => {
  const r = open(1.5), a = reservation(r);
  const controls = composed(r.core).controls;
  const index = hand(a.state).cards.indexOf(a.card);
  const face = r.faces[index]!, facts = face.facts;
  const sample = handCards(a.file.elements)[0]!.children!;
  const rank = sample.find(e => e.name.endsWith(' rank words'))!;
  const element = sample.find(e => e.text_key?.startsWith('card.element.'))!;
  const neighbours = [face.kind, { ...rank, text_key: facts.rankWord!.key, vars: facts.rankWord!.vars },
    { ...element, text_key: facts.element!.key, vars: facts.element!.vars }];
  const before = JSON.stringify([a, neighbours, face.title, face.pips]);
  // Vertical reservation test only; not a new card. Budget all three
  // neighbouring lines separately at their natural heights, never as gaps.
  const gap = inputs.rule.rows_clear_pt;
  const budget = a.height - neighbours.reduce((n, e) => n + e.box![3] + gap, 0);
  const tags = trial({ ...a, height: budget })!;
  expect(foot(tags.at(-1)!)).toBeLessThanOrEqual(budget);
  let edge = budget;
  const labels = neighbours.map(neighbour => {
    expect(wordWidth(neighbour, a.file)!).toBeLessThanOrEqual(a.width);
    const y = edge + gap;
    edge = y + neighbour.box![3];
    return { ...neighbour, box: [0, y, a.width, neighbour.box![3]] };
  });
  expect(edge).toBeCloseTo(a.height, 8);
  const page = compose({ ...a.file, elements: [...tags, ...labels] }, a.view,
    { words, nameOf, overScene: true, deviceScale: r.core.window().deviceScale });
  expect(page.controls).toEqual([]);
  const plates = page.items.filter(p => p.kind !== 'text' && p.piece?.part === tags[0]!.part);
  expect(plates).toHaveLength(tags.length);
  const bottom = Math.max(...plates.map(p => p.rect.y + p.rect.height));
  // A rank and a status can both read New. Check their distinct paint slots.
  const printed = page.items.filter(p => p.kind === 'text');
  expect(printed.flatMap(p => p.kind === 'text' ? [p.text] : [])).toEqual([...tags, ...labels].map(e => saidBy(e)));
  for (const [index, label] of labels.entries()) {
    const shown = printed[tags.length + index];
    if (shown?.kind !== 'text') throw new Error('Neighbour not shown');
    expect(shown.alpha).toBeGreaterThan(0);
    expect(shown.clip).toBeUndefined();
    expect(shown.fit ?? 1).toBe(1);
    expect(shown.rect.y - bottom).toBeGreaterThanOrEqual(gap * a.view.pxPerUnit);
    expect(shown.sizePx).toBeCloseTo(sizeAt(label, a.file) * a.view.pxPerUnit, 8);
  }
  expect(JSON.stringify([a, neighbours, face.title, face.pips])).toBe(before);
  expect(composed(r.core).controls).toEqual(controls);
});

it('declines missing stale ambiguous or interrupted inputs and never reuses a bound tag', () => {
  const r = open(1.5), a = reservation(r);
  const before = JSON.stringify(a);
  const tags = trial(a)!;
  tags[0]!.box![2] = 0;
  expect(trial(a)![0]!.box![2]).toBeGreaterThan(0);
  expect(trial({ ...a, state: null })).toBeNull();
  expect(trial({ ...a, source: null })).toBeNull();
  expect(trial({ ...a, file: null })).toBeNull();
  expect(trial({ ...a, card: { ...a.card } })).toBeNull();
  expect(trial({ ...a, textPct: 125 })).toBeNull();
  expect(trial({ ...a, view: makeCore('phoneSideways').layout() })).toBeNull();
  expect(trial({ ...a, source: generated(HAND_STANDARD.moment, 1.25) })).toBeNull();
  expect(trial({ ...a, source: generated('hand_held_card', 1.5) })).toBeNull();
  expect(trial({ ...a, ui: { ...a.ui, controllerLost: true } })).toBeNull();
  expect(trial({ ...a, ui: { ...a.ui, handMode: 'banish' } })).toBeNull();
  expect(trial({ ...a, ui: { ...a.ui, handDetail: { card: hand(a.state).cards.indexOf(a.card) } } })).toBeNull();
  for (const n of [0, -1, Infinity, NaN]) {
    expect(trial({ ...a, width: n })).toBeNull();
    expect(trial({ ...a, height: n })).toBeNull();
  }
  // Clone the whole data graph together so the live card is still in its
  // hand. Only the core's real layout predicate must cross by reference.
  const fresh = () => {
    const { holds, ...lesson } = a.ui.lesson!;
    expect(typeof holds).toBe('function');
    const data = structuredClone({ ...a, ui: { ...a.ui, lesson } });
    const copy = { ...data, ui: { ...data.ui, lesson: { ...data.ui.lesson, holds } } };
    expect(copy.ui.lesson.holds).toBe(a.ui.lesson!.holds);
    expect(copy.state).not.toBe(a.state);
    expect(copy.card).not.toBe(a.card);
    expect(copy.source.elements).not.toBe(a.source.elements);
    expect(hand(copy.state).cards[hand(a.state).cards.indexOf(a.card)]).toBe(copy.card);
    const control = trial(copy);
    expect(control).not.toBeNull();
    expect(control).toEqual(trial(a));
    return copy;
  };
  const duplicate = fresh();
  hand(duplicate.state).cards.push(duplicate.card);
  expect(trial(duplicate)).toBeNull();
  const stale = fresh();
  stale.card.rank++;
  expect(trial(stale)).toBeNull();
  const early = makeCore('phoneUpright');
  early.setTextSize(150);
  early.act('menu.title.ride');
  stepTo(early, 'level_up');
  const first = early.state()!;
  expect(first.run.gateTick).toBeLessThan(hand(first).inputFrom);
  expect(trial({ ...a, state: first, ui: early.ui(), ...frame(early), card: hand(first).cards[0]! })).toBeNull();
  const broken = fresh();
  const horse = handCards(broken.source.elements).flatMap(e => e.children ?? []).find(t => t.text_key === MUTATION_TAG)!;
  delete horse.icon;
  expect(trial(broken)).toBeNull();
  expect(JSON.stringify(a)).toBe(before);
});
