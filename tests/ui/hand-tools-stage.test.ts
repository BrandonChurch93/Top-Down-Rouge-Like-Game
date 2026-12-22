// 037:5, 038:3, 057: direct generated hand, never the carried rail or its binder.
// Only this ride's hand is the source of the charges, pick modes and paid XP.
import './fit/limit-loop';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { handLimit, makeCore, stepTo } from '../app/helpers';
import { partOf } from '../app/hand-head';
import { ownButtons } from '../../src/app/inputs/gamepad';
import { ownKeys } from '../../src/app/inputs/keyboard';
import { fallbackCard } from '../../src/sim/cards/hand';
import { toolTold } from '../../src/sim/cards/told';
import type { State } from '../../src/sim/contract/types';
import { bindGeneratedTools } from '../../src/ui/binders/g2/hand-tools';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { handParts } from '../../src/ui/binders/hand-parts';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import inputs from '../../src/ui/lay-hand.inputs.json';
import type { LayoutFile } from '../../src/ui/layouts';
import type { RunUiFacts } from '../../src/ui/run-moments';
import { pinnedRect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

const names = ['reroll', 'hold', 'banish', 'skip'] as const;
const id = (name: string) => 'run.card.tool_' + name;
const read = (moment: string, tail: string): LayoutFile =>
  JSON.parse(readFileSync('src/ui/laid/level_up/hand_' + moment + '_sideways_phone' + tail + '.json', 'utf8'));
const samples = ['', '_t125', '_t150'].map(tail => read('standard', tail));
const core = makeCore('phoneSideways');
const lay = core.layout();
core.setRideDevice('touch');
core.act('menu.title.ride');
stepTo(core, 'level_up');

function ready() {
  const hand = core.state()!.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('Expected a hand');
  for (let n = 0; n < handLimit() && core.state()!.run.gateTick < hand.inputFrom; n++) core.step();
  if (core.state()!.run.gateTick < hand.inputFrom) throw new Error('Hand did not open');
  return hand;
}
const first = ready();
const initial = core.state()!.charges.reroll;
const spent = core.act(id('reroll'));
core.step();
const current = ready();
const state = structuredClone(core.state()!);
function snapshot(): RunUiFacts {
  // Only data for this stage, not the app's live lesson-layout lookup.
  const { handMode, pauseTab, controllerLost, lessonsSeen, lesson, handMoment } = core.ui();
  return structuredClone({
    handMode, pauseTab, controllerLost,
    ...(lessonsSeen === undefined ? {} : { lessonsSeen }),
    ...(lesson === undefined ? {} : { lesson: { device: lesson.device, paletteDefault: lesson.paletteDefault } }),
    ...(handMoment === undefined ? {} : { handMoment }),
  });
}
const ui = snapshot();
const told = toolTold(state, current);
const picks = (['hold', 'banish'] as const).map(name => {
  const enter = core.act(id(name));
  const picking = snapshot();
  const cancel = core.act(id(name));
  return { name, enter, picking, cancel, back: core.ui().handMode, file: read('pick_' + name, '') };
});

// Skip this very hand after taking the snapshot. No second copy of its payout rule.
const paid: { handNo: number; xp: number }[] = [];
core.onStep = (_, events) => {
  for (const event of events) {
    if (event.type === 'handSkipped') paid.push({ handNo: event.handNo, xp: event.xp });
  }
};
const skipped = core.act(id('skip'));
core.step();
core.onStep = null;

function draw(file: LayoutFile, facts: RunUiFacts = ui) {
  expect(lay.family).toBe('sideways_phone');
  expect(spent).not.toBe('none');
  expect(state.charges.reroll).toBeLessThan(initial);
  expect(current.handNo).toBe(first.handNo);
  expect(skipped).not.toBe('none');
  expect(paid.map(e => e.handNo)).toEqual([current.handNo]);
  const skipXp = paid[0]!.xp;
  expect(skipXp).toBeGreaterThan(0);
  const before = structuredClone({ file, state, facts });
  const elements = structuredClone(file.elements);
  bindGeneratedLesson(elements, file, state, facts);
  const result = bindGeneratedTools(elements, file, state, facts, { skipXp, caps: { by: 'finger' } });
  expect(result).toEqual({ status: 'bound', told });
  const frame = facts.handMoment;
  const on = handParts(elements, frame?.parts, false, frame);
  const page = compose({ ...file, elements: on }, lay, { overScene: true, words, nameOf, deviceScale: core.window().deviceScale });
  expect({ file, state, facts }).toEqual(before);
  const controls = page.controls.filter(c => c.id.startsWith(id('')));
  expect(controls.map(c => c.id)).toEqual(names.map(id));
  const visible = page.items.filter(i => i.alpha > 0 && i.rect.width > 0 && i.rect.height > 0);
  expect(visible.map(partOf).filter(p => p?.startsWith('key.'))).toEqual([]);
  return { controls, visible, on, skipXp };
}

type Rect = Item['rect'];
function target([x, y, width, height]: number[]): Rect {
  return pinnedRect(lay, { x: x!, y: y!, width: width!, height: height! }, 'bottom');
}
function inside(a: Rect, b: Rect) {
  const x = a.x + a.width / 2, y = a.y + a.height / 2;
  return x >= b.x && x <= b.x + b.width && y >= b.y && y <= b.y + b.height;
}
const at = (file: LayoutFile, name: string) => file.elements.find(e => e.name === 'tool ' + name)!.box!;
const same = (a: Rect, b: Rect) => (['x', 'y', 'width', 'height'] as const).every(k => Math.abs(a[k] - b[k]) < 0.01);

it('the spent hand shows its three current counts and the XP it actually pays', () => {
  const file = samples[0]!;
  const { visible, skipXp } = draw(file);
  // Locate the words by the script's true badge rectangles, even on a sample
  // whose plate is the wrong part. The stale value should be visible in a red.
  const actual = names.map(name => {
    const badge = target(at(file, name + (name === 'skip' ? ' xp' : ' count')));
    return visible.flatMap(i => i.kind === 'text' && inside(i.rect, badge) ? [i.text] : []);
  });
  expect(actual).toEqual(names.map(name => [name === 'skip'
    ? words('run.card.tool_skip_xp', { xp: skipXp }) : String(state.charges[name])]));
});

it('a spent Reroll is still a control but no longer takes a press', () => {
  expect(told.reroll).toBe('used');
  const { controls } = draw(samples[0]!);
  expect(controls.map(c => c.enabled)).toEqual(names.map(name => told[name] === 'ready'));
});

it('four round controls own their badges and icons at all three finger sizes', () => {
  const errors: string[] = [];
  for (const file of samples) {
    const { controls, visible, on } = draw(file);
    for (const [n, name] of names.entries()) {
      const rim = target(at(file, name));
      const badge = target(at(file, name + (name === 'skip' ? ' xp' : ' count')));
      const bounds = { ...rim, y: badge.y, height: rim.y + rim.height - badge.y };
      const iron = name === 'skip' || told[name] !== 'ready';
      const parts = ['button.round.' + (iron ? 'iron' : 'gold'), 'icon.tool.' + name + (iron ? '.light' : ''),
        name === 'skip' ? 'badge.count.wide' : 'badge.count'];
      const parent = on.find(e => e.name === 'tool ' + name)!;
      const children = parent.children?.map(e => e.part ?? e.icon) ?? [];
      const control = controls[n]!;
      const unique = (part: string, box: Rect) => visible.filter(i => partOf(i) === part && same(i.rect, box)).length === 1;
      const icon = visible.filter(i => partOf(i) === parts[1] && inside(i.rect, rim));
      const ok = parts.every(p => children.includes(p)) && same(bounds, control.drawn) && same(bounds, control.hit)
        && unique(parts[0]!, rim) && unique(parts[2]!, badge) && icon.length === 1;
      if (!ok) errors.push(file.text_scale + ':' + name);
    }
  }
  expect(errors).toEqual([]);
});

it('Hold and Banish each keep a lit, counted cancel on the original action', () => {
  const seen = picks.map(({ name, enter, cancel, back, picking, file }) => {
    expect([enter, picking.handMode, cancel, back]).toEqual(['screen', name, 'screen', 'pick']);
    const { controls, on } = draw(file, picking);
    expect(controls.filter(c => c.enabled).map(c => c.id)).toEqual([id(name)]);
    const button = on.find(e => e.name === 'tool ' + name)!;
    const parts = button.children ?? [];
    return [button.state, parts.some(p => p.part === 'button.round.lit'),
      parts.filter(p => p.part === 'badge.count').map(p => p.text)];
  });
  expect(seen).toEqual([['selected', true, [String(state.charges.hold)]], ['armed', true, [String(state.charges.banish)]]]);
});

// This negative measurement is not a cap implementation. At the real finger
// row, extending downward loses the outer margin; lifting the row alone runs
// through the cards. Neither the keyboard nor a pad can borrow these boxes.
it('the uncapped 150 row cannot absorb a cap drop or a local lift', () => {
  const file = samples[2]!;
  const drop = inputs.tools.cap_drop_pt;
  const top = at(file, 'skip xp')[1]!;
  const cards = file.elements.filter(e => e.role === 'row' && e.name.startsWith('card '));
  expect(cards).toHaveLength(3);
  const foot = Math.max(...cards.map(e => e.box![1]! + e.box![3]!));
  const lane = (file as LayoutFile & { lessonLane: { y: number; h: number } }).lessonLane;
  expect(top - foot).toBeGreaterThan(0);
  expect(top - lane.y - lane.h).toBeGreaterThan(0);
  expect(drop).toBeGreaterThan(inputs.rule.within_pt);
  expect(top - drop).toBeLessThan(foot);
  expect(top - drop).toBeLessThan(lane.y + lane.h);
});

const moments = ['standard', 'pick_hold', 'pick_banish', 'fallback_only', 'tools_used_up',
  'held_card', 'short_one_item_heal_gold', 'short_two_items_heal'] as const;

it('each of 24 generated files replaces sample marks once and keeps its finger targets', () => {
  const seen = new Set<string>();
  for (const moment of moments) {
    for (const tail of ['', '_t125', '_t150']) {
      const file = read(moment, tail);
      const facts = picks.find(p => moment === 'pick_' + p.name)?.picking ?? ui;
      const { controls, visible, on, skipXp } = draw(file, facts);
      // Deliberately keep the same real, spent hand even for files which
      // depict an unrelated sample. The sample must not choose the rules.
      const tools = on.filter(e => e.name.startsWith('tool '));
      expect(tools.map(e => e.name)).toEqual(names.map(t => 'tool ' + t));
      expect(controls.map(c => c.enabled)).toEqual(names.map(t =>
        facts.handMode === 'pick' ? told[t] === 'ready' : facts.handMode === t));
      for (const [i, tool] of names.entries()) {
        const rim = target(at(file, tool));
        const badge = target(at(samples[0]!, tool + (tool === 'skip' ? ' xp' : ' count')));
        const control = controls[i]!;
        const parent = tools[i]!;
        const lit = facts.handMode === tool;
        const iron = !control.enabled || tool === 'skip';
        const expected = ['button.round.' + (iron ? 'iron' : lit ? 'lit' : 'gold'),
          'icon.tool.' + tool + (iron ? '.light' : ''), tool === 'skip' ? 'badge.count.wide' : 'badge.count'];
        expect(parent.children?.map(e => e.part ?? e.icon)).toEqual(expected);
        expect(parent.children?.map(e => !!e.off)).toEqual([false, false, false]);
        expect(visible.filter(item => partOf(item) === expected[0] && same(item.rect, rim))).toHaveLength(1);
        expect(visible.filter(item => partOf(item) === expected[1] && inside(item.rect, rim))).toHaveLength(1);
        expect(visible.filter(item => partOf(item) === expected[2] && same(item.rect, badge))).toHaveLength(1);
        expect(visible.flatMap(item => item.kind === 'text' && inside(item.rect, badge) ? [item.text] : []))
          .toEqual([tool === 'skip' ? words('run.card.tool_skip_xp', { xp: skipXp }) : String(state.charges[tool])]);
        const box = { ...rim, y: badge.y, height: rim.y + rim.height - badge.y };
        expect(same(box, control.hit) && same(box, control.drawn)).toBe(true);
      }
      seen.add(moment + ':' + file.text_scale);
    }
  }
  expect(seen.size).toBe(24);
});

type Caps = Parameters<typeof bindGeneratedTools>[4]['caps'];
function apply(file: LayoutFile, ride: State, facts: RunUiFacts, caps: Caps, skipXp = paid[0]!.xp) {
  const before = structuredClone({ file, ride, facts, caps });
  const elements = structuredClone(file.elements);
  const result = bindGeneratedTools(elements, file, ride, facts, { skipXp, caps });
  expect({ file, ride, facts, caps }).toEqual(before);
  return { result, elements };
}

function variant() {
  const ride = structuredClone(state);
  const hand = ride.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('Hand expected');
  ride.charges.reroll = initial;
  return { ride, hand };
}

function assertTools(ride: State, file: LayoutFile, expected: ReturnType<typeof toolTold>) {
  const { result, elements } = apply(file, ride, ui, { by: 'finger' });
  expect(result).toEqual({ status: 'bound', told: expected });
  const page = compose({ ...file, elements }, lay, { overScene: true, words, nameOf, deviceScale: core.window().deviceScale });
  const controls = page.controls.filter(c => c.id.startsWith(id('')));
  expect(controls.map(c => [c.id, c.enabled])).toEqual(names.map(name => [id(name), expected[name] === 'ready']));
  const buttons = elements.filter(e => e.kind === 'tool');
  expect(buttons.map(e => e.children![2]!.text)).toEqual([
    String(ride.charges.reroll), String(ride.charges.hold), String(ride.charges.banish), undefined,
  ]);
  expect(buttons[3]!.children![2]).toMatchObject({ text_key: 'run.card.tool_skip_xp', vars: { xp: paid[0]!.xp } });
}

it('two actual fallback kinds leave all four tools off and never turn Skip into a charge', () => {
  const { ride, hand } = variant();
  hand.cards = [fallbackCard('heal'), fallbackCard('gold')];
  const file = read('fallback_only', '_t150');
  expect(file.elements.filter(e => e.role === 'row' && e.name.startsWith('card '))).toHaveLength(2);
  assertTools(ride, file, { reroll: 'noItem', hold: 'noItem', banish: 'noItem', skip: 'noItem' });
  ride.charges.reroll = ride.charges.hold = ride.charges.banish = 0;
  assertTools(ride, file, { reroll: 'used', hold: 'used', banish: 'used', skip: 'noItem' });
});

it('a pinned item with two supplies is fixed, an outgoing reserve is held, and used takes precedence', () => {
  const { ride, hand } = variant();
  const item = hand.cards.find(c => c.item !== null)!;
  hand.cards = [{ ...item, held: true }, fallbackCard('heal'), fallbackCard('gold')];
  ride.xp.held = item.item;
  const file = read('held_card', '');
  assertTools(ride, file, { reroll: 'fixed', hold: 'held', banish: 'ready', skip: 'ready' });
  ride.charges.hold = ride.charges.banish = 0;
  assertTools(ride, file, { reroll: 'fixed', hold: 'used', banish: 'used', skip: 'ready' });
});

it('restored charges override the disabled sample including the Reroll icon', () => {
  const { ride } = variant();
  const file = read('tools_used_up', '_t125');
  assertTools(ride, file, { reroll: 'ready', hold: 'ready', banish: 'ready', skip: 'ready' });
  const { elements } = apply(file, ride, ui, { by: 'finger' });
  expect(elements.find(e => e.name === 'tool reroll')!.children![1]!.icon).toBe('icon.tool.reroll');
});

it('physical finger ignores remaps, keyboard requests measured cap room, empty rows need none', () => {
  const file = samples[2]!;
  const facts = { ...ui, toolKeys: { reroll: [null, 'Tab'], banish: [null, null] } };
  const keys = { by: 'keys', defaults: ownKeys() } as const;
  const { result, elements } = apply(file, state, facts, keys);
  expect(result).toEqual({ status: 'unresolved', reason: 'cap-space', by: 'keys',
    labels: { reroll: 'Tab', hold: 'H', skip: 'S' }, drop: inputs.tools.cap_drop_pt, overlap: inputs.tools.cap_overlap_pt });
  expect(elements).toEqual(file.elements);
  const clear = { ...ui, toolKeys: Object.fromEntries(names.map(name => [name, [null, null]])) };
  const bare = apply(file, state, clear, keys);
  const finger = apply(file, state, facts, { by: 'finger' });
  expect(bare.result.status).toBe('bound');
  expect(bare).toEqual(finger);
});

it('controller family rows and overrides, not keyboard rows, determine the unmet cap request', () => {
  const file = read('pick_banish', '_t150');
  const facts = { ...picks[1]!.picking, toolKeys: { banish: ['Tab'] } };
  const defaults = ownButtons(core.bindings().prompts);
  const caps = { by: 'pad', defaults, controller: { banish: [null, 'RB'], hold: [null] } } as const;
  const { result, elements } = apply(file, state, facts, caps);
  const labels = Object.fromEntries(['reroll', 'skip'].flatMap(tool =>
    defaults[tool]!.filter(v => v !== null).slice(0, 1).map(v => [tool, v])));
  expect(result).toEqual({ status: 'unresolved', reason: 'cap-space', by: 'pad',
    labels: { ...labels, banish: 'RB' }, drop: inputs.tools.cap_drop_pt, overlap: inputs.tools.cap_overlap_pt });
  expect(elements).toEqual(file.elements);
  expect(apply(file, state, facts, { by: 'pad', defaults: {} }).result)
    .toEqual({ status: 'unresolved', reason: 'bindings' });
});

it('missing placement or quote never partially patches the sample', () => {
  const file = read('standard', '');
  const finger = { by: 'finger' } as const;
  expect(apply(file, state, ui, finger, Number.NaN)).toEqual({
    result: { status: 'unresolved', reason: 'quote' }, elements: file.elements,
  });
  file.elements = file.elements.filter(e => e.name !== 'tool skip xp');
  expect(apply(file, state, ui, finger)).toEqual({
    result: { status: 'unresolved', reason: 'layout' }, elements: file.elements,
  });
});

it('outgoing cards do not borrow the incoming quote; the swap midpoint admits current facts', () => {
  const file = samples[0]!;
  const frame: NonNullable<RunUiFacts['handMoment']> = {
    name: 'swap', step: 0, steps: 2, before: current.cards, by: 'reroll', chosen: null,
    parts: { field: 1, ring: null, xpPulse: null, sparks: null, rays: null, roll: 1, cards: [],
      tools: 1, flight: null, slotLit: false, swap: 0 },
    stage: { words: null, centre: 1 },
  };
  const facts = { ...ui, handMoment: frame };
  expect(apply(file, state, facts, { by: 'finger' })).toEqual({
    result: { status: 'unresolved', reason: 'before' }, elements: file.elements,
  });
  frame.parts.swap = 0.5;
  expect(apply(file, state, facts, { by: 'finger' }).result).toEqual({ status: 'bound', told });
});
