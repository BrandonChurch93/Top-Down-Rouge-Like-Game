// 037:6,12–14; 057. Geometry witnesses, not a playable hand. The picture
// hosts below deliberately say nothing about fit of the other face content.
import { readFileSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { xpNeed } from '../../src/sim/cards/xp';
import type { HandOverlay, State } from '../../src/sim/contract/types';
import { bindGeneratedFace, captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { bindGeneratedHud, generatedHudTarget } from '../../src/ui/binders/g2/hand-hud';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { bindGeneratedTitle } from '../../src/ui/binders/g2/hand-title';
import { handCards } from '../../src/ui/binders/hand-parts';
import { compose } from '../../src/ui/compose';
import { itemAddress } from '../../src/ui/item-art';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import type { RunUiFacts } from '../../src/ui/run-moments';
import { pinnedRect, type Rect, type WindowLayout } from '../../src/ui/window-rule';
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
  const work = structuredClone(v.elements);
  bindGeneratedHud(work, v.file, v.state, v.ui, v.flashing);
  return bindGeneratedTitle(work, v.file, v.state, v.ui);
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
