// 037:5, 038:3, 057. Successor row geometry, not a vertical layout or route.
import './fit/limit-loop';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { makeCore, toHand } from '../app/helpers';
import rules from '../../src/data/ui/rules.json';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { ringAt } from '../../src/app/focus-ring';
import { momentData, partsData } from '../../src/app/hand-moment/data';
import { partsOf } from '../../src/app/hand-moment/parts';
import { GAMEPAD_PROMPTS, ownButtons, padCap, padPlace, promptsFamily, heldIn, PAD } from '../../src/app/inputs/gamepad';
import { capCode, ownKeys } from '../../src/app/inputs/keyboard';
import styles from '../../src/data/ui/styles.json';
import { withFallbacks } from '../../src/sim/cards/hand';
import { ticksOf } from '../../src/sim/contract/index';
import { bindQuotedTools, type HandToolInput } from '../../src/ui/binders/g2/hand-quote';
import { spaceHandTools } from '../../src/ui/binders/g2/hand-spacing';
import { handParts } from '../../src/ui/binders/hand-parts';
import type { Keys } from '../../src/ui/binders/remap_keys';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { settingRow } from '../../src/ui/settings-rows';
import { pinnedRect } from '../../src/ui/window-rule';
import { compose } from '../../src/ui/compose';
import type { LayoutFile } from '../../src/ui/layouts';
import { widths, wordWidth } from '../../src/ui/own-words';
import type { RunUiFacts } from '../../src/ui/run-moments';
import { nameOf, words } from '../../src/ui/words';

await widths();
type Ride = ReturnType<typeof makeCore>;
const finger = { lastDevice: 'pointer', fingerLast: true } as const;
const shape = rules.shapes.sideways_phone;
const load = (moment: string, tail = ''): LayoutFile =>
  JSON.parse(readFileSync('src/ui/laid/level_up/' + moment + '_sideways_phone' + tail + '.json', 'utf8'));

function opening() {
  const core = makeCore('phoneSideways');
  core.setRideDevice('touch');
  toHand(core);
  return core;
}

function current(core: Ride) {
  const { handMode, pauseTab, controllerLost, handMoment, lessonsSeen, lesson, toolKeys } = core.ui();
  const ui: RunUiFacts = { handMode, pauseTab, controllerLost, handMoment, lessonsSeen, toolKeys,
    ...(lesson ? { lesson: { device: lesson.device, paletteDefault: lesson.paletteDefault } } : {}) };
  const state = core.state()!;
  const file = load(core.screen().moment!);
  const elements = structuredClone(file.elements);
  bindGeneratedLesson(elements, file, state, ui);
  return { elements, file, state, ui, layout: core.layout() };
}

function touch(row: ReturnType<typeof current>) {
  const result = spaceHandTools(row.elements, row.file, row.state, row.ui, finger, row.layout);
  return { result, elements: result.status === 'bound' ? result.elements : row.elements };
}

it('the live Banish charge clears the quoted Skip badge by the landscape gap', () => {
  const core = opening();
  const row = current(core);
  const before = structuredClone(row);
  const { result, elements } = touch(row);
  expect(result.status).toBe('bound');
  const lay = core.layout();
  const page = compose({ ...row.file, elements }, lay, { overScene: true, words, nameOf, deviceScale: core.window().deviceScale });
  expect(row).toEqual(before);
  const badges = (part: string) => page.items.filter(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === part)
    .map(i => i.rect).sort((a, b) => a.x - b.x);
  const charges = badges('badge.count'), payout = badges('badge.count.wide');
  expect(charges).toHaveLength(3);
  expect(payout).toHaveLength(1);
  const last = charges[2]!, xp = payout[0]!;
  expect(xp.y).toBeCloseTo(last.y);
  const gap = (xp.x - last.x - last.width) / lay.pxPerUnit;
  expect(gap, 'painted charge to payout in points').toBeGreaterThanOrEqual(shape.gap_min);
});

