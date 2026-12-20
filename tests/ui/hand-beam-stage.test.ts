// 037, 038, 057. Geometry only: actual offered picture, name and effect
// anchors as in hand-flight-stage. Not a face fit or a playable screen.
import { readFileSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { partsData } from '../../src/app/hand-moment/data';
import rules from '../../src/data/ui/rules.json';
import { ticksOf } from '../../src/sim/contract/ticks';
import { bindGeneratedFace, captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { bindGeneratedFlight, type FlightFrame } from '../../src/ui/binders/g2/hand-flight';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { spaceHandTools } from '../../src/ui/binders/g2/hand-spacing';
import { handCards } from '../../src/ui/binders/hand-parts';
import { compose } from '../../src/ui/compose';
import type { LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo, windowOf } from '../app/helpers';

beforeAll(async () => { await widths(); });
const win = windowOf('phoneSideways');
const finger = { lastDevice: 'pointer', fingerLast: true } as const;
const load = (tail: string): LayoutFile =>
  JSON.parse(readFileSync('src/ui/laid/level_up/hand_standard_sideways_phone' + tail + '.json', 'utf8'));

function open(tail: string, calm = false) {
  const file = load(tail);
  const core = createCore({ window: win, seed: SEED, handMoment: true, deviceReduceMotion: calm });
  core.setRideDevice('touch');
  core.setTextSize(file.text_scale * 100);
  core.act('menu.title.ride');
  stepTo(core, 'level_up');
  const state = core.state()!;
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('Expected an earned hand');
  for (let i = 0; i < handLimit() && (core.ui().handMoment?.name !== 'rest' || state.run.gateTick < hand.inputFrom); i++) core.step();
  expect(core.ui().handMoment?.name).toBe('rest');
  expect(state.run.gateTick).toBeGreaterThanOrEqual(hand.inputFrom);
  const before = captureHandFaces(state);
  function fresh() {
    const elements = structuredClone(file.elements);
    const ui = core.ui();
    bindGeneratedLesson(elements, file, state, ui);
    const faces = bindGeneratedFace(elements, file, state, ui, before);
    expect(faces).toHaveLength(before.length);
    for (const f of faces) f.row.children = [f.art, f.title, f.effect];
    return elements;
  }
  const layout = core.layout();
  const elements = fresh();
  const spaced = spaceHandTools(elements, file, state, core.ui(), finger, layout);
  if (spaced.status !== 'bound') throw new Error(spaced.reason);
  const start = structuredClone({ hand, rows: handCards(elements), seed: state.meta.seed, scale: file.text_scale });
  const tools = spaced.elements.filter(e => e.kind === 'tool');
  const current = (): FlightFrame => {
    // The leaving hand cannot be quoted from the current overlay. Carry its
    // actual four parents; apply the lesson to the original indices first.
    const roots = fresh().filter(e => !e.name.startsWith('tool ') || e.kind === 'tool');
    const elements = roots.map(e => e.kind === 'tool' ? tools.find(t => t.name === e.name)! : e);
    return { elements, file, state, ui: core.ui(), layout: core.layout(), flashing: core.flashing(), start };
  };
  return { core, spaced, current };
}

function pageOf(v: FlightFrame, result: ReturnType<typeof bindGeneratedFlight>) {
  if (!result.ok) throw new Error(result.reason);
  return compose({ ...v.file, elements: result.elements }, v.layout, { overScene: true, deviceScale: win.deviceScale, nameOf, words });
}

function distance(page: ReturnType<typeof pageOf>) {
  const faces = page.items.filter(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part.startsWith('card.frame.'));
  const counts = page.items.filter(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part.startsWith('badge.count'));
  expect(faces).toHaveLength(3);
  expect(counts).toHaveLength(4);
  const reach = (i: typeof page.items[number]) => i.kind === 'text' || !i.stroke ? 0 : Math.max(1, i.strokeW) / 2;
  const gaps = faces.flatMap(f => counts.filter(c => c.rect.x < f.rect.x + f.rect.width && f.rect.x < c.rect.x + c.rect.width)
    .map(c => c.rect.y - reach(c) - f.rect.y - f.rect.height - reach(f)));
  expect(gaps.length).toBeGreaterThan(0);
  return Math.min(...gaps);
}

it('keeps falling cards above their still visible charges on the final lit Skip frame', () => {
  const { core, current, spaced } = open('');
  const rest = current();
  expect(distance(pageOf(rest, bindGeneratedFlight(rest)))).toBeGreaterThan(rules.tolerance_px);
  expect(core.act('run.card.tool_skip')).not.toBe('none');
  const ticks = ticksOf(partsData().choiceFallS);
  for (let i = 0; i < ticks; i++) core.step();
  const v = current();
  expect(v.ui.handMoment).toMatchObject({ name: 'choice', by: 'skip', step: ticks - 1 });
  const original = JSON.stringify([v, spaced]);
  const result = bindGeneratedFlight(v);
  const page = pageOf(v, result);
  expect(JSON.stringify([v, spaced]) === original).toBe(true);
  expect(distance(page), 'painted Skip clearance in device pixels').toBeGreaterThanOrEqual(rules.tolerance_px);
});
