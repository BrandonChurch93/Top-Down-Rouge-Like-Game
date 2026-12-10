// THE RULE UNDER THE HEAD OF THE LEVEL UP PANEL IS THE KIT'S POINTED RULE (the look sample's line level_up.134,
// research/round7/compose/STAND-INS.md "level_up 134": "The divider under the head | Upright phone, every moment |
// The library's rule with a diamond; the kit's `divider` is loaded with the status `fault` and is drawn by nothing
// here"; the piece as the screens and app builder named it to the weapons helper, Dec 9, 2026, 3:11 PM MT: "that
// rule is laid by the kit's pointed rule: `divider.arm`, `divider.star`, the arm mirrored").
// A WORKING PICTURE: the kit's rows `divider.arm` and `divider.star` are not approved, and this is called no more.
//
// READ: on the upright phone every carried file of the hand lays, in its panel, an element named
// "panel head rule" with three children: two hairlines by code (a gradient `fill`) and one diamond of `pips`.
// The helper that lays the kit's three parts in such a box is G2's (src/ui/pointed-rule.ts; its own rule is held
// by tests/ui/binders/g2-pointed-rule.test.ts): one helper, and this file asks what the binder of Level Up
// (src/ui/binders/level_up.ts) leaves of that element, bound as the page binds it (src/ui/bound.ts).
//
// Held here, over every carried file of level_up whose shape is the upright phone and that holds the rule, bound
// in a ride (an open hand, with a hand more owed and with none) and with no state (the binder asked where no ride
// stands):
//   1. THE RULE'S BOX HOLDS THE KIT'S THREE PARTS, the very ones G2's helper gives for that box: the arm, the
//      star, the arm mirrored;
//   2. NO STAND-IN IS LEFT in it: no child with a `fill` by code, no diamond of `pips`;
//   3. THE BOX ITSELF IS NOT MOVED: it is the file's own box wherever it is bound (where no hand is owed and the
//      counter hides too: tests/ui/level-title-middle.test.ts holds that the words alone move there); with no
//      state nothing else of the file is changed;
//   4. EVERY OTHER FAMILY'S FILES ARE UNTOUCHED: no part of the pointed rule stands in one, and with no state
//      the file comes back as it is carried;
//   5. A TREE ASKED AGAIN IS NOT CHANGED: G2's helper, told a bound tree once more, lays nothing and leaves it.
// And, the same binder's other screen (PICK, below): the hand that stands under the Banish prompt on the upright
// phone carries the same rule, laid the same.
// No number of the game is typed here: the boxes are the files' own, the parts the kit's register's.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { HandOverlay, State } from '../../src/sim/contract/index';
import { each, kids } from '../../src/ui/bind';
import { bound } from '../../src/ui/bound';
import { freshRunUi } from '../../src/ui/flow';
import type { RunUi } from '../../src/ui/flow';
import { COMMITTED } from '../../src/ui/kit-register';
import type { LayoutElement } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { layPointedRules, pointedParts, RULE_ARM, RULE_STAR } from '../../src/ui/pointed-rule';
import { makeCore, toHand } from '../app/helpers';
import { RIDES_LOOP_MS } from './fit/patience';
import { everyElement, layoutsOf } from './fit/walk';
import type { Held } from './fit/walk';

/**
 * This file's own time limit, in ms, for its tests and for the ride to the first hand before them: it reads the
 * carried files and rides the real loop to an open hand, so it is the greater of the two the rule names
 * (tests/ui/fit/patience.ts: `READS_FILES_MS` at the least for a test that reads a carried file, `RIDES_LOOP_MS`
 * for one that rides the loop). A number of the tests' own patience, none of the game's.
 */
const HEAD_RULE_MS = RIDES_LOOP_MS;
vi.setConfig({ testTimeout: HEAD_RULE_MS, hookTimeout: HEAD_RULE_MS });

/** The screens the binder of Level Up binds (src/ui/binders/level_up.ts `screens`), by their folders. */
const HAND = 'level_up';
const PROMPT = 'banish_confirm';
/** The shape the line names, as a carried file says it. */
const UPRIGHT = 'upright_phone';
/** The rule under the panel's head, as the carried files name it. */
const HEAD_RULE = 'panel head rule';
/** The stand-in's diamond: the kit's piece and the word its state holds. */
const PIPS = 'pips';
const DIAMOND = /diamond/;
/** A part mirrored left to right (src/ui/layouts.ts `flip`). */
const MIRRORED = 'h';
const [W, H] = [2, 3] as const;
/** How many faults a red test shows of all it found. */
const SHOWN = 12;

