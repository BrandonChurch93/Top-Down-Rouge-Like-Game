// 037:5, 038:3, 057: direct generated hand, never the carried rail or its binder.
// Only this ride's hand is the source of the charges, pick modes and paid XP.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { handLimit, makeCore, stepTo } from '../app/helpers';
import { partOf } from '../app/hand-head';
import { toolTold } from '../../src/sim/cards/told';
import type { State } from '../../src/sim/contract/types';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { handParts } from '../../src/ui/binders/hand-parts';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import inputs from '../../src/ui/lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import type { RunUiFacts } from '../../src/ui/run-moments';
import { pinnedRect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

// PRIVATE RED ONLY. G4 has no such stage. Leave the actual generated row in
// place to measure its real composed controls, marks and text. Replace by import.
function bindGeneratedTools(
  _elements: LayoutElement[], _file: LayoutFile, _state: State, _ui: RunUiFacts,
  _facts: { skipXp: number; caps: { by: 'finger' } },
): void {}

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
  bindGeneratedTools(elements, file, state, facts, { skipXp, caps: { by: 'finger' } });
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
