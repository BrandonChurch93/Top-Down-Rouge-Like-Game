// OWED, row O3226 (floor reader 7's walks 274 to 276 of Dec 11, 2026, named to the keeper at 4:58 PM MT):
// WHERE THE TOOLS' HELPER LINES ARE DRAWN, A DIM TOOL KEEPS ITS HELPER LINE INSTEAD OF SAYING WHY IT IS DIM.
//
// THE PLAN. game-plan/LEAD-RULINGS.md l.473, LR350: "A dimmed tool shows its reason in the helper's place (rule
// DR, a dimmed control says why...)"; as LR493 changed it: "the tool captions are drawn on the iPad at 100% and
// on the computer at 100% and 125%, and nowhere else". game-plan/SCREENS-run.md l.1049: "where they are drawn a
// dimmed tool shows its reason in the helper's place, so Reroll shows `No choices to redraw`
// (`run.card.tool_dim_reroll`) there (rule DR, LR350), and where they are not drawn the reason shows in a
// tooltip on a tap or on focus (LR493)"; l.90, rule DR: "Any dimmed button that the player could expect to
// work carries one reason line under it, as the hand's tools already do". Exact rules l.33, C1: "Show a reason
// when a tool has a charge but no target or alternative." game-plan/GAME-PLAN-text.md l.167 to l.171: the five
// lines (`run.card.tool_dim_reroll`, `_used`, `_hold`, `_banish`, `_skip`).
// WHICH REASON IS WHICH LINE is the lead's mapping of Dec 6, 2026, 1:47 PM MT, as src/ui/binders/hand-detail.ts
// and tests/ui/binders/hand-detail.test.ts hold it for the caption on demand: "used to run.card.tool_dim_used;
// noItem to run.card.tool_dim_hold, _banish or _skip by the tool; fixed to run.card.tool_dim_reroll; held to
// the words of _used"; Reroll's noItem takes Reroll's own line (that file's PICK D23).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS, on the computer and the iPad. A tool stands dim and the line
// under it still says what the tool does, as if it could be pressed: under a dim Hold on a hand of supplies
// alone "Save an item for the next hand."; under a dim Reroll with its charge unspent "Redraw unheld choices.
// Guarantees stay."; under a spent Banish "Remove an item for this run. You still choose.". Why it is dim he
// is not told there. Two reasons do show, because two layout files type them: Reroll's on the hand of supplies
// alone and Hold's on the hand with a held card.
//
// WHY, by reading. The rules tell the reason of each tool (src/sim/cards/told.ts `toolTold`); it is laid only
// in the caption on demand (src/ui/binders/hand-detail.ts), never in the helper's place. THE CURE IS NOT THIS
// FILE'S AND NOT ITS WRITER'S: the Level up's binder is its owner's alone.
//
// WHAT IS HELD, under Node, on the computer and the iPad of config/showcase.json (THE CONTROL in each: a tool
// the rules tell ready shows its helper line, so the lines are drawn there), for three hands:
//   a hand of supplies alone (all four tools: no item); a hand with one item beside its supplies (Reroll:
//   fixed, its charge unspent); a first hand on which the player has spent his Reroll, his Hold and his Banish.
//   For every tool the rules tell dim: OWED: its reason stands on the screen, and its helper line does not.
// THE RIG of the first two hands, named: before the first hand opens every legal pick of the rules
// (src/sim/cards/hand.ts `legalPicks`), or every one but the first, is flagged banished on the state by this
// file's hand, as the rules' own Banish flags one. The third hand is reached by the player's own presses.
// NOT HELD: the two phones and the larger Text sizes (the caption on demand is theirs: LR493); where on the
// screen the reason stands (the layout's); the "+N XP" beside a dim Skip; a built page.
// No number of the game is typed: every line is read from the words of the game by its key.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { legalPicks } from '../../src/sim/cards/hand';
import { toolTold } from '../../src/sim/cards/told';
import type { ToolWord } from '../../src/sim/cards/told';
import { RIDE } from '../../src/ui/binders/title';
import { words } from '../../src/ui/words';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { SEED, composed, handLimit, windowOf } from './helpers';