type Row = ReturnType<typeof current>;
type Spaced = Extract<ReturnType<typeof spaceHandTools>, { status: 'bound' }>;
const columns = (r: Spaced) => r.elements.filter(e => e.kind === 'tool');
const caps = (r: Spaced) => columns(r).map(e => e.children!.find(c => c.part?.startsWith('key.')));
const keys = (keyboard: Keys): HandToolInput => ({ lastDevice: 'keys', bindings: { keyboard }, ownKeys, capCode });
const tools = ['reroll', 'hold', 'banish', 'skip'] as const;
const remap = { reroll: [null, 'X'], hold: ['G'], banish: ['PageDown'], skip: ['Backspace'] };
const withKeys = (row: Row, keyboard: Keys) => ({ ...row, ui: { ...row.ui, toolKeys: keyboard } });

function solve(row: Row, input: HandToolInput) {
  const { elements, file, state, ui, layout } = row;
  const result = spaceHandTools(elements, file, state, ui, input, layout);
  if (result.status !== 'bound') throw new Error(result.reason);
  expect(result.vertical).toBe('pending');
  return result;
}

// The composer's actual parent controls, not just the drawn rims. Test
// each possible single focus, including its outer dark line, in device px.
function inspect(row: Row, result: Spaced) {
  const lay = row.layout, k = lay.pxPerUnit;
  const page = compose({ ...row.file, elements: result.elements }, lay,
    { overScene: true, words, nameOf, deviceScale: k / lay.scale });
  const controls = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
  expect(controls.map(c => c.id)).toEqual(tools.map(t => 'run.card.tool_' + t));
  const rowTools = columns(result);
  for (const [i, c] of controls.entries()) {
    const [x, y, width, height] = rowTools[i].box!;
    const expected = pinnedRect(lay, { x, y, width, height }, 'bottom');
    expect(c.drawn.x).toBeCloseTo(expected.x, 6);
    expect(c.drawn.width).toBeCloseTo(expected.width, 6);
    expect(c.hit.x).toBeCloseTo(c.drawn.x, 6);
    expect(c.hit.width).toBeCloseTo(c.drawn.width, 6);
    expect(c.hit.width / k).toBeGreaterThanOrEqual(shape.touch_min[0]);
    expect(c.hit.height / k).toBeGreaterThanOrEqual(shape.touch_min[1]);
    const ring = ringAt(c.drawn, k);
    const reach = result.focus ? c.drawn.x - ring.rect.x + ring.width * 1.5 + styles.focus_ring.dark_w * k : 0;
    expect(reach / k).toBeCloseTo(result.focus, 6);
    expect(c.drawn.x - reach).toBeGreaterThanOrEqual(lay.safe.x);
    expect(c.drawn.x + c.drawn.width + reach).toBeLessThanOrEqual(lay.safe.x + lay.safe.width);
    if (i > 0) {
      const prev = controls[i - 1].drawn;
      expect((c.drawn.x - prev.x - prev.width - reach) / k).toBeGreaterThanOrEqual(shape.gap_min);
    }
    for (const child of rowTools[i].children!) {
      const [dx, dy, w, h] = child.box!;
      expect(dx).toBeGreaterThanOrEqual(-1e-9);
      expect(dx + w).toBeLessThanOrEqual(width + 1e-9);
      expect(dy).toBeGreaterThanOrEqual(0);
      expect(dy + h).toBeLessThanOrEqual(height);
    }
  }
  return { controls, page };
}

