// ROW O3226 AS ROW O3507 TURNED IT (Dec 12, 2026): A DIM TOOL SAYS WHY ON DEMAND, AND NOWHERE AT REST.
// The name of this file is of the row's first reading, kept so that its history reads in one place.
//
// A CLAUSE TURNED (the lead's pr238). WHAT IT ASKED BEFORE (floor reader 7's walks 274 to 276 of Dec 11, 2026;
// game-plan/LEAD-RULINGS.md l.473, LR350: "A dimmed tool shows its reason in the helper's place"; as LR493
// changed it: "the tool captions are drawn on the iPad at 100% and on the computer at 100% and 125%, and
// nowhere else"; game-plan/SCREENS-run.md l.1049): on the computer and the iPad a ready tool shows its helper
// line under it, and a dim tool shows its reason there in the helper line's place.
// THE RULE THAT STANDS OVER IT, read first (kit/addenda/037-level-up-is-a-moment.md): l.128, rule 2, "The
// lines it changes. Each stands changed for this screen alone", (e): "Screen 4's and C6's captions of the four
// tools, visible: no caption at rest; a tool's caption opens on demand (rule 5). C6's words stand as they
// are."; l.131, rule 5: "A tool with no charge left and a tool that cannot act keep today's dimmed states,
// their reason on demand."; l.130, rule 4: "On demand is: the detail strip, wherever a card or a tool has the
// focus of a mouse, keys or a controller, on every shape; and the sheet over the card, wherever a finger rests".
// So no line of the plan lays a helper's place on this screen any more, and the reason's place is the caption.
// WHAT IT ASKS NOW, of a ready tool and of a dim tool alike: at rest neither what a tool does nor a reason
// stands on the screen; with the focus on a tool what it does stands once, and where the rules tell it dim its
// reason stands once beside it, and no line of another tool; the focus gone, nothing stands. By a finger at
// rest on a tool the same words stand, and by its lift nothing.
// WHICH REASON IS WHICH LINE is the lead's mapping of Dec 6, 2026, 1:47 PM MT, as src/ui/binders/hand-detail.ts
// and tests/ui/binders/hand-detail.test.ts hold it for the caption on demand: "used to run.card.tool_dim_used;
// noItem to run.card.tool_dim_hold, _banish or _skip by the tool; fixed to run.card.tool_dim_reroll; held to
// the words of _used"; Reroll's noItem takes Reroll's own line (that file's PICK D23). Exact rules l.33, C1:
// "Show a reason when a tool has a charge but no target or alternative." game-plan/GAME-PLAN-text.md l.167 to
// l.171: the five lines.
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS: a line of words under a tool the whole hand long, or a dim tool
// whose reason opens by no focus: he is not told why Hold does nothing on a hand of supplies alone.
//
// WHAT IS HELD, under Node, on every window of config/showcase.json at its first Text size, for three hands:
//   a hand of supplies alone (all four tools: no item); a hand with one item beside its supplies (Reroll:
//   fixed, its charge unspent); a first hand on which the player has spent his Reroll, his Hold and his Banish.
// THE CONTROL in each: the tools the rules tell dim are the ones the hand is named for, and every tool is laid
// as a control.
// THE RIG of the first two hands, named: before the first hand opens every legal pick of the rules
// (src/sim/cards/hand.ts `legalPicks`), or every one but the first, is flagged banished on the state by this
// file's hand, as the rules' own Banish flags one. The third hand is reached by the player's own presses.
// TWO PICKS, floor reader 7's read of Dec 13, 2026, 12:14 AM MT (no line of addendum 037 says either by letter;
// each is the page as built, the reading easiest to undo):
//   PICK (i): with the focus on a dim tool what it does AND its reason stand, two lines (the caption on demand
//   as src/ui/binders/hand-detail.ts lays it); LR350 said the reason stands in the helper's place, instead of
//   it. A page that showed the reason alone would be red here. To undo: what is owed of a dim tool is its
//   reason alone (the one line `owed` below).
//   PICK (ii): a finger at rest on a tool opens the same words. Addendum 037 rule 4 by its letter gives the
//   finger's rest to a card ("wherever a finger rests on a card"); game-plan/SCREENS-run.md l.1049 gives a dim
//   tool's reason "in a tooltip on a tap or on focus (LR493)". Rest or tap is the lead's to rule; named to him
//   by floor reader 7. To undo: the five lines under THE FINGER'S REST below are taken out.
// NOT HELD: that keys, a controller or a pointer bring the focus (it is told here by `core.handFocus` alone);
// the larger Text sizes (tests/app/no-tool-caption-at-rest.test.ts holds them on the first hand and on that
// hand with three tools spent); where the caption stands; the "+N XP" beside a dim Skip; a built page.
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
import { RIDES_REAL_LOOP_MS, WINDOWS } from './hand-head';
import { SEED, composed, handLimit, windowOf } from './helpers';