/** The limit of a test of this file: it rides the real loop to the first hand. */
const DIM_WHY_MS = RIDES_REAL_LOOP_MS;
/** LR350 as LR493 changed it: the helper lines are drawn on the computer and the iPad (at their first Text size). */
const WINDOWS = ['wide', 'ipad'];
const TOOLS = ['reroll', 'hold', 'banish', 'skip'] as const;
type Tool = (typeof TOOLS)[number];
const helpOf = (tool: Tool): string => words(`run.card.help_${tool}`);
const USED = 'run.card.tool_dim_used';
const dimOf = (tool: Tool): string => `run.card.tool_dim_${tool}`;
/** The lead's mapping of Dec 6, 2026, 1:47 PM MT (see the head). */
const REASON: Record<ToolWord, (tool: Tool) => string | null> = {
  ready: () => null,
  used: () => USED,
  noItem: dimOf,
  fixed: () => dimOf('reroll'),
  held: () => USED,
};
const NONE = 0;
const ONE = 1;

function ride(window: string): Core {
  const core = createCore({ window: windowOf(window), seed: SEED });
  expect(core.act(RIDE)).toBe('screen');
  core.step();
  return core;
}
/** The first hand, standing with its guard run out. */
function toHand(core: Core): void {
  const state = core.state()!;
  for (let n = 0; n < handLimit() && state.run.overlay?.kind !== 'hand'; n += 1) core.step();
  expect(state.run.overlay?.kind, 'the first hand').toBe('hand');
  settle(core);
}
function settle(core: Core): void {
  const state = core.state()!;
  for (let n = 0; n < handLimit() && state.run.overlay !== null && state.run.gateTick < state.run.overlay.inputFrom; n += 1) core.step();
}
function press(core: Core, id: string): void {
  expect(core.act(id), `the press of ${id}`).not.toBe('none');
  core.step();
  settle(core);
}
/** The rig of the head: the first hand of a ride on which `kept` legal picks are left. */
function rigged(window: string, kept: number): Core {
  const core = ride(window);
  const state = core.state()!;
  for (const item of legalPicks(state).slice(kept)) state.build.banished.push(item);
  toHand(core);
  return core;
}
const HANDS: readonly { name: string; make: (window: string) => Core; dim: readonly Tool[] }[] = [
  { name: 'a hand of supplies alone', make: (window) => rigged(window, NONE), dim: TOOLS },
  { name: 'a hand with one item beside its supplies', make: (window) => rigged(window, ONE), dim: ['reroll'] },
  {
    name: 'a first hand with its Reroll, its Hold and its Banish spent', dim: ['reroll', 'hold', 'banish'],
    make: (window) => {
      const core = ride(window);
      toHand(core);
      press(core, 'run.card.tool_reroll');
      press(core, 'run.card.tool_hold');
      press(core, 'card:1');
      press(core, 'run.card.tool_banish');
      press(core, 'card:0');
      press(core, 'run.card.banish_confirm');
      return core;
    },
  },
];

describe('LR350: "A dimmed tool shows its reason in the helper\'s place"; SCREENS-run.md l.1049; exact-rules l.33, C1: "Show a reason when a tool has a charge but no target or alternative"', () => {
  for (const window of WINDOWS) for (const hand of HANDS) {
    it(`${window}, ${hand.name}: every dim tool says why, where its helper line stood`, { timeout: DIM_WHY_MS }, () => {
      const core = hand.make(window);
      const state = core.state()!;
      const told = toolTold(state, state.run.overlay as Parameters<typeof toolTold>[1]);
      expect(TOOLS.filter((tool) => told[tool] !== 'ready'), 'the tools the rules tell dim').toEqual(hand.dim);
      const texts = composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
      const count = (line: string): number => texts.filter((text) => text === line).length;
      // THE CONTROL: the helper lines are drawn here (a ready tool shows its own; a hand of supplies alone
      // has none ready, and is held by the two hands beside it).
      for (const tool of TOOLS) if (told[tool] === 'ready') expect(count(helpOf(tool)), `the helper line of ${tool}, ready`).toBe(ONE);
      // OWED: each dim tool shows its reason and not its helper line.
      const owed = new Map<string, number>();
      for (const tool of hand.dim) { const key = REASON[told[tool]](tool)!; owed.set(key, (owed.get(key) ?? NONE) + ONE); }
      const shown = Object.fromEntries([...owed.keys()].map((key) => [key, count(words(key))]));
      const helpers = hand.dim.filter((tool) => count(helpOf(tool)) > NONE);
      expect({ reasons: shown, helperLinesOfDimTools: helpers }, `${hand.name}: the reasons shown, and the dim tools that still show their helper line`).toEqual({ reasons: Object.fromEntries(owed), helperLinesOfDimTools: [] });
    });
  }
});