it('keeps the full remapped caps on real composed controls beside a paid quote', () => {
  const core = opening();
  const row = withKeys(current(core), remap);
  const before = structuredClone(row);
  const r = solve(row, keys(remap));
  const { page } = inspect(row, r);
  expect(r).toMatchObject({ focus: 7, pitch: 79.4, height: 63.5, drop: 11 });
  expect(r.minimum).toBeCloseTo(79.3997735, 5);
  expect(r.top).toBe(row.file.elements.find(e => e.name === 'tool skip xp')!.box![1]);
  const labels = caps(r);
  expect(labels.map(c => c?.text)).toEqual(['X', 'G', 'PageDown', 'Backspace']);
  for (const cap of labels) {
    expect(cap).toMatchObject({ size: inputs.tools.figure_pt, scales: false });
    expect(page.items.some(i => i.kind === 'text' && i.alpha > 0 && i.text === cap!.text)).toBe(true);
    expect(wordWidth(cap!, row.file)!).toBeLessThan(cap!.box![2]);
  }
  expect(labels[2]!.box![2]).toBeCloseTo(64.799547, 5);
  expect(labels[3]!.box![2]).toBeCloseTo(63.697732, 5);
  expect(page.items.filter(i => i.kind !== 'text' && i.piece?.part.startsWith('key.'))).toHaveLength(4);
  const quoted = columns(r)[3].children!.find(c => c.text_key === 'run.card.tool_skip_xp')!;
  expect(row).toEqual(before);
  const paid: number[] = [];
  core.onStep = (_, events) => {
    for (const e of events) if (e.type === 'handSkipped') paid.push(e.xp);
  };
  expect(core.act('run.card.tool_skip')).not.toBe('none');
  core.step();
  core.onStep = null;
  expect(paid).toEqual([quoted.vars!.xp]);
});

it('solves every adjacent and separated long pair without growing unrelated caps', () => {
  const row = current(opening());
  const pitches = new Set<number>();
  for (const first of tools) for (const second of tools) {
    if (first === second) continue;
    const bindings = { [first]: ['PageDown'], [second]: [null, 'Backspace'] };
    const facts = withKeys(row, bindings);
    const r = solve(facts, keys(bindings));
    const marks = caps(r);
    expect(marks[tools.indexOf(first)]!.text).toBe('PageDown');
    expect(marks[tools.indexOf(second)]!.text).toBe('Backspace');
    inspect(facts, r);
    pitches.add(r.pitch);
    expect(r.pitch).toBeGreaterThanOrEqual(r.minimum);
    expect(r.pitch - 0.2).toBeLessThan(r.minimum);
    expect(r.pitch).toBeLessThanOrEqual(79.4);
  }
  expect(pitches.size).toBeGreaterThan(1);
});

it('takes only the resolved pad family and never paints an empty slot', () => {
  const row = current(opening());
  const setting = settingRow(GAMEPAD_PROMPTS);
  if (setting?.kind !== 'choice') throw new Error('Expected prompt families');
  const seen = new Set<string>();
  for (const family of setting.choices.filter(f => f !== setting.default)) {
    const controller = { reroll: [padCap(PAD.a)], hold: [null], banish: [padCap(PAD.b)] };
    const bindings = heldIn({ controller }, family);
    const pad: HandToolInput = { lastDevice: 'pad', bindings, ownButtons, promptsFamily, padPlace, padCap };
    const q = bindQuotedTools(structuredClone(row.elements), row.file, row.state, row.ui, pad);
    if (q.status !== 'unresolved' || q.reason !== 'cap-space') throw new Error('Expected three cap labels');
    const r = solve(row, pad);
    expect(caps(r).map(c => c?.text)).toEqual([padCap(PAD.a, family), undefined, padCap(PAD.b, family), q.labels.skip]);
    const { page } = inspect(row, r);
    expect(page.items.filter(i => i.kind !== 'text' && i.piece?.part.startsWith('key.'))).toHaveLength(3);
    seen.add(family);
  }
  expect(seen.size).toBeGreaterThan(1);
  const none = Object.fromEntries(tools.map(t => [t, [null, null]]));
  const empty = solve(withKeys(row, none), keys(none));
  expect(empty).toMatchObject({ focus: 7, height: 52.5, drop: 0, pitch: 72.4 });
  expect(caps(empty).filter(Boolean)).toHaveLength(0);
  const bare = solve(row, finger);
  expect(bare).toMatchObject({ focus: 0, pitch: 65.4, height: 52.5, drop: 0 });
  expect(caps(bare).filter(Boolean)).toHaveLength(0);
  inspect(row, bare);
});

