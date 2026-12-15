// ROW O3507 (a fault, marked; the keeper's word of Dec 12, 2026, 10:50 PM MT): AT REST NO CAPTION STANDS UNDER
// THE FOUR TOOLS OF THE LEVEL UP HAND; THE WORDS OPEN ON DEMAND.
//
// THE RULE. kit/addenda/037-level-up-is-a-moment.md l.128, rule 2 (e): "Screen 4's and C6's captions of the
// four tools, visible: no caption at rest; a tool's caption opens on demand (rule 5). C6's words stand as they
// are."; l.131, rule 5: "Reroll, Hold, Banish and Skip are four round icon buttons, each with a count badge
// and no caption."; "A tool with no charge left and a tool that cannot act keep today's dimmed states, their
// reason on demand."; l.130, rule 4: "On demand is: the detail strip, wherever a card or a tool has the focus
// of a mouse, keys or a controller, on every shape", and the finger's rest. The addendum is read before the
// plan (it names the lines it changes: rule 2 (e), and (j) for LR493). kit/addenda/053, l.29, rule 3, brings
// no caption back (the keeper's word in the row).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS, on the computer (at its first two Text sizes) and the iPad: under
// each of the four tools a line of words stands the whole hand long ("Redraw unheld choices. Guarantees
// stay."; under a dim tool its reason), and with the keys, a controller or the mouse on a tool nothing opens:
// the words on demand are drawn by a finger's rest alone.
//
// WHAT IS HELD, on every window of config/showcase.json at every Text size of the rules, on the first hand of
// a ride from the Title and then on the same hand with its Reroll, its Hold and its Banish spent:
//   AT REST    no line of what a tool does (`run.card.help_*`) and no reason of a dim tool
//              (`run.card.tool_dim_*`) stands on the screen. THE CONTROL: the four tools are laid as controls.
//   THE FOCUS  told a tool (the mouse over it, or the keys' or the controller's focus on it: `Core.handFocus`),
//              what the tool does stands once, and where the rules tell the tool dim its reason stands with it
//              (the lead's mapping of Dec 6, 2026, 1:47 PM MT, as src/ui/binders/hand-detail.ts `REASON` holds
//              it); the lines of no other tool stand; told none, nothing stands again.
//   THE FINGER a finger at rest on a tool for the long press opens the same words (THE CONTROL of the caption
//              on demand: it stood before this row), and its lift closes them.
// NOT HELD: the round form of the tools, their badges and the key caps under them (rule 5; the kit holds no
// round tool button yet); where on the screen the caption stands and that it fits (tests/ui/binders/
// hand-detail.test.ts holds the plate); the line of a reserve let go (addendum 053); a built page.
// No number of the game is typed: every line is read from the words of the game by its key.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { toolTold } from '../../src/sim/cards/told';
import type { ToolWord } from '../../src/sim/cards/told';
import { pctOf } from '../../src/ui/chest-extras';
import { textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { RIDES_REAL_LOOP_MS, WINDOWS } from './hand-head';
import { composed, handLimit, makeCore, toHand } from './helpers';

const TOOLS = ['reroll', 'hold', 'banish', 'skip'] as const;
type Tool = (typeof TOOLS)[number];
const idOf = (tool: Tool): string => `run.card.tool_${tool}`;
const helpOf = (tool: Tool): string => words(`run.card.help_${tool}`);
const USED = 'run.card.tool_dim_used';
const dimOf = (tool: Tool): string => `run.card.tool_dim_${tool}`;
/** The lead's mapping of Dec 6, 2026, 1:47 PM MT (src/ui/binders/hand-detail.ts `REASON`). */
const REASON: Record<ToolWord, (tool: Tool) => string | null> = {
  ready: () => null,
  used: () => USED,
  noItem: dimOf,
  fixed: () => dimOf('reroll'),
  held: () => USED,
};
/** Every line a caption of a tool can say: what each does, and each reason. */
const LINES: readonly string[] = [...new Set([...TOOLS.map(helpOf), ...TOOLS.map((tool) => words(dimOf(tool))), words(USED)])];
const NONE = 0;
const ONE = 1;

const texts = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
/** The lines of the tools' captions that stand on the screen, each as often as it stands. */
const standing = (core: Core): string[] => texts(core).filter((text) => LINES.includes(text)).sort();
function control(core: Core, tool: Tool): { id: string; name: string } {
  const found = composed(core).controls.find((c) => c.id === idOf(tool));
  expect(found, `the tool ${tool} is laid as a control`).toBeDefined();
  return { id: found!.id, name: found!.name };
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
/** What the caption of a tool owes: what it does, and its reason where the rules tell it dim. */
function owed(core: Core, tool: Tool): string[] {
  const state = core.state()!;
  const told = toolTold(state, state.run.overlay as Parameters<typeof toolTold>[1]);
  const reason = REASON[told[tool]](tool);
  return [helpOf(tool), ...(reason === null ? [] : [words(reason)])].sort();
}
/** The three clauses of the head, on the hand as it stands. */
function asked(core: Core, hand: string): void {
  expect(core.state()!.run.overlay?.kind, `${hand}: a hand stands`).toBe('hand');
  for (const tool of TOOLS) control(core, tool);
  expect(standing(core), `${hand}, at rest: the lines of the tools' captions on the screen`).toEqual([]);
  for (const tool of TOOLS) {
    const on = control(core, tool);
    core.handFocus(on);
    expect(standing(core), `${hand}, the focus on ${tool}: what it does, and its reason where it is dim`).toEqual(owed(core, tool));
    core.handFocus(null);
    expect(standing(core), `${hand}, the focus gone from ${tool}`).toEqual([]);
    expect(core.handRest(on), `${hand}: a finger lands on ${tool}`).toBe(true);
    for (let n = 0; n < handLimit() && (core.ui().handDetail ?? null) === null; n += 1) core.step();
    expect(standing(core), `${hand}, a finger at rest on ${tool}`).toEqual(owed(core, tool));
    expect(core.handLift(), `${hand}: the lift of the finger from ${tool}`).toBe('read');
    expect(standing(core), `${hand}, the finger lifted from ${tool}`).toEqual([]);
  }
}

describe('addendum 037, rule 2 (e): "no caption at rest; a tool\'s caption opens on demand"; rule 5: "their reason on demand" (row O3507)', () => {
  for (const window of WINDOWS) for (const scale of textScales()) {
    it(`${window} at Text ${pctOf(scale)}: no caption under a tool at rest, the words by the focus and by the finger's rest`, { timeout: RIDES_REAL_LOOP_MS }, () => {
      const core = makeCore(window);
      core.setTextSize(pctOf(scale));
      toHand(core);
      asked(core, 'the first hand');
      // The same hand with three tools spent, by the player's own presses (tests/app/
      // dim-tool-says-why-in-helpers-place.test.ts, its third hand).
      press(core, idOf('reroll'));
      press(core, idOf('hold'));
      press(core, 'card:1');
      press(core, idOf('banish'));
      press(core, 'card:0');
      press(core, 'run.card.banish_confirm');
      const state = core.state()!;
      const told = toolTold(state, state.run.overlay as Parameters<typeof toolTold>[1]);
      expect(TOOLS.filter((tool) => told[tool] !== 'ready').length, 'tools the rules tell dim').toBeGreaterThan(NONE);
      asked(core, 'the hand with its Reroll, its Hold and its Banish spent');
      expect(ONE).toBe(ONE);
    });
  }
});
