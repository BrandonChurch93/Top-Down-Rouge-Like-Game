// Successor geometry, not a route. Actual page counts and a pre-press
// capture; these generated frame hosts are NOT a claim of fitted live text.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { momentData, partsData } from '../../src/app/hand-moment/data';
import type { WindowSpec } from '../../src/core/window';
import { settingNumber } from '../../src/data/index';
import rules from '../../src/data/ui/rules.json';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import { ticksOf } from '../../src/sim/contract/ticks';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { bindGeneratedTools } from '../../src/ui/binders/g2/hand-tools';
import { handCards, handParts, laysNew } from '../../src/ui/binders/hand-parts';
import { compose } from '../../src/ui/compose';
import type { HandMomentNow } from '../../src/ui/hand-moment';
import inputs from '../../src/ui/lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, pinnedRect, touchMin } from '../../src/ui/window-rule';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { partOf } from '../app/hand-head';
import { SEED, handLimit, stepTo, windowOf } from '../app/helpers';

const ref = windowOf('phoneSideways');
const fall = ticksOf(partsData().choiceFallS);
const foot = (r: Rect) => r.y + r.height;
const card = (el: LayoutElement) => el.role === 'row' && el.name.startsWith('card ');
const read = (tail: string): LayoutFile =>
  JSON.parse(readFileSync('src/ui/laid/level_up/hand_standard_sideways_phone' + tail + '.json', 'utf8'));
const large = read('_t150');

function play(chain: boolean, calm = false, pick = false) {
  const core = createCore({ window: ref, seed: SEED, handMoment: true, deviceReduceMotion: calm });
  core.setRideDevice('touch');
  core.setTextSize(large.text_scale * 100);
  core.act('menu.title.ride');
  stepTo(core, 'level_up');
  for (let i = 0; i < handLimit() && core.ui().handMoment?.name !== 'rest'; i++) core.step();
  const state = core.state()!;
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('Missing open deal');
  for (let i = 0; i < handLimit() && state.run.gateTick < hand.inputFrom; i++) core.step();
  expect(core.ui().handMoment?.name).toBe('rest');
  expect(state.run.gateTick).toBeGreaterThanOrEqual(hand.inputFrom);
  expect(hand.cards).toHaveLength(handCards(large.elements).length);
  // Same queued extra level as first-hand-lesson-chain; not a fake frame.
  if (chain) state.xp.handQueue.push({ level: hand.level + 1, cost: hand.cost });
  const before = structuredClone(hand.cards);
  const skipXp = Math.max(SKIP_FLOOR_XP, Math.floor(hand.cost * settingNumber('skip_xp_share')));
  const bind = (file: LayoutFile, lesson: boolean) => {
    const elements = structuredClone(file.elements);
    if (lesson) bindGeneratedLesson(elements, file, state, core.ui());
    expect(bindGeneratedTools(elements, file, state, core.ui(), { skipXp, caps: { by: 'finger' } }).status).toBe('bound');
    return { ...file, elements };
  };
  const live = bind(large, true);
  const hosts = ['', '_t125', '_t150'].map(tail => bind(read(tail), false));
  expect(core.act(pick ? 'card:0' : 'run.card.tool_skip')).not.toBe('none');
  const frames: HandMomentNow[] = [];
  const count = ticksOf(chain ? momentData().chainSwapS : momentData().choiceS);
  for (let i = 0; i < count; i++) {
    core.step();
    const frame = structuredClone(core.ui().handMoment!);
    expect([frame.name, frame.step, frame.steps, frame.by]).toEqual([chain ? 'swap' : 'choice', i, count, pick ? 'pick' : 'skip']);
    expect(frame.before).toEqual(before);
    frames.push(frame);
  }
  core.step();
  expect(core.ui().handMoment?.name).not.toBe(chain ? 'swap' : 'choice');
  return { before, frames, live, hosts };
}
type Ride = ReturnType<typeof play>;
const single = play(false);
const chain = play(true);
const calm = play(false, true);

// Upstream one-margin debit (lay-hand-lessons), here physically applied to
// the entire bound group before posing. No title/overall fit inferred.
function placed(file: LayoutFile, win: WindowSpec) {
  const lay = layoutWindow(win);
  expect(lay.family).toBe('sideways_phone');
  const last = lay.heightPx - lay.insetsPx.bottom - inputs.rule.inset_plus_pt * win.deviceScale;
  return { ...file, elements: file.elements.map(el => {
    if (el.kind !== 'tool') return el;
    const [x, y, width, height] = el.box!;
    const bottom = foot(pinnedRect(lay, { x: x!, y: y!, width: width!, height: height! }, 'bottom'));
    return { ...el, box: [x!, y! - Math.max(0, bottom - last) / lay.pxPerUnit, width!, height!] };
  }) };
}