it('keeps the live Cancel parent and charge in both pick steps at every text size', () => {
  const core = opening();
  for (const mode of ['hold', 'banish'] as const) {
    const id = 'run.card.tool_' + mode;
    expect(core.act(id)).toBe('screen');
    const row = withKeys(current(core), remap);
    for (const tail of ['', '_t125', '_t150']) {
      const file = load('hand_pick_' + mode, tail);
      const elements = structuredClone(file.elements);
      expect(bindGeneratedLesson(elements, file, row.state, row.ui)).toEqual([]);
      const facts = { ...row, file, elements };
      const r = solve(facts, keys(remap));
      const { controls } = inspect(facts, r);
      expect(controls.filter(c => c.enabled).map(c => c.id)).toEqual([id]);
      const cancel = columns(r)[tools.indexOf(mode)];
      expect(cancel.state).toBe(mode === 'hold' ? 'selected' : 'armed');
      expect(cancel.children!.find(e => e.part === 'badge.count')!.text).toBe(String(row.state.charges[mode]));
      expect(columns(r)[3].off).toBe(true);
    }
    expect(core.act(id)).toBe('screen');
  }
});

it('preserves original lesson deltas and refuses the short hosts not selected by runScreen', () => {
  const row = current(opening());
  // Static variants of that deal. The two short files are physical samples:
  // V selects hand_standard for those deals, not their own screen names.
  const ordinary = ['standard', 'tools_used_up', 'fallback_only', 'held_card',
    'short_one_item_heal_gold', 'short_two_items_heal'];
  let laid = 0, rejected = 0;
  for (const name of ordinary) for (const tail of ['', '_t125', '_t150']) {
    const file = load('hand_' + name, tail);
    const state = structuredClone(row.state);
    const hand = state.run.overlay;
    if (hand?.kind !== 'hand') throw new Error('Expected hand');
    if (name === 'tools_used_up') for (const id of ['reroll', 'hold', 'banish'] as const) state.charges[id] = 0;
    if (name === 'held_card') hand.cards[0] = { ...hand.cards[0], held: true };
    if (name === 'fallback_only') hand.cards = withFallbacks([]);
    if (name.startsWith('short_')) hand.cards = withFallbacks(hand.cards.slice(0, name.includes('one') ? 1 : 2));
    const ui: RunUiFacts = { ...row.ui, lesson: { device: 'touch', paletteDefault: true }, lessonsSeen: [], toolKeys: remap };
    const elements = structuredClone(file.elements);
    const wordsLaid = bindGeneratedLesson(elements, file, state, ui);
    expect(wordsLaid.length).toBeGreaterThan(0);
    const before = structuredClone({ elements, file, state, ui });
    const result = spaceHandTools(elements, file, state, ui, keys(remap), row.layout);
    expect({ elements, file, state, ui }).toEqual(before);
    if (name.startsWith('short_')) {
      expect(result).toEqual({ status: 'unresolved', reason: 'layout' });
      rejected++;
      continue;
    }
    if (result.status !== 'bound') throw new Error(result.reason);
    for (const e of elements) if (!e.name.startsWith('tool ')) expect(result.elements.includes(e)).toBe(true);
    for (const e of wordsLaid) expect(result.elements.includes(e)).toBe(true);
    if (name === 'fallback_only') expect(columns(result).every(e => e.off)).toBe(true);
    if (name === 'tools_used_up') expect(columns(result).slice(0, 3).every(e => e.off)).toBe(true);
    laid++;
  }
  expect([laid, rejected]).toEqual([12, 6]);
});

