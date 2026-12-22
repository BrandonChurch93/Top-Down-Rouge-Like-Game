// 037:6,12–14; 057. Geometry witnesses, not a playable hand. The picture
// hosts below deliberately say nothing about fit of the other face content.
import './fit/limit-loop';
import { readFileSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { itemCard, place, withFallbacks } from '../../src/sim/cards/hand';
import { xpNeed } from '../../src/sim/cards/xp';
import type { HandOverlay, State } from '../../src/sim/contract/types';
import { bindGeneratedFace, captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { bindGeneratedFlight } from '../../src/ui/binders/g2/hand-flight';
import { generatedHudTarget } from '../../src/ui/binders/g2/hand-hud';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { handCards } from '../../src/ui/binders/hand-parts';
import { compose } from '../../src/ui/compose';
import { itemAddress, supplyOf } from '../../src/ui/item-art';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import type { RunUiFacts } from '../../src/ui/run-moments';
import { layoutWindowAs, pinnedRect, type Rect, type WindowLayout } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo, windowOf } from '../app/helpers';

const window = windowOf('phoneSideways');
const load = (name: string): LayoutFile =>
  JSON.parse(readFileSync('src/ui/laid/level_up/' + name + '.json', 'utf8'));
const file = load('hand_standard_sideways_phone');
beforeAll(async () => { await widths(); });

function hand(state: State) {
  const current = state.run.overlay;
  if (current?.kind !== 'hand') throw new Error('Expected an open deal');
  return current;
}

function opening(calm = false) {
  const core = createCore({ window, seed: SEED, handMoment: true, deviceReduceMotion: calm });
  core.act('menu.title.ride');
  stepTo(core, 'level_up');
  expect(hand(core.state()!).handNo).toBe(1);
  expect(core.layout().family).toBe(file.shape);
  return core;
}

type Start = { hand: HandOverlay; rows: LayoutElement[]; seed: number; scale: number };
type View = {
  elements: LayoutElement[]; file: LayoutFile; state: State; ui: RunUiFacts;
  layout: WindowLayout; flashing: string; start?: Start;
};
function join(v: View) {
  return bindGeneratedFlight(v);
}

function draw(v: View) {
  const saved = JSON.stringify(v);
  const result = join(v);
  expect(JSON.stringify(v) === saved).toBe(true);
  if (!result.ok) throw new Error(JSON.stringify(result));
  return result.elements;
}

function hosts(f: LayoutFile, state: State, ui: RunUiFacts, before?: ReturnType<typeof captureHandFaces>) {
  const elements = structuredClone(f.elements);
  bindGeneratedLesson(elements, f, state, ui);
  const faces = bindGeneratedFace(elements, f, state, ui, before);
  expect(faces.length).toBeGreaterThan(0);
  for (const face of faces) face.row.children = [face.art, face.title, face.effect];
  return elements;
}

function fresh(core: ReturnType<typeof opening>, before?: ReturnType<typeof captureHandFaces>): View {
  const state = core.state()!, ui = core.ui();
  return { elements: hosts(file, state, ui, before), file, state, ui, layout: core.layout(), flashing: core.flashing() };
}

const flights = (es: LayoutElement[]) => es.filter(e => e.name.endsWith(' in flight'));
const lit = (es: LayoutElement[]) => es.filter(e => e.name.endsWith(' slot lit'));
const light = (e: LayoutElement) => e.hidden ? 0 : e.opacity ?? 1;
const rect = ([x, y, width, height]: number[]): Rect => ({ x, y, width, height });
const page = (v: View, elements: LayoutElement[]) =>
  compose({ ...v.file, elements }, v.layout, { overScene: true, deviceScale: window.deviceScale, nameOf, words });

it('applies the opening clock light once across the generated HUD and title', () => {
  const core = opening();
  for (let i = 0; i < handLimit(); i++, core.step()) {
    const share = core.ui().handMoment!.stage.centre;
    if (share <= 0 || share >= 1) continue;
    const es = draw(fresh(core));
    const clocks = es.filter(e => e.name === 'clock');
    expect(clocks).toHaveLength(1);
    expect(light(clocks[0]), 'one centre fade').toBeCloseTo(share, 8);
    return;
  }
  throw new Error('No opening fade');
});

function travel(chain: boolean, calm: boolean) {
  const core = opening(calm);
  const state = core.state()!;
  if (chain) {
    // Queue fixture only: core still deals, takes the pick and owns the clock.
    const cost = xpNeed(state.xp.level);
    state.xp.level++;
    state.xp.handQueue.push({ level: state.xp.level, cost });
  }
  for (let i = 0; i < handLimit() && core.ui().handMoment!.name !== 'rest'; i++) core.step();
  expect(core.ui().handMoment!.name).toBe('rest');
  const resting = fresh(core);
  const start: Start = structuredClone({
    hand: hand(state), rows: handCards(resting.elements), seed: state.meta.seed, scale: file.text_scale,
  });
  const before = captureHandFaces(state);
  const chosen = start.hand.cards.findIndex(c => c.item !== null);
  expect(chosen).toBeGreaterThanOrEqual(0);
  const card = start.hand.cards[chosen];
  const clean = draw(resting);
  expect(light(clean.find(e => e.name === 'clock')!)).toBe(0);
  expect([...flights(clean), ...lit(clean)]).toHaveLength(0);
  const source = page(resting, [start.rows[chosen]]).items.find(i => i.kind !== 'text' && i.art)?.rect;
  expect(source).toBeDefined();
  expect(core.act('card:' + chosen)).toBe('input');
  let moving = 0, stopped = 0, afterHalf = 0;
  for (let i = 0; i < handLimit(); i++) {
    core.step();
    const frame = core.ui().handMoment;
    if (!frame || frame.name !== (chain ? 'swap' : 'choice')) break;
    expect(frame.before).toEqual(start.hand.cards);
    expect(frame.chosen).toBe(chosen);
    const v = { ...fresh(core, before), start };
    const es = draw(v);
    expect(es.some(e => e.name === 'build strip')).toBe(false);
    const target = generatedHudTarget(es, v.state, card)!;
    expect(target).not.toBeNull();
    const t = frame.parts.flight;
    if (calm) {
      expect(t).toBeNull();
      expect(flights(es)).toHaveLength(0);
      expect(lit(es), 'one scheduled destination').toHaveLength(1);
      expect(lit(es)[0]).toMatchObject({ pin: target.pin, box: target.about });
      moving++;
      continue;
    }
    expect(lit(es)).toHaveLength(0);
    if (t === null) {
      expect(flights(es)).toHaveLength(0);
      if (moving) stopped++;
      continue;
    }
    expect(flights(es), 'one scheduled picture').toHaveLength(1);
    const art = page(v, flights(es)).items.flatMap(i => i.kind !== 'text' && i.art ? [i] : []);
    expect(art).toHaveLength(1);
    expect(art[0].art!.address).toBe(itemAddress(card.item!));
    const end = pinnedRect(v.layout, rect(target.to), target.pin);
    const w = t * t * (3 - 2 * t);
    for (const key of ['x', 'y', 'width', 'height'] as const) {
      expect(art[0].rect[key]).toBeCloseTo(source![key] * (1 - w) + end[key] * w, 6);
    }
    if (moving++ === 0) expect(t).toBe(0);
    if ((frame.parts.swap ?? 0) >= 0.5) afterHalf++;
  }
  expect(moving).toBeGreaterThan(0);
  if (chain) expect(afterHalf).toBeGreaterThan(0);
  else {
    expect(core.ui().handMoment).toBeNull();
    if (!calm) expect(stopped).toBeGreaterThan(0);
  }
}

it('flies one dealt picture to the HUD during the real choice then stops', () => {
  travel(false, false);
});

it('flies the outgoing picture when the next deal replaces the chain rows', () => {
  travel(true, false);
});

it('lights the picked slot without flying under reduced motion', () => {
  travel(false, true);
});

// Beyond the real opening above: controlled builds on the opening state,
// using stock item/rank/supply constructors. Not evidence of a random draw.
function scheduled(calm: boolean) {
  const core = opening(calm);
  for (let i = 0; i < handLimit(); i++) {
    const f = core.ui().handMoment!;
    if (f.name === 'rest') core.act('card:0');
    if (f.name === 'choice' && (f.parts.slotLit || (f.parts.flight ?? 0) > 0.5)) return core;
    core.step();
  }
  throw new Error('No scheduled landing');
}

const wide = layoutWindowAs({ ...window, width: window.width + window.height / 2 }, 'sideways_phone');
function fixture(core: ReturnType<typeof opening>, list: string[], owned: string[], index: number, suffix: string): View {
  const state = structuredClone(core.state()!);
  state.build.weapons = [];
  state.build.relics = [];
  state.build.mutation = {};
  state.meta.start.loan = null;
  for (const id of owned) place(state, id);
  const h = hand(state);
  h.cards = withFallbacks(list.map(id => itemCard(state, id, false, false)));
  const sample = load('hand_' + (list.length ? 'standard' : 'fallback_only') + '_sideways_phone' + suffix);
  const raw = core.ui().handMoment!;
  const ui: RunUiFacts = {
    ...core.ui(), handMoment: {
      ...raw, chosen: index, before: structuredClone(h.cards),
      parts: { ...raw.parts, cards: h.cards.map((_, i) => raw.parts.cards[i === index ? 0 : 1]) },
    },
  };
  const elements = hosts(sample, state, ui, captureHandFaces(state));
  const start = structuredClone({ hand: h, rows: handCards(elements), seed: state.meta.seed, scale: sample.text_scale });
  return { file: sample, state, ui, elements, layout: wide, flashing: core.flashing(), start };
}

it('maps controlled new and ranked gear and both supplies through their real pins', () => {
  const active = scheduled(false), calm = scheduled(true);
  const gear = ['greatsword', 'relic_whetstone', 'frost_horn'];
  const cases: [string[], string[], number, string][] = [
    [gear, ['knight_lance'], 0, 'weapon slot 2'],
    [gear, ['greatsword'], 0, 'weapon slot 1'],
    [gear, ['relic_gilded_spurs'], 1, 'relic slot 2'],
    [gear, ['relic_whetstone'], 1, 'relic slot 1'],
    [[], [], 0, 'health bar'],
    [[], [], 1, 'gold'],
  ];
  expect(wide.safe.width).toBeGreaterThan(wide.block.width);
  for (const [ids, owned, i, name] of cases) for (const suffix of ['', '_t125', '_t150']) {
    const v = fixture(active, ids, owned, i, suffix);
    const es = draw(v);
    const card = hand(v.state).cards[i];
    const key = card.kind === 'heal' || card.kind === 'gold' ? supplyOf(card.kind) : card.item!;
    const dest = es.find(e => e.name === name)!;
    const pin = name === 'gold' ? 'top_right' : 'top_left';
    expect(dest.pin).toBe(pin);
    const end = pinnedRect(wide, rect(dest.box!), pin);
    const inset = dest.children?.find(e => e.picture)?.box;
    if (card.item === null) {
      end.x += (end.width - end.height) / 2;
      end.width = end.height;
    } else if (!card.isNew) {
      expect(inset).toBeDefined();
      end.x += inset![0] * wide.pxPerUnit;
      end.y += inset![1] * wide.pxPerUnit;
      end.width = inset![2] * wide.pxPerUnit;
      end.height = inset![3] * wide.pxPerUnit;
    }
    const from = page(v, [v.start!.rows[i]]).items.find(e => e.kind !== 'text' && e.art)?.rect;
    const t = v.ui.handMoment!.parts.flight!, w = t * t * (3 - 2 * t);
    expect(flights(es)).toHaveLength(1);
    expect(lit(es)).toHaveLength(0);
    const drawn = page(v, flights(es)).items;
    expect(drawn).toHaveLength(1);
    expect(drawn[0]).toMatchObject({ art: { address: itemAddress(key) } });
    for (const dim of ['x', 'y', 'width', 'height'] as const) {
      expect(drawn[0].rect[dim]).toBeCloseTo(from![dim] * (1 - w) + end[dim] * w, 6);
    }
    const still = fixture(calm, ids, owned, i, suffix);
    const quiet = draw(still);
    expect(flights(quiet)).toHaveLength(0);
    expect(lit(quiet)).toHaveLength(1);
    expect(lit(quiet)[0]).toMatchObject({ pin, box: dest.box });
    expect(page(still, lit(quiet)).items[0].rect).toEqual(pinnedRect(wide, rect(dest.box!), pin));
  }
});

it('declines stale or ambiguous hosts and leaves no ghost clock at still rest', () => {
  const core = scheduled(false);
  const v = fixture(core, [], [], 1, '');
  const start = v.start!;
  const wrong = structuredClone(start);
  wrong.hand.op++;
  const duplicated = [...v.elements, v.elements.find(e => e.name === 'gold')!];
  const missing = v.elements.filter(e => e.name !== 'gold');
  const altered = structuredClone(start);
  altered.rows[1].children![0].picture = altered.rows[0].children![0].picture;
  const closed = structuredClone(v.state);
  closed.run.overlay = null;
  for (const change of [
    { start: undefined }, { start: wrong }, { start: altered }, { elements: duplicated }, { elements: missing },
    { state: closed }, { layout: layoutWindowAs(window, 'ipad') }, { ui: { ...v.ui, controllerLost: true } },
  ]) expect(join({ ...v, ...change }).ok).toBe(false);
  const es = draw({ ...v, start: undefined, ui: { ...v.ui, handMoment: null } });
  expect(light(es.find(e => e.name === 'clock')!)).toBe(0);
  expect(light(es.find(e => e.name === 'head word')!)).toBe(1);
  expect([...flights(es), ...lit(es)]).toHaveLength(0);
});