/** The rules under the head a tree holds. */
const rulesIn = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter((el) => el.name === HEAD_RULE);
const isByCode = (el: LayoutElement): boolean => el.fill !== undefined && el.part === undefined;
const isDiamond = (el: LayoutElement): boolean => el.part === PIPS && DIAMOND.test(el.state ?? '');
const isPointed = (el: LayoutElement): boolean => el.part === RULE_ARM || el.part === RULE_STAR;
/** The parts G2's helper gives for a rule's own box, by the committed kit. */
const partsFor = (rule: LayoutElement): LayoutElement[] | null => pointedParts(rule.name, rule.box![W]!, rule.box![H]!);
/**
 * A tree without the light the binder tells the hand's layer (src/ui/binders/level_up.ts `dimHand`: told with a
 * state and with none; tests/ui/hand-dim.test.ts holds it). No carried file holds a `light`. A copy.
 */
const unlit = (elements: LayoutElement[]): LayoutElement[] => { const copy = structuredClone(elements); for (const el of each(copy)) delete el.light; return copy; };
/** A carried file's tree with each rule under the head laid as G2's helper lays its box, and nothing else changed. A copy. */
function ruled(elements: LayoutElement[]): LayoutElement[] {
  const copy = structuredClone(elements);
  for (const rule of rulesIn(copy)) { const parts = partsFor(rule); if (parts !== null) rule.children = parts; }
  return copy;
}

/** A way the binder is asked: with a state or none. */
interface Way { name: string; state: State | null; ui: RunUi }

