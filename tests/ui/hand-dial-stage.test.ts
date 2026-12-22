// Detached tool strip only. Compose the real children, never a second playable
// hand: the vertical bands must still be laid as a group (038, 057).
import './fit/limit-loop';
import { readFileSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { layoutFile, makeCore, toHand } from '../app/helpers';
import { partOf } from '../app/hand-head';
import { bound, capCode, codeCap, ownKeys } from '../../src/app/inputs/keyboard';
import { boundButton, PAD, GAMEPAD_PROMPTS, heldIn, ownButtons, padCap, padPlace, promptsFamily } from '../../src/app/inputs/gamepad';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { ringAt } from '../../src/app/focus-ring';
import { planHandDial, measureHandDial } from '../../src/ui/binders/g2/hand-dial';
import { promptsOn } from '../../src/ui/binders/remap_keys';
import styles from '../../src/data/ui/styles.json';
import ink from '../../src/ui/face-ink.json';
import type { HandToolInput } from '../../src/ui/binders/g2/hand-quote';
import { handParts } from '../../src/ui/binders/hand-parts';
import type { Keys } from '../../src/ui/binders/remap_keys';
import { compose } from '../../src/ui/compose';
import type { LayoutFile } from '../../src/ui/layouts';
import { widths, wordWidth } from '../../src/ui/own-words';
import type { RunUiFacts } from '../../src/ui/run-moments';
import { settingRow } from '../../src/ui/settings-rows';
import { nameOf, words } from '../../src/ui/words';
import inputs from '../../src/ui/lay-hand.inputs.json';

const names = ['reroll', 'hold', 'banish', 'skip'] as const;
const fileOf = (moment: string, tail = ''): LayoutFile =>
  JSON.parse(readFileSync('src/ui/laid/level_up/' + moment + '_sideways_phone' + tail + '.json', 'utf8'));
const core = makeCore('phoneSideways');
core.setRideDevice('touch');
toHand(core);
const layout = core.layout();
const deviceScale = core.window().deviceScale;
const state = structuredClone(core.state()!);
const initial = core.screen().moment!;
const base = core.bindings();
function facts(): RunUiFacts {
  const { handMode, pauseTab, controllerLost, toolKeys, handMoment, lessonsSeen, lesson } = core.ui();
  return structuredClone({ handMode, pauseTab, controllerLost, toolKeys, handMoment, lessonsSeen,
    ...(lesson ? { lesson: { device: lesson.device, paletteDefault: lesson.paletteDefault } } : {}) });
}
const ui = facts();
const paid: number[] = [];
core.onStep = (_, events) => {
  for (const event of events) if (event.type === 'handSkipped') paid.push(event.xp);
};
core.act('run.card.tool_skip');
core.step();
core.onStep = null;
beforeAll(async () => { await widths(); });

const keys = (keyboard: Keys): HandToolInput => ({ lastDevice: 'keys', bindings: { ...base, keyboard }, ownKeys, capCode });
const pad = (family: string): HandToolInput => ({
  lastDevice: 'pad', bindings: heldIn({}, family), ownButtons, padCap, padPlace, promptsFamily,
});
const finger: HandToolInput = { lastDevice: 'pointer', fingerLast: true };
const long = bound(bound(ownKeys(), 'reroll', 0, 'PageDown'), 'hold', 0, 'Backspace');

const templates = ['controller_caps', 'controller_caps_playstation', 'controller_caps_nintendo']
  .map(name => layoutFile('remap_keys', name, 'computer'));
const templateOf = (family?: string) => templates.find(f => promptsOn(f.elements) === family);

function plan(file: LayoutFile, frame: RunUiFacts, input: HandToolInput) {
  const elements = structuredClone(file.elements);
  bindGeneratedLesson(elements, file, state, frame);
  const template = input.lastDevice === 'pad' ? templateOf(input.bindings.prompts) : undefined;
  return planHandDial(elements, file, state, frame, input, layout, template);
}

function strip(file: LayoutFile, frame: RunUiFacts, input: HandToolInput, labels: (string | null)[]) {
  const bindings = input.lastDevice === 'pointer' ? null : input.bindings;
  const before = structuredClone({ state, file, frame, bindings });
  const { result, columns } = plan(file, frame, input);
  expect({ state, file, frame, bindings }).toEqual(before);
  expect('reason' in result ? result : result.status).toEqual('bound');
  expect(columns.map(el => el.name)).toEqual(names.map(n => 'tool ' + n));
  const moment = frame.handMoment;
  const elements = handParts(columns, moment?.parts, false, moment);
  const page = compose({ ...file, elements }, layout, { overScene: true, deviceScale, nameOf, words });
  expect(page.controls.map(c => c.id)).toEqual(names.map(n => 'run.card.tool_' + n));
  const items = page.items.filter(i => i.alpha > 0);
  const values = items.flatMap(i => i.kind === 'text' ? [i.text] : []);
  expect(paid).toHaveLength(1);
  const payout = words('run.card.tool_skip_xp', { xp: paid[0]! });
  expect(values).toEqual(names.flatMap((n, i) => [n === 'skip' ? payout : String(state.charges[n]), ...(labels[i] ? [labels[i]!] : [])]));
  const caps = items.filter(i => /^(key|cap)\./.test(partOf(i) ?? ''));
  expect(caps).toHaveLength(labels.filter(Boolean).length);
  for (const [i, control] of page.controls.entries()) {
    const left = control.drawn.x;
    expect(control.hit.width / deviceScale).toBeGreaterThanOrEqual(inputs.floors.finger_pt);
    expect(control.hit.height / deviceScale).toBeGreaterThanOrEqual(inputs.floors.finger_pt);
    const cap = columns[i]!.children!.find(e => /^(key|cap)\./.test(e.part ?? ''));
    expect(cap?.text ?? null).toBe(labels[i]);
    if (!cap) continue;
    const piece = caps.find(item => Math.abs(item.rect.x + item.rect.width / 2 - left - control.drawn.width / 2) < .01)!;
    expect(partOf(piece)).toBe(cap.part);
    const width = wordWidth(cap, file);
    expect(width).toBeGreaterThan(0);
    expect(piece.rect.width / layout.pxPerUnit).toBeGreaterThanOrEqual(width!);
    expect(piece.rect.y + piece.rect.height).toBeCloseTo(control.drawn.y + control.drawn.height);
  }
  return page;
}

it('the paid hand carries both adjacent long remaps in full under the real buttons', () => {
  expect([long.reroll![0], long.hold![0]]).toEqual(['PageDown', 'Backspace']);
  const labels = names.map(n => long[n]![0]!);
  for (const tail of ['', '_t125', '_t150']) strip(fileOf(initial, tail), { ...ui, toolKeys: long }, keys(long), labels);
});

it('each controller family paints its own button marks instead of the keyboard', () => {
  const row = settingRow(GAMEPAD_PROMPTS);
  if (row?.kind !== 'choice') throw new Error('Expected the prompt families');
  for (const family of row.choices.filter(f => f !== row.default)) {
    const own = ownButtons(family);
    strip(fileOf(initial), { ...ui, toolKeys: long }, pad(family), names.map(n => own[n]![0]!));
  }
});

it('finger and cleared slots keep the three live counts and payment without any caps', () => {
  const clear = Object.fromEntries(names.map(n => [n, [null, null]]));
  strip(fileOf(initial), { ...ui, toolKeys: long }, finger, names.map(() => null));
  strip(fileOf(initial), { ...ui, toolKeys: clear }, keys(clear), names.map(() => null));
});

it('the cap drop cannot be paid for by lifting only the tools through the last card', () => {
  const file = fileOf(initial, '_t150');
  const top = file.elements.find(e => e.name === 'tool reroll count')!.box![1]!;
  const cards = file.elements.filter(e => e.role === 'row' && e.name.startsWith('card '));
  const foot = Math.max(...cards.map(e => e.box![1]! + e.box![3]!));
  expect(top).toBeGreaterThan(foot);
  expect(top - inputs.tools.cap_drop_pt).toBeLessThan(foot);
});

const scales = ['', '_t125', '_t150'];
const { tools: t, families: { sideways_phone: row } } = inputs;
const { dark_w, gold_w } = styles.focus_ring;
const face = ink.weights[700];
const heightOf = (text: string) => {
  const deepest = (table: Readonly<Record<string, number>>) => Math.max(...Array.from(text, c => table[c] ?? 0));
  return (face.caps + deepest(face.hangs) + deepest(face.tails)) * t.figure_pt;
};
const original = fileOf(initial);
const widthOf = (text: string) => wordWidth({ name: text, text, style: 'small_bold',
  size: t.figure_pt, scales: false }, original)!;
const labelsOf = (map: Keys) => names.map(n => map[n]!.find(c => c != null) ?? null);
const mapped = (map: Keys) => Object.fromEntries(names.flatMap(n => {
  const cap = map[n]!.find(c => c != null);
  return cap ? [[n, cap]] : [];
}));

// Mirror controlAt and the mouse's hover in game.ts. A lift on another
// control must not count as a lift on the original press.
function envelope(page: ReturnType<typeof compose>, band: NonNullable<ReturnType<typeof measureHandDial>>) {
  const k = layout.pxPerUnit;
  const at = (x: number, y: number) => page.controls.filter(({ hit, unseen }) =>
    !unseen && x >= hit.x && y >= hit.y && x < hit.x + hit.width && y < hit.y + hit.height);
  const first = page.controls[0]!.drawn, last = page.controls[3]!.drawn;
  expect((first.x + last.x + last.width) / 2).toBeCloseTo(layout.safe.x + layout.safe.width / 2);
  const foot = first.y + first.height;
  let edge = -Infinity;
  for (const c of page.controls) {
    const b = c.drawn, ring = ringAt(b, k);
    const reach = ring.width * (1.5 + dark_w / gold_w);
    expect(ring.rect.x - reach).toBeGreaterThan(edge);
    edge = ring.rect.x + ring.rect.width + reach;
    expect(ring.rect.x - reach).toBeGreaterThan(layout.safe.x);
    expect(edge).toBeLessThan(layout.safe.x + layout.safe.width);
    expect(ring.rect.y - reach).toBeCloseTo(layout.safe.y);
    expect(ring.rect.y + ring.rect.height + reach).toBeCloseTo(foot + band.focus * k);
    expect(b.y).toBeCloseTo(first.y);
    expect(b.height / k).toBeCloseTo(band.height);
    const within = page.items.filter(item => item.alpha > 0 && item.rect.x + item.rect.width / 2 >= b.x
      && item.rect.x + item.rect.width / 2 < b.x + b.width);
    const badge = within.find(i => partOf(i)?.startsWith('badge.count'))!.rect;
    const rim = within.find(i => partOf(i)?.startsWith('button.round.'))!.rect;
    expect(badge.y).toBeCloseTo(b.y);
    expect(badge.height / k).toBeCloseTo(t.count_pt);
    expect((rim.y - badge.y) / k).toBeCloseTo(t.count_rise_pt);
    expect(rim.width / k).toBeCloseTo(row.tool_pt);
    expect(rim.height / k).toBeCloseTo(row.tool_pt);
    const cap = within.find(i => /^(key|cap)\./.test(partOf(i) ?? ''))?.rect;
    for (const piece of [badge, rim, ...(cap ? [cap] : [])]) {
      expect(piece.x).toBeGreaterThanOrEqual(b.x - .001);
      expect(piece.x + piece.width).toBeLessThanOrEqual(b.x + b.width + .001);
      expect(at(piece.x + piece.width / 2, piece.y + piece.height / 2).map(h => h.id)).toEqual([c.id]);
    }
    if (cap) {
      expect((rim.y + rim.height - cap.y) / k).toBeCloseTo(t.cap_overlap_pt);
      expect((foot - rim.y - rim.height) / k).toBeCloseTo(t.cap_drop_pt);
      expect(at(cap.x + cap.width / 2, foot - .01).map(h => h.id)).toEqual([c.id]);
    }
    for (const item of within) if (item.kind === 'text') {
      expect(item.sizePx / k).toBeCloseTo(t.figure_pt);
      expect(item.fit ?? 1).toBe(1);
      expect(item.lines).toBe(1);
    }
  }
  expect(band.outer.bottom - band.outer.top).toBeCloseTo(band.height + 2 * band.focus);
}

it('the two widest bound words and the deep tails stay whole in either order on every seam', () => {
  const codes = ['Backspace', 'Delete', 'Insert', 'Home', 'End', 'PageUp', 'PageDown', 'Enter', 'Tab', 'Space',
    'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'BracketLeft', 'BracketRight', 'Quote', 'Comma', 'Period',
    'Backquote', 'Backslash', 'Equal', 'Slash', 'Semicolon', ...Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ', l => 'Key' + l),
    ...Array.from('0123456789', n => 'Digit' + n), ...Array.from('0123456789', n => 'Numpad' + n),
    'NumpadAdd', 'NumpadSubtract', 'NumpadMultiply', 'NumpadDivide', 'NumpadDecimal'];
  const labels = codes.map(code => codeCap(code)!);
  expect(labels.map(capCode)).toEqual(codes);
  const widest = [...labels].sort((a, b) => widthOf(b) - widthOf(a));
  expect(widest.slice(0, 2)).toEqual(['PageDown', 'Backspace']);
  const deepest = [...labels].sort((a, b) => heightOf(b) - heightOf(a));
  expect(deepest.slice(0, 2)).toEqual(['[', ']']);
  expect(heightOf(deepest[0]!)).toBeLessThan(t.cap_drop_pt + t.cap_overlap_pt);
  for (const tail of scales) for (const pair of [widest, deepest]) {
    const file = fileOf(initial, tail);
    for (const i of [0, 1, 2]) for (const reverse of [0, 1]) {
      const map = bound(bound(ownKeys(), names[i]!, 0, pair[reverse]!), names[i + 1]!, 0, pair[1 - reverse]!);
      const frame = { ...ui, toolKeys: map };
      const band = plan(file, frame, keys(map)).band!;
      expect(band.pitch).toBeGreaterThan(widthOf(pair[0]!) + 2 * t.cap_overlap_pt + 2 * band.focus);
      envelope(strip(file, frame, keys(map), labelsOf(map)), band);
    }
  }
});

it('a cleared first slot yields to the next key and a bare hand uses no cap drop', () => {
  const next = bound(long, 'reroll', 1, 'PageDown');
  const mix: Keys = { ...next, banish: [null, null] };
  expect(mix.reroll).toEqual([null, 'PageDown']);
  expect(mix.banish).toEqual([null, null]);
  const clear = Object.fromEntries(names.map(n => [n, [null]]));
  for (const tail of scales) {
    const file = fileOf(initial, tail);
    const frame = { ...ui, toolKeys: mix };
    envelope(strip(file, frame, keys(mix), labelsOf(mix)), plan(file, frame, keys(mix)).band!);
    const bare: HandToolInput[] = [finger, ...templates.map(f => {
      const family = promptsOn(f.elements)!;
      return { ...pad(family), bindings: heldIn({ controller: clear }, family) };
    })];
    for (const input of bare) {
      const band = plan(file, frame, input).band!;
      expect(band.height).toBe(t.count_rise_pt + row.tool_pt);
      envelope(strip(file, frame, input, names.map(() => null)), band);
    }
  }
});

it('all remappable controller places keep their own family artwork and landing on each text scale', () => {
  for (const template of templates) {
    const family = promptsOn(template.elements)!;
    const places = [PAD.x, PAD.y, PAD.lb, PAD.rb, PAD.lt, PAD.rt, PAD.menu];
    const labels = places.map(p => padCap(p, family)!);
    const wide = [...labels].sort((a, b) => widthOf(b) - widthOf(a));
    const deep = [...labels].sort((a, b) => heightOf(b) - heightOf(a));
    for (const pair of [wide, deep, labels.slice(5), labels.slice(4), labels.slice(2), labels]) {
      const overrides = boundButton(boundButton(undefined, family, 'reroll', 0, pair[0]!), family, 'hold', 0, pair[1]!);
      const bindings = heldIn({ controller: overrides }, family);
      const input = { ...pad(family), bindings };
      const frame = { ...ui, toolKeys: long };
      const resolved = labelsOf(bindings.controller!);
      expect(resolved.slice(0, 2)).toEqual(pair.slice(0, 2));
      for (const tail of scales) {
        const file = fileOf(initial, tail);
        const page = strip(file, frame, input, resolved);
        const dial = plan(file, frame, input);
        envelope(page, dial.band!);
        for (const cap of dial.band!.caps.values()) {
          expect(heightOf(cap.text!)).toBeLessThan(cap.box![3]!);
          const pending = template.elements.slice();
          const parts = new Set<string>();
          while (pending.length) {
            const el = pending.pop()!;
            if (el.children) pending.push(...el.children);
            if (el.text === cap.text && el.part) parts.add(el.part);
          }
          expect([...parts]).toEqual([cap.part]);
        }
      }
    }
  }
});

it('original indexed lesson deltas preserve the same measured band on all generated samples', () => {
  const moments = ['standard', 'held_card', 'tools_used_up', 'fallback_only', 'pick_hold', 'pick_banish',
    'short_one_item_heal_gold', 'short_two_items_heal'];
  let samples = 0, patches = 0;
  for (const moment of moments) for (const tail of scales) {
    const file = fileOf('hand_' + moment, tail) as LayoutFile & {
      lessonLane?: { y: number; h: number; children: Record<string, number[]>[] };
    };
    const lane = file.lessonLane;
    const variants = [file];
    samples++;
    if (lane) {
      const copy = structuredClone(file);
      const cards = copy.elements.filter(e => e.role === 'row' && e.name.startsWith('card '));
      expect(cards).toHaveLength(lane.children.length);
      for (const [i, card] of cards.entries()) {
        card.box = [card.box![0]!, lane.y, card.box![2]!, lane.h];
        for (const [n, box] of Object.entries(lane.children[i]!)) card.children![Number(n)]!.box = [...box];
      }
      variants.push(copy);
      patches++;
    }
    for (const host of variants) {
      const layouts = [measureHandDial(host, layout, {}), measureHandDial(host, layout, mapped(long)),
        ...templates.map(template => {
          const family = promptsOn(template.elements)!;
          return measureHandDial(host, layout, mapped(ownButtons(family)), { family, template });
        })];
      for (const [i, b] of layouts.entries()) {
        expect(b).not.toBeNull();
        expect(b!.height).toBe(t.count_rise_pt + row.tool_pt + (i ? t.cap_drop_pt : 0));
        expect(b!.outer.right - b!.outer.left).toBeLessThan(layout.safe.width / layout.pxPerUnit);
        expect(b!.pitch - b!.width).toBeGreaterThan(2 * b!.focus);
      }
      const count = host.elements.find(e => e.name === 'tool reroll count')!.box![1]!;
      const foot = count + layouts[1]!.height;
      expect(foot + layouts[1]!.focus).toBeGreaterThan(row.window_pt[1]! - layout.insetsPx.bottom / layout.pxPerUnit);
    }
  }
  expect([samples, patches]).toEqual([24, 18]);
});

it('a lit Hold or Banish remains the counted Cancel with its original target and remap', () => {
  const ride = makeCore('phoneSideways');
  ride.setRideDevice('touch');
  toHand(ride);
  for (const which of ['hold', 'banish'] as const) {
    expect(ride.act('run.card.tool_' + which)).not.toBe('none');
    const { handMode, pauseTab, controllerLost, handMoment } = ride.ui();
    expect(handMode).toBe(which);
    const frame = { handMode, pauseTab, controllerLost, handMoment, toolKeys: long };
    const active = ride.state()!;
    for (const tail of scales) {
      const file = fileOf(ride.screen().moment!, tail);
      const elements = structuredClone(file.elements);
      bindGeneratedLesson(elements, file, active, frame);
      const saved = structuredClone(elements);
      const dial = planHandDial(elements, file, active, frame, keys(long), layout);
      expect(elements).toEqual(saved);
      expect(dial.result.status).toBe('bound');
      const cancel = dial.columns[names.indexOf(which)]!;
      expect(cancel.state).toBe(which === 'hold' ? 'selected' : 'armed');
      expect(cancel.children!.map(e => e.text).filter(Boolean)).toEqual([String(active.charges[which]), long[which]![0]]);
      const page = compose({ ...file, elements: dial.columns }, layout, { overScene: true, deviceScale, nameOf, words });
      expect(page.controls.filter(c => c.enabled).map(c => c.id)).toEqual(['run.card.tool_' + which]);
      envelope(page, dial.band!);
    }
    expect(ride.act('run.card.tool_' + which)).not.toBe('none');
    expect(ride.ui().handMode).toBe('pick');
  }
});

it('missing, stale, malformed and unfit frames yield no usable strip', () => {
  const file = fileOf(initial);
  const frame = { ...ui, toolKeys: long };
  const reject = (d: ReturnType<typeof plan>) => {
    expect(d.result.status).toBe('unresolved');
    expect(d.columns).toEqual([]);
    expect(d.band).toBeNull();
  };
  const empty = structuredClone(state);
  empty.run.overlay = null;
  const clone = structuredClone(file.elements);
  reject(planHandDial(clone, file, empty, frame, keys(long), layout));
  reject(planHandDial(clone, null, state, frame, keys(long), layout));
  reject(planHandDial(file.elements, file, state, frame, keys(long), layout));
  reject(planHandDial(clone, file, state, frame, keys(long), { ...layout, family: 'ipad' }));
  reject(planHandDial(clone, file, state, frame, keys(long), { ...layout, safe: { ...layout.safe, width: 1 } }));
  reject(planHandDial(clone, file, state, frame, pad(promptsOn(templates[0]!.elements)!), layout, templates[1]));
  reject(plan(file, frame, keys(structuredClone(long))));
  reject(plan(file, frame, { lastDevice: 'pointer', fingerLast: false }));
  reject(plan(file, { ...frame, controllerLost: true }, keys(long)));
  const dupe = { ...long, hold: long.reroll! };
  reject(plan(file, { ...frame, toolKeys: dupe }, keys(dupe)));
  clone.find(e => e.name === 'tool skip xp')!.box![2] = 0;
  reject(planHandDial(clone, file, state, frame, keys(long), layout));
});