it('changes light only through normal and quiet motion including the Skip departure', () => {
  const row = withKeys(current(opening()), remap);
  const r = solve(row, keys(remap));
  const hand = row.state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('Expected deal');
  const { cards } = hand;
  const times = momentData(), data = partsData();
  const initial = columns(r);
  for (const quiet of [false, true]) {
    const entrance = ticksOf(quiet ? times.reduceMotionInputOpensS : times.inputOpensS);
    const choice = ticksOf(times.choiceS), swap = ticksOf(times.chainSwapS);
    const frames = [
      ...Array.from({ length: entrance }, (_, step) => ({ name: 'entrance' as const, step, steps: entrance, since: step })),
      ...Array.from({ length: choice }, (_, step) => ({ name: 'choice' as const, step, steps: choice,
        cards, by: 'skip' as const, chosen: null, since: entrance + step })),
      ...Array.from({ length: swap }, (_, step) => ({ name: 'swap' as const, step, steps: swap,
        cards, by: 'pick' as const, chosen: 0, since: entrance + step })),
    ];
    let faded = false;
    for (const frame of frames) {
      const parts = partsOf(frame, cards.length, quiet, data);
      // Geometry of the previously bound tree only, never a fresh quote
      // from an outgoing frame or a vertical clearance test against cards.
      for (const steady of [false, true]) {
        const moved = handParts(r.elements, parts, steady).filter(e => e.kind === 'tool');
        expect(moved).toHaveLength(4);
        for (const [i, e] of moved.entries()) {
          expect(e.box).toEqual(initial[i].box);
          expect(e.children).toBe(initial[i].children);
          expect(e.hidden ? 0 : e.opacity ?? 1).toBeCloseTo(parts.tools, 8);
        }
      }
      if (parts.tools > 0 && parts.tools < 1) faded = true;
    }
    expect(faded).toBe(true);
  }
});

it('rejects insufficient safe width, stale maps, invalid counts and moved anchors atomically', () => {
  const row = withKeys(current(opening()), remap);
  const before = structuredClone(row);
  const { layout, elements, file, state, ui } = row;
  const safe = { ...layout.safe, width: 300 * layout.pxPerUnit };
  const narrow = { ...layout, safe };
  expect(spaceHandTools(elements, file, state, ui, keys(remap), narrow))
    .toMatchObject({ status: 'unresolved', reason: 'width', available: 300 });
  expect(spaceHandTools(elements, file, state, ui, finger, narrow).status).toBe('bound');
  expect(spaceHandTools(elements, file, state, ui, keys({ ...remap }), layout)).toMatchObject({ reason: 'bindings' });
  expect(spaceHandTools(elements, file, state, ui, null, layout)).toMatchObject({ reason: 'bindings' });
  expect(spaceHandTools(elements, null, state, ui, finger, layout)).toMatchObject({ reason: 'layout' });
  expect(spaceHandTools(elements, file, state, ui, finger, { ...layout, family: 'ipad' })).toMatchObject({ reason: 'window' });
  const moved = structuredClone(elements);
  moved.find(e => e.name === 'tool skip xp')!.box![0]++;
  expect(spaceHandTools(moved, file, state, ui, keys(remap), layout)).toMatchObject({ reason: 'layout' });
  const bad = structuredClone(state);
  bad.charges.hold = -1;
  expect(spaceHandTools(elements, file, bad, ui, keys(remap), layout)).toMatchObject({ reason: 'charges' });
  bad.charges.hold = Number.MAX_SAFE_INTEGER;
  expect(spaceHandTools(elements, file, bad, ui, keys(remap), layout)).toMatchObject({ reason: 'measure' });
  bad.run.overlay = null;
  expect(spaceHandTools(elements, file, bad, ui, keys(remap), layout)).toMatchObject({ reason: 'hand' });
  expect(row).toEqual(before);
});