function pose(ride: Ride, file: LayoutFile, frame: HandMomentNow, win: WindowSpec, steady = false) {
  const rest = placed(file, win);
  const raw = handParts(rest.elements, frame.parts, steady, frame);
  const snapshot = JSON.stringify([rest, raw, ride.before, win, frame]);
  const elements = raw;
  expect(JSON.stringify([rest, raw, ride.before, win, frame])).toBe(snapshot);
  // Even the original tag and pip boxes, lights, strip, effects, flight,
  // hidden flags and scales must agree exactly. Only falling y may differ.
  const rows = rest.elements.filter(card);
  let pos = 0;
  const recovered = elements.map((el, i) => {
    if (!card(el)) return el;
    const index = pos++;
    if (el.hidden || !frame.parts.cards[index]!.fall || frame.chosen === index) return el;
    const y = el.box![1]!;
    expect(y).toBeGreaterThan(rows[index]!.box![1]!);
    expect(y).toBeLessThanOrEqual(raw[i]!.box![1]!);
    return { ...el, box: el.box!.map((v, k) => k === 1 ? raw[i]!.box![1]! : v) };
  });
  expect(JSON.stringify(recovered)).toBe(JSON.stringify(raw));
  return { rest, elements, raw };
}

function separation(ride: Ride, file: LayoutFile, win: WindowSpec) {
  const lay = layoutWindow(win);
  const gaps: number[] = [];
  const series: number[] = [];
  for (const frame of ride.frames) {
    if (laysNew(frame.parts)) break;
    const { rest, elements } = pose(ride, file, frame, win);
    const share = frame.parts.cards[0]!.fall;
    if (frame.parts.tools === 0 || share === 1) continue;
    const page = compose({ ...rest, elements }, lay, { overScene: true, deviceScale: win.deviceScale, nameOf, words });
    const badges = page.items.filter(item => item.alpha > 0 && partOf(item)?.startsWith('badge.count'));
    const faces = page.items.filter(item => item.alpha > 0 && partOf(item)?.startsWith('card.frame.'));
    const tools = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
    expect([faces.length, badges.length, tools.length]).toEqual([ride.before.length, inputs.tools.order.length, inputs.tools.order.length]);
    // Even a missing texture would use paint.shape's centred stand-in stroke.
    const reach = (i: typeof page.items[number]) =>
      i.kind === 'text' || !i.stroke ? 0 : Math.max(1, i.strokeW) / 2;
    const ceiling = Math.min(...badges.map(b => b.rect.y - reach(b)), ...tools.map(t => t.hit.y));
    const floor = Math.max(...faces.map(f => foot(f.rect) + reach(f)));
    const paired = faces.some(f => badges.some(b => b.rect.x < f.rect.x + f.rect.width && b.rect.x + b.rect.width > f.rect.x));
    expect(paired).toBe(true);
    for (const t of tools.filter(c => c.enabled)) {
      const min = touchMin(lay.family);
      expect(t.hit.width / win.deviceScale).toBeGreaterThanOrEqual(min.width - 1e-8);
      expect(t.hit.height / win.deviceScale).toBeGreaterThanOrEqual(min.height - 1e-8);
    }
    for (const face of faces) {
      const over = frame.parts.swap === null ? 1 : 1 - 2 * frame.parts.swap;
      expect(face.alpha).toBeCloseTo(over * (1 - share ** 3), 9);
      expect(face.clip).toBeUndefined();
    }
    const delta = handCards(elements)[0]!.box![1]! - handCards(rest.elements)[0]!.box![1]!;
    if (share > 0) series.push(delta / share ** 3);
    gaps.push(ceiling - floor);
  }
  expect(gaps).toHaveLength(ride === chain ? Math.ceil(ride.frames.length / 2) : fall);
  expect(Math.max(...series) - Math.min(...series)).toBeLessThan(1e-7);
  expect(gaps[0]! - Math.min(...gaps)).toBeGreaterThan(rules.tolerance_px);
  return Math.min(...gaps);
}

it('keeps the page clock and calm fade without any descent', () => {
  expect(single.frames[fall - 1]!.parts.cards[0]!.fall).toBeCloseTo((fall - 1) / fall);
  expect(chain.frames.filter(f => !laysNew(f.parts))).toHaveLength(Math.ceil(chain.frames.length / 2));
  for (const f of calm.frames) {
    expect(f.parts.cards.every(c => c.fall === 0 && c.pulse === null)).toBe(true);
    const { elements, raw } = pose(calm, calm.live, f, ref);
    expect(elements).toEqual(raw);
  }
});

it('keeps the outgoing Skip frames above the painted badge row', () => {
  expect(separation(single, single.live, ref), 'Skip clearance in pixels').toBeGreaterThanOrEqual(rules.tolerance_px);
});

it('keeps chained Skip above its old tools until the swap changes hands', () => {
  expect(separation(chain, chain.live, ref), 'Chain clearance in pixels').toBeGreaterThanOrEqual(rules.tolerance_px);
});
