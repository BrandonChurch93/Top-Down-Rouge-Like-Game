// Successor geometry, not a route. Actual page counts and a pre-press
// capture; these generated frame hosts are NOT a claim of fitted live text.
import './fit/limit-loop';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { momentData, partsData } from '../../src/app/hand-moment/data';
import type { WindowSpec } from '../../src/core/window';
import { settingNumber } from '../../src/data/index';
import rules from '../../src/data/ui/rules.json';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import { ticksOf } from '../../src/sim/contract/ticks';
import { boundHandDescent } from '../../src/ui/binders/g2/hand-descent';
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
  const result = boundHandDescent(rest, ride.before, frame, win, 'finger', steady);
  if (!result.ok) throw new Error('Outgoing vertical seam refused: ' + JSON.stringify(result));
  const elements = result.elements;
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

// Static window and text cross-product driven by the real page frames,
// not extra claims about which lessons or cards this ride dealt.
function windowAt(width: number, height: number, bottom: number): WindowSpec {
  return { ...ref, name: null, width: width * ref.deviceScale, height: height * ref.deviceScale,
    insets: { ...ref.insets, bottom } };
}

it('keeps the full Skip and chain trajectories clear at all text sizes and narrow safe boxes', () => {
  const summary: number[][] = [];
  for (const bottom of [0, ref.insets.bottom, ref.insets.bottom + inputs.lesson.extra_inset_pt]) {
    for (const win of [windowAt(ref.width / ref.deviceScale, ref.height / ref.deviceScale, bottom), windowAt(800, 370, bottom)]) {
      for (const [i, host] of single.hosts.entries()) {
        const gaps = [separation(single, host, win), separation(chain, chain.hosts[i]!, win)];
        expect(Math.min(...gaps)).toBeGreaterThanOrEqual(rules.tolerance_px);
        summary.push([bottom, win.width / win.deviceScale, host.text_scale, ...gaps]);
      }
    }
  }
  console.log('minimum device pixel gaps: bottom, width, text, Skip, chain', JSON.stringify(summary));
});

it('retains all chosen pulse corners and flight while lowering only the other rows', () => {
  const ride = play(true, false, true);
  const frames = ride.frames.filter(f => !laysNew(f.parts));
  let growth = 0;
  const tall = windowAt(800, ref.height / ref.deviceScale, ref.insets.bottom + inputs.lesson.extra_inset_pt);
  for (const [roomy, win] of [[ride.hosts[0]!, ref], [ride.hosts[2]!, tall]] as const) for (const frame of frames) {
    for (const steady of [false, true]) {
      const { rest, elements } = pose(ride, roomy, frame, win, steady);
      const root = handCards(rest.elements)[0]!.box!;
      const chosen = handCards(elements)[0]!.box!;
      const out = root[0]! - chosen[0]!;
      growth = Math.max(out, growth);
      expect(root[1]! - chosen[1]!).toBeCloseTo(out);
      expect(chosen[2]! - root[2]!).toBeCloseTo(2 * out);
      expect(chosen[3]! - root[3]!).toBeCloseTo(2 * out);
      const lay = layoutWindow(win);
      const page = compose({ ...rest, elements }, lay, { overScene: true, deviceScale: win.deviceScale, nameOf, words });
      const faces = page.items.filter(i => partOf(i)?.startsWith('card.frame.'));
      const caps = page.items.filter(i => partOf(i)?.startsWith('badge.count'));
      expect(faces.length).toBe(ride.before.length);
      expect(caps.length).toBe(inputs.tools.order.length);
      expect(Math.min(...caps.map(c => c.rect.y)) - Math.max(...faces.map(c => foot(c.rect))))
        .toBeGreaterThanOrEqual(Math.max(1, lay.pxPerUnit) + rules.tolerance_px);
    }
  }
  expect(growth).toBeGreaterThan(0);
  const pulse = frames.find(f => f.parts.cards[0]!.pulse !== null)!;
  const blocked = boundHandDescent(ride.hosts[2]!, ride.before, pulse, ref, 'finger', true);
  expect(blocked).toMatchObject({ ok: false, reason: 'pulse' });
  console.log('pulse maximum and tight host', growth, JSON.stringify(blocked));
});

it('declines stale and incoming hands and unmeasured tools rather than borrowing their space', () => {
  const frame = chain.frames[0]!;
  const stale = structuredClone(chain.before);
  stale[0]!.held = !stale[0]!.held;
  expect(boundHandDescent(chain.live, stale, frame, ref, 'finger')).toEqual({ ok: false, reason: 'before' });
  const next = chain.frames.find(f => laysNew(f.parts))!;
  expect(boundHandDescent(chain.live, chain.before, next, ref, 'finger')).toEqual({ ok: false, reason: 'frame' });
  expect(boundHandDescent(null, chain.before, frame, ref, 'finger').ok).toBe(false);
  expect(boundHandDescent(chain.live, chain.before, null, ref, 'finger').ok).toBe(false);
  expect(boundHandDescent(chain.live, chain.before, frame, windowOf('wide'), 'finger').ok).toBe(false);
  expect(boundHandDescent(large, chain.before, frame, ref, 'finger').ok).toBe(false);
  for (const by of ['keys', 'pad'] as const) expect(boundHandDescent(chain.live, chain.before, frame, ref, by).ok).toBe(false);
  const costs = structuredClone(chain.live);
  costs.elements.find(el => el.kind === 'tool')!.children![2]!.box![1] = Number.NaN;
  expect(boundHandDescent(costs, chain.before, frame, ref, 'finger').ok).toBe(false);
});

it('accounts for the real inset debit and rejects a narrow budget with no room to move', () => {
  const win = windowAt(740, 320, ref.insets.bottom + inputs.lesson.extra_inset_pt);
  const host = single.hosts[2]!;
  const frame = single.frames[fall - 1]!;
  expect(boundHandDescent(host, single.before, frame, win, 'finger')).toMatchObject({ ok: false, reason: 'targets' });
  const paid = placed(host, win);
  const result = boundHandDescent(paid, single.before, frame, win, 'finger');
  expect(result).toMatchObject({ ok: false, reason: 'room' });
  if (!result.ok && result.reason === 'room') expect(result.deficitPx).toBeGreaterThan(0);
  console.log('narrow no-fit after margin', JSON.stringify(result));
});