describe('the rule under the head of the Level Up panel is the kit\'s pointed rule on the upright phone', () => {
  let ways: Way[];
  let asked: State;
  let rideUi: RunUi;
  let upright: Held[];
  let others: Held[];
  /** A carried file bound as the page binds it (src/ui/bound.ts, live): a copy; the file stays. */
  const boundOf = (held: Held, way: Way): LayoutElement[] => bound(held.screen, held.file, way.state, way.ui, true).elements;

  beforeAll(async () => {
    await widths();
    const core = makeCore();
    toHand(core);
    const dealt = structuredClone(core.state()!);
    rideUi = core.ui();
    // No hand more owed, and one owed: the level after this one, at its own cost as the state says the last
    // (tests/ui/level-title-middle.test.ts lays the two so).
    const alone = structuredClone(dealt);
    alone.xp.handQueue = [];
    const owed = structuredClone(dealt);
    owed.xp.handQueue = [{ level: owed.xp.level + 1, cost: owed.xp.current }];
    ways = [
      { name: 'in a ride, no hand more owed', state: alone, ui: rideUi },
      { name: 'in a ride, a hand more owed', state: owed, ui: rideUi },
      { name: 'with no state', state: null, ui: freshRunUi() },
    ];
    // The Banish prompt asked of the dealt hand's first card (tests/ui/level-banish-hand.test.ts asks so).
    asked = structuredClone(dealt);
    (asked.run.overlay as HandOverlay).banishAsk = (asked.run.overlay as HandOverlay).cards.keys().next().value!;
    const all = layoutsOf(HAND);
    upright = all.filter((held) => held.file.shape === UPRIGHT && everyElement(held.file).some(({ el }) => el.name === HEAD_RULE));
    others = all.filter((held) => held.file.shape !== UPRIGHT);
  });

  it('stands on what it reads: the kit holds the arm and the star, files of the upright phone hold the rule as the stand-in at every Text size, files of other shapes are carried, and G2\'s helper gives three parts for each rule\'s box', () => {
    expect(COMMITTED.parts[RULE_ARM]).toBeDefined();
    expect(COMMITTED.parts[RULE_STAR]).toBeDefined();
    expect(upright.length).toBeGreaterThan(0);
    expect(others.length).toBeGreaterThan(0);
    const sizes = new Set(layoutsOf(HAND).map((held) => held.file.text_scale));
    expect(new Set(upright.map((held) => held.file.text_scale))).toEqual(sizes);
    for (const held of upright) for (const rule of rulesIn(held.file.elements)) {
      expect([held.name, kids(rule).some(isByCode), kids(rule).some(isDiamond), partsFor(rule)?.map((p) => p.part)]).toEqual([held.name, true, true, [RULE_ARM, RULE_STAR, RULE_ARM]]);
    }
    console.log(`the head rule of Level Up: ${upright.length} files of the upright phone hold it, ${others.length} files of other shapes`);
  });

  it('1. THE RULE\'S BOX HOLDS THE KIT\'S THREE PARTS, the ones G2\'s helper gives for that box: the arm, the star, the arm mirrored', () => {
    const faults: string[] = [];
    let seen = 0;
    for (const way of ways) for (const held of upright) {
      const rules = rulesIn(boundOf(held, way));
      if (rules.length === 0) faults.push(`${held.name}, ${way.name}: the rule is gone`);
      for (const rule of rules) {
        seen++;
        const want = partsFor(rule);
        if (JSON.stringify(kids(rule)) !== JSON.stringify(want)) faults.push(`${held.name}, ${way.name}: holds ${kids(rule).map((k) => k.part ?? `fill ${k.fill}`).join(' | ')}`);
        else if (kids(rule).at(-1)?.flip !== MIRRORED || kids(rule).slice(0, -1).some((k) => k.flip !== undefined)) faults.push(`${held.name}, ${way.name}: the last arm alone is not the mirrored one`);
        if (rule.part !== undefined || rule.fill !== undefined) faults.push(`${held.name}, ${way.name}: the holder is drawn itself`);
      }
    }
    console.log(`the head rule of Level Up: ${seen} bound rules read, ${faults.length} not the kit's three parts`);
    expect(faults.length).toBe(0);
    expect(faults.slice(0, SHOWN)).toEqual([]);
  });

  it('2. NO STAND-IN IS LEFT in it: no child with a fill by code, no diamond of pips', () => {
    const faults: string[] = [];
    for (const way of ways) for (const held of upright) for (const rule of rulesIn(boundOf(held, way))) {
      const left = [...each(kids(rule))].filter((k) => isByCode(k) || isDiamond(k));
      if (left.length > 0) faults.push(`${held.name}, ${way.name}: ${left.map((k) => k.name).join(', ')}`);
    }
    expect(faults.length).toBe(0);
    expect(faults.slice(0, SHOWN)).toEqual([]);
  });

  it('3. THE BOX ITSELF IS NOT MOVED: the file\'s own box wherever it is bound; with no state nothing else of the file is changed', () => {
    for (const way of ways) for (const held of upright) {
      const got = boundOf(held, way);
      expect([held.name, way.name, rulesIn(got).map((rule) => rule.box)]).toEqual([held.name, way.name, rulesIn(held.file.elements).map((rule) => rule.box)]);
      if (way.state === null) expect([held.name, unlit(got)]).toEqual([held.name, ruled(held.file.elements)]);
    }
  });

  it('4. EVERY OTHER FAMILY\'S FILES ARE UNTOUCHED: no part of the pointed rule stands in one, and with no state the file comes back as carried', () => {
    for (const way of ways) for (const held of others) {
      const got = boundOf(held, way);
      expect([held.name, way.name, [...each(got)].filter(isPointed).map((el) => el.name)]).toEqual([held.name, way.name, []]);
      if (way.state === null) expect([held.name, unlit(got)]).toEqual([held.name, held.file.elements]);
    }
  });

  it('5. A TREE ASKED AGAIN IS NOT CHANGED: G2\'s helper, told a bound tree once more, lays nothing and leaves it', () => {
    for (const way of ways) for (const held of [...upright, ...layoutsOf(PROMPT)]) {
      const got = boundOf(held, held.screen === PROMPT && way.state !== null ? { ...way, state: asked } : way);
      const again = structuredClone(got);
      expect([held.name, way.name, layPointedRules(again), again]).toEqual([held.name, way.name, 0, got]);
    }
  });

  // PICK (the piece names the files of level_up; the binder binds the Banish prompt too, src/ui/binders/level_up.ts
  // `screens`): a file of the prompt lays the hand under it, and on the upright phone that hand holds the same
  // "panel head rule". It is laid the same there: the hand under the prompt is the hand the player holds
  // (tests/ui/level-banish-hand.test.ts: "all that the file lays under the prompt's layer is that part as the
  // hand's own binder binds it"), and its rule would else change its look as the prompt opens (G's yes of Dec 9,
  // 2026, 3:19 PM MT). The prompt's own rules under `BANISH?` are another line of the list (banish_confirm 78),
  // not this file's: the binder tells G2's helper its whole tree once, so they are laid by the same call.
  it('the hand under the Banish prompt on the upright phone holds the same rule, laid the same', () => {
    const under = layoutsOf(PROMPT).filter((held) => held.file.shape === UPRIGHT && everyElement(held.file).some(({ el }) => el.name === HEAD_RULE));
    expect(under.length).toBeGreaterThan(0);
    const faults: string[] = [];
    for (const way of [{ name: 'the prompt asked', state: asked, ui: rideUi }, ways.at(-1)!]) for (const held of under) {
      const rules = rulesIn(boundOf(held, way));
      const was = rulesIn(held.file.elements);
      if (rules.length !== was.length) faults.push(`${held.name}, ${way.name}: ${rules.length} rules of ${was.length}`);
      for (const [i, rule] of rules.entries()) {
        if (JSON.stringify(kids(rule)) !== JSON.stringify(partsFor(rule))) faults.push(`${held.name}, ${way.name}: holds ${kids(rule).map((k) => k.part ?? `fill ${k.fill}`).join(' | ')}`);
        if (JSON.stringify(rule.box) !== JSON.stringify(was[i]?.box)) faults.push(`${held.name}, ${way.name}: the box is moved`);
      }
    }
    console.log(`the head rule under the Banish prompt: ${under.length} files of the upright phone hold it, ${faults.length} faults`);
    expect(faults.length).toBe(0);
    expect(faults.slice(0, SHOWN)).toEqual([]);
  });
});
