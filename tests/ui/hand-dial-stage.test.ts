// Detached tool strip only. Compose the real children, never a second playable
// hand: the vertical bands must still be laid as a group (038, 057).
import { readFileSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { makeCore, toHand } from '../app/helpers';
import { partOf } from '../app/hand-head';
import { bound, capCode, ownKeys } from '../../src/app/inputs/keyboard';
import { GAMEPAD_PROMPTS, heldIn, ownButtons, padCap, padPlace, promptsFamily } from '../../src/app/inputs/gamepad';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { bindQuotedTools, type HandToolInput } from '../../src/ui/binders/g2/hand-quote';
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

function plan(file: LayoutFile, frame: RunUiFacts, input: HandToolInput) {
  const elements = structuredClone(file.elements);
  bindGeneratedLesson(elements, file, state, frame);
  const result = bindQuotedTools(elements, file, state, frame, input);
  return { result, columns: elements.filter(e => e.kind === 'tool') };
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