/** The limit of a test of this file: it rides the real loop to the first hand. */
const DIM_WHY_MS = RIDES_REAL_LOOP_MS;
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

/** Every line a caption of a tool can say: what each does, and each reason. */
const LINES: readonly string[] = [...new Set([...TOOLS.map(helpOf), ...TOOLS.map((tool) => words(dimOf(tool))), words(USED)])];
/** The lines of the tools' captions that stand on the screen, each as often as it stands. */
const standing = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' && LINES.includes(item.text) ? [item.text] : [])).sort();

describe('addendum 037, rule 2 (e): "no caption at rest; a tool\'s caption opens on demand (rule 5)"; rule 5: "their reason on demand"; exact-rules l.33, C1: "Show a reason when a tool has a charge but no target or alternative"', () => {
  for (const window of WINDOWS) for (const hand of HANDS) {
    it(`${window}, ${hand.name}: no line under a tool at rest; with the focus on it every tool says what it does, and a dim one why`, { timeout: DIM_WHY_MS }, () => {
      const core = hand.make(window);
      const state = core.state()!;
      const told = toolTold(state, state.run.overlay as Parameters<typeof toolTold>[1]);
      // THE CONTROL: the hand is the one its name says.
      expect(TOOLS.filter((tool) => told[tool] !== 'ready'), 'the tools the rules tell dim').toEqual(hand.dim);
      expect(standing(core), `${hand.name}, at rest: the lines of the tools' captions on the screen`).toEqual([]);
      for (const tool of TOOLS) {
        const on = composed(core).controls.find((c) => c.id === `run.card.tool_${tool}`);
        expect(on, `the tool ${tool} is laid as a control`).toBeDefined();
        const reason = REASON[told[tool]](tool);
        // PICK (i) of the head: what it does and its reason, both.
        const owed = [helpOf(tool), ...(reason === null ? [] : [words(reason)])].sort();
        core.handFocus({ id: on!.id, name: on!.name });
        expect(standing(core), `${hand.name}, the focus on ${tool} (the rules tell it ${told[tool]}): what it does, and its reason where it is dim`).toEqual(owed);
        core.handFocus(null);
        expect(standing(core), `${hand.name}, the focus gone from ${tool}`).toEqual([]);
        // THE FINGER'S REST (PICK (ii) of the head), through the door tests/app/no-tool-caption-at-rest.test.ts uses (floor reader 5's
        // read of Dec 13, 2026: that file holds the finger on a tool dim as used; here it is held on a tool
        // dim for want of an item and on Reroll dim as fixed too).
        expect(core.handRest({ id: on!.id, name: on!.name }), `${hand.name}: a finger lands on ${tool}`).toBe(true);
        for (let n = 0; n < handLimit() && (core.ui().handDetail ?? null) === null; n += 1) core.step();
        expect(standing(core), `${hand.name}, a finger at rest on ${tool} (the rules tell it ${told[tool]})`).toEqual(owed);
        expect(core.handLift(), `${hand.name}: the lift of the finger from ${tool}`).toBe('read');
        expect(standing(core), `${hand.name}, the finger lifted from ${tool}`).toEqual([]);
      }
    });
  }
});
