// 037, 038, 057. Geometry only: actual offered picture, name and effect
// anchors as in hand-flight-stage. Not a face fit or a playable screen.
import './fit/limit-loop';
import { readFileSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { ringAt } from '../../src/app/focus-ring';
import { GAMEPAD_PROMPTS, heldIn, ownButtons, padCap, padPlace, promptsFamily } from '../../src/app/inputs/gamepad';
import { ownKeys, capCode } from '../../src/app/inputs/keyboard';
import { momentData, partsData } from '../../src/app/hand-moment/data';
import rules from '../../src/data/ui/rules.json';
import styles from '../../src/data/ui/styles.json';
import { xpNeed } from '../../src/sim/cards/xp';
import { ticksOf } from '../../src/sim/contract/ticks';
import { prepareHandBeam } from '../../src/ui/binders/g2/hand-beam';
import { boundHandDescent } from '../../src/ui/binders/g2/hand-descent';
import { bindGeneratedFace, captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { bindGeneratedFlight, type FlightFrame } from '../../src/ui/binders/g2/hand-flight';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import type { HandToolInput } from '../../src/ui/binders/g2/hand-quote';
import { spaceHandTools } from '../../src/ui/binders/g2/hand-spacing';
import { handCards, laysNew } from '../../src/ui/binders/hand-parts';
import { compose } from '../../src/ui/compose';
import inputs from '../../src/ui/lay-hand.inputs.json';
import type { LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { settingRow } from '../../src/ui/settings-rows';
import { layoutWindow, pinnedRect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo, windowOf } from '../app/helpers';

beforeAll(async () => { await widths(); });
const win = windowOf('phoneSideways');
const finger = { lastDevice: 'pointer', fingerLast: true } as const;
const load = (tail: string): LayoutFile =>
  JSON.parse(readFileSync('src/ui/laid/level_up/hand_standard_sideways_phone' + tail + '.json', 'utf8'));

function open(tail: string, calm = false, chain = false) {
  const file = load(tail);
  const core = createCore({ window: win, seed: SEED, handMoment: true, deviceReduceMotion: calm });
  core.setRideDevice('touch');
  core.setTextSize(file.text_scale * 100);
  core.act('menu.title.ride');
  stepTo(core, 'level_up');
  const state = core.state()!;
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('Expected an earned hand');
  // Same queue fixture as hand-flight-stage; the real core owns both deals.
  if (chain) {
    const cost = xpNeed(state.xp.level);
    state.xp.level++;
    state.xp.handQueue.push({ level: state.xp.level, cost });
  }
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
  const press = { elements, file, state, ui: core.ui(), layout, flashing: core.flashing() };
  const beam = prepareHandBeam(press, win, finger);
  if (!beam.ok) throw new Error(beam.reason);
  const { spaced, depart } = beam;
  const start = structuredClone({ hand, rows: handCards(elements), seed: state.meta.seed, scale: file.text_scale });
  const tools = spaced.elements.filter(e => e.kind === 'tool');
  const current = (): FlightFrame => {
    // The leaving hand cannot be quoted from the current overlay. Carry its
    // actual four parents; apply the lesson to the original indices first.
    const roots = fresh().filter(e => !e.name.startsWith('tool ') || e.kind === 'tool');
    const elements = roots.map(e => e.kind === 'tool' ? tools.find(t => t.name === e.name)! : e);
    return { elements, file, state, ui: core.ui(), layout: core.layout(), flashing: core.flashing(), start };
  };
  return { core, spaced, current, depart, press };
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
  const { core, current, spaced, depart } = open('');
  const rest = current();
  expect(distance(pageOf(rest, bindGeneratedFlight(rest)))).toBeGreaterThan(rules.tolerance_px);
  expect(core.act('run.card.tool_skip')).not.toBe('none');
  const ticks = ticksOf(partsData().choiceFallS);
  for (let i = 0; i < ticks; i++) core.step();
  const v = current();
  expect(v.ui.handMoment).toMatchObject({ name: 'choice', by: 'skip', step: ticks - 1 });
  const original = JSON.stringify([v, spaced]);
  const result = depart(v, win);
  if (!result.ok) throw new Error(result.reason);
  const page = pageOf(v, result);
  expect(JSON.stringify([v, spaced]) === original).toBe(true);
  expect(distance(page), 'painted Skip clearance in device pixels').toBeGreaterThanOrEqual(rules.tolerance_px);
});

const tails = ['', '_t125', '_t150'];
const card = (e: LayoutFile['elements'][number]) => e.role === 'row' && e.name.startsWith('card ');
function enter(tail: string, calm: boolean) {
  const file = load(tail);
  const core = createCore({ window: win, seed: SEED, handMoment: true, deviceReduceMotion: calm });
  core.setRideDevice('touch');
  core.setTextSize(file.text_scale * 100);
  core.act('menu.title.ride');
  stepTo(core, 'level_up');
  const state = core.state()!;
  let paired = 0;
  for (let i = 0; i < handLimit(); i++, core.step()) {
    const ui = core.ui(), frame = ui.handMoment!;
    if (frame.name === 'rest') break;
    const elements = structuredClone(file.elements);
    bindGeneratedLesson(elements, file, state, ui);
    for (const f of bindGeneratedFace(elements, file, state, ui)) f.row.children = [f.art, f.title, f.effect];
    const layout = core.layout();
    const placed = spaceHandTools(elements, file, state, ui, finger, layout);
    if (placed.status !== 'bound') throw new Error(placed.reason);
    const v = { elements: placed.elements, file, state, layout, ui, flashing: core.flashing() };
    const shown = bindGeneratedFlight(v);
    if (!shown.ok) throw new Error(shown.reason);
    if (frame.parts.tools > 0) {
      expect(distance(pageOf(v, shown))).toBeGreaterThanOrEqual(rules.tolerance_px);
      paired++;
    } else {
      expect(shown.elements.filter(e => e.kind === 'tool' && !e.hidden)).toHaveLength(0);
    }
  }
  expect(core.ui().handMoment?.name).toBe('rest');
  expect(paired).toBeGreaterThan(0);
}

it('keeps the existing rising entrance clear wherever a charge first appears', () => {
  for (const tail of tails) enter(tail, false);
});

it('preserves the quiet entrance without a second moving pass', () => {
  for (const tail of tails) enter(tail, true);
});

function trace(tail: string, chain: boolean, calm: boolean, pick: boolean) {
  const { core, current, depart, spaced } = open(tail, calm, chain);
  const start = current().start!;
  const chosen = start.hand.cards.findIndex(c => c.item !== null);
  expect(chosen).toBeGreaterThanOrEqual(0);
  expect(core.act(pick ? 'card:' + chosen : 'run.card.tool_skip')).not.toBe('none');
  const count = ticksOf(chain ? momentData().chainSwapS : momentData().choiceS);
  let outgoing = 0, moved = 0, refused = 0, closest = Infinity, flights = 0, lights = 0;
  for (let step = 0; step < count; step++) {
    core.step();
    const f = core.ui().handMoment!;
    expect([f.name, f.step, f.steps, f.by]).toEqual([chain ? 'swap' : 'choice', step, count, pick ? 'pick' : 'skip']);
    if (laysNew(f.parts)) {
      // New cards belong to a new allocation. Do not reuse a stale price.
      expect(depart(current(), win)).toEqual({ ok: false, reason: 'before' });
      continue;
    }
    outgoing++;
    const v = current();
    const saved = JSON.stringify([v.elements, v.ui.handMoment, v.start, spaced, v.state.charges]);
    const raw = bindGeneratedFlight(v);
    if (!raw.ok) throw new Error(raw.reason);
    const result = depart(v, win);
    expect(JSON.stringify([v.elements, v.ui.handMoment, v.start, spaced, v.state.charges]) === saved).toBe(true);
    if (!result.ok) {
      expect(result.reason).toBe('pulse');
      expect(pick && !calm && f.parts.cards[chosen].pulse !== null).toBe(true);
      refused++;
      continue;
    }
    const restored = result.elements.map((e, i) => {
      const old = raw.elements[i];
      if (!card(e) || e.hidden || e.box![1] === old.box![1]) return e;
      const at = start.rows.findIndex(r => r.name === e.name);
      expect(at).toBeGreaterThanOrEqual(0);
      expect(f.parts.cards[at].fall).toBeGreaterThan(0);
      expect(e.box![1]).toBeGreaterThan(start.rows[at].box![1]);
      expect(e.box![1]).toBeLessThan(old.box![1]);
      moved++;
      return { ...e, box: e.box!.map((x, j) => j === 1 ? old.box![1] : x) };
    });
    // Includes hidden flags, opacities, HUD, slot pins, every child,
    // chosen pulse and the original flight's complete trajectory.
    expect(JSON.stringify(restored) === JSON.stringify(raw.elements)).toBe(true);
    flights += result.elements.filter(e => e.name.endsWith(' in flight')).length;
    lights += result.elements.filter(e => e.name.endsWith(' slot lit')).length;
    if (f.parts.tools > 0 && f.parts.cards.every(c => c.light > 0 && c.fall < 1)) {
      const page = pageOf(v, result);
      closest = Math.min(closest, distance(page));
      const hits = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
      expect(hits).toHaveLength(4);
      const visible = page.items.filter(i => i.kind !== 'text' && i.piece?.part.startsWith('card.frame.') && i.alpha > 0);
      for (const face of visible) for (const h of hits) {
        expect(h.hit.y - face.rect.y - face.rect.height).toBeGreaterThanOrEqual(rules.tolerance_px);
      }
    }
  }
  expect(outgoing).toBe(chain ? Math.ceil(count / 2) : count);
  expect(closest).toBeGreaterThanOrEqual(rules.tolerance_px);
  if (!pick || calm || tail === '') {
    expect(refused).toBe(0);
    expect(Number.isFinite(closest)).toBe(true);
    if (!calm) expect(moved).toBeGreaterThan(0);
  }
  if (calm) expect([moved, flights, lights]).toEqual([0, 0, pick ? outgoing : 0]);
  if (pick && !chain && !calm) expect(flights).toBeGreaterThan(0);
  console.log('scale, chain, calm, pick, outgoing, moved rows, withheld, minimum px, flight, lit',
    start.scale, chain, calm, pick, outgoing, moved, refused, closest, flights, lights);
}

it('keeps every single Skip step clear at each generated text size', () => {
  for (const tail of tails) trace(tail, false, false, false);
});

it('carries the actual Skip quote only until the next hand takes over', () => {
  for (const tail of tails) trace(tail, true, false, false);
});

it('preserves the chosen pulse and single pinned flight at every text size', () => {
  for (const tail of tails) trace(tail, false, false, true);
});

it('hands a chain back to the incoming binder without moving its chosen icon', () => {
  for (const tail of tails) trace(tail, true, false, true);
});

it('leaves the quiet choice and its one lit destination untouched', () => {
  for (const tail of tails) trace(tail, false, true, true);
});

it('keeps the reduced motion Skip a fade with no vertical displacement', () => {
  for (const tail of tails) trace(tail, false, true, false);
});

it('reserves the actual remapped legends and each pad focus before accepting a vertical allocation', () => {
  const keyboard = { reroll: [null, 'X'], hold: ['G'], banish: ['PageDown'], skip: ['Backspace'] };
  const row = settingRow(GAMEPAD_PROMPTS);
  if (row?.kind !== 'choice') throw new Error('Expected controller prompt families');
  const devices: HandToolInput[] = [{ lastDevice: 'keys', bindings: { keyboard }, ownKeys, capCode }];
  for (const family of row.choices.filter(x => x !== row.default)) devices.push({
    lastDevice: 'pad', bindings: heldIn({}, family), ownButtons, promptsFamily, padPlace, padCap,
  });
  expect(devices.length).toBeGreaterThan(2);
  for (const tail of tails) {
    const { press } = open(tail);
    for (const input of devices) {
      // Device boundary study on real offers, not an assertion that this
      // touch ride produced a keyboard event or a controller connection.
      const ui = input.lastDevice === 'keys' ? { ...press.ui, toolKeys: keyboard } : press.ui;
      const { file, elements, state, layout } = press;
      const allocated = spaceHandTools(elements, file, state, ui, input, layout);
      if (allocated.status !== 'bound') throw new Error(allocated.reason);
      const page = compose({ ...file, elements: allocated.elements }, layout, { overScene: true, deviceScale: win.deviceScale, nameOf, words });
      if (input.lastDevice === 'keys') for (const label of ['PageDown', 'Backspace']) {
        expect(page.items.some(i => i.kind === 'text' && i.text === label && i.alpha > 0)).toBe(true);
      }
      const controls = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
      expect(controls).toHaveLength(4);
      const k = layout.pxPerUnit;
      const last = layout.heightPx - layout.insetsPx.bottom - inputs.rule.inset_plus_pt * win.deviceScale;
      const result = prepareHandBeam({ ...press, ui }, win, input);
      if (result.ok || result.reason !== 'inset') throw new Error('Expected an unallocated lower edge');
      for (const c of controls) {
        const ring = ringAt(c.drawn, k);
        const bottom = ring.rect.y + ring.rect.height + 1.5 * ring.width + styles.focus_ring.dark_w * k;
        expect(result.deficitPx).toBeCloseTo(bottom - last);
        expect(result.deficitPx / k).toBeCloseTo(allocated.focus + allocated.drop);
      }
    }
  }
});

it('declines a changed old charge or hand and a changed window without falling back to a sample', () => {
  const { core, current, depart } = open('');
  expect(core.act('run.card.tool_skip')).not.toBe('none');
  core.step();
  const v = current();
  const changed = structuredClone(v.elements);
  changed.find(e => e.kind === 'tool')!.children![2].text = '999';
  expect(depart({ ...v, elements: changed }, win).ok).toBe(false);
  const start = structuredClone(v.start!);
  start.hand.cost++;
  expect(depart({ ...v, start }, win).ok).toBe(false);
  expect(depart(v, { ...win, insets: { ...win.insets, bottom: win.insets.bottom + 1 } }).ok).toBe(false);
  expect(depart(v, win).ok).toBe(true);
});

it('retains the full pulse and movement budgets on stressed generated hosts', () => {
  const { core, press, current } = open('_t150');
  // Separate static ordinary (non-lesson) template, exactly the stress
  // domain of hand-descent-stage. The frames and quote are the core's.
  const { file, state, ui, layout } = press;
  const raw = spaceHandTools(structuredClone(file.elements), file, state, ui, finger, layout);
  if (raw.status !== 'bound') throw new Error(raw.reason);
  const before = current().start!.hand.cards;
  expect(core.act('card:0')).not.toBe('none');
  core.step();
  const f = core.ui().handMoment!;
  expect(f.parts.cards[0].pulse).not.toBeNull();
  expect(boundHandDescent({ ...file, elements: raw.elements }, before, f, win, 'finger', true))
    .toMatchObject({ ok: false, reason: 'pulse', deficitPx: 13 });
  const narrow = { ...win, name: null, width: 740 * win.deviceScale, height: 320 * win.deviceScale,
    insets: { ...win.insets, bottom: win.insets.bottom + inputs.lesson.extra_inset_pt } };
  const lay = layoutWindow(narrow);
  const limit = lay.heightPx - lay.insetsPx.bottom - inputs.rule.inset_plus_pt * narrow.deviceScale;
  const paid = raw.elements.map(e => {
    if (e.kind !== 'tool') return e;
    const [x, y, width, height] = e.box!;
    const box = pinnedRect(lay, { x, y, width, height }, 'bottom');
    return { ...e, box: [x, y - Math.max(0, box.y + box.height - limit) / lay.pxPerUnit, width, height] };
  });
  // Hold the full chosen frame out of this check: the room witness is Skip.
  const other = open('_t150');
  expect(other.core.act('run.card.tool_skip')).not.toBe('none');
  for (let i = 0; i < ticksOf(partsData().choiceFallS); i++) other.core.step();
  const skip = other.core.ui().handMoment!;
  expect(skip.before).toEqual(before);
  expect(boundHandDescent({ ...file, elements: paid }, before, skip, narrow, 'finger'))
    .toMatchObject({ ok: false, reason: 'room', deficitPx: 14 });
});
